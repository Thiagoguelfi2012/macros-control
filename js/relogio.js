/*
 * Seção "Relógio / pulseira inteligente" (aba Ajustes).
 * Usa window.BLE (ble.js) para: conectar, "achar relógio" (vibrar) e alarmes.
 *
 * O comando de vibração não está documentado, então tem um descobridor:
 * o usuário testa as chaves candidatas (ações do sweep) e confirma qual faz
 * o relógio vibrar; a escolha fica guardada.
 *
 * Observação: os alarmes aqui disparam enquanto o app está aberto. Para tocar
 * com o app fechado, falta o serviço em segundo plano (próxima etapa nativa).
 */
(function () {
  const box = () => document.getElementById('relogio-sec');
  if (!box()) return;

  const temBle = () => {
    try {
      return !!(window.BLE && BLE.suportado && BLE.suportado());
    } catch {
      return false;
    }
  };

  // chaves candidatas a "vibrar/achar" (ações que responderam no sweep)
  const CAND = [0x10, 0x18, 0x19, 0x21, 0x25, 0x2b, 0x2c, 0x36, 0x38, 0x3b, 0x3e, 0x48, 0x51, 0x60, 0x61, 0x72, 0x77];
  const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']; // domingo..sábado

  const pad = (n) => String(n).padStart(2, '0');
  const getCmd = () => localStorage.getItem('relogioVibraCmd') || '';
  const setCmd = (hex) => localStorage.setItem('relogioVibraCmd', hex);
  function getAlarmes() {
    try {
      return JSON.parse(localStorage.getItem('relogioAlarmes') || '[]');
    } catch {
      return [];
    }
  }
  const setAlarmes = (a) => localStorage.setItem('relogioAlarmes', JSON.stringify(a));

  let statusEl, devsEl, acharMsg, descIdx = 0;

  function status(s) {
    if (statusEl) statusEl.textContent = s;
  }

  async function vibrar() {
    const cmd = getCmd();
    if (!cmd) {
      if (acharMsg) acharMsg.textContent = 'descubra o comando de vibração primeiro';
      return false;
    }
    try {
      await BLE.ensureConnected();
      BLE.send(cmd);
      return true;
    } catch (e) {
      if (acharMsg) acharMsg.textContent = 'conecte o relógio primeiro';
      return false;
    }
  }

  function render() {
    const el = box();
    if (!el) return;
    if (!temBle()) {
      el.innerHTML = `<h3>⌚ Relógio / pulseira inteligente</h3><p class="sub">Abra pelo app <b>Macros Saúde</b> (Android) para conectar o relógio por Bluetooth.</p>`;
      return;
    }
    const cmd = getCmd();
    const alarmes = getAlarmes();
    el.innerHTML = `
      <h3>⌚ Relógio / pulseira inteligente</h3>
      <p class="sub">Conecte o relógio por Bluetooth para medir, achar e usar alarmes. (QWatch Pro fechado — uma conexão por vez.)</p>

      <div class="settings-row">
        <button class="btn" id="rel-conectar">Conectar relógio</button>
        <span id="rel-status" class="sub">desconectado</span>
      </div>
      <div id="rel-devs" class="rel-devs"></div>

      <div class="settings-row" style="margin-top:12px">
        <button class="btn" id="rel-achar">🔔 Achar relógio (vibrar)</button>
        <span id="rel-achar-msg" class="sub"></span>
      </div>
      <p class="sub" style="margin-top:6px">${cmd ? 'Comando de vibração configurado ✓' : 'Comando de vibração ainda não descoberto.'}
        <button class="btn-link" id="rel-descobrir-abrir">${cmd ? 'redescobrir' : 'descobrir agora'}</button></p>
      <div id="rel-descobrir" hidden>
        <p class="sub">Toque em <b>Testar</b>. Quando o relógio <b>vibrar</b>, toque em <b>É este</b>. Entre os testes, aperte o botão do relógio para parar a vibração.</p>
        <div class="settings-row">
          <button class="btn" id="rel-testar">Testar próximo</button>
          <span id="rel-testar-msg" class="sub"></span>
          <button class="btn btn-primary" id="rel-eeste">É este</button>
        </div>
      </div>

      <h4 style="margin-top:18px">Alarmes <span class="sub">(tocam com o app aberto)</span></h4>
      <div id="rel-alarmes"></div>
      <div class="settings-row" style="margin-top:8px;flex-wrap:wrap;gap:8px">
        <input type="time" id="rel-hora" class="rel-time" />
        <span id="rel-dias" class="rel-dias"></span>
        <button class="btn btn-primary" id="rel-add">Adicionar alarme</button>
      </div>`;

    statusEl = document.getElementById('rel-status');
    devsEl = document.getElementById('rel-devs');
    acharMsg = document.getElementById('rel-achar-msg');
    if (BLE.conectado && BLE.conectado()) status('conectado');

    document.getElementById('rel-conectar').onclick = () => {
      const a = BLE.addr();
      if (a) { status('conectando…'); BLE.connect(a); }
      else { status('procurando…'); if (devsEl) devsEl.innerHTML = '<span class="sub">escaneando 8s…</span>'; BLE.scan(); }
    };
    document.getElementById('rel-achar').onclick = async () => {
      if (acharMsg) acharMsg.textContent = 'vibrando…';
      const ok = await vibrar();
      if (ok && acharMsg) acharMsg.textContent = 'enviado (aperte o botão do relógio p/ parar)';
    };

    // descobridor
    document.getElementById('rel-descobrir-abrir').onclick = () => {
      const d = document.getElementById('rel-descobrir');
      d.hidden = !d.hidden;
    };
    document.getElementById('rel-testar').onclick = async () => {
      const msg = document.getElementById('rel-testar-msg');
      const key = CAND[descIdx % CAND.length];
      window.__relUltimaKey = key;
      descIdx++;
      try {
        await BLE.ensureConnected();
        BLE.send(BLE.frame16(key, [], false));
        msg.textContent = `testado 0x${key.toString(16)} — vibrou?`;
      } catch {
        msg.textContent = 'conecte o relógio primeiro';
      }
    };
    document.getElementById('rel-eeste').onclick = () => {
      const key = window.__relUltimaKey;
      if (key == null) { document.getElementById('rel-testar-msg').textContent = 'teste um primeiro'; return; }
      setCmd(BLE.frame16(key, [], false));
      render();
    };

    // alarmes
    renderDias();
    const h = document.getElementById('rel-hora');
    if (h) { const n = new Date(); h.value = `${pad(n.getHours())}:${pad(n.getMinutes())}`; }
    document.getElementById('rel-add').onclick = () => {
      const hora = document.getElementById('rel-hora').value;
      if (!hora) return;
      const dias = [...document.querySelectorAll('.rel-dia-chk:checked')].map((c) => Number(c.value));
      const lista = getAlarmes();
      lista.push({ id: 'a' + Date.now(), hora, dias, ativo: true });
      setAlarmes(lista);
      render();
    };
    renderAlarmes();
  }

  function renderDias() {
    const el = document.getElementById('rel-dias');
    if (!el) return;
    el.innerHTML = DIAS.map((d, i) => `<label class="rel-dia"><input type="checkbox" class="rel-dia-chk" value="${i}">${d}</label>`).join('');
  }

  function renderAlarmes() {
    const el = document.getElementById('rel-alarmes');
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
      linha.querySelector('.rel-del').onclick = () => {
        setAlarmes(getAlarmes().filter((y) => y.id !== a.id));
        renderAlarmes();
      };
      el.appendChild(linha);
    });
  }

  // device picker + status via eventos BLE
  function wireBleEvents() {
    if (!window.BLE) return;
    BLE.onScan((lista) => {
      if (!devsEl) return;
      if (!lista.length) { devsEl.innerHTML = '<span class="sub">Nenhum dispositivo.</span>'; return; }
      devsEl.innerHTML = '';
      lista.sort((a, b) => (b.name ? 1 : 0) - (a.name ? 1 : 0)).forEach((d) => {
        const b = document.createElement('button');
        b.className = 'btn rel-dev';
        b.textContent = `${d.name || '(sem nome)'} · ${d.address}`;
        b.onclick = () => { status('conectando…'); BLE.connect(d.address); if (devsEl) devsEl.innerHTML = ''; };
        devsEl.appendChild(b);
      });
    });
    BLE.onEvent((t) => {
      if (t === 'ready') status('conectado');
      else if (t === 'disconnected') status('desconectado');
      else status(t);
    });
  }

  // agendador (app aberto): checa alarmes a cada 15s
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
      vibrar();
    }
  }

  function init() {
    render();
    wireBleEvents();
    setInterval(tick, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
