/*
 * Painel BLE (experimental) — fala direto com o relógio pelo cano nativo
 * (window.AndroidBle). O nativo só conecta e passa bytes; aqui a gente monta
 * os comandos (frame de 16 bytes / 0xBC) e lê as respostas.
 *
 * Objetivo desta fase: confirmar que o relógio responde no serviço certo
 * (NUS 6e40fff0) e descobrir quais comandos trazem FC/passos/sono.
 */
(function () {
  const AB = () => (typeof window !== 'undefined' ? window.AndroidBle : null);
  function temBle() {
    try {
      return !!(AB() && typeof AB().suportado === 'function' && AB().suportado());
    } catch {
      return false;
    }
  }

  const bytesToHex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

  // frame de CONTROLE (16 bytes): [key|status][14 payload][checksum = soma&0xFF]
  function frame16(key, payload, status) {
    const b = new Uint8Array(16);
    b[0] = (key & 0x7f) | (status ? 0x80 : 0);
    const p = payload || [];
    for (let i = 0; i < Math.min(14, p.length); i++) b[1 + i] = p[i] & 0xff;
    let s = 0;
    for (let i = 0; i < 15; i++) s += b[i];
    b[15] = s & 0xff;
    return bytesToHex(b);
  }

  // comandos candidatos (chaves da engenharia reversa)
  const CMDS = [
    ['Init/caps (0x01)', 0x01],
    ['Bateria (0x03)', 0x03],
    ['Hora/formato (0x0A)', 0x0a],
    ['FC config (0x16)', 0x16],
    ['SpO₂ medir (0x69)', 0x69],
    ['SpO₂ auto (0x6A)', 0x6a],
    ['Sono det. (0x44)', 0x44],
    ['PA hist. (0x14)', 0x14],
  ];

  let logEl, statusEl, devsEl, statusBit;
  const linhas = [];

  function log(dir, hex) {
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let extra = '';
    if (dir === '<' && hex.length === 32) {
      const b0 = parseInt(hex.slice(0, 2), 16);
      extra = ` key=0x${(b0 & 0x7f).toString(16)}${b0 & 0x80 ? ' [status]' : ''}`;
    } else if (dir === '<' && hex.slice(0, 2) === 'bc') {
      const cmd = parseInt(hex.slice(2, 4), 16);
      extra = ` BC cmd=0x${cmd.toString(16)}`;
    }
    linhas.push(`${hora} ${dir} ${hex}${extra}`);
    if (linhas.length > 200) linhas.shift();
    if (logEl) {
      logEl.textContent = linhas.join('\n');
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function setStatus(s) {
    if (statusEl) statusEl.textContent = s;
  }

  // callbacks chamados pelo nativo
  window.__bleScan = function (json) {
    let lista = [];
    try {
      lista = JSON.parse(json);
    } catch {
      lista = [];
    }
    if (!devsEl) return;
    if (!lista.length) {
      devsEl.innerHTML = '<span class="sub">Nenhum dispositivo encontrado.</span>';
      return;
    }
    devsEl.innerHTML = '';
    lista
      .sort((a, b) => (b.name ? 1 : 0) - (a.name ? 1 : 0))
      .forEach((d) => {
        const btn = document.createElement('button');
        btn.className = 'ble-dev';
        btn.textContent = `${d.name || '(sem nome)'} · ${d.address}`;
        btn.onclick = () => {
          setStatus('conectando…');
          try {
            AB().connect(d.address);
          } catch (e) {
            setStatus('erro: ' + e);
          }
        };
        devsEl.appendChild(btn);
      });
  };

  window.__bleEvent = function (tipo) {
    setStatus(tipo);
    log('*', tipo);
  };

  window.__bleData = function (hex) {
    log('<', hex);
  };

  function enviar(hex) {
    try {
      AB().send(hex);
      log('>', hex);
    } catch (e) {
      log('*', 'erro envio: ' + e);
    }
  }

  function montar() {
    const box = document.getElementById('ble-painel');
    if (!box) return;
    if (!temBle()) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `
      <details class="ble-box">
        <summary>Relógio (BLE) — experimental</summary>
        <div class="ble-inner">
          <div class="ble-row">
            <button id="ble-scan" class="btn btn-primary">Procurar relógio</button>
            <span id="ble-status" class="sub">desconectado</span>
          </div>
          <div id="ble-devs" class="ble-devs"></div>
          <label class="ble-chk"><input type="checkbox" id="ble-status-bit"> bit status (0x80)</label>
          <div id="ble-cmds" class="ble-cmds"></div>
          <div class="ble-row">
            <input id="ble-hex" placeholder="hex cru (ex.: bc01...)" />
            <button id="ble-send">Enviar</button>
            <button id="ble-clear">Limpar</button>
            <button id="ble-disc">Desconectar</button>
          </div>
          <pre id="ble-log" class="ble-log"></pre>
        </div>
      </details>`;

    logEl = document.getElementById('ble-log');
    statusEl = document.getElementById('ble-status');
    devsEl = document.getElementById('ble-devs');
    statusBit = document.getElementById('ble-status-bit');

    document.getElementById('ble-scan').onclick = () => {
      setStatus('procurando…');
      if (devsEl) devsEl.innerHTML = '<span class="sub">escaneando 8s…</span>';
      try {
        AB().scan();
      } catch (e) {
        setStatus('erro: ' + e);
      }
    };

    const cmdsEl = document.getElementById('ble-cmds');
    CMDS.forEach(([rotulo, key]) => {
      const b = document.createElement('button');
      b.className = 'ble-cmd';
      b.textContent = rotulo;
      b.onclick = () => enviar(frame16(key, [], statusBit && statusBit.checked));
      cmdsEl.appendChild(b);
    });

    document.getElementById('ble-send').onclick = () => {
      const h = (document.getElementById('ble-hex').value || '').replace(/[^0-9a-fA-F]/g, '');
      if (h.length >= 2) enviar(h.toLowerCase());
    };
    document.getElementById('ble-clear').onclick = () => {
      linhas.length = 0;
      if (logEl) logEl.textContent = '';
    };
    document.getElementById('ble-disc').onclick = () => {
      try {
        AB().disconnect();
      } catch {}
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
