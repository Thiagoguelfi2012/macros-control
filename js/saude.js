/*
 * Aba Saúde.
 *
 * Dentro do app (casca Android com Health Connect): ao abrir, pede permissão e
 * lê o histórico recente. Passos, calorias e distância vêm da AGREGAÇÃO do
 * Health Connect (deduplicada entre fontes — igual ao Google Fit), não da soma
 * de registros. O resto (batimentos, pressão, SpO2, temperatura, sono) vem das
 * leituras. Fora do app: entrada manual. Em ambos os casos grava no banco local
 * e entra na sincronização da conta.
 */
(function () {
  const TIPOS = {
    batimentos: { nome: 'Batimentos', un: 'bpm', icone: '❤️', modo: 'instantaneo', dec: 0 },
    batimentos_repouso: { nome: 'Batimentos em repouso', un: 'bpm', icone: '🫀', modo: 'instantaneo', dec: 0 },
    pressao: { nome: 'Pressão arterial', un: 'mmHg', icone: '🩸', modo: 'par' },
    spo2: { nome: 'Oxigenação (SpO₂)', un: '%', icone: '🫁', modo: 'instantaneo', dec: 0 },
    passos: { nome: 'Passos', un: '', icone: '👟', modo: 'cumulativo', dec: 0 },
    calorias: { nome: 'Calorias', un: 'kcal', icone: '🔥', modo: 'cumulativo', dec: 0 },
    distancia: { nome: 'Distância', un: 'km', icone: '📏', modo: 'cumulativo', fator: 0.001, dec: 2 },
    sono: { nome: 'Sono', un: 'h', icone: '🛏️', modo: 'sessao', fator: 1 / 60, dec: 1 },
    peso: { nome: 'Peso', un: 'kg', icone: '⚖️', modo: 'media', dec: 1 }, // card mostra média de 7 dias
    temperatura: { nome: 'Temperatura', un: '°C', icone: '🌡️', modo: 'instantaneo', dec: 1 },
  };
  const ORDEM = Object.keys(TIPOS);
  const CUMULATIVOS = ORDEM.filter((t) => TIPOS[t].modo === 'cumulativo');
  const LEITURA = ORDEM.filter((t) => TIPOS[t].modo !== 'cumulativo'); // instantâneos + sessão

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  const fmtNum = (v, dec = 0) =>
    Number(v).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  // Dia no fuso LOCAL (não UTC) — senão os dias e "hoje" saem trocados.
  function diaLocal(d) {
    const x = new Date(d);
    return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  const diaDe = (ts) => diaLocal(new Date(ts));
  const dataDoDia = (diaStr) => new Date(diaStr + 'T00:00:00'); // interpreta como local
  const labelDia = (diaStr, opts) => dataDoDia(diaStr).toLocaleDateString('pt-BR', opts);

  function valorExibicao(tipo, valor, valor2) {
    const t = TIPOS[tipo];
    if (t.modo === 'par' && valor2 != null) return `${fmtNum(valor, 0)}/${fmtNum(valor2, 0)}`;
    return fmtNum(valor * (t.fator || 1), t.dec ?? 0);
  }

  function quando(ts) {
    const d = new Date(ts);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'agora há pouco';
    if (diff < 3600) return `há ${Math.round(diff / 60)} min`;
    if (diff < 86400) return `há ${Math.round(diff / 3600)} h`;
    const dias = Math.round(diff / 86400);
    if (dias < 7) return `há ${dias} d`;
    return labelDia(diaDe(ts), { day: '2-digit', month: '2-digit' });
  }

  // ---- sincronização com o Health Connect (só dentro do app) ----

  let sincronizando = false;

  async function sincronizar(dias) {
    if (sincronizando || !window.Health || !Health.naApp()) return;
    if (Health.status() !== 'available') {
      renderPainel();
      return;
    }
    sincronizando = true;
    renderPainel('Sincronizando…');
    try {
      const concedidas = await Health.pedirPermissoes();
      if (!Array.isArray(concedidas) || concedidas.length === 0) {
        sincronizando = false;
        renderPainel('Permissão não concedida no Health Connect.');
        return;
      }
      const diasJanela = dias || 90;
      const fim = new Date();
      const ini = new Date(fim.getTime() - diasJanela * 86400000);

      // instantâneos + sono: todas as fontes (vêm do relógio; leitura mais atual)
      const leituras = await Health.ler(LEITURA.join(','), ini.toISOString(), fim.toISOString(), '');
      const regs = prepararRegistros(Array.isArray(leituras) ? leituras : []);

      // cumulativos (passos, calorias, distância): agregação do Health Connect
      // terminando AGORA — deduplica entre fontes e exclui a projeção futura do
      // Google (registro datado às 23:59), batendo com o "gasto de energia hoje".
      let regsAg = [];
      if (Health.temAgregacao && Health.temAgregacao()) {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const iniDia = diaLocal(ini);
        const fimISO = fim.toISOString(); // termina agora (não no fim do dia)
        const ag = await Health.agregar(CUMULATIVOS.join(','), iniDia, fimISO, zone, '');
        if (Array.isArray(ag) && !ag.some((x) => x && x.erro)) {
          regsAg = ag
            .filter((x) => x && x.tipo && x.dia && x.valor != null)
            .map((x) => ({ tipo: x.tipo, ts: x.dia + 'T12:00:00', valor: Number(x.valor), origem: 'healthconnect', id: `${x.tipo}|${x.dia}` }));
        }
      }

      // substitui TODO o dado do Health Connect (mantém só o registrado à mão).
      if (regs.length || regsAg.length) {
        await MacroDB.apagarSaudeNaoManual();
        await MacroDB.saveSaudeMuitos(regs);
        for (const r of regsAg) await MacroDB.saveSaude(r);
      }

      localStorage.setItem('saudeUltimoSync', new Date().toISOString());
      try { await exportarTreinos(); } catch {}
      sincronizando = false;
      await render();
    } catch (e) {
      sincronizando = false;
      renderPainel('Erro ao sincronizar: ' + (e && e.message ? e.message : e));
    }
  }

  // Envia as sessões de treino finalizadas para o Health Connect (Google Fit).
  // Estima as calorias por MET × peso × horas (musculação ≈ 5 MET). clientRecordId
  // no nativo evita duplicar; marca fitExportado para não reenviar à toa.
  async function exportarTreinos() {
    if (typeof Health === 'undefined' || !Health.naApp() || !Health.temEscrita()) return;
    const EXPORT_VER = 3; // subir quando o formato do envio mudar (força reenvio 1x)
    let sessoes;
    try { sessoes = await MacroDB.getSessoes(); } catch { return; }
    const pendentes = (sessoes || []).filter(
      (s) => s && s.fimTs && !s.emAndamento && Number(s.duracaoSeg) > 0 && s.fitExportadoV !== EXPORT_VER
    );
    if (!pendentes.length) return;
    let pesoKg = 70;
    try { const p = await MacroDB.getSaudeLatest('peso'); if (p && p.valor) pesoKg = Number(p.valor); } catch {}
    // foco do treino (ex.: "P \ Del \ T") para compor o título no Google
    const focoPorTreino = {};
    try { for (const t of (await MacroDB.getTreinos()) || []) focoPorTreino[t.id] = t.foco || ''; } catch {}
    const MET = 5.0; // musculação, esforço moderado/vigoroso
    const payload = pendentes.map((s) => {
      const nome = s.treinoNome || 'Treino';
      const foco = s.treinoFoco || focoPorTreino[s.treinoId] || '';
      return {
        id: s.id,
        inicio: s.ts,
        fim: s.fimTs,
        titulo: foco ? `${nome} — ${foco}` : nome,
        kcal: Math.round((MET * pesoKg * Number(s.duracaoSeg)) / 3600),
      };
    });
    let resp;
    try { resp = await Health.escreverTreinos(payload); } catch { return; }
    if (!resp || resp.erro) return;
    for (const s of pendentes) {
      s.fitExportado = true;
      s.fitExportadoV = EXPORT_VER;
      try { await MacroDB.saveSessao(s); } catch {}
    }
  }

  // Normaliza leituras (instantâneos + sono). Reduz batimentos a 1 a cada 10 min.
  function prepararRegistros(leituras) {
    const out = [];
    const bucketHR = new Map();
    for (const r of leituras) {
      if (!r || r.erro || !r.tipo || !r.ts || r.valor == null) continue;
      if (!TIPOS[r.tipo] || TIPOS[r.tipo].modo === 'cumulativo') continue;
      if (r.tipo === 'batimentos') {
        bucketHR.set(Math.floor(new Date(r.ts).getTime() / 600000), r);
        continue;
      }
      out.push(mkReg(r));
    }
    for (const r of bucketHR.values()) out.push(mkReg(r));
    return out;
  }

  function mkReg(r) {
    const reg = { tipo: r.tipo, ts: r.ts, valor: Number(r.valor), origem: 'healthconnect' };
    if (r.valor2 != null) reg.valor2 = Number(r.valor2);
    reg.id = `${reg.tipo}|${reg.ts}`;
    return reg;
  }

  // ---- render ----

  function renderPainel(msg) {
    const box = $('#saude-painel');
    if (!box) return;
    const naApp = window.Health && Health.naApp();
    const ultimo = localStorage.getItem('saudeUltimoSync');
    const ultimoTxt = ultimo ? `Última sincronização ${quando(ultimo)}.` : '';

    if (!naApp) {
      box.innerHTML = `
        <div class="saude-info">
          <b>Modo manual.</b> Para puxar os dados do relógio automaticamente,
          abra pelo app <b>Macros Saúde</b> (Android). Aqui no navegador você pode
          registrar as medições à mão abaixo.
        </div>`;
      return;
    }
    const st = Health.status();
    if (st === 'update_required') {
      box.innerHTML = `<div class="saude-info">O Health Connect precisa ser atualizado na Play Store.</div>`;
      return;
    }
    if (st === 'unavailable') {
      box.innerHTML = `<div class="saude-info">Health Connect não disponível neste aparelho.</div>`;
      return;
    }
    box.innerHTML = `
      <div class="saude-sync">
        <button class="btn btn-primary" id="btn-sync" ${sincronizando ? 'disabled' : ''}>
          ${sincronizando ? 'Sincronizando…' : '↻ Sincronizar com o relógio'}
        </button>
        <span class="sub">${msg || ultimoTxt}</span>
      </div>`;
    const b = $('#btn-sync');
    if (b) b.onclick = () => sincronizar(90);
  }

  function renderCards(todos) {
    const grid = $('#saude-cards');
    if (!grid) return;
    grid.innerHTML = '';
    const porTipo = {};
    for (const r of todos) (porTipo[r.tipo] = porTipo[r.tipo] || []).push(r);

    const hoje = diaDe(Date.now());
    const SEMPRE = new Set(['pressao', 'spo2', 'peso']); // cards exibidos mesmo sem leitura ainda
    let algum = false;
    for (const tipo of ORDEM) {
      const lista = porTipo[tipo];
      const temDado = lista && lista.length;
      if (!temDado && !SEMPRE.has(tipo)) continue;
      const t = TIPOS[tipo];
      if (!temDado) {
        algum = true;
        const vazio = el('div', 'saude-card clicavel');
        vazio.innerHTML = `
          <div class="saude-card-top"><span class="saude-ic">${t.icone}</span>${t.nome}</div>
          <div class="saude-valor">— <span class="saude-un">${t.un}</span></div>
          <div class="saude-leg">sem leitura ›</div>`;
        vazio.onclick = () => abrirDetalhe(tipo);
        grid.appendChild(vazio);
        continue;
      }
      algum = true;
      let r = lista[lista.length - 1]; // getSaude vem ordenado por ts
      let legenda = quando(r.ts);
      // cumulativos (passos/calorias/distância): sempre o total de HOJE (0 se ainda não houver),
      // senão depois da meia-noite o card fica preso no valor de ontem.
      if (t.modo === 'cumulativo') {
        const hojeReg = lista.find((x) => diaDe(x.ts) === hoje);
        r = hojeReg || { ts: hoje + 'T12:00:00', valor: 0 };
        legenda = 'hoje';
      } else if (t.modo === 'media') {
        // card mostra a MÉDIA dos últimos 7 dias (p/ comparar média semanal)
        const corte = Date.now() - 7 * 86400000;
        const recs = lista.filter((x) => new Date(x.ts).getTime() >= corte);
        if (recs.length) {
          r = { ts: new Date().toISOString(), valor: recs.reduce((s, x) => s + Number(x.valor), 0) / recs.length };
          legenda = `média 7d · ${recs.length} leitura${recs.length > 1 ? 's' : ''}`;
        } else {
          legenda = 'último · ' + quando(r.ts);
        }
      }
      const valorTxt = valorExibicao(tipo, r.valor, r.valor2);
      const card = el('div', 'saude-card clicavel');
      card.innerHTML = `
        <div class="saude-card-top"><span class="saude-ic">${t.icone}</span>${t.nome}</div>
        <div class="saude-valor">${valorTxt} <span class="saude-un">${t.un}</span></div>
        <div class="saude-leg">${legenda} ›</div>`;
      card.onclick = () => abrirDetalhe(tipo);
      grid.appendChild(card);
    }
    if (!algum) grid.innerHTML = `<p class="sub">Nenhuma medição ainda.</p>`;
  }

  function renderHistorico(todos) {
    const sel = $('#saude-hist-tipo');
    const lista = $('#saude-hist-lista');
    if (!sel || !lista) return;
    const presentes = ORDEM.filter((t) => todos.some((r) => r.tipo === t));
    const atual = sel.value || presentes[0] || '';
    sel.innerHTML = presentes.map((t) => `<option value="${t}" ${t === atual ? 'selected' : ''}>${TIPOS[t].nome}</option>`).join('');
    sel.onchange = () => renderHistorico(todos);

    const regs = todos.filter((r) => r.tipo === atual).slice(-60).reverse();
    if (!regs.length) {
      lista.innerHTML = `<p class="sub">Sem registros.</p>`;
      return;
    }
    const cumulativo = atual && TIPOS[atual].modo === 'cumulativo';
    lista.innerHTML = '';
    for (const r of regs) {
      const linha = el('div', 'saude-linha');
      const quandoTxt = cumulativo
        ? labelDia(diaDe(r.ts), { day: '2-digit', month: '2-digit' })
        : new Date(r.ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const org = r.origem === 'manual' ? 'manual' : 'relógio';
      linha.innerHTML = `
        <span class="saude-linha-v">${valorExibicao(r.tipo, r.valor, r.valor2)} <span class="saude-un">${TIPOS[r.tipo].un}</span></span>
        <span class="saude-linha-dt">${quandoTxt} · ${org}</span>
        <button class="btn-link saude-del" data-id="${r.id}">excluir</button>`;
      lista.appendChild(linha);
    }
    lista.querySelectorAll('.saude-del').forEach((b) => {
      b.onclick = async () => {
        await MacroDB.deleteSaude(b.dataset.id);
        await render();
      };
    });
  }

  let chart;
  let chartPeso = null;
  function renderGrafico(todos) {
    const cv = $('#saude-grafico');
    if (!cv || typeof Chart === 'undefined') return;
    const porDia = {};
    for (const r of todos) if (r.tipo === 'passos') porDia[diaDe(r.ts)] = (porDia[diaDe(r.ts)] || 0) + Number(r.valor);
    const dias = [];
    for (let i = 6; i >= 0; i--) dias.push(diaLocal(new Date(Date.now() - i * 86400000)));
    const dados = dias.map((d) => porDia[d] || 0);
    const temDados = dados.some((x) => x > 0);
    const wrap = $('#saude-grafico-wrap');
    if (wrap) wrap.hidden = !temDados;
    if (!temDados) return;
    const labels = dias.map((d) => labelDia(d, { weekday: 'short' }));
    const css = getComputedStyle(document.body);
    const muted = css.getPropertyValue('--muted').trim() || '#888';
    const grid = css.getPropertyValue('--grid').trim() || '#ddd';
    const accent = css.getPropertyValue('--accent').trim() || '#3987e5';
    if (chart) chart.destroy();
    chart = new Chart(cv.getContext('2d'), {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Passos', data: dados, backgroundColor: accent, borderRadius: 4 }] },
      options: {
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: muted }, grid: { color: grid } }, y: { beginAtZero: true, ticks: { color: muted }, grid: { color: grid } } },
      },
    });
  }

  function renderGraficoPeso(todos) {
    const cv = $('#saude-grafico-peso');
    const wrap = $('#saude-grafico-peso-wrap');
    if (!cv || typeof Chart === 'undefined') return;
    // média de peso por dia nos últimos 30 dias
    const dias = [];
    for (let i = 29; i >= 0; i--) dias.push(diaLocal(new Date(Date.now() - i * 86400000)));
    const porDia = {};
    for (const r of todos) {
      if (r.tipo !== 'peso') continue;
      const d = diaDe(r.ts);
      (porDia[d] = porDia[d] || []).push(Number(r.valor));
    }
    const dados = dias.map((d) => {
      const arr = porDia[d];
      return arr && arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : null;
    });
    const temDados = dados.some((x) => x != null);
    if (wrap) wrap.hidden = !temDados;
    if (!temDados) { if (chartPeso) { chartPeso.destroy(); chartPeso = null; } return; }
    const validos = dados.filter((x) => x != null);
    const media = validos.reduce((s, x) => s + x, 0) / validos.length;
    const medEl = $('#peso-graf-media'); if (medEl) medEl.textContent = 'média ' + media.toFixed(1) + ' kg';
    const labels = dias.map((d) => labelDia(d, { day: '2-digit', month: '2-digit' }));
    const css = getComputedStyle(document.body);
    const muted = css.getPropertyValue('--muted').trim() || '#888';
    const grid = css.getPropertyValue('--grid').trim() || '#ddd';
    const accent = css.getPropertyValue('--accent').trim() || '#3987e5';
    if (chartPeso) chartPeso.destroy();
    chartPeso = new Chart(cv.getContext('2d'), {
      type: 'line',
      data: { labels, datasets: [{ label: 'Peso', data: dados, borderColor: accent, backgroundColor: 'transparent', tension: 0.3, spanGaps: true, pointRadius: 2 }] },
      options: {
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: muted, maxTicksLimit: 8 }, grid: { color: grid } }, y: { ticks: { color: muted }, grid: { color: grid } } },
      },
    });
  }

  // TDEE real: cruza a tendência de peso (balança) com a ingestão registrada.
  // TDEE = média ingerida − variação de peso (1 kg ≈ 7700 kcal). Mostra o gasto
  // médio do Google ao lado como base de comparação.
  async function renderTDEE(todos) {
    const wrap = $('#saude-tdee-wrap');
    if (!wrap) return;
    const JAN = 14;
    const agora = Date.now();
    const iniMs = agora - JAN * 86400000;
    const hoje = diaDe(new Date(agora).toISOString());

    // ingestão por dia (exclui hoje, que é parcial)
    const intakePorDia = {};
    try {
      const entries = await MacroDB.getEntriesBetween(new Date(iniMs).toISOString(), new Date(agora).toISOString());
      for (const e of entries) {
        const d = diaDe(e.ts);
        if (d === hoje) continue;
        intakePorDia[d] = (intakePorDia[d] || 0) + (Number(e.kcal) || 0);
      }
    } catch {}
    const diasIntake = Object.keys(intakePorDia);
    const avgIntake = diasIntake.length ? diasIntake.reduce((s, d) => s + intakePorDia[d], 0) / diasIntake.length : null;

    // peso: média diária -> regressão linear (kg/dia)
    const pesoPorDia = {};
    for (const r of todos) {
      if (r.tipo !== 'peso') continue;
      if (new Date(r.ts).getTime() < iniMs) continue;
      const d = diaDe(r.ts);
      (pesoPorDia[d] = pesoPorDia[d] || []).push(Number(r.valor));
    }
    const pts = Object.keys(pesoPorDia)
      .map((d) => ({
        x: Math.round((new Date(d + 'T12:00:00').getTime() - iniMs) / 86400000),
        y: pesoPorDia[d].reduce((s, v) => s + v, 0) / pesoPorDia[d].length,
      }))
      .sort((a, b) => a.x - b.x);
    let slope = null; // kg/dia
    let slopeConfiavel = false;
    if (pts.length >= 4 && pts[pts.length - 1].x - pts[0].x >= 10) {
      const n = pts.length;
      const mx = pts.reduce((s, p) => s + p.x, 0) / n;
      const my = pts.reduce((s, p) => s + p.y, 0) / n;
      let num = 0, den = 0;
      for (const p of pts) { num += (p.x - mx) * (p.y - my); den += (p.x - mx) ** 2; }
      const sRaw = den ? num / den : 0;
      // só confia na tendência se ela for maior que o ruído das pesagens
      // (erro-padrão do coeficiente). Senão o peso oscila e cria tendência falsa.
      const sse = pts.reduce((s, p) => s + (p.y - (my + sRaw * (p.x - mx))) ** 2, 0);
      const se = n > 2 && den > 0 ? Math.sqrt(sse / (n - 2) / den) : Infinity;
      slopeConfiavel = Math.abs(sRaw) > 2 * se;
      slope = slopeConfiavel ? sRaw : 0; // ruído → trata como estável
    }

    // Google: gasto total médio/dia (exclui hoje)
    const calPorDia = {};
    for (const r of todos) {
      if (r.tipo !== 'calorias') continue;
      if (new Date(r.ts).getTime() < iniMs) continue;
      const d = diaDe(r.ts);
      if (d === hoje) continue;
      calPorDia[d] = Number(r.valor);
    }
    const diasCal = Object.keys(calPorDia);
    const googleAvg = diasCal.length ? diasCal.reduce((s, d) => s + calPorDia[d], 0) / diasCal.length : null;

    // contribuição dos treinos registrados (kcal/dia médio no período) — MET×peso×horas
    const MET_TREINO = 5.0;
    const pesosAll = todos.filter((r) => r.tipo === 'peso');
    const pesoRef = pesosAll.length
      ? Number(pesosAll.reduce((a, b) => (new Date(a.ts) > new Date(b.ts) ? a : b)).valor)
      : 70;
    let treinoKcalDia = 0;
    try {
      const sessoes = await MacroDB.getSessoes();
      let somaK = 0;
      for (const s of sessoes || []) {
        if (!s || !s.fimTs || s.emAndamento || !(Number(s.duracaoSeg) > 0)) continue;
        if (new Date(s.ts).getTime() < iniMs || diaDe(s.ts) === hoje) continue;
        somaK += MET_TREINO * pesoRef * (Number(s.duracaoSeg) / 3600);
      }
      treinoKcalDia = somaK / JAN;
    } catch {}
    const temTreino = treinoKcalDia > 5;

    // TDEE pela balança (já inclui os treinos, pois eles afetam a variação de peso)
    let tdeeBal = null;
    if (avgIntake != null && diasIntake.length >= 7 && slope != null) tdeeBal = avgIntake - slope * 7700;

    // passos: média diária (últimos dias; exclui hoje e dias sem registro)
    const passosPorDia = {};
    for (const r of todos) {
      if (r.tipo !== 'passos') continue;
      if (new Date(r.ts).getTime() < iniMs) continue;
      const d = diaDe(r.ts);
      if (d === hoje) continue;
      passosPorDia[d] = Number(r.valor);
    }
    const diasPassos = Object.keys(passosPorDia);
    const avgPassos = diasPassos.length ? diasPassos.reduce((s, d) => s + passosPorDia[d], 0) / diasPassos.length : null;

    // TDEE pela fórmula: basal (Mifflin-St Jeor) + passos + treinos + efeito
    // térmico da comida. Os passos entram SÓ aqui — nunca somados por cima do
    // Google ou da balança, que já os incluem (Google conta os passos no gasto
    // ativo; a balança capta tudo via variação de peso). Serve de base quando
    // faltam Google e balança, e de linha de comparação quando elas existem.
    // Perfil (altura/idade/sexo) vem dos Ajustes e sincroniza com a conta.
    let tdeeForm = null, bmr = null, passosKcalDia = 0, tefDia = 0;
    try {
      const cfg = MacroDB.getSettings ? MacroDB.getSettings() : null;
      if (cfg && cfg.altura > 0 && cfg.idade > 0 && cfg.sexo) {
        bmr = 10 * pesoRef + 6.25 * cfg.altura - 5 * cfg.idade + (cfg.sexo === 'M' ? 5 : -161);
        passosKcalDia = (avgPassos || 0) * 0.04 * (pesoRef / 70); // ~0,04 kcal/passo, escalado pelo peso
        tefDia = avgIntake != null ? 0.1 * avgIntake : 0; // efeito térmico ≈ 10% do que come
        tdeeForm = bmr + passosKcalDia + treinoKcalDia + tefDia;
      }
    } catch {}

    wrap.hidden = !(tdeeBal != null || googleAvg != null || tdeeForm != null);
    const elVal = $('#tdee-valor'), elSub = $('#tdee-sub'), elDet = $('#tdee-detalhe');
    const nf = (v) => Math.round(v).toLocaleString('pt-BR');
    const kg = (v) => (v >= 0 ? '+' : '') + v.toFixed(2).replace('.', ',');
    // linha de comparação com a fórmula (quando ela não é o número principal)
    const linhaForm = tdeeForm != null ? `<br>Fórmula (basal + passos + treinos): <b>${nf(tdeeForm)}</b> kcal/dia.` : '';
    if (tdeeBal != null) {
      elVal.textContent = nf(tdeeBal);
      elSub.textContent = `pela balança · últimos ${JAN} dias`;
      const tend = slopeConfiavel ? `peso ${kg(slope * 7)} kg/sem` : 'peso estável (sem tendência clara ainda)';
      elDet.innerHTML =
        `Comendo ~<b>${nf(avgIntake)}</b> kcal/dia e com ${tend}.` +
        (temTreino ? ` Já inclui seus treinos (~<b>${nf(treinoKcalDia)}</b> kcal/dia).` : '') +
        (googleAvg != null ? `<br>Google (média, mesmo período): <b>${nf(googleAvg)}</b> kcal/dia.` : '') +
        linhaForm;
    } else if (googleAvg != null) {
      // sem dados p/ a balança: base do Google + treinos (o Google subconta a musculação)
      const base = googleAvg + treinoKcalDia;
      elVal.textContent = nf(base);
      elSub.textContent = temTreino ? `base Google + treinos · ${JAN} dias` : `base do Google · média ${JAN} dias`;
      const falta = [];
      if (diasIntake.length < 7) falta.push('registrar comida');
      if (slope == null) falta.push('pesar');
      elDet.innerHTML =
        (temTreino ? `Google <b>${nf(googleAvg)}</b> + treinos ~<b>${nf(treinoKcalDia)}</b>/dia.` : `Google <b>${nf(googleAvg)}</b> kcal/dia.`) +
        linhaForm +
        (falta.length ? `<br>Para calibrar pela balança (mais preciso), ${falta.join(' e ')} por ~2 semanas.` : '');
    } else if (tdeeForm != null) {
      // nem Google nem balança: estimativa pela fórmula, onde os passos entram
      elVal.textContent = nf(tdeeForm);
      elSub.textContent = 'fórmula · basal + passos + treinos';
      elDet.innerHTML =
        `Basal <b>${nf(bmr)}</b> + passos ~<b>${nf(passosKcalDia)}</b>/dia (média ${nf(avgPassos || 0)} passos)` +
        (temTreino ? ` + treinos ~<b>${nf(treinoKcalDia)}</b>/dia` : '') +
        (tefDia ? ` + digestão ~<b>${nf(tefDia)}</b>` : '') +
        `.<br>Estimativa enquanto faltam Google e balança. Pesando todo dia e registrando a comida, o card passa a usar a balança (mais preciso).`;
    }
  }

  async function render() {
    const todos = await MacroDB.getSaude();
    renderPainel();
    renderCards(todos);
    renderHistorico(todos);
    renderGrafico(todos);
    renderGraficoPeso(todos);
    renderTDEE(todos);
  }

  // ---- detalhe de uma métrica (ao tocar num card) ----

  let tipoDet = null;
  let periodoDet = 30;
  let offsetDias = 0; // quantos dias atrás a janela está deslocada (0 = até agora)
  let chartDet = null;

  function abrirDetalhe(tipo) {
    tipoDet = tipo;
    offsetDias = 0;
    const back = $('#saude-det');
    if (!back) return;
    const t = TIPOS[tipo];
    $('#det-titulo').innerHTML = `<span class="saude-ic">${t.icone}</span> ${t.nome}`;
    back.hidden = false;
    document.body.style.overflow = 'hidden';
    renderDetalhe();
  }

  function fecharDetalhe() {
    const back = $('#saude-det');
    if (back) back.hidden = true;
    document.body.style.overflow = '';
    if (chartDet) {
      chartDet.destroy();
      chartDet = null;
    }
  }

  // Média móvel só para o DESENHO da linha (suaviza picos/vales). Mantém o mesmo
  // número de pontos; os valores reais ficam em rawVals (tooltip) e nas stats.
  function suavizar(arr, janela = 7) {
    const k = Math.floor(janela / 2);
    const out = new Array(arr.length);
    for (let i = 0; i < arr.length; i++) {
      let s = 0;
      let n = 0;
      for (let j = Math.max(0, i - k); j <= Math.min(arr.length - 1, i + k); j++) {
        if (arr[j] == null || !isFinite(arr[j])) continue;
        s += arr[j];
        n++;
      }
      out[i] = n ? s / n : arr[i];
    }
    return out;
  }

  async function renderDetalhe() {
    const tipo = tipoDet;
    if (!tipo) return;
    const t = TIPOS[tipo];
    const f = t.fator || 1;
    const dec = t.dec ?? 0;

    const fimJanela = new Date(Date.now() - offsetDias * 86400000);
    const iniJanela = new Date(fimJanela.getTime() - periodoDet * 86400000);
    const todos = await MacroDB.getSaude();
    const regs = todos.filter((r) => {
      const d = new Date(r.ts);
      return r.tipo === tipo && d >= iniJanela && d <= fimJanela;
    });

    // rótulo do intervalo + estado das setas
    const rangeEl = $('#det-range');
    if (rangeEl) {
      rangeEl.textContent = periodoDet <= 1
        ? labelDia(diaLocal(fimJanela), { day: '2-digit', month: '2-digit' }) + (offsetDias === 0 ? ' (hoje)' : '')
        : `${labelDia(diaLocal(iniJanela), { day: '2-digit', month: '2-digit' })} – ${labelDia(diaLocal(fimJanela), { day: '2-digit', month: '2-digit' })}`;
    }
    const proxBtn = $('#det-prox');
    if (proxBtn) proxBtn.disabled = offsetDias <= 0;

    const css = getComputedStyle(document.body);
    const muted = css.getPropertyValue('--muted').trim() || '#888';
    const grid = css.getPropertyValue('--grid').trim() || '#ddd';
    const accent = css.getPropertyValue('--accent').trim() || '#3987e5';
    const comumX = { ticks: { color: muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 }, grid: { color: grid } };
    const comumY = { ticks: { color: muted }, grid: { color: grid } };
    const interaction = { mode: 'index', intersect: false };
    const tooltip = {
      enabled: true,
      callbacks: {
        // mostra o valor REAL do ponto (não o suavizado)
        label: (item) => {
          const nome = item.dataset.label ? item.dataset.label + ': ' : '';
          const raw = item.dataset.rawVals ? item.dataset.rawVals[item.dataIndex] : item.parsed.y;
          return `${nome}${fmtNum(raw, dec)} ${t.un}`.trim();
        },
      },
    };

    const statsEl = $('#det-stats');
    if (!regs.length) {
      if (statsEl) statsEl.textContent = 'Sem dados neste período.';
      if (chartDet) { chartDet.destroy(); chartDet = null; }
      return;
    }

    const barras = t.modo === 'cumulativo' || t.modo === 'sessao';
    let cfg;
    if (barras) {
      const porDia = {};
      for (const r of regs) porDia[diaDe(r.ts)] = (porDia[diaDe(r.ts)] || 0) + Number(r.valor);
      const dias = [];
      const nDias = Math.max(1, periodoDet);
      for (let i = nDias - 1; i >= 0; i--) dias.push(diaLocal(new Date(fimJanela.getTime() - i * 86400000)));
      const dados = dias.map((d) => (porDia[d] || 0) * f);
      const labels = dias.map((d) => labelDia(d, { day: '2-digit', month: '2-digit' }));
      cfg = {
        type: 'bar',
        data: { labels, datasets: [{ data: dados, backgroundColor: accent, borderRadius: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, interaction, plugins: { legend: { display: false }, tooltip }, scales: { x: comumX, y: { beginAtZero: true, ...comumY } } },
      };
      const diasComDado = dias.filter((d) => porDia[d] != null);
      const total = dados.reduce((a, b) => a + b, 0);
      const media = total / (diasComDado.length || 1);
      statsEl.innerHTML = `média/dia <b>${fmtNum(media, dec)}</b> · total <b>${fmtNum(total, dec)}</b> ${t.un} · ${diasComDado.length} dia(s)`;
    } else {
      const pts = regs.slice().sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
      const labels = pts.map((r) => {
        const d = new Date(r.ts);
        return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      });
      const ponto = pts.length > 40 ? 0 : 2;
      if (t.modo === 'par') {
        const sys = pts.map((r) => Number(r.valor));
        const dia = pts.map((r) => (r.valor2 != null ? Number(r.valor2) : null));
        cfg = {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'Sistólica', data: sys, rawVals: sys, borderColor: accent, backgroundColor: accent, tension: 0.3, pointRadius: ponto, pointHitRadius: 10 },
              { label: 'Diastólica', data: dia, rawVals: dia, borderColor: '#e06666', backgroundColor: '#e06666', tension: 0.3, pointRadius: ponto, pointHitRadius: 10 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, interaction, plugins: { legend: { labels: { color: muted } }, tooltip }, scales: { x: comumX, y: comumY } },
        };
        const ult = pts[pts.length - 1];
        const avgS = Math.round(sys.reduce((a, b) => a + b, 0) / sys.length);
        statsEl.innerHTML = `última <b>${fmtNum(ult.valor, 0)}/${fmtNum(ult.valor2, 0)}</b> · média sist. <b>${avgS}</b> ${t.un}`;
      } else {
        const vals = pts.map((r) => Number(r.valor) * f);
        // plota os valores REAIS na posição certa — sem média móvel, que
        // deslocava o ponto do próprio rótulo (um 70,7 aparecia embaixo de um
        // 69,1). O tension só arredonda a curva, sem mover os pontos.
        cfg = {
          type: 'line',
          data: { labels, datasets: [{ data: vals, rawVals: vals, borderColor: accent, backgroundColor: accent, tension: 0.3, pointRadius: ponto, pointHitRadius: 10 }] },
          options: { responsive: true, maintainAspectRatio: false, interaction, plugins: { legend: { display: false }, tooltip }, scales: { x: comumX, y: comumY } },
        };
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        statsEl.innerHTML = `mín <b>${fmtNum(min, dec)}</b> · méd <b>${fmtNum(avg, dec)}</b> · máx <b>${fmtNum(max, dec)}</b> ${t.un}`;
      }
    }
    if (chartDet) chartDet.destroy();
    chartDet = new Chart($('#det-grafico').getContext('2d'), cfg);
  }

  function montarDetalhe() {
    const back = $('#saude-det');
    if (!back) return;
    const fechar = $('#det-fechar');
    if (fechar) fechar.onclick = fecharDetalhe;
    back.onclick = (e) => { if (e.target === back) fecharDetalhe(); };
    const pers = $('#det-periodos');
    if (pers)
      pers.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          periodoDet = Number(b.dataset.d);
          offsetDias = 0;
          pers.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
          renderDetalhe();
        };
      });
    const ant = $('#det-ant');
    const prox = $('#det-prox');
    if (ant) ant.onclick = () => { offsetDias += periodoDet; renderDetalhe(); };
    if (prox) prox.onclick = () => { offsetDias = Math.max(0, offsetDias - periodoDet); renderDetalhe(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !back.hidden) fecharDetalhe(); });
  }

  // ---- entrada manual ----

  function montarFormManual() {
    const selT = $('#man-tipo');
    if (!selT) return;
    selT.innerHTML = ORDEM.map((t) => `<option value="${t}">${TIPOS[t].nome}</option>`).join('');
    const dt = $('#man-data');
    if (dt) {
      const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
      dt.value = agora.toISOString().slice(0, 16);
    }
    const ajustar = () => {
      const par = TIPOS[selT.value] && TIPOS[selT.value].modo === 'par';
      const campo2 = $('#man-valor2-campo');
      if (campo2) campo2.hidden = !par;
      const un = $('#man-un');
      if (un) un.textContent = TIPOS[selT.value] ? TIPOS[selT.value].un : '';
    };
    selT.onchange = ajustar;
    ajustar();

    const btn = $('#man-salvar');
    if (btn)
      btn.onclick = async () => {
        const tipo = selT.value;
        const v = parseFloat(($('#man-valor').value || '').replace(',', '.'));
        if (!isFinite(v)) {
          $('#man-valor').focus();
          return;
        }
        const reg = { tipo, valor: v, origem: 'manual' };
        if (TIPOS[tipo].modo === 'par') {
          const v2 = parseFloat(($('#man-valor2').value || '').replace(',', '.'));
          if (isFinite(v2)) reg.valor2 = v2;
        }
        const dtv = $('#man-data').value;
        reg.ts = dtv ? new Date(dtv).toISOString() : new Date().toISOString();
        if (tipo === 'distancia') reg.valor = v / 0.001; // km → m
        if (tipo === 'sono') reg.valor = v * 60; // h → min
        await MacroDB.saveSaude(reg);
        $('#man-valor').value = '';
        if ($('#man-valor2')) $('#man-valor2').value = '';
        await render();
      };
  }

  // ---- registrar peso rápido (botão flutuante) ----
  // Grava como origem:'manual' — sobrevive à sincronização do Health Connect
  // (apagarSaudeNaoManual preserva o manual) e acompanha a conta em qualquer
  // celular. O histórico de peso deixa de depender do Google Fit/Health Connect.
  function montarPesoDialog() {
    const fab = $('#fab-peso');
    const dlg = $('#peso-dialog');
    if (!fab || !dlg) return;
    const inpV = $('#peso-dlg-valor');
    const inpD = $('#peso-dlg-data');
    const abrir = async () => {
      // pré-preenche com o último peso conhecido e a hora atual
      try {
        const p = await MacroDB.getSaudeLatest('peso');
        inpV.value = p && p.valor != null ? String(Number(p.valor)).replace('.', ',') : '';
      } catch { inpV.value = ''; }
      const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
      inpD.value = agora.toISOString().slice(0, 16);
      dlg.hidden = false;
      setTimeout(() => { inpV.focus(); inpV.select(); }, 50);
    };
    const fechar = () => { dlg.hidden = true; };
    const salvar = async () => {
      const v = parseFloat((inpV.value || '').replace(',', '.'));
      if (!isFinite(v) || v <= 0) { inpV.focus(); return; }
      const dtv = inpD.value;
      const reg = {
        tipo: 'peso',
        valor: v,
        origem: 'manual',
        ts: dtv ? new Date(dtv).toISOString() : new Date().toISOString(),
      };
      await MacroDB.saveSaude(reg);
      fechar();
      await render();
    };
    fab.onclick = abrir;
    $('#peso-dlg-fechar').onclick = fechar;
    $('#peso-dlg-cancelar').onclick = fechar;
    $('#peso-dlg-salvar').onclick = salvar;
    dlg.addEventListener('click', (e) => { if (e.target === dlg) fechar(); });
    inpV.addEventListener('keydown', (e) => { if (e.key === 'Enter') salvar(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) fechar(); });
  }

  // ---- backfill único do histórico de peso (do Google Fit, trocando de celular) ----
  // Roda 1x por aparelho (flag no localStorage). Grava como manual, então
  // sobrevive à sincronização do Health Connect e segue a conta. Idempotente:
  // o id é peso|<ts>, então reinstalar/limpar a flag não duplica.
  async function seedPeso() {
    const FLAG = 'pesoBackfill_v1';
    try { if (localStorage.getItem(FLAG)) return; } catch {}
    // data/hora local (America/Sao_Paulo, -03:00) e peso em kg
    const historico = [
      ['2026-12-05T21:38:00-03:00', 70.0],
      ['2026-12-06T08:32:00-03:00', 70.7],
      ['2026-12-07T09:14:00-03:00', 70.7],
      ['2026-12-10T08:05:00-03:00', 70.5],
      ['2026-12-11T08:56:00-03:00', 70.8],
      ['2026-12-12T11:06:00-03:00', 71.5],
      ['2026-12-13T08:42:00-03:00', 71.2],
      ['2026-12-14T09:01:00-03:00', 70.9],
    ];
    const regs = historico.map(([iso, kg]) => {
      const ts = new Date(iso).toISOString();
      return { tipo: 'peso', valor: kg, origem: 'manual', ts, id: `peso|${ts}` };
    });
    try {
      await MacroDB.saveSaudeMuitos(regs);
      localStorage.setItem(FLAG, '1');
      await render();
    } catch {}
  }

  // ---- backfill único do histórico de passos (do Google Fit, troca de celular) ----
  // Mesmo esquema do peso: roda 1x por aparelho, grava como manual (sobrevive à
  // sincronização do Health Connect e segue a conta), idempotente pelo id.
  // Os dias sem rastreio no Google (0 passos) ficam de fora de propósito — eram
  // "sem registro", não "zero passos", e sujariam a média do TDEE.
  async function seedPassos() {
    const FLAG = 'passosBackfill_v1';
    try { if (localStorage.getItem(FLAG)) return; } catch {}
    const hist = [
      ['2026-12-05', 389], ['2026-12-06', 4292], ['2026-12-07', 873],
      ['2026-12-08', 2612], ['2026-12-09', 2872], ['2026-12-10', 2795],
      ['2026-12-11', 3264], ['2026-12-12', 5507], ['2026-12-13', 2450],
      ['2026-12-14', 3106],
    ];
    const regs = hist.map(([dia, passos]) => ({
      tipo: 'passos', valor: passos, origem: 'manual',
      ts: dia + 'T12:00:00', id: `passos|${dia}`,
    }));
    try {
      await MacroDB.saveSaudeMuitos(regs);
      localStorage.setItem(FLAG, '1');
      await render();
    } catch {}
  }

  function init() {
    if (typeof MacroDB === 'undefined') return;
    window.__saudeRender = render;
    window.__saudeSync = sincronizar; // usado pelo "Atualizar do relógio" (ble.js)
    montarFormManual();
    montarPesoDialog();
    seedPeso();
    seedPassos();
    montarDetalhe();
    render();
    if (window.Health && Health.naApp() && Health.status() === 'available') {
      sincronizar(90);
    }
    if (MacroDB.onChange) MacroDB.onChange((tipo) => { if (tipo === 'saude' || tipo === 'limpeza') render(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
