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
    temperatura: { nome: 'Temperatura', un: '°C', icone: '🌡️', modo: 'instantaneo', dec: 1 },
  };
  const ORDEM = Object.keys(TIPOS);
  const CUMULATIVOS = ORDEM.filter((t) => TIPOS[t].modo === 'cumulativo');
  const LEITURA = ORDEM.filter((t) => TIPOS[t].modo !== 'cumulativo'); // instantâneos + sessão

  // Fonte dos dados (qual app do Health Connect usar). 'auto' = tudo menos o
  // Google (fica só o relógio), 'todas' = soma tudo, ou um pacote específico.
  const FONTE_KEY = 'saudeFonte';
  const NOMES_FONTE = {
    'com.google.android.apps.fitness': 'Google Fit',
    'com.google.android.gms': 'Google',
  };
  let fontesDisp = [];
  try {
    fontesDisp = JSON.parse(localStorage.getItem('saudeFontesDisp') || '[]');
  } catch {
    fontesDisp = [];
  }
  const getFonte = () => localStorage.getItem(FONTE_KEY) || 'google';
  const nomeFonte = (p) => NOMES_FONTE[p] || p;
  function origensEfetivas() {
    const pref = getFonte();
    if (pref === 'todas') return []; // tudo (sem filtro)
    if (pref === 'google') return fontesDisp.filter((p) => p.startsWith('com.google.'));
    if (pref === 'auto') return fontesDisp.filter((p) => !p.startsWith('com.google.')); // relógio
    return [pref]; // pacote específico
  }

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

      // descobre as fontes disponíveis (apps que gravam no Health Connect)
      if (Health.temFontes && Health.temFontes()) {
        try {
          const iniFontes = new Date(fim.getTime() - 3 * 86400000).toISOString(); // janela curta
          const fs = await Health.fontes(ORDEM.join(','), iniFontes, fim.toISOString());
          if (Array.isArray(fs)) {
            fontesDisp = fs.filter((x) => typeof x === 'string');
            localStorage.setItem('saudeFontesDisp', JSON.stringify(fontesDisp));
          }
        } catch {
          /* segue sem a lista */
        }
      }
      const origensCsv = origensEfetivas().join(',');

      // lê tudo da fonte escolhida ANTES de mexer no banco
      const leituras = await Health.ler(LEITURA.join(','), ini.toISOString(), fim.toISOString(), origensCsv);
      const regs = prepararRegistros(Array.isArray(leituras) ? leituras : []);

      let regsAg = [];
      if (Health.temAgregacao && Health.temAgregacao()) {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const iniDia = diaLocal(ini);
        const fimDia = diaLocal(new Date(Date.now() + 86400000)); // amanhã (fim exclusivo)
        const ag = await Health.agregar(CUMULATIVOS.join(','), iniDia, fimDia, zone, origensCsv);
        if (Array.isArray(ag) && !ag.some((x) => x && x.erro)) {
          regsAg = ag
            .filter((x) => x && x.tipo && x.dia && x.valor != null)
            .map((x) => ({ tipo: x.tipo, ts: x.dia + 'T12:00:00', valor: Number(x.valor), origem: 'healthconnect', id: `${x.tipo}|${x.dia}` }));
        }
      }

      // a fonte escolhida é a verdade: substitui TODO o dado do Health Connect
      // (mantém só o registrado à mão), então os cards refletem a fonte.
      if (regs.length || regsAg.length) {
        await MacroDB.apagarSaudeNaoManual();
        await MacroDB.saveSaudeMuitos(regs);
        for (const r of regsAg) await MacroDB.saveSaude(r);
      }

      localStorage.setItem('saudeUltimoSync', new Date().toISOString());
      sincronizando = false;
      await render();
    } catch (e) {
      sincronizando = false;
      renderPainel('Erro ao sincronizar: ' + (e && e.message ? e.message : e));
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

  // Filtro de fonte no topo da aba (só dentro do app, com suporte a fontes).
  function renderFonte() {
    const bar = $('#saude-fonte-bar');
    if (!bar) return;
    if (!(window.Health && Health.naApp() && Health.temFontes && Health.temFontes())) {
      bar.innerHTML = '';
      return;
    }
    const extras = fontesDisp.filter((p) => !p.startsWith('com.google.'));
    const opts = [
      `<option value="google">Google Fit</option>`,
      `<option value="auto">Relógio (QWatch Pro)</option>`,
      `<option value="todas">Todas as fontes</option>`,
      ...extras.map((p) => `<option value="${p}">${nomeFonte(p)}</option>`),
    ].join('');
    bar.innerHTML = `<label class="saude-fonte">Fonte dos dados <select id="sel-fonte">${opts}</select></label>`;
    const sf = $('#sel-fonte');
    sf.value = getFonte();
    if (!sf.value) sf.value = 'google';
    sf.onchange = () => {
      localStorage.setItem(FONTE_KEY, sf.value);
      sincronizar(90);
    };
  }

  function renderCards(todos) {
    const grid = $('#saude-cards');
    if (!grid) return;
    grid.innerHTML = '';
    const porTipo = {};
    for (const r of todos) (porTipo[r.tipo] = porTipo[r.tipo] || []).push(r);

    const hoje = diaDe(Date.now());
    let algum = false;
    for (const tipo of ORDEM) {
      const lista = porTipo[tipo];
      if (!lista || !lista.length) continue;
      algum = true;
      const t = TIPOS[tipo];
      const r = lista[lista.length - 1]; // getSaude vem ordenado por ts
      const valorTxt = valorExibicao(tipo, r.valor, r.valor2);
      const legenda = t.modo === 'cumulativo' ? (diaDe(r.ts) === hoje ? 'hoje' : labelDia(diaDe(r.ts), { day: '2-digit', month: '2-digit' })) : quando(r.ts);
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

  async function render() {
    const todos = await MacroDB.getSaude();
    renderFonte();
    renderPainel();
    renderCards(todos);
    renderHistorico(todos);
    renderGrafico(todos);
  }

  // ---- detalhe de uma métrica (ao tocar num card) ----

  let tipoDet = null;
  let periodoDet = 30;
  let chartDet = null;

  function abrirDetalhe(tipo) {
    tipoDet = tipo;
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

  async function renderDetalhe() {
    const tipo = tipoDet;
    if (!tipo) return;
    const t = TIPOS[tipo];
    const f = t.fator || 1;
    const dec = t.dec ?? 0;
    const ini = new Date(Date.now() - periodoDet * 86400000);
    const todos = await MacroDB.getSaude();
    const regs = todos.filter((r) => r.tipo === tipo && new Date(r.ts) >= ini);

    const css = getComputedStyle(document.body);
    const muted = css.getPropertyValue('--muted').trim() || '#888';
    const grid = css.getPropertyValue('--grid').trim() || '#ddd';
    const accent = css.getPropertyValue('--accent').trim() || '#3987e5';
    const comumX = { ticks: { color: muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 }, grid: { color: grid } };
    const comumY = { ticks: { color: muted }, grid: { color: grid } };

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
      for (let i = periodoDet - 1; i >= 0; i--) dias.push(diaLocal(new Date(Date.now() - i * 86400000)));
      const dados = dias.map((d) => (porDia[d] || 0) * f);
      const labels = dias.map((d) => labelDia(d, { day: '2-digit', month: '2-digit' }));
      cfg = {
        type: 'bar',
        data: { labels, datasets: [{ data: dados, backgroundColor: accent, borderRadius: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: comumX, y: { beginAtZero: true, ...comumY } } },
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
              { label: 'Sistólica', data: sys, borderColor: accent, backgroundColor: accent, tension: 0.3, pointRadius: ponto },
              { label: 'Diastólica', data: dia, borderColor: '#e06666', backgroundColor: '#e06666', tension: 0.3, pointRadius: ponto },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: muted } } }, scales: { x: comumX, y: comumY } },
        };
        const ult = pts[pts.length - 1];
        const avgS = Math.round(sys.reduce((a, b) => a + b, 0) / sys.length);
        statsEl.innerHTML = `última <b>${fmtNum(ult.valor, 0)}/${fmtNum(ult.valor2, 0)}</b> · média sist. <b>${avgS}</b> ${t.un}`;
      } else {
        const vals = pts.map((r) => Number(r.valor) * f);
        cfg = {
          type: 'line',
          data: { labels, datasets: [{ data: vals, borderColor: accent, backgroundColor: accent, tension: 0.3, pointRadius: ponto }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: comumX, y: comumY } },
        };
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        statsEl.innerHTML = `mín <b>${fmtNum(min, dec)}</b> · méd <b>${fmtNum(avg, dec)}</b> · máx <b>${fmtNum(max, dec)}</b> ${t.un}`;
      }
    }
    if (chartDet) chartDet.destroy();
    chartDet = new Chart($('#det-grafico').getContext('2d'), cfg);

    // Diagnóstico: total de HOJE por fonte + combinado (só cumulativos, no app).
    if (t.modo === 'cumulativo' && window.Health && Health.naApp() && Health.temFontes && Health.temFontes()) {
      try {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const hojeD = diaLocal(new Date());
        const amanha = diaLocal(new Date(Date.now() + 86400000));
        const hojeIni = new Date(hojeD + 'T00:00:00').toISOString();
        const agoraISO = new Date().toISOString();
        const totalFonte = async (p) => {
          const a = await Health.agregar(tipo, hojeD, amanha, zone, p);
          return (Array.isArray(a) ? a : [])
            .filter((x) => x && x.tipo === tipo && x.valor != null)
            .reduce((s, x) => s + Number(x.valor), 0);
        };
        const fs = await Health.fontes(tipo, hojeIni, agoraISO);
        const linhas = [];
        if (Array.isArray(fs)) {
          for (const p of fs) linhas.push(`${nomeFonte(p)}: ${fmtNum((await totalFonte(p)) * f, dec)}`);
        }
        const todas = await totalFonte('');
        let txt = `<div style="margin-top:8px;opacity:.85">Hoje — todas as fontes: <b>${fmtNum(todas * f, dec)}</b> ${t.un}`;
        txt += linhas.length ? `<br>por fonte: ${linhas.join(' · ')}` : `<br>(nenhuma fonte reportada p/ este tipo hoje)`;
        txt += `</div>`;
        if (tipoDet === tipo) statsEl.innerHTML += txt;
      } catch (e) {
        if (tipoDet === tipo) statsEl.innerHTML += `<div style="margin-top:8px;opacity:.6">diagnóstico falhou: ${(e && e.message) || e}</div>`;
      }
    }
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
          pers.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
          renderDetalhe();
        };
      });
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

  function init() {
    if (typeof MacroDB === 'undefined') return;
    montarFormManual();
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
