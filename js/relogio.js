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
  const getCmd = () => (window.BLE && BLE.frame16 ? BLE.frame16(VIBRA_PADRAO, [], false) : '');
  const temNativo = () => !!(window.WatchNative && WatchNative.disponivel());
  const getAlarmes = () => {
    if (temNativo()) { const n = WatchNative.getAlarmes(); if (Array.isArray(n)) return n; }
    try { return JSON.parse(localStorage.getItem('relogioAlarmes') || '[]'); } catch { return []; }
  };
  const setAlarmes = (a) => {
    localStorage.setItem('relogioAlarmes', JSON.stringify(a));
    if (temNativo()) WatchNative.setAlarmes(a); // nativo reagenda via AlarmManager
  };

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
    // o 0x50 vibra ~8s; repete a cada 10s até o botão físico do relógio (ou "Parar").
    vibraTimer = setInterval(bater, 10000);
    const w = $('rel-parar-wrap'); if (w) w.hidden = false;
    const t = $('rel-parar-txt'); if (t) t.textContent = (rotulo || 'vibrando') + ' — a cada 10s até o botão';
    return true;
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

      <div id="rel-servico" hidden style="margin-top:18px;padding-top:12px;border-top:1px solid var(--border)">
        <h4 style="margin:0">Serviço em segundo plano</h4>
        <p class="sub">Mantém a conexão viva, mede os batimentos a cada 5 min e dispara os alarmes mesmo com o app fechado.</p>
        <div class="settings-row" style="flex-wrap:wrap;gap:8px">
          <button class="btn btn-primary" id="rel-serv-toggle">Ligar serviço</button>
          <span id="rel-serv-status" class="sub"></span>
        </div>
        <div class="settings-row" id="rel-bat-wrap" hidden style="margin-top:6px;flex-wrap:wrap;gap:8px">
          <button class="btn" id="rel-bat">🔋 Permitir rodar em segundo plano</button>
          <button class="btn-link" id="rel-autostart">autostart (MIUI)</button>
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

    // achar relógio (vibração 0x50 contínua, para no botão físico)
    $('rel-achar').onclick = async () => {
      const m = $('rel-achar-msg');
      if (m) m.textContent = 'vibrando…';
      const ok = await vibrarRepetir('Achar relógio');
      if (m) m.textContent = ok ? 'vibrando a cada 10s — aperte o botão do relógio ou toque Parar' : 'conecte o relógio primeiro';
    };
    $('rel-parar').onclick = () => { pararVibracao(); const m = $('rel-achar-msg'); if (m) m.textContent = 'parado'; };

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
    configurarServico();
    atualizarEstadoConexao();
  }

  function atualizarServico() {
    if (!temNativo()) return;
    const on = WatchNative.ligado();
    const btn = $('rel-serv-toggle'); if (btn) btn.textContent = on ? 'Desligar serviço' : 'Ligar serviço';
    const bf = WatchNative.botaoFrame ? WatchNative.botaoFrame() : '';
    const st = $('rel-serv-status');
    if (st) st.textContent = (on ? 'ligado — medindo a cada 5 min' : 'desligado') + (bf ? ` · pacote que parou alarme: ${bf}` : '');
    const batWrap = $('rel-bat-wrap'); if (batWrap) batWrap.hidden = !on || WatchNative.ignorandoBateria();
  }

  function configurarServico() {
    const box = $('rel-servico');
    if (!box) return;
    if (!temNativo()) { box.hidden = true; return; }
    box.hidden = false;
    // na 1ª vez, leva os alarmes do localStorage para o nativo
    try {
      const natA = WatchNative.getAlarmes();
      const locA = JSON.parse(localStorage.getItem('relogioAlarmes') || '[]');
      if (Array.isArray(natA) && natA.length === 0 && locA.length) WatchNative.setAlarmes(locA);
    } catch {}
    atualizarServico();
    $('rel-serv-toggle').onclick = () => {
      if (WatchNative.ligado()) {
        WatchNative.parar();
      } else {
        const addr = BLE.addr && BLE.addr();
        if (!addr) { const st = $('rel-serv-status'); if (st) st.textContent = 'conecte/pareie o relógio primeiro'; return; }
        WatchNative.iniciar(addr, BLE.frame16(0x50, [], false));
      }
      setTimeout(atualizarServico, 500);
    };
    $('rel-bat').onclick = () => { WatchNative.pedirBateria(); setTimeout(atualizarServico, 1500); };
    $('rel-autostart').onclick = () => WatchNative.abrirAutostart();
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
      // durante a vibração, QUALQUER pacote (fora o eco do nosso envio nos últimos 2s)
      // para o loop e é destacado — assim mapeamos qual frame o botão físico manda.
      if (vibraTimer && hex.length === 32 && (Date.now() - ultimoVibEnvio) > 2000) {
        pararVibracao();
        humano('⏹ vibração parou NESTE pacote: ' + hex + '  (me manda esse hex)');
        logRel('*', 'PAROU VIBRAÇÃO: ' + hex);
        const m = $('rel-achar-msg'); if (m) m.textContent = 'parou no pacote: ' + hex;
      }
    });
  }

  // agendador (app aberto)
  const ultimoMin = {};
  function tick() {
    if (temNativo()) return; // no app, os alarmes disparam pelo serviço (AlarmManager), app aberto ou fechado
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
