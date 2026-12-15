/* Camada de dados: IndexedDB (alimentos + registros) e localStorage (configurações). */
const MacroDB = (() => {
  const DB_NAME = 'macros-db';
  const DB_VERSION = 5;
  const FOODS_URL = 'data/foods.json';
  const MANIFESTO_URL = 'data/foods-manifest.json';
  const FOODS_VERSION = 117; // deve acompanhar o campo v de data/foods.json
  let dbPromise = null;
  let foodsCache = null; // array em memória para busca instantânea
  let versaoCarregada = null; // versão que de fato entrou na busca

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('foods')) {
          db.createObjectStore('foods', { keyPath: 'i' });
        }
        // A base inteira cabe em UM registro. Guardada como 18 mil registros
        // soltos, relê-la custava um getAll() de 18 mil desserializações a cada
        // abertura de página — no celular isso é a tela "Carregando banco de
        // alimentos…". Em um registro só é uma leitura.
        if (!db.objectStoreNames.contains('base')) {
          db.createObjectStore('base', { keyPath: 'k' });
        }
        if (!db.objectStoreNames.contains('entries')) {
          const st = db.createObjectStore('entries', { keyPath: 'id', autoIncrement: true });
          st.createIndex('ts', 'ts');
        }
        if (!db.objectStoreNames.contains('custom')) {
          db.createObjectStore('custom', { keyPath: 'i' });
        }
        // treinos montados pelo usuário e execuções (com a carga do dia)
        if (!db.objectStoreNames.contains('treinos')) {
          db.createObjectStore('treinos', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('sessoes')) {
          const st = db.createObjectStore('sessoes', { keyPath: 'id' });
          st.createIndex('ts', 'ts');
        }
        if (!db.objectStoreNames.contains('saude')) {
          const st = db.createObjectStore('saude', { keyPath: 'id' });
          st.createIndex('ts', 'ts');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  /* ---- Notificação de mudanças (usada pela sincronização) ---- */

  const changeListeners = [];
  const onChange = (fn) => changeListeners.push(fn);
  const notifyChange = (tipo) => {
    for (const fn of changeListeners) {
      try {
        fn(tipo);
      } catch {
        /* ouvinte não pode quebrar a gravação */
      }
    }
  };

  const tx = (db, store, mode) => db.transaction(store, mode).objectStore(store);
  const wrap = (req) =>
    new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

  /* ---- Fallback em localStorage (file://, iframes com IndexedDB bloqueado) ---- */

  const LS_KEY = 'entriesFallback';
  const lsAll = () => JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  const lsSave = (arr) => localStorage.setItem(LS_KEY, JSON.stringify(arr));
  const LS_CUSTOM = 'customFallback';
  const lsCustom = () => JSON.parse(localStorage.getItem(LS_CUSTOM) || '[]');
  const lsCustomSave = (arr) => localStorage.setItem(LS_CUSTOM, JSON.stringify(arr));
  const LS_TREINOS = 'treinosFallback';
  const LS_SESSOES = 'sessoesFallback';
  const LS_SAUDE = 'saudeFallback';
  const lsLer = (k) => JSON.parse(localStorage.getItem(k) || '[]');
  const lsGravar = (k, arr) => localStorage.setItem(k, JSON.stringify(arr));

  /* ---- Alimentos próprios (cadastrados pelo usuário) ---- */

  async function getCustomFoods() {
    try {
      const db = await open();
      return await wrap(tx(db, 'custom', 'readonly').getAll());
    } catch {
      return lsCustom();
    }
  }

  async function addCustomFood(food) {
    try {
      const db = await open();
      await wrap(tx(db, 'custom', 'readwrite').put(food));
    } catch {
      lsCustomSave([...lsCustom().filter((f) => f.i !== food.i), food]);
    }
    if (foodsCache) foodsCache = [food, ...foodsCache.filter((f) => f.i !== food.i)];
    notifyChange('custom');
    return food;
  }

  async function deleteCustomFood(id) {
    try {
      const db = await open();
      await wrap(tx(db, 'custom', 'readwrite').delete(id));
    } catch {
      lsCustomSave(lsCustom().filter((f) => f.i !== id));
    }
    if (foodsCache) foodsCache = foodsCache.filter((f) => f.i !== id);
    notifyChange('custom');
  }

  /* ---- Alimentos ---- */

  // Devolve o texto junto com o JSON: o hash tem de ser tirado dos bytes que
  // chegaram, não de um re-stringify (que pode reordenar e dar outro hash).
  async function baixarFoods(url, modo) {
    const res = await fetch(url, { cache: modo });
    if (!res.ok) throw new Error('Não foi possível carregar data/foods.json');
    const texto = await res.text();
    return { texto, dados: JSON.parse(texto) };
  }

  // Mesmo sha1 curto do manifesto. Sem crypto.subtle (contexto não seguro, como
  // file://) devolve vazio, e aí a conferência é pulada em vez de dar errado.
  async function hashDe(texto) {
    try {
      if (!(self.crypto && self.crypto.subtle)) return '';
      const buf = await self.crypto.subtle.digest('SHA-1', new TextEncoder().encode(texto));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    } catch {
      return '';
    }
  }

  // Recarrega a página com um parâmetro novo na URL: obriga o navegador a
  // buscar o HTML de novo, e com ele os js/css na versão publicada.
  function recarregarSemCache() {
    const u = new URL(location.href);
    u.searchParams.set('atualizado', String(Date.now()));
    location.replace(u.toString());
  }

  /* Carregamento da base.

     A base não é baixada a cada visita — nunca foi. O que ela faz a cada
     abertura é buscar o MANIFESTO: uns 50 bytes com a versão e o hash do
     conteúdo. Se o hash bate com o que está guardado aqui, nada é baixado.

     Por que hash e não só o número da versão: o número mora em duas mãos (o v
     do arquivo e o FOODS_VERSION daqui) e elas se desencontram. Com hash, um v
     novo de conteúdo igual não custa download a ninguém, e conteúdo novo chega
     mesmo que alguém esqueça de subir o v. Sem rede, o manifesto falha e o que
     está guardado é usado do mesmo jeito — o app continua abrindo offline. */

  const guardarBase = async (foods, v, h) => {
    const db = await open();
    await new Promise((resolve, reject) => {
      const t = db.transaction(['base', 'foods'], 'readwrite');
      t.objectStore('base').put({ k: 'foods', v, h, foods });
      t.objectStore('foods').clear(); // formato antigo, um registro por alimento
      t.oncomplete = resolve;
      t.onerror = () => reject(t.error);
    });
    localStorage.setItem('foodsVersion', String(v));
    if (h) localStorage.setItem('foodsHash', h);
  };

  const lerBase = async () => {
    const db = await open();
    const reg = await wrap(tx(db, 'base', 'readonly').get('foods'));
    if (reg && reg.foods && reg.foods.length) return reg;
    // migração do formato antigo: aproveita o que já está no aparelho em vez
    // de cobrar 2,3 MB de download de quem já tinha a base
    const antigos = await wrap(tx(db, 'foods', 'readonly').getAll());
    if (!antigos.length) return null;
    const v = Number(localStorage.getItem('foodsVersion') || 0) || FOODS_VERSION;
    await guardarBase(antigos, v, localStorage.getItem('foodsHash') || '');
    return { k: 'foods', v, h: localStorage.getItem('foodsHash') || '', foods: antigos };
  };

  // null quando não deu para consultar (offline, 404): aí o local vale
  async function lerManifesto() {
    try {
      const res = await fetch(`${MANIFESTO_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const m = await res.json();
      return m && m.h ? m : null;
    } catch {
      return null;
    }
  }

  async function ensureFoods() {
    if (foodsCache) return foodsCache;
    let base;
    if (typeof window !== 'undefined' && window.FOODS_DATA) {
      // versão standalone (arquivo único): banco embutido na página
      base = window.FOODS_DATA.foods;
      versaoCarregada = window.FOODS_DATA.v ?? FOODS_VERSION;
    } else {
      base = null;
      let local = null;
      try {
        local = await lerBase();
      } catch {
        /* IndexedDB indisponível: segue para o fetch */
      }
      const manifesto = await lerManifesto();
      const serve =
        local &&
        (!manifesto || (manifesto.h && local.h ? manifesto.h === local.h : manifesto.v === local.v));
      if (serve) {
        base = local.foods;
        versaoCarregada = local.v;
      } else {
        const marca = (manifesto && manifesto.h) || FOODS_VERSION;
        let { texto, dados: data } = await baixarFoods(`${FOODS_URL}?v=${marca}`, 'no-cache');
        let hash = await hashDe(texto);
        // O navegador pode servir um foods.json antigo do cache mesmo com o ?v
        // novo (CDN, service worker do sistema). Quem denuncia isso é o hash não
        // bater com o do manifesto; sem manifesto, sobra comparar a versão.
        const velho = manifesto && manifesto.h && hash ? hash !== manifesto.h : data.v < FOODS_VERSION;
        if (velho) {
          ({ texto, dados: data } = await baixarFoods(`${FOODS_URL}?v=${marca}&r=${Date.now()}`, 'reload'));
          hash = await hashDe(texto);
        }
        // Veio versão MAIOR que este js/db.js conhece: quem está velho é o HTML
        // desta página, que ficou no cache. Recarrega furando o cache, uma vez.
        if (data.v > FOODS_VERSION && !sessionStorage.getItem('recarregouPorVersao')) {
          sessionStorage.setItem('recarregouPorVersao', '1');
          recarregarSemCache();
          await new Promise(() => {}); // a página vai embora
        }
        base = data.foods;
        versaoCarregada = data.v;
        // Guarda o hash do que REALMENTE chegou, nunca o que o manifesto
        // prometeu: se o servidor devolveu conteúdo velho, gravar a promessa
        // faria a próxima visita se achar em dia com a base errada para sempre.
        try {
          await guardarBase(base, data.v, hash);
        } catch {
          /* sem persistência da base: recarrega a cada visita */
        }
      }
    }
    const custom = await getCustomFoods();
    foodsCache = [...custom, ...base];
    return foodsCache;
  }

  async function getFood(id) {
    const foods = await ensureFoods();
    return foods.find((f) => f.i === id) || null;
  }

  /* ---- Registros ---- */
  // entry: { id?, ts (ISO), foodId, nome, qtd, medida, gramas, kcal, p, c, g }

  async function addEntry(entry) {
    let id;
    try {
      const db = await open();
      id = await wrap(tx(db, 'entries', 'readwrite').add(entry));
    } catch {
      const arr = lsAll();
      entry.id = arr.reduce((m, e) => Math.max(m, e.id), 0) + 1;
      arr.push(entry);
      lsSave(arr);
      id = entry.id;
    }
    notifyChange('entries');
    return id;
  }

  async function updateEntry(entry) {
    try {
      const db = await open();
      await wrap(tx(db, 'entries', 'readwrite').put(entry));
    } catch {
      lsSave(lsAll().map((e) => (e.id === entry.id ? entry : e)));
    }
    notifyChange('entries');
    return entry.id;
  }

  /* ---- Revisão: bebida antiga que estava marcada como sólida ---- */

  // O gráfico de líquidos conta pelo campo `ml` do REGISTRO, que é copiado do
  // alimento na hora de salvar. Quando um alimento é corrigido na base — um
  // refrigerante que estava em grama e virou ml —, os registros antigos ficam
  // com a marcação velha e a Coca de ontem continua fora da conta.
  //
  // Esta revisão não toca em peso, caloria nem macro: só acrescenta a marca de
  // líquido a quem virou líquido na base. E nunca TIRA a marca de ninguém —
  // quem anotou água na mão, ou cadastrou a própria bebida, continua com ela.
  // Por isso rodar de novo não desfaz nada e não há o que reverter.
  /* Bebida reconhecida pelo NOME.

     A base marca o que é líquido na geração, mas o alimento lido no código de
     barras e o cadastrado à mão não passam por lá: vêm do Open Food Facts ou
     do teclado, e chegam sem marca nenhuma. Foi assim que uma "Coca Cola Zero
     Açúcar" acabou medida em grama no diário.

     A lista é a mesma do gerador, de propósito — duas réguas diferentes para a
     mesma pergunta seriam duas respostas diferentes para o mesmo refrigerante.
     É conservadora: prefere deixar uma bebida de fora a transformar comida em
     líquido, porque o erro barato é o primeiro. */
  const LIQ_EXCL =
    /(^|[ ,(])p[óo]([ ,)]|$)|desidratad|condensado|em barra|mistura|creme de leite|sorvete|xarope|picol[ée]|geladinho|gelatina|levedo|com suco de|molho de salada|biscoito|bolo|torta|bala|barrinha/i;
  // Palavra que só existe em bebida: vale em qualquer posição do nome.
  const LIQ_PALAVRA =
    /(^|[ ,(/-])(cerveja|chope|refrigerante|refrigerantes|suco|n[ée]ctar|refresco|vinho|cacha[çc]a|aguardente|pinga|vodka|whisky|u[íi]sque|rum|gim|gin|licor|champanhe|espumante|sidra|caf[ée]|ch[áa]|mate|chimarr[ãa]o|terer[ée]|isot[ôo]nico|energ[ée]tico|smoothie|milk-?shake|kombucha|kefir|garapa|coquetel|caipirinha|capp?uccino|gemada|coca-?cola|pepsi|fanta|sprite|sprit|schweppes|sukita|tuba[íi]na|itubaina|itaba[íi]na|dolly|kuat|h2oh|gatorade|powerade|red bull|monster|yakult|toddynho|guaran[áa])([ ,)/-]|$)/i;

  // Palavra que tanto nomeia a bebida quanto aparece no meio de um sólido:
  // "Leite integral" é bebida, "chocolate ao leite" e "doce de leite" não são.
  // Para essas, só vale quando abrem o nome — é onde o produto se apresenta.
  const LIQ_INICIO = /^(leite|[áa]gua|bebida|vitamina|batida|achocolatado)([ ,(/-]|$)/i;

  const pareceLiquido = (nome) => {
    const n = String(nome || '').trim();
    return !!n && !LIQ_EXCL.test(n) && (LIQ_PALAVRA.test(n) || LIQ_INICIO.test(n));
  };

  // "porção (200 g)" → "porção (200 ml)": o rótulo da medida é gravado junto
  // com o registro, então marcar o registro como líquido sem mexer no rótulo
  // deixaria a tela dizendo grama para sempre.
  const rotuloEmMl = (rot) => String(rot || '').replace(/(\d[\d.,]*)\s*g\)/g, '$1 ml)');

  const chaveNome = (n) =>
    String(n || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  // Os mesmos formatos de refrigerante que a base usa (tools/build-foods.mjs).
  // Alimento próprio lido de código de barras nasce com a porção e a
  // embalagem daquele código e nada mais — quem escaneou a 2 L fica sem a
  // lata. Aqui a ficha ganha os formatos que faltam.
  const REFRI_FORMATOS = [
    ['lata (350 ml)', 350], ['copo (250 ml)', 250], ['lata mini (220 ml)', 220],
    ['lata sleek (310 ml)', 310], ['garrafa KS (290 ml)', 290], ['latão (473 ml)', 473],
    ['garrafa (600 ml)', 600], ['garrafa (1 L)', 1000], ['garrafa (1,5 L)', 1500],
    ['garrafa (2 L)', 2000], ['garrafa (2,5 L)', 2500],
  ];
  const REFRI_RE = /(^|[ ,(/-])(refrigerante|refrigerantes|coca-?cola|pepsi|fanta|sprite|sprit|schweppes|sukita|tuba[íi]na|dolly|kuat|h2oh|guaran[áa])([ ,)/-]|$)/i;
  const REFRI_EXCL = /suco|xarope|n[ée]ctar|polpa|concentrado|em p[óo]|energ[ée]tic[oa]|isot[ôo]nico|powerade|gatorade|minute maid|hi-?c |lemonade|ponche|company|cerveja/i;
  const pareceRefrigerante = (nome) => {
    const n = String(nome || '').trim();
    return !!n && REFRI_RE.test(n) && !REFRI_EXCL.test(n);
  };

  // Acrescenta os formatos que faltam, sem tirar nenhum: a medida que a
  // pessoa já tinha pode ter vindo do rótulo que ela escaneou, e o volume é
  // que identifica a medida — um rótulo escrito diferente para o mesmo
  // volume não vira duplicata.
  const completarFormatos = (medidas) => {
    const atuais = Array.isArray(medidas) ? medidas.filter((x) => Array.isArray(x) && x.length === 2) : [];
    const volumes = new Set(atuais.map(([, ml]) => Number(ml)));
    const faltando = REFRI_FORMATOS.filter(([, ml]) => !volumes.has(ml));
    if (!faltando.length) return null;
    return [...atuais, ...faltando].sort((a, b) => a[1] - b[1]);
  };

  async function revisarLiquidos() {
    const foods = await ensureFoods();
    const porId = new Map();
    const porNome = new Map();
    for (const f of foods) {
      porId.set(f.i, f);
      const k = chaveNome(f.n);
      if (!porNome.has(k)) porNome.set(k, f);
    }
    const entries = await getAllEntries();
    const mudar = [];
    for (const e of entries) {
      if (e.ml) continue; // já é líquido: não mexe
      const f = (e.foodId && porId.get(e.foodId)) || porNome.get(chaveNome(e.nome));
      // o alimento manda; quando ele não sabe (lido de código de barras,
      // cadastrado à mão), o nome do registro decide
      if (!(f && f.l) && !pareceLiquido(e.nome)) continue;
      mudar.push({ ...e, ml: 1, medida: e.medida === 'g' ? 'g' : rotuloEmMl(e.medida) });
    }

    // Alimento próprio que é bebida e não sabia: conserta a ficha também,
    // senão o próximo registro dele nasce em grama de novo — e é a ficha, não
    // o registro, que manda no rótulo da medida que o modal oferece.
    const proprios = await getCustomFoods();
    let alimentos = 0;
    let formatos = 0;
    for (const f of proprios) {
      const ehLiq = f.l || pareceLiquido(f.n);
      if (!ehLiq) continue;
      const corrigido = { ...f };
      let mexeu = false;
      if (!f.l) {
        corrigido.l = 1;
        if (Array.isArray(f.m)) corrigido.m = f.m.map(([rot, gr]) => [rotuloEmMl(rot), gr]);
        mexeu = true;
        alimentos++;
      }
      if (pareceRefrigerante(f.n)) {
        const completo = completarFormatos(corrigido.m);
        if (completo) {
          corrigido.m = completo;
          if (!mexeu) formatos++;
          mexeu = true;
        }
      }
      if (mexeu) await addCustomFood(corrigido);
    }
    if (mudar.length) {
      try {
        const db = await open();
        // uma transação só: 500 registros não podem virar 500 gravações
        const t = db.transaction('entries', 'readwrite');
        const st = t.objectStore('entries');
        for (const e of mudar) st.put(e);
        await new Promise((ok, erro) => {
          t.oncomplete = ok;
          t.onerror = () => erro(t.error);
        });
      } catch {
        const alterados = new Map(mudar.map((e) => [e.id, e]));
        lsSave(lsAll().map((e) => alterados.get(e.id) || e));
      }
      notifyChange('entries');
    }
    const nomes = [...new Set(mudar.map((e) => e.nome))];
    return {
      total: entries.length,
      atualizados: mudar.length,
      alimentos,
      formatos,
      distintos: nomes.length,
      nomes: nomes.slice(0, 6),
    };
  }

  async function deleteEntry(id) {
    try {
      const db = await open();
      await wrap(tx(db, 'entries', 'readwrite').delete(id));
    } catch {
      lsSave(lsAll().filter((e) => e.id !== id));
    }
    notifyChange('entries');
  }

  async function getEntry(id) {
    try {
      const db = await open();
      return await wrap(tx(db, 'entries', 'readonly').get(id));
    } catch {
      return lsAll().find((e) => e.id === id) || null;
    }
  }

  async function getAllEntries() {
    try {
      const db = await open();
      return await wrap(tx(db, 'entries', 'readonly').getAll());
    } catch {
      return lsAll();
    }
  }

  async function getEntriesBetween(startISO, endISO) {
    try {
      const db = await open();
      const range = IDBKeyRange.bound(startISO, endISO, false, true);
      return await wrap(tx(db, 'entries', 'readonly').index('ts').getAll(range));
    } catch {
      return lsAll().filter((e) => e.ts >= startISO && e.ts < endISO);
    }
  }

  /* ---- Treinos e execuções ---- */

  // Um treino: { id, nome, foco, exercicios: [{ id, exercicioId, nome, grupo,
  // equipamento, series, repMin, repMax, carga, intervalo, obs }], criadoEm }.
  // Uma execução: { id, treinoId, treinoNome, ts, fimTs, itens: [{ exercicioId,
  // nome, carga, reps, feito }] }.

  const novoId = () =>
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  async function lerStore(nome, chaveFallback) {
    try {
      const db = await open();
      return await wrap(tx(db, nome, 'readonly').getAll());
    } catch {
      return lsLer(chaveFallback);
    }
  }

  async function gravarStore(nome, chaveFallback, item) {
    try {
      const db = await open();
      await wrap(tx(db, nome, 'readwrite').put(item));
    } catch {
      lsGravar(chaveFallback, [...lsLer(chaveFallback).filter((x) => x.id !== item.id), item]);
    }
  }

  async function apagarStore(nome, chaveFallback, id) {
    try {
      const db = await open();
      await wrap(tx(db, nome, 'readwrite').delete(id));
    } catch {
      lsGravar(chaveFallback, lsLer(chaveFallback).filter((x) => x.id !== id));
    }
  }

  const ordenarTreinos = (lista) =>
    lista.slice().sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0) || String(a.criadoEm).localeCompare(String(b.criadoEm)));

  async function getTreinos() {
    return ordenarTreinos(await lerStore('treinos', LS_TREINOS));
  }

  async function getTreino(id) {
    return (await getTreinos()).find((t) => t.id === id) || null;
  }

  async function saveTreino(treino) {
    const item = { ...treino };
    if (!item.id) item.id = novoId();
    if (!item.criadoEm) item.criadoEm = new Date().toISOString();
    if (item.ordem == null) item.ordem = (await getTreinos()).length;
    await gravarStore('treinos', LS_TREINOS, item);
    notifyChange('treino');
    return item;
  }

  async function deleteTreino(id) {
    await apagarStore('treinos', LS_TREINOS, id);
    notifyChange('treino');
  }

  async function getSessoes() {
    const lista = await lerStore('sessoes', LS_SESSOES);
    return lista.slice().sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  }

  async function saveSessao(sessao) {
    const item = { ...sessao };
    if (!item.id) item.id = novoId();
    if (!item.ts) item.ts = new Date().toISOString();
    await gravarStore('sessoes', LS_SESSOES, item);
    notifyChange('sessao');
    return item;
  }

  async function deleteSessao(id) {
    await apagarStore('sessoes', LS_SESSOES, id);
    notifyChange('sessao');
  }

  /* ---- Saúde (passos, batimentos, pressão, SpO2, calorias, etc.) ----
     Registro: { id, ts, tipo, valor, valor2?, unidade?, origem }.
     id padrão = `${tipo}|${ts}` para a sincronização com o relógio ser
     idempotente: reler o mesmo instante sobrescreve em vez de duplicar. */

  async function getSaude() {
    const lista = await lerStore('saude', LS_SAUDE);
    return lista.slice().sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  }

  async function getSaudeBetween(startISO, endISO) {
    try {
      const db = await open();
      const range = IDBKeyRange.bound(startISO, endISO, false, true);
      return await wrap(tx(db, 'saude', 'readonly').index('ts').getAll(range));
    } catch {
      return (await getSaude()).filter((e) => e.ts >= startISO && e.ts < endISO);
    }
  }

  async function getSaudeLatest(tipo) {
    const lista = await getSaude();
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i].tipo === tipo) return lista[i];
    return null;
  }

  async function saveSaude(reg) {
    const item = { ...reg };
    if (!item.ts) item.ts = new Date().toISOString();
    if (!item.id) item.id = `${item.tipo}|${item.ts}`;
    await gravarStore('saude', LS_SAUDE, item);
    notifyChange('saude');
    return item;
  }

  // Grava várias leituras de uma vez (sincronização). Devolve quantas eram novas.
  async function saveSaudeMuitos(regs) {
    const existentes = new Set((await getSaude()).map((x) => x.id));
    let novos = 0;
    for (const r of regs) {
      const item = { ...r };
      if (!item.ts || !item.tipo) continue;
      if (!item.id) item.id = `${item.tipo}|${item.ts}`;
      if (existentes.has(item.id)) continue;
      await gravarStore('saude', LS_SAUDE, item);
      existentes.add(item.id);
      novos++;
    }
    if (novos) notifyChange('saude');
    return novos;
  }

  async function deleteSaude(id) {
    await apagarStore('saude', LS_SAUDE, id);
    notifyChange('saude');
  }

  // Remove todos os registros de saúde de certos tipos (usado antes de regravar
  // os totais diários agregados, para não misturar com dados antigos somados).
  async function apagarSaudePorTipo(tipos) {
    const set = new Set(tipos);
    const todos = await getSaude();
    let apagou = false;
    for (const r of todos) {
      if (set.has(r.tipo)) {
        await apagarStore('saude', LS_SAUDE, r.id);
        apagou = true;
      }
    }
    if (apagou) notifyChange('saude');
  }

  // Remove só o que veio do Health Connect (preserva o manual e o do relógio).
  // Usado ao sincronizar: o HC é regravado, mas as leituras do relógio e as
  // manuais ficam — o relógio apenas complementa/atualiza os dados do Google.
  async function apagarSaudeNaoManual() {
    const todos = await getSaude();
    let apagou = false;
    for (const r of todos) {
      if (r.origem === 'healthconnect') {
        await apagarStore('saude', LS_SAUDE, r.id);
        apagou = true;
      }
    }
    if (apagou) notifyChange('saude');
  }

  /* ---- Configurações ---- */

  function getSettings() {
    const n = (k) => Number(localStorage.getItem(k) || 0) || null;
    return {
      gastoBasal: n('gastoBasal'),
      gastoDiario: n('gastoDiario'),
      metaKcal: n('metaKcal'),
      metaP: n('metaP'),
      metaC: n('metaC'),
      metaG: n('metaG'),
      altura: n('altura'),
      idade: n('idade'),
      sexo: localStorage.getItem('sexo') || null,
      refeicoesDia: n('refeicoesDia') || 4,
      metaAgua: n('metaAgua'),
      dietas: getDietas(),
      dietaAtiva: localStorage.getItem('dietaAtiva') || null,
    };
  }

  function saveSettings({
    gastoBasal, gastoDiario, metaKcal, metaP, metaC, metaG, refeicoesDia, metaAgua,
    altura, idade, sexo, dietas, dietaAtiva,
  }) {
    const set = (k, v) => {
      if (v != null) localStorage.setItem(k, String(v));
    };
    set('gastoBasal', gastoBasal);
    set('gastoDiario', gastoDiario);
    set('metaKcal', metaKcal);
    set('metaP', metaP);
    set('metaC', metaC);
    set('metaG', metaG);
    set('refeicoesDia', refeicoesDia);
    set('metaAgua', metaAgua);
    set('altura', altura);
    set('idade', idade);
    if (sexo) localStorage.setItem('sexo', sexo);
    if (Array.isArray(dietas)) localStorage.setItem('dietas', JSON.stringify(dietas));
    set('dietaAtiva', dietaAtiva);
    notifyChange('settings');
  }

  /* ---- Dietas alvo guardadas ----
     As telas todas leem metaKcal/metaP/metaC/metaG; essas quatro continuam
     sendo "a dieta que vale hoje". A lista aqui é só um armário: ativar uma
     dieta copia os números dela para as quatro chaves de sempre, então nada
     do que consome as metas precisou mudar. */

  function getDietas() {
    try {
      const lista = JSON.parse(localStorage.getItem('dietas') || '[]');
      return Array.isArray(lista) ? lista.filter((d) => d && d.id) : [];
    } catch {
      return [];
    }
  }

  // Quem já usava o app tem metas salvas e nenhuma dieta na lista. Em vez de
  // mostrar um armário vazio, a primeira abertura guarda o que já existe como
  // uma dieta ativa — ninguém perde a configuração nem precisa redigitar.
  function migrarDietaAtual() {
    if (getDietas().length) return getDietas();
    const { metaKcal, metaP, metaC, metaG } = getSettings();
    if (!metaKcal && !metaP && !metaC && !metaG) return [];
    const d = {
      id: novoId(), nome: 'Minha dieta',
      kcal: metaKcal || 0, p: metaP || 0, c: metaC || 0, g: metaG || 0,
    };
    localStorage.setItem('dietas', JSON.stringify([d]));
    localStorage.setItem('dietaAtiva', d.id);
    return [d];
  }

  // Grava uma dieta nova ou atualiza a existente pelo id. Se a que mudou é a
  // ativa, as metas em uso acompanham na hora — senão a tela mostraria um
  // número e o diário contaria outro.
  function salvarDieta(dieta) {
    const lista = getDietas();
    const d = {
      id: dieta.id || novoId(),
      nome: String(dieta.nome || '').trim() || 'Sem nome',
      kcal: Number(dieta.kcal) || 0,
      p: Number(dieta.p) || 0,
      c: Number(dieta.c) || 0,
      g: Number(dieta.g) || 0,
    };
    const i = lista.findIndex((x) => x.id === d.id);
    if (i >= 0) lista[i] = d;
    else lista.push(d);
    localStorage.setItem('dietas', JSON.stringify(lista));
    if (lista.length === 1 || localStorage.getItem('dietaAtiva') === d.id) ativarDieta(d.id);
    else notifyChange('settings');
    return d;
  }

  // Apagar a dieta ativa não pode deixar o app sem meta: outra assume. Se era
  // a última, as metas vão a zero, que é o estado de quem nunca configurou.
  function excluirDieta(id) {
    const lista = getDietas().filter((d) => d.id !== id);
    localStorage.setItem('dietas', JSON.stringify(lista));
    if (localStorage.getItem('dietaAtiva') === id) {
      if (lista.length) ativarDieta(lista[0].id);
      else {
        localStorage.removeItem('dietaAtiva');
        for (const k of ['metaKcal', 'metaP', 'metaC', 'metaG']) localStorage.removeItem(k);
        notifyChange('settings');
      }
    } else {
      notifyChange('settings');
    }
    return lista;
  }

  function ativarDieta(id) {
    const d = getDietas().find((x) => x.id === id);
    if (!d) return null;
    localStorage.setItem('dietaAtiva', d.id);
    localStorage.setItem('metaKcal', String(d.kcal || 0));
    localStorage.setItem('metaP', String(d.p || 0));
    localStorage.setItem('metaC', String(d.c || 0));
    localStorage.setItem('metaG', String(d.g || 0));
    notifyChange('settings');
    return d;
  }

  /* ---- Versão da base e atualização forçada ---- */

  const foodsInfo = () => ({
    versao: versaoCarregada ?? FOODS_VERSION,
    esperada: FOODS_VERSION,
    itens: foodsCache ? foodsCache.length : 0,
  });

  // Descarta a base guardada no aparelho e recarrega a página: resolve o caso
  // de o navegador continuar servindo uma lista de alimentos antiga do cache.
  async function refreshFoods() {
    localStorage.removeItem('foodsVersion');
    sessionStorage.removeItem('recarregouPorVersao');
    try {
      const db = await open();
      await wrap(tx(db, 'foods', 'readwrite').clear());
    } catch {
      /* sem IndexedDB: a base já vem do fetch a cada visita */
    }
    // apaga também o que o navegador tiver guardado das telas e dos scripts:
    // sem isso um HTML velho continua pedindo a versão anterior da base
    try {
      if (typeof caches !== 'undefined' && caches.keys) {
        const chaves = await caches.keys();
        await Promise.all(chaves.map((k) => caches.delete(k)));
      }
    } catch {
      /* sem Cache Storage: nada a limpar */
    }
    foodsCache = null;
    recarregarSemCache();
  }

  /* ---- Limpeza local (troca de usuário no mesmo aparelho) ---- */

  const CHAVES_CONFIG = ['gastoBasal', 'gastoDiario', 'metaKcal', 'metaP', 'metaC', 'metaG', 'refeicoesDia', 'metaAgua'];

  // Apaga registros, alimentos próprios e configurações DESTE aparelho. Usado ao
  // entrar com outra conta ou sair: os dados de quem saiu permanecem na nuvem.
  async function clearLocal() {
    try {
      const db = await open();
      await new Promise((resolve, reject) => {
        const t = db.transaction(['entries', 'custom', 'treinos', 'sessoes', 'saude'], 'readwrite');
        t.objectStore('entries').clear();
        t.objectStore('custom').clear();
        t.objectStore('treinos').clear();
        t.objectStore('sessoes').clear();
        t.objectStore('saude').clear();
        t.oncomplete = resolve;
        t.onerror = () => reject(t.error);
      });
    } catch {
      /* sem IndexedDB: só o fallback abaixo importa */
    }
    localStorage.removeItem(LS_KEY);
    localStorage.removeItem(LS_CUSTOM);
    localStorage.removeItem(LS_TREINOS);
    localStorage.removeItem(LS_SESSOES);
    localStorage.removeItem(LS_SAUDE);
    localStorage.removeItem('cestaRefeicao');
    localStorage.removeItem('sessaoEmAndamento');
    localStorage.removeItem('treinosSemeados');
    for (const k of CHAVES_CONFIG) localStorage.removeItem(k);
    foodsCache = null; // recarrega a base sem os alimentos próprios do anterior
    notifyChange('limpeza');
  }

  async function hasLocalData() {
    const [entries, custom, treinos, sessoes] = await Promise.all([
      getAllEntries(), getCustomFoods(), getTreinos(), getSessoes(),
    ]);
    return entries.length > 0 || custom.length > 0 || treinos.length > 0 || sessoes.length > 0;
  }

  /* ---- Backup (exportar/importar/sincronizar) ---- */

  async function exportBackup() {
    const [entries, custom, treinos, sessoes, saude] = await Promise.all([
      getAllEntries(), getCustomFoods(), getTreinos(), getSessoes(), getSaude(),
    ]);
    return {
      app: 'controle-de-macros',
      versao: 2,
      exportadoEm: new Date().toISOString(),
      settings: getSettings(),
      custom,
      entries,
      treinos,
      sessoes,
      saude,
    };
  }

  // Soma um backup com o que já existe: registros idênticos (mesmo instante,
  // alimento e quantidade) são ignorados, alimentos próprios atualizados por
  // id e configurações não nulas aplicadas por cima.
  async function mergeBackup(obj) {
    if (!obj || !Array.isArray(obj.entries)) {
      throw new Error('o conteúdo não parece um backup deste app');
    }
    const atuais = await getAllEntries();
    const chave = (e) => `${e.ts}|${e.nome}|${e.gramas}|${e.kcal}`;
    const vistos = new Set(atuais.map(chave));
    let novos = 0;
    for (const e of obj.entries) {
      if (!e || !e.ts || !e.nome || vistos.has(chave(e))) continue;
      const { id, ...resto } = e;
      await addEntry(resto);
      vistos.add(chave(e));
      novos++;
    }
    const customs = (Array.isArray(obj.custom) ? obj.custom : []).filter((f) => f && f.i && f.n);
    for (const f of customs) await addCustomFood(f);
    // treinos e execuções vêm com id próprio: o backup mais recente vence
    const treinos = (Array.isArray(obj.treinos) ? obj.treinos : []).filter((t) => t && t.id);
    for (const t of treinos) await gravarStore('treinos', LS_TREINOS, t);
    const sessoesVistas = new Set((await getSessoes()).map((x) => x.id));
    const sessoes = (Array.isArray(obj.sessoes) ? obj.sessoes : []).filter((x) => x && x.id);
    let sessoesNovas = 0;
    for (const x of sessoes) {
      if (sessoesVistas.has(x.id)) continue;
      await gravarStore('sessoes', LS_SESSOES, x);
      sessoesNovas++;
    }
    const saudeVista = new Set((await getSaude()).map((x) => x.id));
    const saude = (Array.isArray(obj.saude) ? obj.saude : []).filter((x) => x && x.id && x.tipo && x.ts);
    let saudeNova = 0;
    for (const x of saude) {
      if (saudeVista.has(x.id)) continue;
      await gravarStore('saude', LS_SAUDE, x);
      saudeVista.add(x.id);
      saudeNova++;
    }
    if (obj.settings) saveSettings(obj.settings);
    if (treinos.length || sessoesNovas) notifyChange('treino');
    if (saudeNova) notifyChange('saude');
    return {
      novos, repetidos: obj.entries.length - novos, customs: customs.length,
      treinos: treinos.length, sessoes: sessoesNovas, saude: saudeNova,
    };
  }

  return {
    foodsInfo,
    refreshFoods,
    onChange,
    exportBackup,
    mergeBackup,
    clearLocal,
    hasLocalData,
    ensureFoods,
    getFood,
    getCustomFoods,
    addCustomFood,
    deleteCustomFood,
    addEntry,
    updateEntry,
    deleteEntry,
    revisarLiquidos,
    pareceLiquido,
    getEntry,
    getAllEntries,
    getEntriesBetween,
    getSettings,
    saveSettings,
    getDietas,
    salvarDieta,
    excluirDieta,
    ativarDieta,
    migrarDietaAtual,
    getTreinos,
    getTreino,
    saveTreino,
    deleteTreino,
    getSessoes,
    saveSessao,
    deleteSessao,
    getSaude,
    getSaudeBetween,
    getSaudeLatest,
    saveSaude,
    saveSaudeMuitos,
    deleteSaude,
    apagarSaudePorTipo,
    apagarSaudeNaoManual,
    novoId,
  };
})();
