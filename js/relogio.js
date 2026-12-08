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

  const VIBRA_PADRAO = 0x10; // chave de vibração confirmada no QWatch Pro (h59)
  const frameVibra = () => (window.BLE && BLE.frame16 ? BLE.frame16(VIBRA_PADRAO, [], false) : '');
  const getCmd = () => localStorage.getItem('relogioVibraCmd') || frameVibra();
  const setCmd = (hex) => localStorage.setItem('relogioVibraCmd', hex);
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
    vibraTimer = setInterval(bater, 5000); // repete a cada 5s até parar
    const w = $('rel-parar-wrap'); if (w) w.hidden = false;
    const t = $('rel-parar-txt'); if (t) t.textContent = rotulo || 'vibrando…';
    return true;
  }

  // ---- descoberta automática do comando de vibração ----
  let descRun = false;
  let descAtual = null;
  async function descobrirAuto() {
    if (descRun) return;
    setCmd('');
    atualizarCmdInfo();
    descRun = true;
    descAtual = null;
    const msg = (m) => { const e = $('rel-desc-msg'); if (e) e.textContent = m; };
    for (let i = 0; i < CAND.length && descRun; i++) {
      descAtual = CAND[i];
      msg(`testando 0x${descAtual.toString(16)} (${i + 1}/${CAND.length}) — vibrou? toque “É este”`);
      try {
        await BLE.ensureConnected();
        BLE.send(BLE.frame16(descAtual, [], false));
      } catch {
        msg('conecte o relógio primeiro');
        descRun = false;
        return;
      }
      await sleep(4000);
    }
    if (descRun) { msg('fim — nenhum vibrou? toque em redescobrir p/ repetir'); descRun = false; }
  }
  function atualizarCmdInfo() {
    const e = $('rel-cmd-info');
    if (!e) return;
    const c = getCmd();
    const k = c && c.length >= 2 ? '0x' + (parseInt(c.slice(0, 2), 16) & 0x7f).toString(16) : '—';
    e.textContent = `Comando de vibração: ${k} ✓`;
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
        <p class="sub">Já vem configurado (0x10). Se em outro relógio não vibrar, toque <b>redescobrir</b>: ele testa sozinho e você confirma em <b>“É este”</b>.</p>
        <div class="settings-row">
          <button class="btn" id="rel-desc-start">Descobrir automático</button>
          <button class="btn btn-primary" id="rel-eeste">É este</button>
          <span id="rel-desc-msg" class="sub"></span>
        </div>
      </div>

      <h4 style="margin-top:18px">Alarmes <span class="sub">(tocam com o app aberto)</span></h4>
      <div id="rel-alarmes"></div>
      <div class="settings-row" style="margin-top:8px;flex-wrap:wrap;gap:8px">
        <input type="time" id="rel-hora" class="rel-time" />
        <span id="rel-dias" class="rel-dias"></span>
        <button class="btn btn-primary" id="rel-add">Adicionar alarme</button>
      </div>

      <details id="rel-console" class="rel-console" hidden>
        <summary>Comandos (avançado)</summary>
        <div class="rel-cmds" id="rel-cmds"></div>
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
      if (m) m.textContent = ok ? 'vibrando a cada 5s — toque “Parar” ou o botão do relógio' : 'conecte o relógio primeiro';
    };
    $('rel-parar').onclick = () => { pararVibracao(); const m = $('rel-achar-msg'); if (m) m.textContent = 'parado'; };
    $('rel-redescobrir').onclick = () => descobrirAuto();
    $('rel-desc-start').onclick = () => descobrirAuto();
    $('rel-eeste').onclick = () => {
      if (descAtual == null) { const e = $('rel-desc-msg'); if (e) e.textContent = 'inicie a descoberta primeiro'; return; }
      descRun = false;
      setCmd(BLE.frame16(descAtual, [], false));
      atualizarCmdInfo();
      const e = $('rel-desc-msg'); if (e) e.textContent = `salvo: 0x${descAtual.toString(16)} ✓`;
    };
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
    mostrarConsole(BLE.conectado && BLE.conectado());
    if (BLE.conectado && BLE.conectado()) status('conectado');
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
      const diasTxt = a.dias && a.dias.length ? a.dias.map((d) => DIAS[d]).join(' ') : 'todos os dias';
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
