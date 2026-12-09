/*
 * Seção "Relógio / pulseira inteligente" (aba Ajustes) — centro de controle BLE.
 * Usa window.BLE (ble.js): conectar, comandos em botões, achar relógio (vibrar),
 * descoberta automática do comando de vibração e alarmes.
 *
 * O comando de vibração não está documentado: a descoberta testa as chaves de
 * ação automaticamente e o usuário confirma "É este" quando o relógio vibra.
 * Alarmes aqui tocam com o app aberto (o serviço em background vem depois).
 */
(function () {
  if (!document.getElementById('relogio-sec')) return;

  const temBle = () => {
    try { return !!(window.BLE && BLE.suportado && BLE.suportado()); } catch { return false; }
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, '0');
  const $ = (id) => document.getElementById(id);

  const VIBRA_PADRAO = 0x50; // vibração CONTÍNUA confirmada no QWatch Pro (para só no botão físico)
  const frameVibra = () => (window.BLE && BLE.frame16 ? BLE.frame16(VIBRA_PADRAO, [], false) : '');
  const getCmd = () => localStorage.getItem('relogioVibraCmd') || frameVibra();
  const setCmd = (hex) => localStorage.setItem('relogioVibraCmd', hex);
  const getModo = () => localStorage.getItem('relogioVibraModo') || 'continuo'; // 'pulso' | 'continuo'
  const setModo = (m) => localStorage.setItem('relogioVibraModo', m);
  const getAlarmes = () => { try { return JSON.parse(localStorage.getItem('relogioAlarmes') || '[]'); } catch { return []; } };
  const setAlarmes = (a) => localStorage.setItem('relogioAlarmes', JSON.stringify(a));

  // comandos conhecidos (do mapa de engenharia reversa). [rótulo, key, payload]
  const CMDS = [
    ['Caps/init', 0x01, []],
    ['Bateria', 0x03, []],
    ['Hora/formato', 0x0a, []],
    ['Pressão (hist.)', 0x14, []],
    ['FC config', 0x16, []],
    ['Clima', 0x1a, []],
    ['Estresse', 0x37, []],
    ['Notificações', 0x3c, []],
    ['Sono', 0x44, []],
    ['Medir FC/SpO₂', 0x69, [1]],
    ['SpO₂ auto', 0x6a, [1]],
  ];
  // chaves candidatas a vibrar/achar (ações do sweep)
  const CAND = [0x10, 0x18, 0x19, 0x21, 0x25, 0x2b, 0x2c, 0x36, 0x38, 0x3b, 0x3e, 0x48, 0x51, 0x60, 0x61, 0x72, 0x77];
  const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const linhas = [];
  function logRel(dir, hex) {
    const el = $('rel-log');
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let extra = '';
    if (dir === '<' && hex.length === 32) {
      const b0 = parseInt(hex.slice(0, 2), 16);
      extra = ` key=0x${(b0 & 0x7f).toString(16)}${b0 & 0x80 ? ' [st]' : ''}`;
    }
    linhas.push(`${hora} ${dir} ${hex}${extra}`);
    if (linhas.length > 150) linhas.shift();
    if (el) { el.textContent = linhas.join('\n'); el.scrollTop = el.scrollHeight; }
  }
  const status = (s) => { const el = $('rel-status'); if (el) el.textContent = s; };
  function mostrarConsole(on) {
    const c = $('rel-console');
    if (c) c.hidden = !on;
  }

  function enviar(hex) {
    try { BLE.send(hex); logRel('>', hex); } catch {}
  }

  // ---- leitura humanizada dos frames recebidos (offsets da doc QWatch) ----
  const humanoLinhas = [];
  function humano(txt) {
    const el = $('rel-humano');
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    humanoLinhas.push(`${hora}  ${txt}`);
    if (humanoLinhas.length > 20) humanoLinhas.shift();
    if (el) { el.textContent = humanoLinhas.join('\n'); el.scrollTop = el.scrollHeight; }
  }
  function bytesFrame(hex) { const b = []; for (let i = 0; i < hex.length; i += 2) b.push(parseInt(hex.slice(i, i + 2), 16)); return b; }

  // Recebe o frame de 16 bytes; payload = bytes 1..14 (p[0] = byte1 do frame).
  function humanizar(hexRaw) {
    const hex = (hexRaw || '').toLowerCase();
    if (hex.length !== 32) return null;
    const b = bytesFrame(hex);
    const key = b[0] & 0x7f;
    const resp = !!(b[0] & 0x80);
    const p = b.slice(1, 15);
    if (p.every((x) => x === 0xee)) return { texto: `0x${key.toString(16)}: comando não suportado por este relógio` };
    switch (key) {
      case 0x03:
        return { texto: `🔋 Bateria: ${p[0]}%${p[1] === 1 ? ' (carregando)' : ''}` };
      case 0x14: { // pressão — 1 registro por frame (ts LE 4B + sys + dia)
        const ts4 = p.slice(0, 4);
        if (ts4.every((x) => x === 0xff)) return { texto: '🩸 Pressão: fim do histórico' };
        const sys = p[4], dia = p[5];
        if (!sys || !dia) return null;
        const localSec = ((p[0]) | (p[1] << 8) | (p[2] << 16) | (p[3] << 24)) >>> 0;
        const epochSec = localSec + new Date().getTimezoneOffset() * 60;
        const dt = new Date(epochSec * 1000);
        const quando = isFinite(dt) ? dt.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
        return {
          texto: `🩸 Pressão: ${sys}/${dia} mmHg${quando ? ' · ' + quando : ''}`,
          salvar: { tipo: 'pressao', valor: sys, valor2: dia, ts: dt.toISOString(), origem: 'relogio' },
        };
      }
      case 0x69:
      case 0x6a: { // medição composta: p0=tipo, valores em p2/p3/p4
        const t = p[0], v1 = p[2], v2 = p[3], v3 = p[4];
        const pistas = [];
        if (v1 >= 40 && v1 <= 220) pistas.push(`FC?${v1}`);
        if (v1 >= 85 && v1 <= 100) pistas.push(`SpO₂?${v1}`);
        if (v1 >= 90 && v1 <= 200 && v2 >= 40 && v2 <= 130) pistas.push(`PA?${v1}/${v2}`);
        if (v2 >= 90 && v2 <= 200 && v3 >= 40 && v3 <= 130) pistas.push(`PA?${v2}/${v3}`);
        return { texto: `❤️ 0x${key.toString(16)} tipo=${t} [${v1} ${v2} ${v3}]${pistas.length ? ' · ' + pistas.join(' ') : ''}` };
      }
      case 0x37:
        return p[0] === 0 ? { texto: `🧠 Estresse: ${p[1]} registro(s)…` } : null;
      case 0x0a:
        return { texto: `🕒 ${p[1] === 0 ? '24h' : '12h'}, ${p[2] === 0 ? 'métrico' : 'imperial'} · perfil: idade ${p[4]}, alt ${p[5]}cm, peso ${p[6]}kg` };
      case 0x01:
        return { texto: '⚙️ Capacidades do relógio recebidas' };
      case 0x16:
        return { texto: `❤️ Config. FC: ${p[0] ? 'ligado' : 'desligado'}, intervalo ${p[1] || '?'} min` };
      case 0x44:
        return { texto: '🛏️ Sono: dados recebidos' };
      default:
        return { texto: `0x${key.toString(16)}${resp ? ' [resp]' : ''} · ${p.slice(0, 6).join(' ')}…` };
    }
  }
  function processarFrame(hex) {
    let r;
    try { r = humanizar(hex); } catch { r = null; }
    if (!r) return;
    humano(r.texto);
    if (r.salvar && window.MacroDB && MacroDB.saveSaude) {
      try { MacroDB.saveSaude(r.salvar); } catch {}
    }
  }

  // ---- vibração repetida (alarme / achar) até parar ----
  let vibraTimer = null;
  let ultimoVibEnvio = 0;
  const cmdKey = () => { const c = getCmd(); return c && c.length >= 2 ? (parseInt(c.slice(0, 2), 16) & 0x7f) : VIBRA_PADRAO; };
  function pararVibracao() {
    if (vibraTimer) { clearInterval(vibraTimer); vibraTimer = null; }
    const w = $('rel-parar-wrap'); if (w) w.hidden = true;
  }
  async function vibrarRepetir(rotulo) {
    const cmd = getCmd();
    if (!cmd) return false;
    try { await BLE.ensureConnected(); } catch { return false; }
    pararVibracao();
    const bater = () => { ultimoVibEnvio = Date.now(); try { BLE.send(cmd); logRel('>', cmd + ' ·vibra'); } catch {} };
    bater();
    // contínuo: envia 1x e o relógio vibra até o botão físico (sem "Parar").
    // pulso: reenvia a cada 5s e mostra o botão "Parar".
    const continuo = getModo() === 'continuo';
    if (!continuo) vibraTimer = setInterval(bater, 5000);
    const w = $('rel-parar-wrap'); if (w) w.hidden = continuo;
    const t = $('rel-parar-txt'); if (t) t.textContent = (rotulo || 'vibrando') + ' — repete a cada 5s';
    return true;
  }

  // ---- descoberta automática do comando de vibração (varre as 128 chaves) ----
  const DESC_MIN = 0x00, DESC_MAX = 0x7f, DESC_MS = 2500;
  const hx = (k) => '0x' + k.toString(16).padStart(2, '0');
  let descRun = false;
  let descAtual = null;
  const msgDesc = (m) => { const e = $('rel-desc-msg'); if (e) e.textContent = m; };
  function mostrarChave() {
    const k = $('rel-desc-key'); if (k) k.textContent = descAtual == null ? '—' : hx(descAtual);
  }
  async function enviarChave(key) {
    descAtual = key;
    mostrarChave();
    for (let t = 0; t < 3; t++) {
      try {
        await BLE.ensureConnected();
        const f = BLE.frame16(key, [], false);
        BLE.send(f);
        logRel('>', f + ` ·teste ${hx(key)}`);
        return true;
      } catch {
        msgDesc(`reconectando… (${hx(key)})`);
        await sleep(1500);
      }
    }
    return false;
  }
  async function descobrirAuto() {
    if (descRun) return;
    descRun = true;
    for (let k = DESC_MIN; k <= DESC_MAX && descRun; k++) {
      msgDesc(`testando ${hx(k)} (${k - DESC_MIN + 1}/${DESC_MAX - DESC_MIN + 1}) — vibrou? toque “Senti!”`);
      const ok = await enviarChave(k);
      if (!ok) { msgDesc(`pausado em ${hx(k)} — reconecte e toque “Descobrir” p/ continuar`); descRun = false; return; }
      await sleep(DESC_MS);
    }
    if (descRun) { msgDesc('fim das 128 chaves — nenhuma vibrou? toque “Descobrir” de novo'); descRun = false; }
  }
  function passoDesc(delta) {
    descRun = false;
    let k = (descAtual == null ? DESC_MIN : descAtual) + delta;
    if (k < DESC_MIN) k = DESC_MIN; if (k > DESC_MAX) k = DESC_MAX;
    enviarChave(k).then((ok) => msgDesc(ok ? `reenviado ${hx(k)}` : 'conecte o relógio'));
  }
  function confirmarVibra(modo) {
    if (descAtual == null) { msgDesc('inicie a descoberta primeiro'); return; }
    descRun = false;
    setCmd(BLE.frame16(descAtual, [], false));
    setModo(modo);
    atualizarCmdInfo();
    msgDesc(`salvo: ${hx(descAtual)} (${modo === 'continuo' ? 'contínuo' : 'pulso 5s'}) ✓`);
  }
  function atualizarCmdInfo() {
    const e = $('rel-cmd-info');
    if (!e) return;
    const c = getCmd();
    const k = c && c.length >= 2 ? hx(parseInt(c.slice(0, 2), 16) & 0x7f) : '—';
    e.textContent = `Vibração: ${k} (${getModo() === 'continuo' ? 'contínuo' : 'pulso 5s'}) ✓`;
  }

  function render() {
    const el = document.getElementById('relogio-sec');
    if (!el) return;
    if (!temBle()) {
      el.innerHTML = `<h3>⌚ Relógio / pulseira inteligente</h3><p class="sub">Abra pelo app <b>Macros Saúde</b> (Android) para conectar o relógio por Bluetooth.</p>`;
      return;
    }
    el.innerHTML = `
      <h3>⌚ Relógio / pulseira inteligente</h3>
      <p class="sub">Conecte por Bluetooth para medir, achar e usar alarmes. (QWatch Pro fechado — uma conexão por vez.)</p>

      <div class="settings-row">
        <button class="btn btn-primary" id="rel-conectar">Conectar relógio</button>
        <button class="btn" id="rel-desconectar">Desconectar</button>
        <span id="rel-status" class="sub">desconectado</span>
      </div>
      <div id="rel-devs" class="rel-devs"></div>

      <div class="settings-row" style="margin-top:12px">
        <button class="btn" id="rel-achar">🔔 Achar relógio (vibrar)</button>
        <span id="rel-achar-msg" class="sub"></span>
      </div>
      <div class="settings-row" id="rel-parar-wrap" hidden style="margin-top:8px">
        <button class="btn" id="rel-parar" style="background:#c0392b;color:#fff;border-color:#c0392b">⏹ Parar vibração</button>
        <span id="rel-parar-txt" class="sub">vibrando…</span>
      </div>
      <p class="sub" style="margin-top:4px"><span id="rel-cmd-info"></span>
        <button class="btn-link" id="rel-redescobrir">redescobrir</button></p>
      <div id="rel-desc">
        <p class="sub">Já vem configurado (0x50, contínuo — para no botão do relógio). Se quiser trocar, toque <b>Descobrir</b>: varre as <b>128 chaves</b> (0x00–0x7F). Quando vibrar, toque <b>“Senti!”</b>, ajuste com ◀ ▶ e confirme <b>contínuo</b> ou <b>pulso</b>.</p>
        <div class="settings-row" style="flex-wrap:wrap;gap:6px">
          <button class="btn btn-primary" id="rel-desc-start">▶ Descobrir (128)</button>
          <button class="btn" id="rel-desc-pausar">⏸ Senti!</button>
          <button class="btn" id="rel-desc-prev">◀</button>
          <span id="rel-desc-key" style="font-family:monospace;min-width:48px;text-align:center">—</span>
          <button class="btn" id="rel-desc-next">▶</button>
        </div>
        <div class="settings-row" style="margin-top:6px;flex-wrap:wrap;gap:6px">
          <button class="btn btn-primary" id="rel-eeste-cont">É este — contínuo</button>
          <button class="btn" id="rel-eeste-pulso">É este — pulso 5s</button>
          <span id="rel-desc-msg" class="sub"></span>
        </div>
      </div>

      <h4 style="margin-top:18px">Alarmes <span class="sub">(sem dia = toca uma vez)</span></h4>
      <div id="rel-alarmes"></div>
      <div class="settings-row" style="margin-top:8px;flex-wrap:wrap;gap:8px">
        <input type="time" id="rel-hora" class="rel-time" />
        <span id="rel-dias" class="rel-dias"></span>
        <button class="btn btn-primary" id="rel-add">Adicionar alarme</button>
      </div>

      <details id="rel-console" class="rel-console" hidden>
        <summary>Comandos (avançado)</summary>
        <div class="rel-cmds" id="rel-cmds"></div>
        <div class="rel-humano-wrap">
          <div class="sub" style="margin:8px 0 2px">Resultado</div>
          <pre id="rel-humano" class="rel-humano"></pre>
        </div>
        <div class="settings-row" style="margin-top:8px">
          <input id="rel-hex" class="rel-time" placeholder="hex cru" />
          <button class="btn" id="rel-send">Enviar</button>
          <button class="btn" id="rel-limpar">Limpar log</button>
        </div>
        <div class="settings-row ble-sweep" style="margin-top:8px;flex-wrap:wrap;gap:6px">
          <span class="sub">Varredura</span> de <input id="rel-de" class="rel-time" style="width:48px" value="01" />
          até <input id="rel-ate" class="rel-time" style="width:48px" value="7f" />
          <select id="rel-modo"><option value="0">consulta (seguro)</option><option value="1">iniciar</option></select>
          <button class="btn" id="rel-varrer">Varrer</button>
        </div>
        <pre id="rel-resumo" class="ble-log"></pre>
        <pre id="rel-log" class="ble-log"></pre>
      </details>`;

    // conexão
    $('rel-conectar').onclick = () => {
      const a = BLE.addr();
      if (a) { status('conectando…'); BLE.connect(a); }
      else { status('procurando…'); const d = $('rel-devs'); if (d) d.innerHTML = '<span class="sub">escaneando 8s…</span>'; BLE.scan(); }
    };
    $('rel-desconectar').onclick = () => BLE.disconnect();

    // achar + descoberta
    $('rel-achar').onclick = async () => {
      const m = $('rel-achar-msg');
      if (m) m.textContent = 'vibrando…';
      const ok = await vibrarRepetir('Achar relógio');
      if (m) m.textContent = ok
        ? (getModo() === 'continuo' ? 'vibrando — aperte o botão do relógio p/ parar' : 'vibrando a cada 5s — toque “Parar” ou o botão')
        : 'conecte o relógio primeiro';
    };
    $('rel-parar').onclick = () => { pararVibracao(); const m = $('rel-achar-msg'); if (m) m.textContent = 'parado'; };
    $('rel-redescobrir').onclick = () => descobrirAuto();
    $('rel-desc-start').onclick = () => descobrirAuto();
    $('rel-desc-pausar').onclick = () => { descRun = false; msgDesc(descAtual == null ? 'nada testado ainda' : `parado em ${hx(descAtual)} — ajuste ◀ ▶ e confirme`); };
    $('rel-desc-prev').onclick = () => passoDesc(-1);
    $('rel-desc-next').onclick = () => passoDesc(1);
    $('rel-eeste-cont').onclick = () => confirmarVibra('continuo');
    $('rel-eeste-pulso').onclick = () => confirmarVibra('pulso');
    atualizarCmdInfo();

    // console de comandos
    const cmdsEl = $('rel-cmds');
    CMDS.forEach(([rot, key, pl]) => {
      const b = document.createElement('button');
      b.className = 'btn rel-cmd';
      b.textContent = rot;
      b.onclick = async () => { try { await BLE.ensureConnected(); enviar(BLE.frame16(key, pl, false)); } catch { logRel('*', 'conecte primeiro'); } };
      cmdsEl.appendChild(b);
    });
    $('rel-send').onclick = () => {
      const h = ($('rel-hex').value || '').replace(/[^0-9a-fA-F]/g, '').toLowerCase();
      if (h.length >= 2) enviar(h);
    };
    $('rel-limpar').onclick = () => { linhas.length = 0; const e = $('rel-log'); if (e) e.textContent = ''; };
    $('rel-varrer').onclick = async () => {
      const de = parseInt($('rel-de').value || '01', 16) & 0x7f;
      const ate = parseInt($('rel-ate').value || '7f', 16) & 0x7f;
      const modo = parseInt($('rel-modo').value, 10);
      if (modo === 1 && !confirm('Modo "iniciar" pode disparar ações no relógio. Continuar?')) return;
      const res = $('rel-resumo');
      if (res) res.textContent = 'varrendo…';
      await BLE.varrer(de, ate, modo, {
        onFrame: (hex) => logRel('<', hex),
        onLog: (m) => logRel('*', m),
        onProg: (k) => { if (res) res.textContent = `varrendo… 0x${k.toString(16)}`; },
        onFim: (txt) => { if (res) res.textContent = txt; },
      });
    };

    // alarmes
    renderDias();
    const h = $('rel-hora');
    if (h) { const n = new Date(); h.value = `${pad(n.getHours())}:${pad(n.getMinutes())}`; }
    $('rel-add').onclick = () => {
      const hora = $('rel-hora').value;
      if (!hora) return;
      const dias = [...document.querySelectorAll('.rel-dia-chk:checked')].map((c) => Number(c.value));
      const lista = getAlarmes();
      lista.push({ id: 'a' + Date.now(), hora, dias, ativo: true });
      setAlarmes(lista);
      renderAlarmes();
    };
    renderAlarmes();
    atualizarEstadoConexao();
  }

  // Ao abrir os Ajustes, confirma se o relógio continua conectado no nativo
  // (a conexão sobrevive à troca de aba; só o estado em JS zera).
  async function atualizarEstadoConexao() {
    if (BLE.conectado && BLE.conectado()) { status('conectado'); mostrarConsole(true); return; }
    if (!BLE.addr || !BLE.addr()) { status('desconectado'); mostrarConsole(false); return; }
    status('verificando…');
    let vivo = false;
    try { vivo = BLE.verificar ? await BLE.verificar() : false; } catch {}
    status(vivo ? 'conectado' : 'desconectado');
    mostrarConsole(vivo);
  }

  function renderDias() {
    const el = $('rel-dias');
    if (el) el.innerHTML = DIAS.map((d, i) => `<label class="rel-dia"><input type="checkbox" class="rel-dia-chk" value="${i}">${d}</label>`).join('');
  }

  function renderAlarmes() {
    const el = $('rel-alarmes');
    if (!el) return;
    const lista = getAlarmes();
    if (!lista.length) { el.innerHTML = '<p class="sub">Nenhum alarme.</p>'; return; }
    el.innerHTML = '';
    lista.forEach((a) => {
      const linha = document.createElement('div');
      linha.className = 'rel-alarme';
      const diasTxt = a.dias && a.dias.length ? a.dias.map((d) => DIAS[d]).join(' ') : 'uma vez';
      linha.innerHTML = `
        <span class="rel-alarme-h">${a.hora}</span>
        <span class="rel-alarme-d sub">${diasTxt}</span>
        <label class="rel-sw"><input type="checkbox" class="rel-at" ${a.ativo ? 'checked' : ''}> ativo</label>
        <button class="btn-link rel-del">remover</button>`;
      linha.querySelector('.rel-at').onchange = (e) => {
        const l = getAlarmes();
        const x = l.find((y) => y.id === a.id);
        if (x) { x.ativo = e.target.checked; setAlarmes(l); }
      };
      linha.querySelector('.rel-del').onclick = () => { setAlarmes(getAlarmes().filter((y) => y.id !== a.id)); renderAlarmes(); };
      el.appendChild(linha);
    });
  }

  function wireBleEvents() {
    BLE.onScan((lista) => {
      const el = $('rel-devs');
      if (!el) return;
      if (!lista.length) { el.innerHTML = '<span class="sub">Nenhum dispositivo.</span>'; return; }
      el.innerHTML = '';
      lista.sort((a, b) => (b.name ? 1 : 0) - (a.name ? 1 : 0)).forEach((d) => {
        const b = document.createElement('button');
        b.className = 'btn rel-dev';
        b.textContent = `${d.name || '(sem nome)'} · ${d.address}`;
        b.onclick = () => { status('conectando…'); BLE.connect(d.address); const dv = $('rel-devs'); if (dv) dv.innerHTML = ''; };
        el.appendChild(b);
      });
    });
    BLE.onEvent((t) => {
      if (t === 'ready') { status('conectado'); mostrarConsole(true); }
      else if (t === 'disconnected') { status('desconectado'); mostrarConsole(false); }
      else status(t);
    });
    BLE.onData((hex) => {
      logRel('<', hex);
      processarFrame(hex); // leitura humanizada + salva pressão no banco
      // botão físico do relógio costuma devolver um frame com a mesma chave → para a vibração
      if (vibraTimer && hex.length === 32 && (Date.now() - ultimoVibEnvio) > 2000) {
        const k = parseInt(hex.slice(0, 2), 16) & 0x7f;
        if (k === cmdKey()) pararVibracao();
      }
    });
  }

  // agendador (app aberto)
  const ultimoMin = {};
  function tick() {
    const lista = getAlarmes();
    if (!lista.length) return;
    const now = new Date();
    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const dia = now.getDay();
    const minKey = now.toISOString().slice(0, 16);
    for (const a of lista) {
      if (!a.ativo || a.hora !== hhmm) continue;
      if (a.dias && a.dias.length && !a.dias.includes(dia)) continue;
      if (ultimoMin[a.id] === minKey) continue;
      ultimoMin[a.id] = minKey;
      vibrarRepetir('Alarme ' + a.hora);
      if (!a.dias || !a.dias.length) { // sem dias = toca uma vez e desativa
        const l = getAlarmes();
        const x = l.find((y) => y.id === a.id);
        if (x) { x.ativo = false; setAlarmes(l); }
        renderAlarmes();
      }
    }
  }

  function init() {
    render();
    if (window.BLE) wireBleEvents();
    setInterval(tick, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
