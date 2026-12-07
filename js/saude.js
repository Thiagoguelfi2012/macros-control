/*
 * Aba Saúde.
 *
 * Dentro do app (casca Android com Health Connect): ao abrir, pede permissão e
 * lê o histórico recente do Health Connect, grava no banco (store `saude`) e
 * exibe. Também dá para sincronizar manualmente a qualquer momento.
 *
 * Fora do app (navegador comum): entrada manual das medições. Em ambos os casos
 * os dados ficam no banco local e entram na sincronização da conta (sync.js).
 */
(function () {
  const TIPOS = {
    pressao: { nome: 'Pressão arterial', un: 'mmHg', icone: '🩸', par: true },
    spo2: { nome: 'Oxigenação (SpO₂)', un: '%', icone: '🫁' },
    batimentos: { nome: 'Batimentos', un: 'bpm', icone: '❤️' },
    batimentos_repouso: { nome: 'Batimentos em repouso', un: 'bpm', icone: '🫀' },
    passos: { nome: 'Passos', un: '', icone: '👟', diario: true, dec: 0 },
    calorias: { nome: 'Calorias', un: 'kcal', icone: '🔥', diario: true, dec: 0 },
    distancia: { nome: 'Distância', un: 'km', icone: '📏', diario: true, fator: 0.001, dec: 2 },
    temperatura: { nome: 'Temperatura', un: '°C', icone: '🌡️', dec: 1 },
    sono: { nome: 'Sono', un: 'h', icone: '🛏️', fator: 1 / 60, dec: 1 },
  };
  const ORDEM = Object.keys(TIPOS);

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  const fmtNum = (v, dec = 0) =>
    Number(v).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  function valorExibicao(tipo, valor, valor2) {
    const t = TIPOS[tipo];
    const f = t.fator || 1;
    if (t.par && valor2 != null) return `${fmtNum(valor, 0)}/${fmtNum(valor2, 0)}`;
    return fmtNum(valor * f, t.dec ?? 0);
  }

  function quando(ts) {
    const d = new Date(ts);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'agora há pouco';
    if (diff < 3600) return `há ${Math.round(diff / 60)} min`;
    if (diff < 86400) return `há ${Math.round(diff / 3600)} h`;
    const dias = Math.round(diff / 86400);
    if (dias < 7) return `há ${dias} d`;
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

  const diaDe = (ts) => new Date(ts).toISOString().slice(0, 10);

  // ---- sincronização com o Health Connect (só dentro do app) ----

  let sincronizando = false;

  async function sincronizar(dias) {
    if (sincronizando || !window.Health || !Health.naApp()) return;
    const st = Health.status();
    if (st !== 'available') {
      renderPainel();
      return;
    }
    sincronizando = true;
    renderPainel('Sincronizando…');
    try {
      const concedidas = await Health.pedirPermissoes();
      if (!Array.isArray(concedidas) || concedidas.length === 0) {
        renderPainel('Permissão não concedida no Health Connect.');
        sincronizando = false;
        return;
      }
      const fim = new Date();
      const ini = new Date(fim.getTime() - (dias || 7) * 86400000);
      const leituras = await Health.ler(ORDEM.join(','), ini.toISOString(), fim.toISOString());
      const regs = prepararRegistros(Array.isArray(leituras) ? leituras : []);
      const novos = await MacroDB.saveSaudeMuitos(regs);
      localStorage.setItem('saudeUltimoSync', new Date().toISOString());
      sincronizando = false;
      await render();
      if (novos === 0) renderPainel('Tudo em dia — nenhuma leitura nova.');
    } catch (e) {
      sincronizando = false;
      renderPainel('Erro ao sincronizar: ' + (e && e.message ? e.message : e));
    }
  }

  // Normaliza as leituras do nativo em registros do banco. Reduz os batimentos
  // a uma leitura a cada 10 min para não encher o banco.
  function prepararRegistros(leituras) {
    const out = [];
    const bucketHR = new Map();
    for (const r of leituras) {
      if (!r || r.erro || !r.tipo || !r.ts || r.valor == null) continue;
      if (!TIPOS[r.tipo]) continue;
      if (r.tipo === 'batimentos') {
        const b = Math.floor(new Date(r.ts).getTime() / 600000);
        bucketHR.set(b, r);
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
    if (b) b.onclick = () => sincronizar(30);
  }

  function renderCards(todos) {
    const grid = $('#saude-cards');
    if (!grid) return;
    grid.innerHTML = '';
    const porTipo = {};
    for (const r of todos) (porTipo[r.tipo] = porTipo[r.tipo] || []).push(r);

    let algum = false;
    for (const tipo of ORDEM) {
      const lista = porTipo[tipo];
      if (!lista || !lista.length) continue;
      algum = true;
      const t = TIPOS[tipo];
      let valorTxt;
      let legenda;
      if (t.diario) {
        const porDia = {};
        for (const r of lista) porDia[diaDe(r.ts)] = (porDia[diaDe(r.ts)] || 0) + Number(r.valor);
        const dias = Object.keys(porDia).sort();
        const ultimoDia = dias[dias.length - 1];
        valorTxt = valorExibicao(tipo, porDia[ultimoDia], null);
        legenda = ultimoDia === diaDe(new Date().toISOString()) ? 'hoje' : new Date(ultimoDia).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      } else {
        const r = lista[lista.length - 1];
        valorTxt = valorExibicao(tipo, r.valor, r.valor2);
        legenda = quando(r.ts);
      }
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
    lista.innerHTML = '';
    for (const r of regs) {
      const linha = el('div', 'saude-linha');
      const dt = new Date(r.ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const org = r.origem === 'manual' ? 'manual' : 'relógio';
      linha.innerHTML = `
        <span class="saude-linha-v">${valorExibicao(r.tipo, r.valor, r.valor2)} <span class="saude-un">${TIPOS[r.tipo].un}</span></span>
        <span class="saude-linha-dt">${dt} · ${org}</span>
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
    for (let i = 6; i >= 0; i--) dias.push(diaDe(new Date(Date.now() - i * 86400000).toISOString()));
    const dados = dias.map((d) => porDia[d] || 0);
    const temDados = dados.some((x) => x > 0);
    const wrap = $('#saude-grafico-wrap');
    if (wrap) wrap.hidden = !temDados;
    if (!temDados) return;
    const labels = dias.map((d) => new Date(d).toLocaleDateString('pt-BR', { weekday: 'short' }));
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
        scales: {
          x: { ticks: { color: muted }, grid: { color: grid } },
          y: { beginAtZero: true, ticks: { color: muted }, grid: { color: grid } },
        },
      },
    });
  }

  async function render() {
    const todos = await MacroDB.getSaude();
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

    const diario = t.diario || tipo === 'sono';
    let cfg;
    if (diario) {
      const porDia = {};
      for (const r of regs) porDia[diaDe(r.ts)] = (porDia[diaDe(r.ts)] || 0) + Number(r.valor);
      const dias = [];
      for (let i = periodoDet - 1; i >= 0; i--) dias.push(diaDe(new Date(Date.now() - i * 86400000).toISOString()));
      const dados = dias.map((d) => (porDia[d] || 0) * f);
      const labels = dias.map((d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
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
      if (t.par) {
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
      const par = TIPOS[selT.value] && TIPOS[selT.value].par;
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
        if (TIPOS[tipo].par) {
          const v2 = parseFloat(($('#man-valor2').value || '').replace(',', '.'));
          if (isFinite(v2)) reg.valor2 = v2;
        }
        const dtv = $('#man-data').value;
        reg.ts = dtv ? new Date(dtv).toISOString() : new Date().toISOString();
        // distância em km e sono em h digitados → guardamos na unidade base (m, min)
        if (tipo === 'distancia') reg.valor = v / 0.001;
        if (tipo === 'sono') reg.valor = v * 60;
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
    // dentro do app: puxa o histórico recente automaticamente ao abrir
    if (window.Health && Health.naApp() && Health.status() === 'available') {
      sincronizar(30);
    }
    if (MacroDB.onChange) MacroDB.onChange((tipo) => { if (tipo === 'saude' || tipo === 'limpeza') render(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
