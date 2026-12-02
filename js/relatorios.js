/* Tela Relatórios: filtros de período, totais, déficit/superávit e gráficos. */
(() => {
  const $ = (sel) => document.querySelector(sel);
  let periodo = 7; // tamanho da janela em dias (1, 7, 15, 30, 90, 365)
  let offset = 0; // 0 = janela atual (terminando hoje), -1 = janela anterior…
  let chartKcal = null;
  let chartMacros = null;
  let chartAcum = null;

  const fmt = (n, dec = 1) =>
    Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: dec });

  const cssVar = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // equivalência clássica para projeção de peso: 1 kg de gordura ≈ 7.700 kcal
  const KCAL_POR_KG = 7700;

  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const DIAS_SEMANA = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

  /* ---- Cálculo do intervalo do período ---- */

  function intervalo() {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const n = periodo;
    // janela móvel de n dias terminando hoje; o offset desloca em janelas inteiras
    const fim = new Date(hoje);
    fim.setDate(fim.getDate() + 1 + offset * n);
    const inicio = new Date(fim);
    inicio.setDate(inicio.getDate() - n);
    const fimVis = new Date(fim.getTime() - 86400000);
    let granularidade, label;
    if (n === 1) {
      granularidade = 'hora';
      label =
        offset === 0
          ? 'Hoje'
          : fimVis.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    } else {
      // uma barra por dia em qualquer janela até 1 ano, que é onde a barra
      // diária vira um traço fino demais para ler. A média semanal escondia
      // justamente o que interessa: o dia fora da curva some dentro da semana.
      granularidade = n >= 365 ? 'mes' : 'dia';
      label =
        offset === 0
          ? `Últimos ${n} dias`
          : `${inicio.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${fimVis.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}`;
    }
    return { inicio, fim, granularidade, label };
  }

  // Dias que contam no período: SOMENTE os dias com algum alimento registrado.
  // Dias futuros nunca entram, e dias sem registro também não — seja hoje de
  // madrugada (antes do café) ou datas anteriores ao início do uso do app, que
  // inflariam o gasto e criariam um déficit irreal em janelas longas.
  function diasContabilizados(inicio, fim, entries) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const limite = Math.min(fim.getTime(), hoje.getTime() + 86400000);
    const dias = new Set();
    for (const e of entries) {
      const d = new Date(e.ts);
      d.setHours(0, 0, 0, 0);
      if (d.getTime() >= inicio.getTime() && d.getTime() < limite) dias.add(d.getTime());
    }
    return dias.size;
  }

  /* ---- Agregação ---- */

  const fmtVol = (ml) =>
    ml >= 1000 ? `${fmt(ml / 1000, 2)} L` : `${fmt(ml, 0)} ml`;

  // mesma régua do Diário: registro de água é líquido, sem caloria, chamado água
  const ehAgua = (e) =>
    typeof AguaAviso !== 'undefined'
      ? AguaAviso.ehAgua(e)
      : !!e.ml && (e.kcal || 0) <= 2 && /^agua( |,|$)/.test(String(e.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));

  function agregar(entries, inicio, fim, granularidade) {
    const soma = (b, e) => {
      b.kcal += e.kcal;
      b.p += e.p;
      b.c += e.c;
      b.g += e.g;
      if (ehAgua(e)) b.agua += e.gramas || 0;
      else if (e.ml) b.outros += e.gramas || 0;
    };
    const vazio = { kcal: 0, p: 0, c: 0, g: 0, agua: 0, outros: 0 };
    let buckets = [];
    if (granularidade === 'hora') {
      buckets = Array.from({ length: 24 }, (_, h) => ({ label: `${String(h).padStart(2, '0')}h`, ...vazio }));
      for (const e of entries) soma(buckets[new Date(e.ts).getHours()], e);
    } else if (granularidade === 'dia') {
      const nDias = Math.round((fim - inicio) / 86400000);
      const curta = nDias <= 7; // janela curta: dia da semana ajuda na leitura
      buckets = Array.from({ length: nDias }, (_, i) => {
        const d = new Date(inicio);
        d.setDate(d.getDate() + i);
        const dm = `${d.getDate()}/${d.getMonth() + 1}`;
        return { label: curta ? `${DIAS_SEMANA[(d.getDay() + 6) % 7]} ${dm}` : dm, ...vazio };
      });
      for (const e of entries) {
        const d = new Date(e.ts);
        d.setHours(0, 0, 0, 0);
        const idx = Math.round((d - inicio) / 86400000);
        if (idx >= 0 && idx < buckets.length) soma(buckets[idx], e);
      }
    } else if (granularidade === 'semana') {
      // blocos de 7 dias contados de trás para frente, para a última barra
      // terminar hoje; o bloco mais antigo pode ficar parcial
      const nDias = Math.round((fim - inicio) / 86400000);
      const nBlocos = Math.ceil(nDias / 7);
      const semanas = [];
      for (let i = nBlocos - 1; i >= 0; i--) {
        const iniB = new Date(fim);
        iniB.setDate(iniB.getDate() - (i + 1) * 7);
        if (iniB < inicio) iniB.setTime(inicio.getTime());
        const fimB = new Date(fim);
        fimB.setDate(fimB.getDate() - i * 7);
        const ultimo = new Date(fimB.getTime() - 86400000); // último dia do bloco
        const mesIni = iniB.getMonth() + 1;
        const mesFim = ultimo.getMonth() + 1;
        const label =
          mesIni === mesFim
            ? `${iniB.getDate()}-${ultimo.getDate()}/${mesFim}`
            : `${iniB.getDate()}/${mesIni}-${ultimo.getDate()}/${mesFim}`;
        semanas.push({
          label,
          ini: iniB.getTime(),
          fim: fimB.getTime(),
          dias: Math.round((fimB - iniB) / 86400000),
          ...vazio,
        });
      }
      for (const e of entries) {
        const t = new Date(e.ts).getTime();
        const b = semanas.find((x) => t >= x.ini && t < x.fim);
        if (b) soma(b, e);
      }
      buckets = semanas;
    } else {
      // por mês (janela de 1 ano); meses parciais nas pontas recebem só os
      // registros dentro da janela
      const meses = [];
      const c = new Date(inicio.getFullYear(), inicio.getMonth(), 1);
      while (c < fim) {
        meses.push({ label: MESES[c.getMonth()], mes: c.getMonth(), ano: c.getFullYear(), ...vazio, dias: new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate() });
        c.setMonth(c.getMonth() + 1);
      }
      for (const e of entries) {
        const d = new Date(e.ts);
        const b = meses.find((m) => m.mes === d.getMonth() && m.ano === d.getFullYear());
        if (b) soma(b, e);
      }
      buckets = meses;
    }
    return buckets;
  }

  // Corta as pontas vazias: a janela de 90 dias começa muito antes do primeiro
  // registro, e o gráfico gastava metade da largura desenhando nada. Só as
  // PONTAS saem — buraco no meio é dia sem registro de verdade, e apagá-lo
  // faria o eixo mentir sobre o intervalo entre as barras.
  //
  // Cada gráfico traz a própria régua do que é "ter dado": um dia com água e
  // sem comida é dado para o gráfico de água e vazio para o de calorias.
  function recortarComDados(buckets, temDado) {
    let ini = buckets.findIndex(temDado);
    if (ini < 0) return buckets; // nada no período: deixa como está
    let fim = buckets.length - 1;
    while (fim > ini && !temDado(buckets[fim])) fim--;
    return buckets.slice(ini, fim + 1);
  }

  /* ---- Tiles ---- */

  function renderTiles(tot, dias, diasReais) {
    const { gastoDiario } = MacroDB.getSettings();
    const tiles = $('#tiles');
    const kcalMacro = tot.p * 4 + tot.c * 4 + tot.g * 9;
    const pct = (v) => (kcalMacro > 0 ? `${fmt((v / kcalMacro) * 100, 0)}% das kcal` : '—');
    let balancoHtml;
    if (gastoDiario && diasReais === 0) {
      balancoHtml = `
        <div class="tile balance">
          <div class="t-label">Déficit / superávit</div>
          <div class="t-value" style="font-size:14px;font-weight:500;color:var(--muted)">Sem registros no período ainda</div>
        </div>`;
    } else if (gastoDiario) {
      const gasto = gastoDiario * dias;
      const saldo = tot.kcal - gasto; // >0 = superávit, <0 = déficit
      const ehDeficit = saldo <= 0;
      balancoHtml = `
        <div class="tile balance">
          <div class="t-label">${ehDeficit ? '▼ Déficit calórico' : '▲ Superávit calórico'}</div>
          <div class="t-value ${ehDeficit ? 'good' : 'bad'}">${fmt(Math.abs(saldo), 0)} kcal</div>
          <div class="t-sub">gasto estimado: ${fmt(gasto, 0)} kcal em ${dias} dia${dias > 1 ? 's' : ''} com registro</div>
        </div>`;
    } else {
      balancoHtml = `
        <div class="tile balance">
          <div class="t-label">Déficit / superávit</div>
          <div class="t-value" style="font-size:14px;font-weight:500;color:var(--muted)">Configure seu gasto médio diário em Ajustes</div>
        </div>`;
    }
    // num período de um dia só, "média por dia" repetiria o total: omite
    const subKcal = dias > 1 ? `média ${fmt(tot.kcal / dias, 0)} kcal/dia` : '&nbsp;';
    const subMacro = (kcalM, v) => (dias > 1 ? `${pct(kcalM)} · ${fmt(v / dias, 0)} g/dia` : pct(kcalM));
    tiles.innerHTML = `
      <div class="tile">
        <div class="t-label">Calorias</div>
        <div class="t-value">${fmt(tot.kcal, 0)}</div>
        <div class="t-sub">${subKcal}</div>
      </div>
      <div class="tile">
        <div class="t-label"><span class="sw sw-p"></span>Proteínas</div>
        <div class="t-value">${fmt(tot.p, 0)} g</div>
        <div class="t-sub">${subMacro(tot.p * 4, tot.p)}</div>
      </div>
      <div class="tile">
        <div class="t-label"><span class="sw sw-c"></span>Carboidratos</div>
        <div class="t-value">${fmt(tot.c, 0)} g</div>
        <div class="t-sub">${subMacro(tot.c * 4, tot.c)}</div>
      </div>
      <div class="tile">
        <div class="t-label"><span class="sw sw-g"></span>Gorduras</div>
        <div class="t-value">${fmt(tot.g, 0)} g</div>
        <div class="t-sub">${subMacro(tot.g * 9, tot.g)}</div>
      </div>
      ${balancoHtml}`;
  }

  /* ---- Déficit calórico acumulado ---- */

  function renderAcumulado(entries, inicio, fim) {
    const { gastoDiario } = MacroDB.getSettings();
    const card = $('#card-acum');
    const pad2 = (n) => String(n).padStart(2, '0');
    const chave = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    // consumo por dia
    const porDia = new Map();
    for (const e of entries) {
      const k = chave(new Date(e.ts));
      porDia.set(k, (porDia.get(k) || 0) + e.kcal);
    }
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const labels = [];
    const data = [];
    let acc = 0;
    for (const d = new Date(inicio); d < fim; d.setDate(d.getDate() + 1)) {
      if (d > hoje) break;
      const k = chave(d);
      // só dias com registro entram no acumulado (mesma regra dos tiles): dias
      // em branco não geram déficit, senão a curva despencaria sozinha
      if (!porDia.has(k)) continue;
      acc += porDia.get(k) - gastoDiario;
      labels.push(d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
      data.push(Math.round(acc));
    }
    if (!gastoDiario || data.length < 2) {
      card.hidden = true;
      $('#acum-peso').hidden = true;
      if (chartAcum) {
        chartAcum.destroy();
        chartAcum = null;
      }
      return;
    }
    card.hidden = false;
    const final = data[data.length - 1];
    card.dataset.final = String(final);

    // projeção de peso: ~7.700 kcal equivalem a 1 kg de gordura corporal
    const kg = Math.abs(final) / KCAL_POR_KG;
    const perdeu = final <= 0;
    const kgEl = $('#ap-kg');
    kgEl.textContent = `${perdeu ? '−' : '+'}${fmt(kg, 2)} kg`;
    kgEl.className = perdeu ? 'good' : 'bad';
    $('#ap-texto').textContent = perdeu
      ? 'de gordura no período, se o ritmo se confirmar'
      : 'de ganho no período, se o ritmo se confirmar';
    const porSemana = (kg / data.length) * 7;
    $('#ap-ritmo').textContent =
      `Ritmo de ${perdeu ? '−' : '+'}${fmt(porSemana, 2)} kg/semana em ${data.length} dia${data.length > 1 ? 's' : ''} com registro · ` +
      `estimativa por 7.700 kcal ≈ 1 kg (o peso da balança também varia com água, intestino e glicogênio)`;
    $('#acum-peso').hidden = false;
    const good = cssVar('--good-text');
    const bad = cssVar('--bad-text');
    const muted = cssVar('--muted');
    const grid = cssVar('--grid');
    const baseline = cssVar('--baseline');
    // escala fixada nos dois eixos (kcal e kg) para que leiam o mesmo intervalo,
    // arredondada para valores redondos em vez de sobrar 880 / −11.880 nas pontas
    const menor = Math.min(...data, 0);
    const maior = Math.max(...data, 0);
    const amplitude = maior - menor;
    const passo = amplitude > 8000 ? 2000 : amplitude > 4000 ? 1000 : amplitude > 1500 ? 500 : 100;
    const escalaMin = Math.floor((menor - amplitude * 0.05) / passo) * passo;
    const escalaMax = Math.ceil((maior + amplitude * 0.05) / passo) * passo;
    if (chartAcum) chartAcum.destroy();
    chartAcum = new Chart($('#chart-acum'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Saldo acumulado',
            data,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            tension: 0.15,
            borderColor: data[data.length - 1] <= 0 ? good : bad,
            segment: { borderColor: (c) => (c.p1.parsed.y <= 0 ? good : bad) },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const v = ctx.parsed.y;
                const emKg = fmt(Math.abs(v) / KCAL_POR_KG, 2);
                return ` ${v <= 0 ? 'Déficit' : 'Superávit'} acumulado: ${fmt(Math.abs(v), 0)} kcal ≈ ${emKg} kg`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: baseline },
            ticks: { color: muted, font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
          },
          y: {
            min: escalaMin,
            max: escalaMax,
            grid: { color: (c) => (c.tick.value === 0 ? baseline : grid), drawTicks: false },
            border: { display: false },
            ticks: { color: muted, font: { size: 11 }, maxTicksLimit: 6 },
          },
          // mesma escala, lida em quilos: o eixo da direita traduz as kcal
          kg: {
            position: 'right',
            min: escalaMin,
            max: escalaMax,
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: muted,
              font: { size: 11 },
              maxTicksLimit: 6,
              callback: (v) => `${fmt(v / KCAL_POR_KG, 1)} kg`,
            },
          },
        },
      },
    });
  }

  /* ---- Dieta alvo × consumo ---- */

  function renderAlvo(tot, dias) {
    const { metaKcal, metaP, metaC, metaG } = MacroDB.getSettings();
    const card = $('#card-alvo');
    if (!metaKcal && !metaP && !metaC && !metaG) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    // o alvo acompanha o período selecionado: alvo diário × dias decorridos
    // (semana em andamento com 3 dias → alvo de 3 dias)
    $('#alvo-sub').textContent =
      dias > 1
        ? `Consumo do período comparado com o alvo (alvo diário × ${dias} dias com registro)`
        : 'Consumo do dia comparado com o alvo diário';
    const macros = [
      { nome: 'Calorias', unidade: 'kcal', cor: 'var(--accent)', sw: '', total: tot.kcal, alvo: metaKcal },
      { nome: 'Proteínas', cor: 'var(--s1)', sw: 'sw-p', total: tot.p, alvo: metaP },
      { nome: 'Carboidratos', cor: 'var(--s2)', sw: 'sw-c', total: tot.c, alvo: metaC },
      { nome: 'Gorduras', cor: 'var(--s3)', sw: 'sw-g', total: tot.g, alvo: metaG },
    ];
    const wrap = $('#alvo-bars');
    wrap.innerHTML = '';
    for (const m of macros) {
      const un = m.unidade || 'g';
      const chip = m.sw
        ? `<span class="macro-chip"><span class="sw ${m.sw}"></span>${m.nome}</span>`
        : `<span class="macro-chip">${m.nome}</span>`;
      const row = document.createElement('div');
      row.className = 'alvo-row';
      if (!m.alvo) {
        row.innerHTML = `
          <div class="alvo-head">
            ${chip}
            <span class="alvo-vals"><b>${fmt(m.total, 0)}</b> ${un} · sem alvo definido</span>
          </div>`;
        wrap.appendChild(row);
        continue;
      }
      const alvoPeriodo = m.alvo * dias;
      const pct = (m.total / alvoPeriodo) * 100;
      const media = dias > 1 ? ` · média ${fmt(m.total / dias, 0)}/dia` : '';
      row.innerHTML = `
        <div class="alvo-head">
          ${chip}
          <span class="alvo-vals"><b>${fmt(m.total, 0)}</b> / ${fmt(alvoPeriodo, 0)} ${un} · ${fmt(pct, 0)}%${media}</span>
        </div>
        <div class="alvo-bar${pct > 110 ? ' over' : ''}">
          <div style="width:${Math.min(100, pct).toFixed(1)}%;background:${m.cor}"></div>
        </div>`;
      wrap.appendChild(row);
    }
  }

  /* ---- Gráficos ---- */

  let chartAgua = null;

  // Água por período: barras do que foi bebido e a linha da meta. Em janelas
  // maiores que o dia a meta da barra é a meta diária vezes os dias do balde.
  // Com muitas colunas a barra fica com poucos pixels de largura, e aí a borda
  // (1,5 px de cada lado, da cor do cartão) cobre a barra inteira e o gráfico
  // parece vazio. Passando de 40 colunas a borda sai e a coluna ocupa quase
  // toda a fatia, para o gráfico virar uma mancha legível em vez de sumir.
  const barraFina = (n) => n > 40;
  const formaDaBarra = (n, borda) =>
    barraFina(n)
      ? { borderWidth: 0, maxBarThickness: 26, barPercentage: 0.95, categoryPercentage: 0.95 }
      : { borderWidth: borda, maxBarThickness: 26, barPercentage: 0.65, categoryPercentage: 0.8 };

  function renderAgua(buckets, granularidade, entries, dias) {
    const { metaAgua } = MacroDB.getSettings();
    const total = entries.reduce((n, e) => (ehAgua(e) ? n + (e.gramas || 0) : n), 0);
    const outros = entries.reduce((n, e) => (e.ml && !ehAgua(e) ? n + (e.gramas || 0) : n), 0);
    const card = $('#card-agua');
    if (!total && !outros && !metaAgua) {
      card.hidden = true;
      if (chartAgua) {
        chartAgua.destroy();
        chartAgua = null;
      }
      return;
    }
    card.hidden = false;
    // A média sai do trecho DESENHADO, não da janela inteira: com água anotada
    // só nos últimos dias, dividir por 90 daria uma média que não descreve nada
    // — nem o hábito de quem registra, nem o de quem não registra.
    const diasMostrados = granularidade === 'dia' ? buckets.length : dias;
    const recorte = buckets.reduce((n, b) => n + b.agua, 0);
    const media = recorte / Math.max(diasMostrados, 1);
    const parcial = granularidade === 'dia' && buckets.length < dias;
    // dias que bateram a meta (só faz sentido na granularidade de dia)
    let cumpridos = null;
    if (metaAgua && granularidade === 'dia') {
      cumpridos = buckets.filter((b) => b.agua >= metaAgua).length;
    }
    const recorteOutros = buckets.reduce((n, b) => n + b.outros, 0);
    // o título conta o que o gráfico está mostrando de fato
    $('#agua-titulo').textContent = recorteOutros > 0 ? 'Água e outros líquidos' : 'Água';
    $('#agua-sub').textContent =
      `${fmtVol(total)} de água ${parcial ? 'desde o primeiro registro' : 'no período'}` +
      ` · média de ${fmtVol(media)} por dia` +
      (metaAgua ? ` · meta de ${fmtVol(metaAgua)}` : '') +
      (cumpridos != null ? ` · ${cumpridos} de ${buckets.length} ${buckets.length === 1 ? 'dia bateu' : 'dias bateram'} a meta` : '') +
      (recorteOutros > 0 ? ` · mais ${fmtVol(recorteOutros)} em outros líquidos` : '');

    const azul = '#2aa5d6';
    // Âmbar para os outros líquidos: café e refrigerante puxam para esse lado,
    // e ele não se confunde nem com o azul da água nem com o roxo da meta.
    const ambar = '#c08a3e';
    const datasets = [
      {
        label: 'Água',
        data: buckets.map((b) => Math.round(b.agua)),
        backgroundColor: buckets.map((b) =>
          metaAgua && b.agua >= metaAgua * (b.dias || 1) ? azul : `${azul}88`
        ),
        borderColor: azul,
        stack: 'bebida',
        ...formaDaBarra(buckets.length, 1),
      },
    ];
    // Os outros líquidos empilham em cima da água em vez de virar barra ao
    // lado: o que interessa é quanto o dia rendeu de líquido no total, e lado
    // a lado isso vira uma conta de cabeça. A meta continua sendo de ÁGUA —
    // por isso a cor cheia da barra e a contagem de dias cumpridos seguem
    // olhando só a água, e o café não empurra ninguém para dentro da meta.
    if (recorteOutros > 0) {
      datasets.push({
        label: 'Outros líquidos',
        data: buckets.map((b) => Math.round(b.outros)),
        backgroundColor: `${ambar}aa`,
        borderColor: ambar,
        stack: 'bebida',
        ...formaDaBarra(buckets.length, 1),
      });
    }
    if (metaAgua && granularidade !== 'hora') {
      datasets.push({
        type: 'line',
        label: 'Meta de água',
        data: buckets.map((b) => metaAgua * (b.dias || 1)),
        borderColor: cssVar('--alvo-line'),
        borderWidth: 2,
        borderDash: [4, 4],
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        // pilha própria: sem isto a linha subiria junto com as barras
        stack: 'linha-meta',
      });
    }
    if (chartAgua) chartAgua.destroy();
    chartAgua = new Chart($('#chart-agua'), {
      type: 'bar',
      data: { labels: buckets.map((b) => b.label), datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: !!metaAgua || recorteOutros > 0, labels: { color: cssVar('--ink-2'), usePointStyle: true, pointStyleWidth: 10, boxHeight: 8, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${fmtVol(ctx.parsed.y)}`,
              footer: (itens) => {
                if (recorteOutros <= 0) return '';
                const b = buckets[itens[0].dataIndex];
                return `Total de líquido: ${fmtVol((b.agua || 0) + (b.outros || 0))}`;
              },
            },
          },
        },
        scales: {
          x: { stacked: true, grid: { color: cssVar('--grid'), drawTicks: false }, border: { display: false }, ticks: { color: cssVar('--muted'), font: { size: 10 }, maxRotation: 60 } },
          y: {
            stacked: true,
            beginAtZero: true,
            grid: { color: cssVar('--grid'), drawTicks: false },
            border: { display: false },
            ticks: { color: cssVar('--muted'), font: { size: 10 }, callback: (v) => fmtVol(v) },
          },
        },
      },
    });
  }

  /* ---- O que mudou entre dois trechos do período ---- */

  // Um dia "caro" é um dia em que o déficit não chegou a 200 kcal — inclui os
  // dias que passaram do gasto. O corte é redondo de propósito: serve para
  // separar o dia fora da curva do dia normal, não para julgar o dia.
  const DEFICIT_MINIMO = AlimentosCaros.DEFICIT_MINIMO;
  let corteManual = null;

  const diasDoPeriodo = (entries) => AlimentosCaros.porDia(entries);

  const mediaDe = (dias, campo) =>
    dias.length ? dias.reduce((n, d) => n + d[campo], 0) / dias.length : 0;

  // Ponto de virada: o corte que deixa as duas metades mais diferentes entre si.
  // Varre todos os cortes possíveis deixando ao menos 5 dias de cada lado.
  function acharCorte(dias) {
    const uteis = dias.filter((d) => !d.parcial);
    if (uteis.length < 12) return null;
    let melhor = null;
    for (let i = 5; i <= uteis.length - 5; i++) {
      const a = mediaDe(uteis.slice(0, i), 'kcal');
      const b = mediaDe(uteis.slice(i), 'kcal');
      const forca = Math.abs(b - a) * Math.min(i, uteis.length - i);
      if (!melhor || forca > melhor.forca) melhor = { forca, ts: uteis[i].ts };
    }
    return melhor && melhor.ts;
  }

  // kcal por dia de cada alimento, para dizer o que entrou e o que saiu
  function porAlimento(dias) {
    const mapa = new Map();
    for (const d of dias)
      for (const e of d.itens) {
        const n = String(e.nome || '').trim();
        if (!n) continue;
        if (!mapa.has(n)) mapa.set(n, { kcal: 0, vezes: 0 });
        const b = mapa.get(n);
        b.kcal += e.kcal || 0;
        b.vezes++;
      }
    const n = Math.max(1, dias.length);
    for (const v of mapa.values()) v.kcal /= n;
    return mapa;
  }

  const dataCurta = (ts) =>
    new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const diaSemana = (ts) =>
    new Date(ts).toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '');
  const isoDia = (ts) => {
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  function renderComparar(entries) {
    const card = $('#card-comparar');
    const { gastoDiario } = MacroDB.getSettings();
    const dias = diasDoPeriodo(entries);
    const uteis = dias.filter((d) => !d.parcial);
    if (!gastoDiario || uteis.length < 12) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    const auto = acharCorte(dias);
    const dentro = (ts) => uteis.some((d) => d.ts === ts);
    const corte = corteManual && dentro(corteManual) ? corteManual : auto;
    $('#cmp-data').value = isoDia(corte);
    $('#cmp-data').min = isoDia(uteis[0].ts);
    $('#cmp-data').max = isoDia(uteis[uteis.length - 1].ts);

    const antes = uteis.filter((d) => d.ts < corte);
    const depois = uteis.filter((d) => d.ts >= corte);
    if (!antes.length || !depois.length) {
      $('#cmp-saida').innerHTML = '<p class="cmp-nota">Escolha um divisor com dias registrados dos dois lados.</p>';
      return;
    }
    const caros = depois.filter((d) => gastoDiario - d.kcal < DEFICIT_MINIMO);
    const normais = depois.filter((d) => !caros.includes(d));
    const carosAntes = antes.filter((d) => gastoDiario - d.kcal < DEFICIT_MINIMO);

    // os alimentos caros saem do trecho DEPOIS do divisor, que é o que a
    // pessoa quer entender; antes do divisor serve de contraste, não de alvo
    const alimentosCaros = AlimentosCaros.alimentosDe(depois, gastoDiario);

    const mA = mediaDe(antes, 'kcal');
    const mD = mediaDe(depois, 'kcal');
    const defA = gastoDiario - mA;
    const defD = gastoDiario - mD;
    const custo = depois.reduce((n, d) => n + (d.kcal - mA), 0);
    const parciais = dias.filter((d) => d.parcial);

    const linha = (rot, lista, destaque) => {
      if (!lista.length) return '';
      return `<tr${destaque ? ' class="alto"' : ''}>
        <td>${rot} <i>${lista.length}d</i></td>
        <td><b>${fmt(mediaDe(lista, 'kcal'), 0)}</b></td>
        <td>${fmt(mediaDe(lista, 'p'), 0)}</td>
        <td>${fmt(mediaDe(lista, 'c'), 0)}</td>
        <td>${fmt(mediaDe(lista, 'g'), 0)}</td>
      </tr>`;
    };

    const a = porAlimento(antes);
    const b = porAlimento(depois);
    const nomes = new Set([...a.keys(), ...b.keys()]);
    const difs = [...nomes]
      .map((n) => {
        const x = a.get(n) || { kcal: 0, vezes: 0 };
        const y = b.get(n) || { kcal: 0, vezes: 0 };
        return { n, d: y.kcal - x.kcal, antes: x, depois: y };
      })
      .sort((x, y) => y.d - x.d);
    const entrou = difs.filter((x) => x.d >= 10).slice(0, 6);
    const saiu = difs.filter((x) => x.d <= -10).reverse().slice(0, 6);

    const item = (x, sinal) => `<li>
      <span class="cmp-n">${esc(x.n)}</span>
      <span class="cmp-k">${sinal}${fmt(Math.abs(x.d), 0)} kcal/dia</span>
      <i>${x.antes.vezes}× → ${x.depois.vezes}×</i>
    </li>`;

    $('#cmp-saida').innerHTML = `
      <div class="cmp-topo">
        <div>
          <span class="cmp-rot">antes de ${dataCurta(corte)}</span>
          <b>${fmt(defA, 0)}</b><span class="cmp-un">kcal de déficit por dia</span>
        </div>
        <div class="cmp-seta" aria-hidden="true">→</div>
        <div>
          <span class="cmp-rot">de ${dataCurta(corte)} em diante</span>
          <b class="${defD < defA ? 'pior' : 'melhor'}">${fmt(defD, 0)}</b><span class="cmp-un">kcal de déficit por dia</span>
        </div>
      </div>
      ${Math.abs(custo) > 500 ? `<p class="cmp-custo">
        ${custo > 0 ? 'Custou' : 'Rendeu'} <b>${fmt(Math.abs(custo), 0)} kcal</b> no trecho —
        cerca de <b>${fmt(Math.abs(custo) / KCAL_POR_KG, 2)} kg</b> de gordura
        ${custo > 0 ? 'que deixaram de sair' : 'a mais'}.</p>` : ''}

      <table class="cmp-tab">
        <thead><tr><th></th><th>kcal</th><th>P</th><th>C</th><th>G</th></tr></thead>
        <tbody>
          ${linha(`antes de ${dataCurta(corte)}`, antes)}
          ${linha('depois · dias normais', normais)}
          ${linha('depois · dias caros', caros, true)}
        </tbody>
      </table>

      ${alimentosCaros.length ? `<div class="cmp-vil">
        <h4>Alimentos caros <i>o que faz o dia estourar</i></h4>
        <p class="cmp-nota">Aparecem nos dias caros e quase não aparecem nos outros — não é o mais calórico, é o que decide o dia.</p>
        <ul>
          ${alimentosCaros.map((a) => `<li>
            <span class="cmp-n">${esc(a.nome)}</span>
            <span class="cmp-k">${fmt(a.kcalCaros, 0)} kcal</span>
            <i>em ${a.diasCaros} ${a.diasCaros === 1 ? 'dia caro' : 'dias caros'} · ${a.vezesCaras} de ${a.vezes} ${a.vezes === 1 ? 'vez' : 'vezes'} · ${fmt(a.kcalMedia, 0)} kcal por porção</i>
          </li>`).join('')}
        </ul>
      </div>` : ''}

      ${caros.length ? `<details class="cmp-caros">
        <summary>
          <span>Dias caros <i>déficit abaixo de ${DEFICIT_MINIMO} kcal</i></span>
          <b>${carosAntes.length} antes · ${caros.length} depois</b>
        </summary>
        <p class="cmp-nota">${carosAntes.length} de ${antes.length} dias antes · <b>${caros.length} de ${depois.length}</b> depois</p>
        <ul>
          ${caros.map((d) => {
            const top = [...d.itens].sort((x, y) => (y.kcal || 0) - (x.kcal || 0)).slice(0, 2);
            const curto = (nome) => {
              const partes = String(nome).split(',');
              const t = partes.slice(0, 2).join(',').trim();
              return t.length > 34 ? `${t.slice(0, 33)}…` : t;
            };
            return `<li>
              <span class="cmp-n">${dataCurta(d.ts)} <i>${diaSemana(d.ts)}</i></span>
              <span class="cmp-k">${fmt(d.kcal, 0)} kcal</span>
              <i>${top.map((e) => esc(curto(e.nome))).join(' · ')}</i>
            </li>`;
          }).join('')}
        </ul>
      </details>` : ''}

      <div class="cmp-listas">
        ${entrou.length ? `<div><h4>O que entrou</h4><ul>${entrou.map((x) => item(x, '+')).join('')}</ul></div>` : ''}
        ${saiu.length ? `<div><h4>O que saiu</h4><ul>${saiu.map((x) => item(x, '−')).join('')}</ul></div>` : ''}
      </div>

      <p class="cmp-nota rodape">
        Médias por dia com registro, sobre o gasto de ${fmt(gastoDiario, 0)} kcal/dia dos Ajustes.
        ${parciais.length ? `${parciais.length} ${parciais.length === 1 ? 'dia ficou' : 'dias ficaram'} de fora por
        ${parciais.length === 1 ? 'estar' : 'estarem'} meio registrado${parciais.length === 1 ? '' : 's'}
        (${parciais.map((d) => dataCurta(d.ts)).join(', ')}) — entrariam como jejum e inventariam déficit.` : ''}
      </p>`;
  }

  function renderCharts(buckets, granularidade, tot, dias) {
    const { gastoDiario } = MacroDB.getSettings();
    const ink2 = cssVar('--ink-2');
    const muted = cssVar('--muted');
    const grid = cssVar('--grid');
    const surface = cssVar('--surface');
    const s1 = cssVar('--s1');
    const s2 = cssVar('--s2');
    const s3 = cssVar('--s3');

    const labels = buckets.map((b) => b.label);
    // barras empilhadas por macronutriente (em kcal)
    const mkStack = (label, cor, valor) => ({
      label,
      data: buckets.map((b) => Math.round(valor(b))),
      backgroundColor: cor,
      stack: 'kcal',
      borderColor: surface,
      borderSkipped: false,
      ...formaDaBarra(buckets.length, 1.5),
    });
    const datasets = [
      mkStack('Proteínas', s1, (b) => b.p * 4),
      mkStack('Carboidratos', s2, (b) => b.c * 4),
      mkStack('Gorduras', s3, (b) => b.g * 9),
    ];
    const { metaKcal } = MacroDB.getSettings();
    const linhas = [];
    if (granularidade !== 'hora') {
      const porBalde = (v) => buckets.map((b) => v * (b.dias || 1));
      if (gastoDiario) {
        datasets.push({
          type: 'line',
          label:
            granularidade === 'mes'
              ? 'Gasto estimado no mês'
              : granularidade === 'semana'
                ? 'Gasto estimado na semana'
                : 'Gasto médio diário',
          data: porBalde(gastoDiario),
          stack: 'linha-gasto',
          borderColor: muted,
          borderWidth: 2,
          borderDash: [6, 4],
          pointRadius: 0,
          pointHoverRadius: 4,
          fill: false,
        });
        linhas.push('gasto estimado');
      }
      if (metaKcal) {
        datasets.push({
          type: 'line',
          label: 'Dieta alvo',
          data: porBalde(metaKcal),
          stack: 'linha-alvo',
          borderColor: cssVar('--alvo-line'),
          borderWidth: 2,
          borderDash: [3, 3],
          pointRadius: 0,
          pointHoverRadius: 4,
          fill: false,
        });
        linhas.push('dieta alvo');
      }
    }
    $('#chart-kcal-sub').textContent = linhas.length
      ? `Barras: calorias por macronutriente · Linha${linhas.length > 1 ? 's' : ''} tracejada${linhas.length > 1 ? 's' : ''}: ${linhas.join(' e ')}`
      : 'Calorias por macronutriente no período';

    if (chartKcal) chartKcal.destroy();
    chartKcal = new Chart($('#chart-kcal'), {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            labels: { color: ink2, usePointStyle: true, pointStyleWidth: 10, boxHeight: 8, font: { size: 12 } },
          },
          tooltip: {
            filter: (ctx) => ctx.dataset.type === 'line' || ctx.parsed.y > 0,
            callbacks: {
              label: (ctx) => {
                if (ctx.dataset.type === 'line') return ` ${ctx.dataset.label}: ${fmt(ctx.parsed.y, 0)} kcal`;
                const b = buckets[ctx.dataIndex];
                const { metaP, metaC, metaG } = MacroDB.getSettings();
                const info = {
                  Proteínas: [b.p, metaP],
                  Carboidratos: [b.c, metaC],
                  Gorduras: [b.g, metaG],
                }[ctx.dataset.label];
                if (!info) return ` ${ctx.dataset.label}: ${fmt(ctx.parsed.y, 0)} kcal`;
                const [gramas, metaDia] = info;
                // alvo do balde: diário nas visões por dia; × dias na visão mensal
                // (no filtro Dia, cada barra é 1 hora — % do alvo não se aplica)
                const alvo = metaDia && granularidade !== 'hora' ? metaDia * (b.dias || 1) : null;
                const pctAlvo = alvo ? ` · ${fmt((gramas / alvo) * 100, 0)}% do alvo` : '';
                return ` ${ctx.dataset.label}: ${fmt(gramas, 0)} g (${fmt(ctx.parsed.y, 0)} kcal)${pctAlvo}`;
              },
              footer: (items) => {
                const barra = items.find((i) => i.dataset.type !== 'line');
                if (!barra) return '';
                const b = buckets[barra.dataIndex];
                const total = 4 * b.p + 4 * b.c + 9 * b.g;
                if (total <= 0) return '';
                const { metaKcal: mk } = MacroDB.getSettings();
                const alvoKcal = mk && granularidade !== 'hora' ? mk * (b.dias || 1) : null;
                return `Total: ${fmt(total, 0)} kcal${alvoKcal ? ` · ${fmt((total / alvoKcal) * 100, 0)}% da meta` : ''}`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { color: cssVar('--baseline') },
            ticks: { color: muted, font: { size: 11 }, maxRotation: 0, autoSkip: true },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grid: { color: grid, drawTicks: false },
            border: { display: false },
            ticks: { color: muted, font: { size: 11 }, maxTicksLimit: 6 },
          },
        },
      },
    });

    // Distribuição de macros (em kcal): anel externo = consumo; quando há dieta
    // alvo, anel interno mais claro = distribuição do alvo
    const kcalP = tot.p * 4;
    const kcalC = tot.c * 4;
    const kcalG = tot.g * 9;
    const { metaP, metaC, metaG } = MacroDB.getSettings();
    const temAlvo = metaP || metaC || metaG;
    const datasetsMacros = [
      {
        label: 'Consumo',
        data: [Math.round(kcalP), Math.round(kcalC), Math.round(kcalG)],
        backgroundColor: [s1, s2, s3],
        borderColor: surface,
        borderWidth: 2,
        hoverOffset: 6,
      },
    ];
    if (temAlvo) {
      const hexa = (c, a) => c + a; // cores dos tokens são hex #rrggbb
      // alvo escalado para o período (× dias decorridos), comparável ao consumo
      datasetsMacros.push({
        label: 'Alvo',
        data: [
          Math.round((metaP || 0) * 4 * dias),
          Math.round((metaC || 0) * 4 * dias),
          Math.round((metaG || 0) * 9 * dias),
        ],
        backgroundColor: [hexa(s1, '73'), hexa(s2, '73'), hexa(s3, '73')],
        borderColor: surface,
        borderWidth: 2,
      });
    }
    $('#macros-sub').textContent = temAlvo
      ? 'Anel externo: consumo · anel interno (claro): dieta alvo'
      : 'Participação nas calorias do período';
    if (chartMacros) chartMacros.destroy();
    chartMacros = new Chart($('#chart-macros'), {
      type: 'doughnut',
      data: {
        labels: ['Proteínas', 'Carboidratos', 'Gorduras'],
        datasets: datasetsMacros,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '45%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: ink2, usePointStyle: true, pointStyleWidth: 10, boxHeight: 8, font: { size: 12 } },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const totalDs = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = totalDs > 0 ? ` (${fmt((ctx.parsed / totalDs) * 100, 0)}%)` : '';
                return ` ${ctx.dataset.label} — ${ctx.label}: ${fmt(ctx.parsed, 0)} kcal${pct}`;
              },
            },
          },
        },
      },
    });
  }

  /* ---- Render principal ---- */

  async function render() {
    const { inicio, fim, granularidade, label } = intervalo();
    $('#range-label').textContent = label;
    $('#btn-next').disabled = offset >= 0;
    const entries = await MacroDB.getEntriesBetween(inicio.toISOString(), fim.toISOString());
    const tot = entries.reduce(
      (acc, e) => ({ kcal: acc.kcal + e.kcal, p: acc.p + e.p, c: acc.c + e.c, g: acc.g + e.g }),
      { kcal: 0, p: 0, c: 0, g: 0 }
    );
    const diasReais = diasContabilizados(inicio, fim, entries);
    const dias = Math.max(1, diasReais);
    renderTiles(tot, dias, diasReais);
    renderAcumulado(entries, inicio, fim);
    renderAlvo(tot, dias);
    const buckets = agregar(entries, inicio, fim, granularidade);
    renderCharts(recortarComDados(buckets, (b) => b.kcal > 0), granularidade, tot, dias);
    renderAgua(recortarComDados(buckets, (b) => b.agua > 0 || b.outros > 0), granularidade, entries, dias);
    renderComparar(entries);
  }


  /* ---- Relatório para o médico (impressão / PDF) ---- */

  const esc = (t) =>
    String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const dataExtenso = (d) =>
    d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  // nome da refeição pelo horário (mesma régua do diário)
  function nomeRefeicaoPdf(data) {
    const h = data.getHours() + data.getMinutes() / 60;
    if (h < 5) return 'Madrugada';
    if (h < 10.5) return 'Café da manhã';
    if (h < 12) return 'Lanche da manhã';
    if (h < 15) return 'Almoço';
    if (h < 18.5) return 'Lanche da tarde';
    if (h < 22) return 'Jantar';
    return 'Ceia';
  }

  // horário da refeição: um instante, ou a faixa quando os itens não são do mesmo minuto
  const horaRefeicao = (ref) => {
    const hm = (dt) => dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const ini = hm(ref.data);
    const fim = hm(ref.fimData || ref.data);
    return ini === fim ? ini : `${ini}-${fim}`;
  };

  const qtdStrPdf = (e) => {
    const un = e.ml ? 'ml' : 'g';
    if (e.medida === 'g') return `${fmt(e.qtd)} ${un}`;
    if (String(e.medida).includes('(')) return `${fmt(e.qtd)} × ${e.medida}`;
    return `${fmt(e.qtd)} × ${e.medida} (${fmt(e.gramas)} ${un})`;
  };

  // ordem em que as refeições aparecem ao longo do dia (mesmos nomes que
  // nomeRefeicaoPdf devolve)
  const ORDEM_REFEICOES = ['Madrugada', 'Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];

  // Alimentos mais consumidos em cada refeição, no período inteiro. Agrupa os
  // registros pela faixa do dia (mesma régua do diário) e, dentro de cada
  // faixa, soma por alimento: quantas vezes foi registrado, a quantidade total
  // e as kcal. Ordena do mais frequente para o menos — responde "o que eu mais
  // como no café / no almoço / no jantar…". Devolve só as refeições com dados.
  function alimentosPorRefeicao(entries, limite = 15) {
    const porRef = new Map();
    for (const e of entries) {
      const ref = nomeRefeicaoPdf(new Date(e.ts));
      if (!porRef.has(ref)) porRef.set(ref, new Map());
      const mapa = porRef.get(ref);
      const a = mapa.get(e.nome) || { nome: e.nome, vezes: 0, kcal: 0, gramas: 0, ml: !!e.ml };
      a.vezes += 1;
      a.kcal += e.kcal;
      a.gramas += e.gramas || 0;
      mapa.set(e.nome, a);
    }
    return ORDEM_REFEICOES.filter((nome) => porRef.has(nome)).map((nome) => {
      const todos = [...porRef.get(nome).values()].sort((a, b) => b.vezes - a.vezes || b.kcal - a.kcal);
      return { nome, total: todos.length, itens: todos.slice(0, limite) };
    });
  }

  // monta o HTML da seção "Alimentos mais consumidos por refeição", usado tanto
  // no relatório de impressão (#rp-conteudo) quanto no HTML compartilhável. O
  // compartilhável embrulha tabelas em .card; o de impressão usa tabelas soltas.
  function secaoAlimentosHtml(entries, { card = false, notaClasse = 'sub' } = {}) {
    const refs = alimentosPorRefeicao(entries);
    if (!refs.length) return '';
    const abre = card ? '<div class="card">' : '';
    const fecha = card ? '</div>' : '';
    let out = `<h2>Alimentos mais consumidos por refeição</h2>
      <p class="${notaClasse}">Em cada refeição do dia, os alimentos que mais apareceram no período (pelo número de registros).</p>`;
    for (const ref of refs) {
      out += `<h3>${esc(ref.nome)}</h3>${abre}<table>
        <thead><tr><th>Alimento</th><th>Vezes</th><th>Qtd. total</th><th>kcal</th></tr></thead>
        <tbody>`;
      for (const a of ref.itens) {
        out += `<tr><td>${esc(a.nome)}</td><td>${fmt(a.vezes, 0)}×</td><td>${fmt(a.gramas, 0)} ${a.ml ? 'ml' : 'g'}</td><td>${fmt(a.kcal, 0)}</td></tr>`;
      }
      if (ref.total > ref.itens.length) {
        out += `<tr><td colspan="4"><em>+ ${fmt(ref.total - ref.itens.length, 0)} outro(s) alimento(s)</em></td></tr>`;
      }
      out += `</tbody></table>${fecha}`;
    }
    return out;
  }

  // reúne tudo o que o relatório precisa, uma vez só
  async function dadosRelatorio() {
    const { inicio, fim, label, granularidade } = intervalo();
    const entries = await MacroDB.getEntriesBetween(inicio.toISOString(), fim.toISOString());
    const cfg = MacroDB.getSettings();
    const tot = entries.reduce(
      (acc, e) => ({ kcal: acc.kcal + e.kcal, p: acc.p + e.p, c: acc.c + e.c, g: acc.g + e.g }),
      { kcal: 0, p: 0, c: 0, g: 0 }
    );
    const dias = diasContabilizados(inicio, fim, entries);
    const pad2 = (n) => String(n).padStart(2, '0');
    const porDia = new Map();
    for (const e of entries) {
      const dt = new Date(e.ts);
      const k = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
      if (!porDia.has(k)) porDia.set(k, []);
      porDia.get(k).push(e);
    }
    // cada dia com seus totais e refeições (itens do mesmo minuto)
    const diasDetalhe = [...porDia.keys()].sort().map((k) => {
      const itens = porDia.get(k).slice().sort((a, b) => (a.ts < b.ts ? -1 : 1));
      const soma = itens.reduce(
        (acc, e) => ({ kcal: acc.kcal + e.kcal, p: acc.p + e.p, c: acc.c + e.c, g: acc.g + e.g }),
        { kcal: 0, p: 0, c: 0, g: 0 }
      );
      // uma refeição por faixa do dia (café da manhã, almoço, ...): dois
      // registros do mesmo café não viram dois blocos iguais no relatório
      const refs = new Map();
      for (const e of itens) {
        const chave = nomeRefeicaoPdf(new Date(e.ts));
        if (!refs.has(chave)) refs.set(chave, []);
        refs.get(chave).push(e);
      }
      const [y, m, dd] = k.split('-').map(Number);
      return {
        data: new Date(y, m - 1, dd),
        tot: soma,
        refeicoes: [...refs.entries()].map(([nome, itensRef]) => ({
          nome,
          data: new Date(itensRef[0].ts),
          fimData: new Date(itensRef[itensRef.length - 1].ts),
          itens: itensRef,
          tot: itensRef.reduce(
            (acc, e) => ({ kcal: acc.kcal + e.kcal, p: acc.p + e.p, c: acc.c + e.c, g: acc.g + e.g }),
            { kcal: 0, p: 0, c: 0, g: 0 }
          ),
        })),
      };
    });
    return {
      inicio, fim, fimVis: new Date(fim.getTime() - 86400000), label, granularidade,
      entries, cfg, tot, dias, diasDetalhe,
    };
  }

  const NOTA_RELATORIO =
    'Relatório gerado pelo app Controle de Macros a partir dos registros do próprio usuário. ' +
    'Os valores nutricionais vêm das tabelas TACO, TBCA, IBGE e USDA, de rótulos de produtos e de ' +
    'estimativas para preparações caseiras e de restaurante — portanto são aproximações. O gasto ' +
    'energético é o valor informado pelo usuário nas configurações, não uma medição.';


  /* ---- Gráficos do relatório: desenhados à parte, sempre em tema claro ---- */

  // o app pode estar no modo escuro; no papel o gráfico tem de sair legível
  const COR_PDF = {
    p: '#2a78d6', c: '#eb6834', g: '#1baf7a',
    linha: '#8a8a84', alvo: '#4a3aa7',
    texto: '#3a3a38', grade: '#dededa', bom: '#006300', ruim: '#b02a2a',
  };

  function criarCanvasOculto(largura, altura) {
    const cv = document.createElement('canvas');
    cv.width = largura;
    cv.height = altura;
    cv.style.cssText = `position:fixed;left:-10000px;top:0;width:${largura}px;height:${altura}px`;
    document.body.appendChild(cv);
    return cv;
  }

  // devolve { kcal, acumulado, macros } como PNG (data URL), ou null se falhar
  function gerarGraficos(d) {
    if (typeof Chart === 'undefined') return {};
    const imagens = {};
    const canvases = [];
    const comum = {
      responsive: false,
      animation: false,
      plugins: {
        legend: { labels: { color: COR_PDF.texto, boxWidth: 12, font: { size: 12 } } },
      },
      scales: {
        x: { ticks: { color: COR_PDF.texto, font: { size: 11 } }, grid: { display: false } },
        y: { ticks: { color: COR_PDF.texto, font: { size: 11 } }, grid: { color: COR_PDF.grade } },
      },
    };
    // marca os dois anéis e escreve a participação (%) de cada fatia
    const anelExternoInterno = {
      id: 'anelExternoInterno',
      afterDatasetsDraw: (chart) => {
        const { ctx } = chart;
        ctx.save();
        if (chart.data.datasets.length > 1) {
          ctx.font = '600 12px helvetica, sans-serif';
          ctx.fillStyle = COR_PDF.texto;
          ctx.textAlign = 'left';
          ctx.fillText('Anel externo: realizado', 8, 16);
          ctx.fillText('Anel interno (claro): meta', 8, 32);
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        chart.data.datasets.forEach((ds, di) => {
          const soma = ds.data.reduce((x, y) => x + y, 0);
          if (soma <= 0) return;
          const meta = chart.getDatasetMeta(di);
          meta.data.forEach((arco, i) => {
            const pct = (ds.data[i] / soma) * 100;
            if (pct < 7) return;
            const { x, y } = arco.getCenterPoint();
            ctx.font = `${di === 0 ? '700' : '600'} ${di === 0 ? 13 : 11}px helvetica, sans-serif`;
            ctx.fillStyle = di === 0 ? '#ffffff' : COR_PDF.texto;
            ctx.fillText(`${Math.round(pct)}%`, x, y);
          });
        });
        ctx.restore();
      },
    };
    // fundo branco: o canvas é transparente e o PDF ficaria com buracos
    const fundoBranco = {
      id: 'fundoBranco',
      beforeDraw: (chart) => {
        const { ctx } = chart;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, chart.width, chart.height);
        ctx.restore();
      },
    };

    try {
      /* 1) calorias por dia, empilhadas por macronutriente */
      const buckets = agregar(d.entries, d.inicio, d.fim, d.granularidade);
      const cv1 = criarCanvasOculto(900, 380);
      canvases.push(cv1);
      const mk = (rot, chave, cor, kcalPorGrama) => ({
        label: rot,
        data: buckets.map((b) => Math.round(b[chave] * kcalPorGrama)),
        backgroundColor: cor,
        stack: 'kcal',
        borderWidth: 0,
      });
      const datasets = [
        mk('Proteínas', 'p', COR_PDF.p, 4),
        mk('Carboidratos', 'c', COR_PDF.c, 4),
        mk('Gorduras', 'g', COR_PDF.g, 9),
      ];
      const porBalde = (v) => buckets.map((b) => v * (b.dias || 1));
      // no filtro de 1 dia cada barra é uma hora: metas diárias não se aplicam
      const linhasDeMeta = d.granularidade !== 'hora';
      if (linhasDeMeta && d.cfg.gastoDiario) {
        datasets.push({
          label: 'Gasto estimado', type: 'line', data: porBalde(d.cfg.gastoDiario),
          borderColor: COR_PDF.linha, borderDash: [6, 4], borderWidth: 2,
          pointRadius: 0, fill: false, stack: 'linha-gasto',
        });
      }
      const somaMetas = (d.cfg.metaP || 0) * 4 + (d.cfg.metaC || 0) * 4 + (d.cfg.metaG || 0) * 9;
      const metasCompletas = !!(d.cfg.metaP && d.cfg.metaC && d.cfg.metaG);
      // com as três metas desenhadas, o topo das gorduras já é a meta de calorias
      const repeteMetaKcal =
        metasCompletas && d.cfg.metaKcal && Math.abs(somaMetas - d.cfg.metaKcal) <= d.cfg.metaKcal * 0.05;
      if (linhasDeMeta && d.cfg.metaKcal && !repeteMetaKcal) {
        datasets.push({
          label: 'Meta de calorias', type: 'line', data: porBalde(d.cfg.metaKcal),
          borderColor: COR_PDF.alvo, borderDash: [3, 3], borderWidth: 2,
          pointRadius: 0, fill: false, stack: 'linha-alvo',
        });
      }
      // metas de cada macronutriente na MESMA escala das barras (kcal) e
      // empilhadas como elas: cada tracejado marca onde o topo daquela faixa
      // ficaria se a dieta alvo fosse seguida
      const metasMacro = [];
      if (linhasDeMeta && d.cfg.metaP && d.cfg.metaC && d.cfg.metaG) {
        const kcalP = d.cfg.metaP * 4;
        const kcalC = d.cfg.metaC * 4;
        const kcalG = d.cfg.metaG * 9;
        metasMacro.push(
          ['Meta: topo das proteínas', kcalP, COR_PDF.p],
          ['Meta: topo dos carboidratos', kcalP + kcalC, COR_PDF.c],
          ['Meta: topo das gorduras', kcalP + kcalC + kcalG, COR_PDF.g]
        );
      }
      metasMacro.forEach(([rot, valor, cor], i) => {
        datasets.push({
          label: rot, type: 'line', data: porBalde(valor),
          borderColor: cor, borderDash: [5, 4], borderWidth: 2,
          pointRadius: 0, fill: false, stack: `meta-macro-${i}`,
        });
      });
      const c1 = new Chart(cv1, {
        type: 'bar',
        data: { labels: buckets.map((b) => b.label), datasets },
        options: {
          ...comum,
          plugins: {
            legend: { labels: { color: COR_PDF.texto, boxWidth: 22, font: { size: 11 } } },
          },
          scales: {
            x: { ...comum.scales.x, stacked: true },
            y: { ...comum.scales.y, stacked: true, beginAtZero: true, title: { display: true, text: 'kcal', color: COR_PDF.texto } },
          },
        },
        plugins: [fundoBranco],
      });
      imagens.kcal = cv1.toDataURL('image/jpeg', 0.92);
      c1.destroy();

      /* 2) déficit acumulado (só dias com registro) */
      if (d.cfg.gastoDiario) {
        const pad2 = (n) => String(n).padStart(2, '0');
        const porDia = new Map();
        for (const e of d.entries) {
          const dt = new Date(e.ts);
          const k = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
          porDia.set(k, (porDia.get(k) || 0) + e.kcal);
        }
        const rotulos = [];
        const valores = [];
        let acc = 0;
        for (const k of [...porDia.keys()].sort()) {
          acc += porDia.get(k) - d.cfg.gastoDiario;
          const [y, m, dd] = k.split('-').map(Number);
          rotulos.push(`${pad2(dd)}/${pad2(m)}`);
          valores.push(Math.round(acc));
        }
        if (valores.length >= 2) {
          const cv2 = criarCanvasOculto(900, 300);
          canvases.push(cv2);
          const c2 = new Chart(cv2, {
            type: 'line',
            data: {
              labels: rotulos,
              datasets: [{
                label: 'Saldo acumulado (kcal)',
                data: valores,
                borderColor: valores[valores.length - 1] <= 0 ? COR_PDF.bom : COR_PDF.ruim,
                borderWidth: 2, pointRadius: 0, tension: 0.15, fill: false,
              }],
            },
            options: comum,
            plugins: [fundoBranco],
          });
          imagens.acumulado = cv2.toDataURL('image/jpeg', 0.92);
          c2.destroy();
        }
      }

      /* 3) distribuição dos macros */
      const kcalM = d.tot.p * 4 + d.tot.c * 4 + d.tot.g * 9;
      if (kcalM > 0) {
        const cv3 = criarCanvasOculto(560, 340);
        canvases.push(cv3);
        // anel externo: realizado · anel interno (claro): meta do período
        const diasMeta = Math.max(1, d.dias);
        const dsMacros = [{
          label: 'Realizado',
          data: [d.tot.p * 4, d.tot.c * 4, d.tot.g * 9],
          backgroundColor: [COR_PDF.p, COR_PDF.c, COR_PDF.g],
          borderColor: '#ffffff', borderWidth: 2,
        }];
        imagens.macrosTemMeta = !!(d.cfg.metaP || d.cfg.metaC || d.cfg.metaG);
        if (imagens.macrosTemMeta) {
          dsMacros.push({
            label: 'Meta',
            data: [
              (d.cfg.metaP || 0) * 4 * diasMeta,
              (d.cfg.metaC || 0) * 4 * diasMeta,
              (d.cfg.metaG || 0) * 9 * diasMeta,
            ],
            backgroundColor: [COR_PDF.p + '73', COR_PDF.c + '73', COR_PDF.g + '73'],
            borderColor: '#ffffff', borderWidth: 2,
          });
        }
        const c3 = new Chart(cv3, {
          type: 'doughnut',
          data: { labels: ['Proteínas', 'Carboidratos', 'Gorduras'], datasets: dsMacros },
          options: {
            responsive: false,
            animation: false,
            cutout: '42%',
            plugins: {
              legend: { position: 'bottom', labels: { color: COR_PDF.texto, boxWidth: 12, font: { size: 12 } } },
            },
          },
          plugins: [fundoBranco, anelExternoInterno],
        });
        imagens.macros = cv3.toDataURL('image/jpeg', 0.92);
        c3.destroy();
      }
    } catch (e) {
      console.error('gráficos do relatório:', e);
    }
    for (const cv of canvases) cv.remove();
    return imagens;
  }

  // "Calorias por dia/semana/mês, por macronutriente", conforme a granularidade
  const tituloGraficoKcal = (granularidade) =>
    `Calorias por ${{ hora: 'hora', dia: 'dia', semana: 'semana', mes: 'mês' }[granularidade] || 'dia'}, por macronutriente`;

  function montarRelatorioHtml(d, graficos = {}) {
    const { cfg, tot, dias, diasDetalhe } = d;
    const div = Math.max(1, dias);
    const kcalMacro = tot.p * 4 + tot.c * 4 + tot.g * 9;
    const pctM = (v) => (kcalMacro > 0 ? `${fmt((v / kcalMacro) * 100, 0)}%` : '—');
    let html = `
      <h1>Relatório alimentar</h1>
      <p class="rp-periodo">
        Período: ${esc(dataExtenso(d.inicio))} a ${esc(dataExtenso(d.fimVis))} (${esc(d.label)})<br />
        Dias com registro: ${dias} · Emitido em ${esc(new Date().toLocaleString('pt-BR'))}
      </p>

      <h2>Gasto energético e metas configuradas</h2>
      <div class="rp-fatos">
        <div><span>Gasto basal (TMB)</span><b>${cfg.gastoBasal ? fmt(cfg.gastoBasal, 0) + ' kcal/dia' : 'não informado'}</b></div>
        <div><span>Gasto médio diário (TDEE)</span><b>${cfg.gastoDiario ? fmt(cfg.gastoDiario, 0) + ' kcal/dia' : 'não informado'}</b></div>
        <div><span>Meta de calorias</span><b>${cfg.metaKcal ? fmt(cfg.metaKcal, 0) + ' kcal/dia' : 'não definida'}</b></div>
        <div><span>Meta de proteínas</span><b>${cfg.metaP ? fmt(cfg.metaP, 0) + ' g/dia' : 'não definida'}</b></div>
        <div><span>Meta de carboidratos</span><b>${cfg.metaC ? fmt(cfg.metaC, 0) + ' g/dia' : 'não definida'}</b></div>
        <div><span>Meta de gorduras</span><b>${cfg.metaG ? fmt(cfg.metaG, 0) + ' g/dia' : 'não definida'}</b></div>
      </div>

      <h2>Consumo no período</h2>
      <table>
        <thead><tr><th>Nutriente</th><th>Total</th><th>Média/dia</th><th>% das kcal</th><th>Meta/dia</th></tr></thead>
        <tbody>
          <tr><td>Calorias</td><td>${fmt(tot.kcal, 0)} kcal</td><td>${fmt(tot.kcal / div, 0)} kcal</td><td>—</td><td>${cfg.metaKcal ? fmt(cfg.metaKcal, 0) : '—'}</td></tr>
          <tr><td>Proteínas</td><td>${fmt(tot.p, 0)} g</td><td>${fmt(tot.p / div, 0)} g</td><td>${pctM(tot.p * 4)}</td><td>${cfg.metaP ? fmt(cfg.metaP, 0) : '—'}</td></tr>
          <tr><td>Carboidratos</td><td>${fmt(tot.c, 0)} g</td><td>${fmt(tot.c / div, 0)} g</td><td>${pctM(tot.c * 4)}</td><td>${cfg.metaC ? fmt(cfg.metaC, 0) : '—'}</td></tr>
          <tr><td>Gorduras</td><td>${fmt(tot.g, 0)} g</td><td>${fmt(tot.g / div, 0)} g</td><td>${pctM(tot.g * 9)}</td><td>${cfg.metaG ? fmt(cfg.metaG, 0) : '—'}</td></tr>
        </tbody>
      </table>`;

    if (cfg.gastoDiario && dias > 0) {
      const gasto = cfg.gastoDiario * dias;
      const saldo = tot.kcal - gasto;
      const deficit = saldo <= 0;
      html += `
        <h2>Balanço energético</h2>
        <div class="rp-fatos">
          <div><span>Consumo total</span><b>${fmt(tot.kcal, 0)} kcal</b></div>
          <div><span>Gasto estimado (${dias} dia${dias > 1 ? 's' : ''})</span><b>${fmt(gasto, 0)} kcal</b></div>
          <div><span>${deficit ? 'Déficit' : 'Superávit'} no período</span><b>${fmt(Math.abs(saldo), 0)} kcal</b></div>
          <div><span>Equivalente em peso</span><b>${deficit ? '−' : '+'}${fmt(Math.abs(saldo) / KCAL_POR_KG, 2)} kg</b></div>
        </div>
        <p class="rp-nota" style="margin-top:8px;border:none;padding:0">
          Equivalência estimada por 7.700 kcal ≈ 1 kg de gordura corporal.
        </p>`;
    }

    if (graficos.kcal || graficos.acumulado || graficos.macros) {
      html += `<h2>Gráficos do período</h2>`;
      if (graficos.kcal) {
        html += `<h3>${tituloGraficoKcal(d.granularidade)}</h3>
          <img class="rp-grafico" src="${graficos.kcal}" alt="Calorias por macronutriente" />
          <p class="rp-legenda">Barras: calorias de cada macronutriente, empilhadas. As linhas tracejadas
          coloridas marcam, na mesma escala, onde o topo de cada faixa ficaria se a dieta alvo fosse
          seguida — a barra fica abaixo da linha quando o consumo daquele macro ficou abaixo da meta.</p>`;
      }
      if (graficos.acumulado) {
        html += `<h3>Déficit calórico acumulado</h3>
          <img class="rp-grafico" src="${graficos.acumulado}" alt="Déficit acumulado" />`;
      }
      if (graficos.macros) {
        html += `<h3>Distribuição dos macronutrientes</h3>
          <img class="rp-grafico rp-grafico-menor" src="${graficos.macros}" alt="Distribuição dos macros" />
          ${graficos.macrosTemMeta
            ? `<p class="rp-legenda">Anel externo: realizado no período. Anel interno (tom mais claro): meta do período
              (meta diária × ${fmt(Math.max(1, dias), 0)} dia${Math.max(1, dias) > 1 ? 's' : ''} com registro).</p>`
            : ''}`;
      }
    }

    if (diasDetalhe.length) {
      html += `
        <h2>Resumo por dia</h2>
        <table>
          <thead><tr><th>Dia</th><th>Calorias</th><th>Proteínas</th><th>Carboidratos</th><th>Gorduras</th>${cfg.gastoDiario ? '<th>Saldo</th>' : ''}</tr></thead>
          <tbody>`;
      for (const dia of diasDetalhe) {
        const saldoDia = dia.tot.kcal - cfg.gastoDiario;
        html += `<tr>
          <td>${esc(dia.data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }))}</td>
          <td>${fmt(dia.tot.kcal, 0)}</td><td>${fmt(dia.tot.p, 0)} g</td><td>${fmt(dia.tot.c, 0)} g</td><td>${fmt(dia.tot.g, 0)} g</td>
          ${cfg.gastoDiario ? `<td>${saldoDia <= 0 ? '−' : '+'}${fmt(Math.abs(saldoDia), 0)}</td>` : ''}
        </tr>`;
      }
      const saldoTotal = tot.kcal - cfg.gastoDiario * dias;
      html += `</tbody>
          <tfoot><tr>
            <td>Total</td><td>${fmt(tot.kcal, 0)}</td><td>${fmt(tot.p, 0)} g</td><td>${fmt(tot.c, 0)} g</td><td>${fmt(tot.g, 0)} g</td>
            ${cfg.gastoDiario ? `<td>${saldoTotal <= 0 ? '−' : '+'}${fmt(Math.abs(saldoTotal), 0)}</td>` : ''}
          </tr></tfoot>
        </table>`;
    }

    html += secaoAlimentosHtml(d.entries, { card: false, notaClasse: 'rp-legenda' });

    html += `<h2>Refeições do período</h2>`;
    if (!diasDetalhe.length) html += `<p>Nenhum alimento registrado neste período.</p>`;
    for (const dia of diasDetalhe) {
      html += `<div class="rp-dia">
        <table class="rp-tab-dia">
          <thead>
            <tr class="rp-dia-band"><th colspan="6">${esc(dataExtenso(dia.data))} — ${fmt(dia.tot.kcal, 0)} kcal · P ${fmt(dia.tot.p, 0)} g · C ${fmt(dia.tot.c, 0)} g · G ${fmt(dia.tot.g, 0)} g</th></tr>
            <tr><th>Alimento</th><th>Quantidade</th><th>kcal</th><th>P (g)</th><th>C (g)</th><th>G (g)</th></tr>
          </thead>
          <tbody>`;
      for (const ref of dia.refeicoes) {
        html += `<tr class="rp-ref-row">
            <td colspan="2">${esc(ref.nome)} · ${esc(horaRefeicao(ref))}</td>
            <td>${fmt(ref.tot.kcal, 0)}</td><td>${fmt(ref.tot.p)}</td><td>${fmt(ref.tot.c)}</td><td>${fmt(ref.tot.g)}</td>
          </tr>`;
        for (const e of ref.itens) {
          html += `<tr>
            <td>${esc(e.nome)}</td><td>${esc(qtdStrPdf(e))}</td>
            <td>${fmt(e.kcal, 0)}</td><td>${fmt(e.p)}</td><td>${fmt(e.c)}</td><td>${fmt(e.g)}</td>
          </tr>`;
        }
      }
      html += `</tbody></table></div>`;
    }
    html += `<p class="rp-nota">${esc(NOTA_RELATORIO)}</p>`;
    return html;
  }

  /* ---- PDF de verdade (jsPDF): baixa o arquivo, sem depender de impressão ---- */

  // a fonte padrão do jsPDF é Latin-1: troca ou remove o que ela não desenha
  const txtPdf = (t) =>
    String(t)
      .replace(/≈/g, '~')
      .replace(/[—–]/g, '-')
      .replace(/[−]/g, '-')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/×/g, 'x')
      .replace(/[^\u0000-\u00FF]/g, '');

  function montarPdf(d, graficos = {}) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const { cfg, tot, dias, diasDetalhe } = d;
    const div = Math.max(1, dias);
    const kcalMacro = tot.p * 4 + tot.c * 4 + tot.g * 9;
    const pctM = (v) => (kcalMacro > 0 ? `${fmt((v / kcalMacro) * 100, 0)}%` : '—');
    const M = 40;
    const largura = doc.internal.pageSize.getWidth();
    let y = 46;

    const titulo = (txt, tamanho = 12, espacoMinimo = 60) => {
      if (y + 30 + espacoMinimo > doc.internal.pageSize.getHeight() - 46) {
        doc.addPage();
        y = 46;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(tamanho);
      doc.setTextColor(20);
      doc.text(txtPdf(txt), M, y);
      y += 6;
      doc.setDrawColor(30);
      doc.setLineWidth(1);
      doc.line(M, y, largura - M, y);
      y += 12;
    };
    const tabela = (head, body, opcoes = {}) => {
      const limpar = (celula) =>
        celula && typeof celula === 'object' && 'content' in celula
          ? { ...celula, content: txtPdf(celula.content) }
          : txtPdf(celula);
      doc.autoTable({
        head: [head.map(limpar)],
        body: body.map((linha) => linha.map(limpar)),
        startY: y,
        margin: { left: M, right: M },
        styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 3, textColor: 30 },
        headStyles: { fillColor: [240, 240, 238], textColor: 20, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [250, 250, 249] },
        ...opcoes,
        ...(opcoes.head ? { head: opcoes.head.map((linha) => linha.map(limpar)) } : {}),
        ...(opcoes.foot ? { foot: opcoes.foot.map((linha) => linha.map(limpar)) } : {}),
      });
      y = doc.lastAutoTable.finalY + 16;
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('Relatório alimentar', M, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(90);
    doc.text(txtPdf(`Período: ${dataExtenso(d.inicio)} a ${dataExtenso(d.fimVis)} (${d.label})`), M, y);
    y += 12;
    doc.text(txtPdf(`Dias com registro: ${dias} · Emitido em ${new Date().toLocaleString('pt-BR')}`), M, y);
    y += 22;

    titulo('Gasto energético e metas configuradas');
    tabela(
      ['Parâmetro', 'Valor'],
      [
        ['Gasto basal (TMB)', cfg.gastoBasal ? `${fmt(cfg.gastoBasal, 0)} kcal/dia` : 'não informado'],
        ['Gasto médio diário (TDEE)', cfg.gastoDiario ? `${fmt(cfg.gastoDiario, 0)} kcal/dia` : 'não informado'],
        ['Meta de calorias', cfg.metaKcal ? `${fmt(cfg.metaKcal, 0)} kcal/dia` : 'não definida'],
        ['Meta de proteínas', cfg.metaP ? `${fmt(cfg.metaP, 0)} g/dia` : 'não definida'],
        ['Meta de carboidratos', cfg.metaC ? `${fmt(cfg.metaC, 0)} g/dia` : 'não definida'],
        ['Meta de gorduras', cfg.metaG ? `${fmt(cfg.metaG, 0)} g/dia` : 'não definida'],
      ],
      { columnStyles: { 1: { halign: 'right' } } }
    );

    titulo('Consumo no período');
    tabela(
      ['Nutriente', 'Total', 'Média/dia', '% das kcal', 'Meta/dia'],
      [
        ['Calorias', `${fmt(tot.kcal, 0)} kcal`, `${fmt(tot.kcal / div, 0)} kcal`, '—', cfg.metaKcal ? fmt(cfg.metaKcal, 0) : '—'],
        ['Proteínas', `${fmt(tot.p, 0)} g`, `${fmt(tot.p / div, 0)} g`, pctM(tot.p * 4), cfg.metaP ? fmt(cfg.metaP, 0) : '—'],
        ['Carboidratos', `${fmt(tot.c, 0)} g`, `${fmt(tot.c / div, 0)} g`, pctM(tot.c * 4), cfg.metaC ? fmt(cfg.metaC, 0) : '—'],
        ['Gorduras', `${fmt(tot.g, 0)} g`, `${fmt(tot.g / div, 0)} g`, pctM(tot.g * 9), cfg.metaG ? fmt(cfg.metaG, 0) : '—'],
      ],
      { columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } } }
    );

    if (cfg.gastoDiario && dias > 0) {
      const gasto = cfg.gastoDiario * dias;
      const saldo = tot.kcal - gasto;
      const deficit = saldo <= 0;
      titulo('Balanço energético');
      tabela(
        ['Item', 'Valor'],
        [
          ['Consumo total', `${fmt(tot.kcal, 0)} kcal`],
          [`Gasto estimado (${dias} dia${dias > 1 ? 's' : ''})`, `${fmt(gasto, 0)} kcal`],
          [`${deficit ? 'Déficit' : 'Superávit'} no período`, `${fmt(Math.abs(saldo), 0)} kcal`],
          ['Equivalente em peso (7.700 kcal ~ 1 kg)', `${deficit ? '-' : '+'}${fmt(Math.abs(saldo) / KCAL_POR_KG, 2)} kg`],
        ],
        { columnStyles: { 1: { halign: 'right' } } }
      );
    }

    // gráficos (mesmas imagens da prévia)
    const imagem = (dataUrl, larguraImg, alturaImg, legenda, nota) => {
      if (!dataUrl) return;
      const alturaNota = nota ? 24 : 0;
      if (y + alturaImg + alturaNota > doc.internal.pageSize.getHeight() - 60) {
        doc.addPage();
        y = 46;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(40);
      doc.text(txtPdf(legenda), M, y);
      y += 10;
      doc.addImage(dataUrl, 'JPEG', M, y, larguraImg, alturaImg);
      y += alturaImg + 8;
      if (nota) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(110);
        const linhas = doc.splitTextToSize(txtPdf(nota), largura - M * 2);
        doc.text(linhas, M, y);
        y += linhas.length * 10;
        doc.setTextColor(40);
      }
      y += 12;
    };
    if (graficos.kcal || graficos.acumulado || graficos.macros) {
      titulo('Gráficos do período');
      const larg = largura - M * 2;
      const diasMeta = Math.max(1, dias);
      imagem(
        graficos.kcal, larg, (larg * 380) / 900,
        tituloGraficoKcal(d.granularidade),
        'Barras: calorias de cada macronutriente, empilhadas. As linhas tracejadas coloridas marcam, na mesma escala, onde o topo de cada faixa ficaria se a dieta alvo fosse seguida - a barra fica abaixo da linha quando o consumo daquele macro ficou abaixo da meta.'
      );
      imagem(graficos.acumulado, larg, (larg * 300) / 900, 'Déficit calórico acumulado');
      imagem(
        graficos.macros, larg * 0.58, ((larg * 0.58) * 340) / 560,
        'Distribuição dos macronutrientes',
        graficos.macrosTemMeta
          ? `Anel externo: realizado no período. Anel interno (tom mais claro): meta do período (meta diária x ${fmt(diasMeta, 0)} dia${diasMeta > 1 ? 's' : ''} com registro).`
          : ''
      );
    }

    if (diasDetalhe.length) {
      titulo('Resumo por dia');
      const cabecalho = ['Dia', 'Calorias', 'Proteínas', 'Carboidratos', 'Gorduras'];
      if (cfg.gastoDiario) cabecalho.push('Saldo');
      const corpo = diasDetalhe.map((dia) => {
        const linha = [
          dia.data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
          fmt(dia.tot.kcal, 0),
          `${fmt(dia.tot.p, 0)} g`,
          `${fmt(dia.tot.c, 0)} g`,
          `${fmt(dia.tot.g, 0)} g`,
        ];
        if (cfg.gastoDiario) {
          const saldoDia = dia.tot.kcal - cfg.gastoDiario;
          linha.push(`${saldoDia <= 0 ? '-' : '+'}${fmt(Math.abs(saldoDia), 0)}`);
        }
        return linha;
      });
      const totalLinha = ['Total', fmt(tot.kcal, 0), `${fmt(tot.p, 0)} g`, `${fmt(tot.c, 0)} g`, `${fmt(tot.g, 0)} g`];
      if (cfg.gastoDiario) {
        const saldoTotal = tot.kcal - cfg.gastoDiario * dias;
        totalLinha.push(`${saldoTotal <= 0 ? '-' : '+'}${fmt(Math.abs(saldoTotal), 0)}`);
      }
      tabela(cabecalho, corpo, {
        foot: [totalLinha],
        footStyles: { fillColor: [235, 235, 233], textColor: 20, fontStyle: 'bold' },
        columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } },
      });
    }

    const topRefeicoes = alimentosPorRefeicao(d.entries);
    if (topRefeicoes.length) {
      titulo('Alimentos mais consumidos por refeição', 12, 70);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(90);
      doc.text(
        txtPdf('Em cada refeição do dia, os alimentos que mais apareceram no período (pelo número de registros).'),
        M, y, { maxWidth: largura - 2 * M }
      );
      y += 16;
      for (const ref of topRefeicoes) {
        const corpo = ref.itens.map((a) => [
          a.nome, `${fmt(a.vezes, 0)}x`, `${fmt(a.gramas, 0)} ${a.ml ? 'ml' : 'g'}`, fmt(a.kcal, 0),
        ]);
        if (ref.total > ref.itens.length) {
          corpo.push([{ content: `+ ${fmt(ref.total - ref.itens.length, 0)} outro(s) alimento(s)`, colSpan: 4, styles: { fontStyle: 'italic', textColor: 120 } }]);
        }
        tabela(['Alimento', 'Vezes', 'Qtd. total', 'kcal'], corpo, {
          head: [
            [{ content: ref.nome, colSpan: 4, styles: { fillColor: [243, 243, 240], textColor: 20, fontStyle: 'bold', halign: 'left' } }],
            ['Alimento', 'Vezes', 'Qtd. total', 'kcal'],
          ],
          columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
        });
      }
    }

    // o título não pode sobrar sozinho no pé da página: reserva espaço para o
    // primeiro dia (ou para o que couber em uma página inteira)
    const alturaPrimeiroDia = diasDetalhe.length
      ? 52 + diasDetalhe[0].refeicoes.reduce((n, r) => n + 1 + r.itens.length, 0) * 15
      : 40;
    titulo('Refeições do período', 12, Math.min(alturaPrimeiroDia, 240));
    if (!diasDetalhe.length) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text('Nenhum alimento registrado neste período.', M, y);
      y += 16;
    }
    const FAIXA_DIA = [226, 234, 242];
    const FAIXA_REF = [243, 243, 240];
    for (const dia of diasDetalhe) {
      const corpo = [];
      for (const ref of dia.refeicoes) {
        // linha da refeição: nome, horário e o subtotal dela nas mesmas colunas
        corpo.push([
          { content: `${ref.nome} · ${horaRefeicao(ref)}`, colSpan: 2 },
          fmt(ref.tot.kcal, 0), fmt(ref.tot.p), fmt(ref.tot.c), fmt(ref.tot.g),
        ].map((c) => (typeof c === 'object' ? { ...c, styles: { ...c.styles, fontStyle: 'bold', fillColor: FAIXA_REF } } : { content: c, styles: { fontStyle: 'bold', fillColor: FAIXA_REF } })));
        for (const e of ref.itens) {
          corpo.push([
            { content: e.nome, styles: { cellPadding: { top: 3, right: 3, bottom: 3, left: 11 } } },
            qtdStrPdf(e), fmt(e.kcal, 0), fmt(e.p), fmt(e.c), fmt(e.g),
          ]);
        }
      }
      // se o dia inteiro não cabe no que sobrou da página mas caberia em uma
      // página limpa, começa nela — evita partir a tabela de um dia ao meio
      const alturaPagina = doc.internal.pageSize.getHeight();
      const alturaEstimada = 52 + corpo.length * 15;
      const naoCabeAqui = y + alturaEstimada > alturaPagina - 60;
      if (naoCabeAqui && (alturaEstimada < alturaPagina - 110 || y > alturaPagina - 160)) {
        doc.addPage();
        y = 46;
      }
      // a faixa do dia é a 1ª linha do cabeçalho: se a tabela quebrar de
      // página, o dia é repetido junto com os títulos das colunas
      const faixaDia = {
        content: `${dataExtenso(dia.data)} - ${fmt(dia.tot.kcal, 0)} kcal · P ${fmt(dia.tot.p, 0)} g · C ${fmt(dia.tot.c, 0)} g · G ${fmt(dia.tot.g, 0)} g`,
        colSpan: 6,
        styles: { fillColor: FAIXA_DIA, textColor: 20, fontStyle: 'bold', fontSize: 9.5, halign: 'left' },
      };
      tabela(['Alimento', 'Quantidade', 'kcal', 'P (g)', 'C (g)', 'G (g)'], corpo, {
        head: [[faixaDia], ['Alimento', 'Quantidade', 'kcal', 'P (g)', 'C (g)', 'G (g)']],
        showHead: 'everyPage',
        alternateRowStyles: { fillColor: [255, 255, 255] },
        rowPageBreak: 'avoid',
        columnStyles: {
          0: { cellWidth: 170 },
          2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' },
        },
      });
    }

    // nota de origem + numeração das páginas
    if (y > doc.internal.pageSize.getHeight() - 90) {
      doc.addPage();
      y = 46;
    }
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.8);
    doc.setTextColor(110);
    doc.text(doc.splitTextToSize(txtPdf(NOTA_RELATORIO), largura - M * 2), M, y);
    const paginas = doc.internal.getNumberOfPages();
    for (let i = 1; i <= paginas; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(130);
      doc.text(`${i} / ${paginas}`, largura - M, doc.internal.pageSize.getHeight() - 20, { align: 'right' });
    }
    return doc;
  }

  async function baixarPdf() {
    const status = $('#rp-status');
    if (!window.jspdf) {
      status.textContent = 'Gerador de PDF indisponível — use o botão Imprimir.';
      return;
    }
    status.textContent = 'Gerando PDF…';
    const d = await dadosRelatorio();
    const doc = montarPdf(d, gerarGraficos(d));
    const nome = `relatorio-alimentar-${d.fimVis.toISOString().slice(0, 10)}.pdf`;
    const blob = doc.output('blob');
    const file = new File([blob], nome, { type: 'application/pdf' });

    // celular: folha de compartilhar (salvar em Arquivos, enviar ao médico)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: nome });
        status.textContent = `PDF exportado: ${nome}`;
        return;
      } catch (e) {
        if (e.name === 'AbortError') {
          status.textContent = 'Exportação cancelada.';
          return;
        }
      }
    }
    // computador (ou onde o compartilhar não existe): download direto
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    status.textContent = `PDF gerado: ${nome}. Se o download não aparecer, use Imprimir.`;
  }

  /* ---- Relatório em HTML interativo (para mandar ao médico) ---- */

  // O Chart.js precisa ir dentro do arquivo: o médico abre o HTML solto, sem
  // internet garantida. Nas páginas ele vem de vendor/, na versão de arquivo
  // único ele já está embutido na própria página.
  async function fonteChartJs() {
    const externo = [...document.scripts].find((x) => x.src && /chart\.umd/i.test(x.src));
    if (externo) {
      try {
        const r = await fetch(externo.src);
        if (r.ok) return await r.text();
      } catch {
        /* sem rede: cai para a busca na própria página */
      }
    }
    const embutido = [...document.scripts].find((x) => !x.src && x.textContent.includes('Chart.js v'));
    return embutido ? embutido.textContent : null;
  }

  // Dados que o relatório interativo precisa, sem nada do resto do app.
  function dadosParaHtml(d) {
    const buckets = agregar(d.entries, d.inicio, d.fim, d.granularidade);
    const pad2 = (n) => String(n).padStart(2, '0');
    const porDia = new Map();
    for (const e of d.entries) {
      const dt = new Date(e.ts);
      const k = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
      porDia.set(k, (porDia.get(k) || 0) + e.kcal);
    }
    const acumulado = [];
    if (d.cfg.gastoDiario) {
      let acc = 0;
      for (const k of [...porDia.keys()].sort()) {
        acc += porDia.get(k) - d.cfg.gastoDiario;
        const [, m, dd] = k.split('-');
        acumulado.push({ rotulo: `${dd}/${m}`, valor: Math.round(acc) });
      }
    }
    return {
      periodo: `${dataExtenso(d.inicio)} a ${dataExtenso(d.fimVis)} (${d.label})`,
      emitidoEm: new Date().toLocaleString('pt-BR'),
      dias: d.dias,
      cfg: d.cfg,
      tot: d.tot,
      granularidade: d.granularidade,
      buckets: buckets.map((b) => ({ label: b.label, p: b.p, c: b.c, g: b.g, dias: b.dias || 1 })),
      acumulado,
      diasDetalhe: d.diasDetalhe.map((dia) => ({
        data: dataExtenso(dia.data),
        tot: dia.tot,
        refeicoes: dia.refeicoes.map((r) => ({
          nome: r.nome,
          hora: horaRefeicao(r),
          tot: r.tot,
          itens: r.itens.map((e) => ({
            nome: e.nome, qtd: qtdStrPdf(e), kcal: e.kcal, p: e.p, c: e.c, g: e.g,
          })),
        })),
      })),
      nota: NOTA_RELATORIO,
    };
  }

  const ESTILO_HTML = `
  :root{--tinta:#141414;--tinta2:#4a4a48;--fraco:#8a8a84;--linha:#e3e3df;--fundo:#f7f7f5;--papel:#fff;--azul:#2a78d6;--laranja:#eb6834;--verde:#1baf7a;--bom:#046b2e;--ruim:#b02a2a}
  *{box-sizing:border-box}
  body{margin:0;background:var(--fundo);color:var(--tinta);font:15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}
  .folha{max-width:820px;margin:0 auto;padding:20px 16px 60px}
  h1{font-size:22px;margin:0 0 4px}
  h2{font-size:16px;margin:26px 0 10px;padding-bottom:5px;border-bottom:2px solid var(--tinta)}
  h3{font-size:14px;margin:16px 0 6px}
  .sub{color:var(--tinta2);font-size:13.5px;margin:0 0 4px}
  .card{background:var(--papel);border:1px solid var(--linha);border-radius:12px;padding:14px 16px;margin-bottom:12px}
  .fatos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 20px;font-size:13.5px}
  .fatos div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dotted var(--linha);padding:4px 0}
  .fatos b{font-weight:650}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th,td{padding:6px;border-bottom:1px solid var(--linha);text-align:right}
  th:first-child,td:first-child{text-align:left}
  thead th{background:#f0f0ee;font-weight:650;border-bottom:1px solid #bbb}
  .grafico{position:relative;height:280px;margin-top:8px}
  .grafico.baixo{height:230px}
  details{background:var(--papel);border:1px solid var(--linha);border-radius:12px;margin-bottom:10px;overflow:hidden}
  details>summary{cursor:pointer;padding:11px 14px;font-weight:650;font-size:14px;background:#eef3f8;list-style:none;display:flex;justify-content:space-between;gap:10px;align-items:center}
  details>summary::-webkit-details-marker{display:none}
  details>summary::after{content:'▾';color:var(--fraco);font-weight:400}
  details[open]>summary::after{content:'▴'}
  .corpo{padding:4px 14px 12px}
  .ref{margin-top:10px}
  .ref-cab{display:flex;justify-content:space-between;gap:10px;font-weight:650;font-size:13px;background:#f4f4f1;padding:5px 8px;border-radius:6px}
  .ref table{margin-top:2px}
  .ref td:first-child{padding-left:12px}
  .barras{display:flex;flex-direction:column;gap:9px;margin-top:6px}
  .barra-rot{display:flex;justify-content:space-between;font-size:13px;gap:10px}
  .barra{height:9px;border-radius:5px;background:#e8e8e4;overflow:hidden}
  .barra>i{display:block;height:100%;border-radius:5px}
  .acoes{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
  .acoes button{font:inherit;font-size:13px;padding:7px 13px;border:1px solid var(--linha);border-radius:8px;background:var(--papel);color:var(--tinta);cursor:pointer}
  .acoes button:hover{background:#eef3f8}
  .nota{margin-top:26px;font-size:11.5px;color:var(--tinta2);border-top:1px solid var(--linha);padding-top:10px}
  .bom{color:var(--bom)}.ruim{color:var(--ruim)}
  .grande{font-size:22px;font-weight:700}
  @media (max-width:560px){
    .fatos{grid-template-columns:1fr}
    body{font-size:14px}
    table{font-size:12px}
    th,td{padding:5px 4px}
    .ref td:first-child{padding-left:6px}
    .grafico{height:240px}
  }
  @media print{body{background:#fff}.acoes{display:none}details{break-inside:avoid}details>summary::after{display:none}}
  `;

  function montarHtmlCompartilhavel(d, chartJs) {
    const dados = dadosParaHtml(d);
    const div = Math.max(1, dados.dias);
    const { cfg, tot } = dados;
    const kcalMacro = tot.p * 4 + tot.c * 4 + tot.g * 9;
    const pctM = (v) => (kcalMacro > 0 ? `${fmt((v / kcalMacro) * 100, 0)}%` : '—');
    const gasto = cfg.gastoDiario ? cfg.gastoDiario * dados.dias : null;
    const saldo = gasto != null ? tot.kcal - gasto : null;
    const deficit = saldo != null && saldo < 0;

    const linhasDia = dados.diasDetalhe
      .map(
        (dia) => `
      <details>
        <summary><span>${esc(dia.data)}</span><span>${fmt(dia.tot.kcal, 0)} kcal</span></summary>
        <div class="corpo">
          <p class="sub">P ${fmt(dia.tot.p, 0)} g · C ${fmt(dia.tot.c, 0)} g · G ${fmt(dia.tot.g, 0)} g</p>
          ${dia.refeicoes
            .map(
              (r) => `
            <div class="ref">
              <div class="ref-cab"><span>${esc(r.nome)} · ${esc(r.hora)}</span><span>${fmt(r.tot.kcal, 0)} kcal</span></div>
              <table>
                <thead><tr><th>Alimento</th><th>Quantidade</th><th>kcal</th><th>P</th><th>C</th><th>G</th></tr></thead>
                <tbody>${r.itens
                  .map(
                    (i) => `<tr><td>${esc(i.nome)}</td><td style="text-align:left">${esc(i.qtd)}</td>
                    <td>${fmt(i.kcal, 0)}</td><td>${fmt(i.p)}</td><td>${fmt(i.c)}</td><td>${fmt(i.g)}</td></tr>`
                  )
                  .join('')}</tbody>
              </table>
            </div>`
            )
            .join('')}
        </div>
      </details>`
      )
      .join('');

    const secaoAlimentos = secaoAlimentosHtml(d.entries, { card: true, notaClasse: 'sub' });

    const alvos = [
      ['Proteínas', tot.p, cfg.metaP, 'var(--azul)'],
      ['Carboidratos', tot.c, cfg.metaC, 'var(--laranja)'],
      ['Gorduras', tot.g, cfg.metaG, 'var(--verde)'],
    ].filter(([, , alvo]) => alvo);

    return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Relatório alimentar — ${esc(dados.periodo)}</title>
<style>${ESTILO_HTML}</style></head>
<body><div class="folha">
<h1>Relatório alimentar</h1>
<p class="sub">Período: ${esc(dados.periodo)}</p>
<p class="sub">Dias com registro: ${dados.dias} · Emitido em ${esc(dados.emitidoEm)}</p>

<div class="acoes">
  <button onclick="abrirTudo(true)">Abrir todos os dias</button>
  <button onclick="abrirTudo(false)">Fechar todos</button>
  <button onclick="window.print()">Imprimir / salvar em PDF</button>
</div>

<h2>Gasto energético e metas configuradas</h2>
<div class="card"><div class="fatos">
  <div><span>Gasto basal (TMB)</span><b>${cfg.gastoBasal ? fmt(cfg.gastoBasal, 0) + ' kcal/dia' : 'não informado'}</b></div>
  <div><span>Gasto médio diário (TDEE)</span><b>${cfg.gastoDiario ? fmt(cfg.gastoDiario, 0) + ' kcal/dia' : 'não informado'}</b></div>
  <div><span>Meta de calorias</span><b>${cfg.metaKcal ? fmt(cfg.metaKcal, 0) + ' kcal/dia' : 'não definida'}</b></div>
  <div><span>Meta de proteínas</span><b>${cfg.metaP ? fmt(cfg.metaP, 0) + ' g/dia' : 'não definida'}</b></div>
  <div><span>Meta de carboidratos</span><b>${cfg.metaC ? fmt(cfg.metaC, 0) + ' g/dia' : 'não definida'}</b></div>
  <div><span>Meta de gorduras</span><b>${cfg.metaG ? fmt(cfg.metaG, 0) + ' g/dia' : 'não definida'}</b></div>
</div></div>

<h2>Consumo no período</h2>
<div class="card"><table>
  <thead><tr><th>Nutriente</th><th>Total</th><th>Média/dia</th><th>% das kcal</th><th>Meta/dia</th></tr></thead>
  <tbody>
    <tr><td>Calorias</td><td>${fmt(tot.kcal, 0)} kcal</td><td>${fmt(tot.kcal / div, 0)} kcal</td><td>—</td><td>${cfg.metaKcal ? fmt(cfg.metaKcal, 0) : '—'}</td></tr>
    <tr><td>Proteínas</td><td>${fmt(tot.p, 0)} g</td><td>${fmt(tot.p / div, 0)} g</td><td>${pctM(tot.p * 4)}</td><td>${cfg.metaP ? fmt(cfg.metaP, 0) : '—'}</td></tr>
    <tr><td>Carboidratos</td><td>${fmt(tot.c, 0)} g</td><td>${fmt(tot.c / div, 0)} g</td><td>${pctM(tot.c * 4)}</td><td>${cfg.metaC ? fmt(cfg.metaC, 0) : '—'}</td></tr>
    <tr><td>Gorduras</td><td>${fmt(tot.g, 0)} g</td><td>${fmt(tot.g / div, 0)} g</td><td>${pctM(tot.g * 9)}</td><td>${cfg.metaG ? fmt(cfg.metaG, 0) : '—'}</td></tr>
  </tbody>
</table></div>

${alvos.length ? `<h2>Dieta alvo × consumo</h2><div class="card"><div class="barras">
  ${alvos.map(([nome, valor, alvo, cor]) => {
    const alvoPeriodo = alvo * dados.dias;
    const pct = alvoPeriodo > 0 ? (valor / alvoPeriodo) * 100 : 0;
    return `<div>
      <div class="barra-rot"><span>${nome}</span><span>${fmt(valor, 0)} / ${fmt(alvoPeriodo, 0)} g · ${fmt(pct, 0)}%</span></div>
      <div class="barra"><i style="width:${Math.min(100, pct).toFixed(1)}%;background:${cor}"></i></div>
    </div>`;
  }).join('')}
</div></div>` : ''}

${saldo != null ? `<h2>Balanço energético</h2><div class="card"><div class="fatos">
  <div><span>Consumo total</span><b>${fmt(tot.kcal, 0)} kcal</b></div>
  <div><span>Gasto estimado (${dados.dias} ${dados.dias === 1 ? 'dia' : 'dias'})</span><b>${fmt(gasto, 0)} kcal</b></div>
  <div><span>${deficit ? 'Déficit' : 'Superávit'} no período</span><b class="${deficit ? 'bom' : 'ruim'}">${fmt(Math.abs(saldo), 0)} kcal</b></div>
  <div><span>Equivalente em peso</span><b>${deficit ? '−' : '+'}${fmt(Math.abs(saldo) / 7700, 2)} kg</b></div>
</div><p class="sub" style="margin-top:8px">Equivalência estimada por 7.700 kcal ≈ 1 kg de gordura corporal.</p></div>` : ''}

<h2>Gráficos do período</h2>
<div class="card">
  <h3>Calorias por ${dados.granularidade === 'mes' ? 'mês' : dados.granularidade === 'semana' ? 'semana' : dados.granularidade === 'hora' ? 'hora' : 'dia'}, por macronutriente</h3>
  <p class="sub">Toque em uma barra para ver os valores. As linhas tracejadas marcam onde o topo de cada faixa ficaria seguindo a dieta alvo.</p>
  <div class="grafico"><canvas id="g-kcal"></canvas></div>
</div>
${dados.acumulado.length > 1 ? `<div class="card">
  <h3>Déficit calórico acumulado</h3>
  <p class="sub">Saldo (consumo − gasto) somado dia a dia, contando só os dias com registro.</p>
  <div class="grafico baixo"><canvas id="g-acum"></canvas></div>
</div>` : ''}
<div class="card">
  <h3>Distribuição dos macronutrientes</h3>
  <p class="sub">Anel externo: realizado. Anel interno: meta do período, quando definida.</p>
  <div class="grafico baixo"><canvas id="g-macros"></canvas></div>
</div>

<h2>Resumo por dia</h2>
<div class="card"><table>
  <thead><tr><th>Dia</th><th>Calorias</th><th>Proteínas</th><th>Carboidratos</th><th>Gorduras</th>${cfg.gastoDiario ? '<th>Saldo</th>' : ''}</tr></thead>
  <tbody>${dados.diasDetalhe
    .map((dia) => `<tr><td>${esc(dia.data)}</td><td>${fmt(dia.tot.kcal, 0)}</td><td>${fmt(dia.tot.p, 0)} g</td><td>${fmt(dia.tot.c, 0)} g</td><td>${fmt(dia.tot.g, 0)} g</td>${
      cfg.gastoDiario ? `<td class="${dia.tot.kcal - cfg.gastoDiario < 0 ? 'bom' : 'ruim'}">${fmt(dia.tot.kcal - cfg.gastoDiario, 0)}</td>` : ''
    }</tr>`)
    .join('')}</tbody>
</table></div>

${secaoAlimentos}

<h2>Refeições do período</h2>
<p class="sub">Toque em um dia para abrir as refeições e os alimentos.</p>
${linhasDia || '<div class="card">Nenhum alimento registrado neste período.</div>'}

<p class="nota">${esc(dados.nota)}</p>
</div>

<script>window.RELATORIO = ${JSON.stringify(dados).replace(/</g, '\\u003c')};<\/script>
${chartJs ? `<script>${chartJs}<\/script>` : ''}
<script>
function abrirTudo(abrir){document.querySelectorAll('details').forEach(function(d){d.open=abrir;});}
(function(){
  var R = window.RELATORIO;
  if (typeof Chart === 'undefined') return;
  var fmtN = function(v, casas){ return Number(v).toLocaleString('pt-BR', {maximumFractionDigits: casas == null ? 1 : casas}); };
  var cores = {p:'#2a78d6', c:'#eb6834', g:'#1baf7a', linha:'#8a8a84'};
  var comum = {responsive:true, maintainAspectRatio:false, interaction:{mode:'index', intersect:false}};
  var porBalde = function(v){ return R.buckets.map(function(b){ return v * (b.dias || 1); }); };
  var ds = [
    {label:'Proteínas', data:R.buckets.map(function(b){return Math.round(b.p*4);}), backgroundColor:cores.p, stack:'kcal'},
    {label:'Carboidratos', data:R.buckets.map(function(b){return Math.round(b.c*4);}), backgroundColor:cores.c, stack:'kcal'},
    {label:'Gorduras', data:R.buckets.map(function(b){return Math.round(b.g*9);}), backgroundColor:cores.g, stack:'kcal'}
  ];
  var linhas = R.granularidade !== 'hora';
  if (linhas && R.cfg.gastoDiario) ds.push({type:'line', label:'Gasto estimado', data:porBalde(R.cfg.gastoDiario), borderColor:cores.linha, borderDash:[6,4], borderWidth:2, pointRadius:0, fill:false, stack:'l1'});
  if (linhas && R.cfg.metaP && R.cfg.metaC && R.cfg.metaG) {
    var kp = R.cfg.metaP*4, kc = R.cfg.metaC*4, kg = R.cfg.metaG*9;
    ds.push({type:'line', label:'Meta: topo das proteínas', data:porBalde(kp), borderColor:cores.p, borderDash:[5,4], borderWidth:2, pointRadius:0, fill:false, stack:'l2'});
    ds.push({type:'line', label:'Meta: topo dos carboidratos', data:porBalde(kp+kc), borderColor:cores.c, borderDash:[5,4], borderWidth:2, pointRadius:0, fill:false, stack:'l3'});
    ds.push({type:'line', label:'Meta: topo das gorduras', data:porBalde(kp+kc+kg), borderColor:cores.g, borderDash:[5,4], borderWidth:2, pointRadius:0, fill:false, stack:'l4'});
  }
  new Chart(document.getElementById('g-kcal'), {
    type:'bar',
    data:{labels:R.buckets.map(function(b){return b.label;}), datasets:ds},
    options:Object.assign({}, comum, {
      plugins:{legend:{labels:{boxWidth:14, font:{size:11}}}, tooltip:{callbacks:{label:function(ctx){return ' ' + ctx.dataset.label + ': ' + fmtN(ctx.parsed.y, 0) + ' kcal';}}}},
      scales:{x:{stacked:true, grid:{display:false}}, y:{stacked:true, beginAtZero:true, title:{display:true, text:'kcal'}}}
    })
  });
  var cvA = document.getElementById('g-acum');
  if (cvA && R.acumulado.length > 1) {
    var ult = R.acumulado[R.acumulado.length-1].valor;
    new Chart(cvA, {
      type:'line',
      data:{labels:R.acumulado.map(function(x){return x.rotulo;}), datasets:[{label:'Saldo acumulado (kcal)', data:R.acumulado.map(function(x){return x.valor;}), borderColor: ult <= 0 ? '#046b2e' : '#b02a2a', borderWidth:2, pointRadius:3, tension:0.15, fill:false}]},
      options:Object.assign({}, comum, {plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(ctx){return ' ' + fmtN(ctx.parsed.y, 0) + ' kcal';}}}}, scales:{x:{grid:{display:false}}, y:{ticks:{callback:function(v){return fmtN(v,0) + ' kcal';}}}}})
    });
  }
  var dsM = [{label:'Realizado', data:[R.tot.p*4, R.tot.c*4, R.tot.g*9], backgroundColor:[cores.p, cores.c, cores.g], borderColor:'#fff', borderWidth:2}];
  if (R.cfg.metaP || R.cfg.metaC || R.cfg.metaG) {
    var dm = Math.max(1, R.dias);
    dsM.push({label:'Meta', data:[(R.cfg.metaP||0)*4*dm, (R.cfg.metaC||0)*4*dm, (R.cfg.metaG||0)*9*dm], backgroundColor:[cores.p+'73', cores.c+'73', cores.g+'73'], borderColor:'#fff', borderWidth:2});
  }
  new Chart(document.getElementById('g-macros'), {
    type:'doughnut', data:{labels:['Proteínas','Carboidratos','Gorduras'], datasets:dsM},
    options:{responsive:true, maintainAspectRatio:false, cutout:'42%', plugins:{legend:{position:'bottom'}, tooltip:{callbacks:{label:function(ctx){
      var t = ctx.dataset.data.reduce(function(a,b){return a+b;}, 0);
      return ' ' + ctx.dataset.label + ' — ' + ctx.label + ': ' + fmtN(ctx.parsed, 0) + ' kcal (' + fmtN(t ? ctx.parsed/t*100 : 0, 0) + '%)';
    }}}}}
  });
})();
<\/script>
</body></html>`;
  }

  async function baixarHtml() {
    const status = $('#rp-status');
    status.textContent = 'Gerando relatório em HTML…';
    const d = await dadosRelatorio();
    const chartJs = await fonteChartJs();
    const html = montarHtmlCompartilhavel(d, chartJs);
    const nome = `relatorio-alimentar-${d.fimVis.toISOString().slice(0, 10)}.html`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const file = new File([blob], nome, { type: 'text/html' });
    const tamanho = `${(blob.size / 1024).toFixed(0)} KB`;

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: nome });
        status.textContent = `Relatório em HTML enviado (${tamanho}).`;
        return;
      } catch (e) {
        if (e.name === 'AbortError') {
          status.textContent = 'Envio cancelado.';
          return;
        }
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    status.textContent = `HTML gerado: ${nome} (${tamanho}).`;
  }

  async function abrirRelatorio() {
    const dados = await dadosRelatorio();
    $('#rp-conteudo').innerHTML = montarRelatorioHtml(dados, gerarGraficos(dados));
    $('#relatorio-print').hidden = false;
    $('#rp-status').textContent =
      'Confira a prévia abaixo. “Baixar PDF” para impressão, “Enviar HTML” para mandar um relatório interativo ao médico.';
    document.body.style.overflow = 'hidden';
    $('#relatorio-print').scrollTop = 0;
  }

  function fecharRelatorio() {
    $('#relatorio-print').hidden = true;
    document.body.style.overflow = '';
  }

  /* ---- Eventos ---- */

  function init() {
    $('#seg-periodo').addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-p]');
      if (!btn) return;
      for (const b of $('#seg-periodo').children) b.classList.toggle('active', b === btn);
      periodo = Number(btn.dataset.p);
      offset = 0;
      corteManual = null; // janela nova, divisor novo
      render();
    });
    $('#cmp-data').addEventListener('change', (ev) => {
      const [y, m, d] = ev.target.value.split('-').map(Number);
      corteManual = y ? new Date(y, m - 1, d).getTime() : null;
      render();
    });
    $('#cmp-auto').addEventListener('click', () => {
      corteManual = null;
      render();
    });
    $('#btn-pdf').addEventListener('click', () => abrirRelatorio());
    $('#rp-fechar').addEventListener('click', fecharRelatorio);
    $('#rp-imprimir').addEventListener('click', () => window.print());
    $('#rp-baixar').addEventListener('click', () => baixarPdf());
    $('#rp-baixar-html').addEventListener('click', () => baixarHtml());
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !$('#relatorio-print').hidden) fecharRelatorio();
    });

    $('#btn-prev').addEventListener('click', () => {
      offset--;
      corteManual = null;
      render();
    });
    $('#btn-next').addEventListener('click', () => {
      if (offset < 0) {
        offset++;
        corteManual = null;
        render();
      }
    });


    // re-renderiza os gráficos quando o tema muda (cores dos tokens): pelo
    // sistema ou por um toggle que carimbe data-theme na raiz
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
    new MutationObserver(render).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    // versão de página única: o diário dispara este evento ao trocar de aba
    document.addEventListener('relatorios:refresh', render);

    render();
  }

  init();
})();
