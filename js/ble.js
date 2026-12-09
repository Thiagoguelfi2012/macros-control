/*
 * BLE — fala direto com o relógio QWatch Pro pelo cano nativo (window.AndroidBle).
 *
 * Expõe window.BLE (scan/connect/send + pub-sub de eventos/dados) e monta:
 *  - "Medir agora": dispara uma medição (0x69), lê a FC ao vivo e salva no banco.
 *  - Painel de depuração (experimental) para explorar o protocolo.
 *
 * Protocolo confirmado na engenharia reversa + testes:
 *  - Frame de controle de 16 bytes: [key|status][14 payload][checksum = soma&0xFF].
 *  - 0x69 com payload[0]=1 inicia a medição; o relógio transmite ~30s.
 *    No retorno, byte3 = frequência cardíaca (bpm). payload[0]=0 encerra.
 */
(function () {
  const AB = () => (typeof window !== 'undefined' ? window.AndroidBle : null);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function suportado() {
    try {
      return !!(AB() && typeof AB().suportado === 'function' && AB().suportado());
    } catch {
      return false;
    }
  }

  const bytesToHex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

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

  // ---- pub/sub + estado de conexão ----
  const subsData = [];
  const subsEvent = [];
  const subsScan = [];
  let conectado = false;

  window.__bleData = (hex) => subsData.forEach((f) => { try { f(hex); } catch {} });
  window.__bleScan = (json) => {
    let l = [];
    try { l = JSON.parse(json); } catch { l = []; }
    subsScan.forEach((f) => { try { f(l); } catch {} });
  };
  window.__bleEvent = (t) => {
    if (t === 'ready') conectado = true;
    else if (t === 'disconnected' || t === 'no_service' || t === 'no_notify' || t.indexOf('erro') === 0) conectado = false;
    subsEvent.forEach((f) => { try { f(t); } catch {} });
  };

  const BLE = {
    suportado,
    frame16,
    scan() { try { AB().scan(); } catch {} },
    connect(addr) {
      try { localStorage.setItem('bleWatchAddr', addr); } catch {}
      try { AB().connect(addr); } catch {}
    },
    disconnect() { try { AB().disconnect(); } catch {} },
    send(hex) { try { AB().send(hex); } catch {} },
    onData(f) { subsData.push(f); },
    onEvent(f) { subsEvent.push(f); },
    onScan(f) { subsScan.push(f); },
    off(arr, f) { const i = arr.indexOf(f); if (i >= 0) arr.splice(i, 1); },
    conectado: () => conectado,
    addr: () => { try { return localStorage.getItem('bleWatchAddr') || ''; } catch { return ''; } },
    ensureConnected() {
      return new Promise((res, rej) => {
        if (conectado) { res(); return; }
        const a = BLE.addr();
        if (!a) { rej(new Error('sem relógio pareado')); return; }
        // A conexão vive no nativo e sobrevive à troca de abas; só o estado em JS
        // zera. Primeiro sondamos (envia bateria e espera qualquer frame): se já
        // está conectado (p.ex. conectado nos Ajustes), não reconecta.
        probeConectado().then((vivo) => {
          if (vivo) { conectado = true; res(); return; }
          const to = setTimeout(() => { BLE.off(subsEvent, cb); rej(new Error('tempo de conexão')); }, 15000);
          const cb = (t) => {
            if (t === 'ready') { clearTimeout(to); BLE.off(subsEvent, cb); res(); }
            else if (t === 'disconnected' || t === 'no_service' || t === 'no_notify' || t.indexOf('erro') === 0) {
              clearTimeout(to); BLE.off(subsEvent, cb); rej(new Error(t));
            }
          };
          subsEvent.push(cb);
          try { AB().connect(a); } catch (e) { clearTimeout(to); BLE.off(subsEvent, cb); rej(e); }
        });
      });
    },
  };
  window.BLE = BLE;

  // Sonda se o relógio já está conectado no nativo: manda bateria (inofensivo) e
  // considera vivo se vier qualquer frame em ~1,3s.
  function probeConectado() {
    return new Promise((res) => {
      let vivo = false;
      const cb = () => { vivo = true; };
      subsData.push(cb);
      try { AB().send(frame16(0x03, [], false)); } catch {}
      setTimeout(() => { BLE.off(subsData, cb); res(vivo); }, 1300);
    });
  }

  // Confirma se a conexão nativa sobreviveu à troca de aba. Marca conectado e
  // avisa os assinantes (a UI dos Ajustes atualiza para "conectado").
  BLE.verificar = function () {
    return new Promise((res) => {
      if (conectado) { res(true); return; }
      if (!BLE.addr()) { res(false); return; }
      probeConectado().then((vivo) => {
        if (vivo) { conectado = true; window.__bleEvent('ready'); }
        res(vivo);
      });
    });
  };

  // ---- medição (FC ao vivo via 0x69) ----
  // Coleta ~30s; byte3 = FC. Encerra com payload[0]=0. onProg(hr) a cada leitura.
  async function medir(onProg) {
    await BLE.ensureConnected();
    let hr = 0;
    let spo2 = 0;
    const cb = (hex) => {
      if (hex.length !== 32 || hex.slice(0, 2) !== '69') return;
      const b3 = parseInt(hex.slice(6, 8), 16);
      const b4 = parseInt(hex.slice(8, 10), 16);
      const b5 = parseInt(hex.slice(10, 12), 16);
      if (b3 > 0) { hr = b3; if (onProg) onProg(hr); }
      const s = b4 >= 85 && b4 <= 100 ? b4 : b5 >= 85 && b5 <= 100 ? b5 : 0;
      if (s) spo2 = s;
    };
    subsData.push(cb);
    BLE.send(frame16(0x69, [1]));
    // espera até ~30s, mas encerra antes se a FC já estabilizou
    let estavel = 0;
    let ultimo = 0;
    for (let i = 0; i < 32; i++) {
      await sleep(1000);
      if (hr > 0) {
        if (Math.abs(hr - ultimo) <= 1) estavel++;
        else estavel = 0;
        ultimo = hr;
        if (estavel >= 5 && i >= 12) break; // ~5s estável depois de começar a ler
      }
    }
    BLE.send(frame16(0x69, [0]));
    BLE.off(subsData, cb);
    return { hr, spo2 };
  }
  BLE.medir = medir;

  // ---- leitura de pressão (histórico 0x14): ts LE 4B + sistólica + diastólica ----
  function lerPressao() {
    return new Promise((res) => {
      const regs = [];
      let frames14 = 0; // quantos frames 0x14 o relógio devolveu (p/ diagnóstico)
      const cb = (hex) => {
        if (hex.length !== 32) return;
        if ((parseInt(hex.slice(0, 2), 16) & 0x7f) !== 0x14) return;
        frames14++;
        const b = []; for (let i = 0; i < 32; i += 2) b.push(parseInt(hex.slice(i, i + 2), 16));
        const p = b.slice(1, 15);
        if (p.slice(0, 4).every((x) => x === 0xff)) return;
        const sys = p[4], dia = p[5];
        if (!sys || !dia) return;
        const localSec = ((p[0]) | (p[1] << 8) | (p[2] << 16) | (p[3] << 24)) >>> 0;
        const dt = new Date((localSec + new Date().getTimezoneOffset() * 60) * 1000);
        const reg = { tipo: 'pressao', valor: sys, valor2: dia, ts: isFinite(dt) ? dt.toISOString() : new Date().toISOString(), origem: 'relogio' };
        regs.push(reg);
        if (typeof MacroDB !== 'undefined') { try { MacroDB.saveSaude(reg); } catch {} }
      };
      subsData.push(cb);
      // tenta variantes do pedido (payload vazio e com flag) p/ dar chance de resposta
      try { BLE.send(frame16(0x14, [], false)); } catch {}
      setTimeout(() => { try { BLE.send(frame16(0x14, [1], false)); } catch {} }, 700);
      setTimeout(() => { BLE.off(subsData, cb); res({ regs, frames14 }); }, 4000);
    });
  }
  BLE.lerPressao = lerPressao;

  // ---- "Atualizar tudo": FC/SpO2 + pressão + sincroniza passos/calorias ----
  async function medirTudo(onProg) {
    await BLE.ensureConnected();
    const resumo = {};
    if (onProg) onProg('medindo FC/SpO₂…');
    const r = await medir((hr) => onProg && onProg(`FC ${hr} bpm…`));
    const ts = new Date().toISOString();
    if (r.hr > 0 && typeof MacroDB !== 'undefined') { await MacroDB.saveSaude({ tipo: 'batimentos', valor: r.hr, origem: 'relogio', ts }); resumo.fc = r.hr; }
    if (r.spo2 > 0 && typeof MacroDB !== 'undefined') { await MacroDB.saveSaude({ tipo: 'spo2', valor: r.spo2, origem: 'relogio', ts }); resumo.spo2 = r.spo2; }
    if (onProg) onProg('lendo pressão…');
    const pa = await lerPressao();
    resumo.paFrames = pa.frames14;
    if (pa.regs.length) resumo.pa = pa.regs[pa.regs.length - 1];
    if (onProg) onProg('atualizando passos/calorias…');
    try { if (window.__saudeSync) await window.__saudeSync(90); } catch {}
    if (window.__saudeRender) { try { window.__saudeRender(); } catch {} }
    return resumo;
  }
  BLE.medirTudo = medirTudo;

  // ---- varredura de comandos (reconhecimento) ----
  let varrendo = false;
  function ehDado(hex) {
    // tem dado útil se algum byte 2..14 (além do key e do echo byte1) for != 0
    return /[1-9a-f]/.test(hex.slice(4, 30));
  }
  // Resiliente: se o relógio cair, reconecta e continua de onde parou,
  // anotando a chave que precedeu a queda.
  async function varrer(de, ate, modo, cbs) {
    if (varrendo) return;
    varrendo = true;
    const onFrame = (cbs && cbs.onFrame) || (() => {});
    const onLog = (cbs && cbs.onLog) || (() => {});
    const onProg = (cbs && cbs.onProg) || (() => {});
    const onFim = (cbs && cbs.onFim) || (() => {});
    const respostas = {};
    const suspeitas = new Set();
    const cb = (hex) => {
      const k = parseInt(hex.slice(0, 2), 16) & 0x7f;
      (respostas[k] = respostas[k] || new Set()).add(hex);
      onFrame(hex);
    };
    subsData.push(cb);
    let k = de;
    while (k <= ate && varrendo) {
      if (!conectado) {
        onLog(`reconectando…`);
        try { await BLE.ensureConnected(); await sleep(900); }
        catch { await sleep(1500); continue; } // tenta o mesmo k de novo
      }
      onProg(k);
      BLE.send(frame16(k, modo === 1 ? [1] : [], false));
      await sleep(600);
      if (!conectado) {
        suspeitas.add(k);
        onLog(`desconectou após 0x${k.toString(16)} — reconectando`);
        await sleep(1500);
      }
      k++;
    }
    await sleep(1200);
    BLE.off(subsData, cb);
    varrendo = false;
    let txt = `RESUMO (0x${de.toString(16)}..0x${ate.toString(16)}, modo ${modo === 1 ? 'iniciar' : 'consulta'}):\n`;
    if (suspeitas.size) txt += `desconexões após: ${[...suspeitas].map((x) => '0x' + x.toString(16)).join(', ')}\n`;
    const keys = Object.keys(respostas).map(Number).sort((a, b) => a - b);
    if (!keys.length) txt += '(sem respostas)';
    for (const kk of keys) {
      const hs = [...respostas[kk]];
      txt += `${hs.some(ehDado) ? '★ ' : '  '}0x${kk.toString(16).padStart(2, '0')}: ${hs.join('  ')}\n`;
    }
    onFim(txt);
  }
  BLE.varrer = varrer;
  BLE.pararVarredura = () => { varrendo = false; };

  // ---- botão "Medir agora" ----
  function montarMedir() {
    const box = document.getElementById('ble-medir');
    if (!box) return;
    if (!suportado()) { box.innerHTML = ''; return; }
    box.innerHTML = `<button id="ble-medir-btn" class="btn">🔄 Atualizar do relógio</button> <span id="ble-medir-msg" class="sub"></span>`;
    const btn = document.getElementById('ble-medir-btn');
    const msg = document.getElementById('ble-medir-msg');
    btn.onclick = async () => {
      const addr = BLE.addr();
      if (!addr) { msg.textContent = 'pareie o relógio nos Ajustes primeiro'; return; }
      btn.disabled = true;
      try {
        msg.textContent = BLE.conectado() ? 'atualizando…' : 'verificando conexão…';
        const r = await BLE.medirTudo((m) => { msg.textContent = m; });
        const partes = [];
        if (r.fc) partes.push(`FC ${r.fc} bpm`);
        if (r.spo2) partes.push(`SpO₂ ${r.spo2}%`);
        if (r.pa) partes.push(`PA ${r.pa.valor}/${r.pa.valor2}`);
        else if (!r.paFrames) partes.push('pressão: relógio não enviou histórico (meça no QWatch antes)');
        else partes.push('pressão: respondeu mas sem registro válido');
        msg.textContent = (partes.length ? partes.join(' · ') : 'sem leituras') + ' · ok';
      } catch (e) {
        msg.textContent = 'erro: ' + (e && e.message ? e.message : e);
      } finally {
        btn.disabled = false;
      }
    };
  }

  // ---- painel de depuração (experimental) ----
  const CMDS = [
    ['Init/caps (0x01)', 0x01],
    ['Bateria (0x03)', 0x03],
    ['Hora (0x0A)', 0x0a],
    ['FC config (0x16)', 0x16],
    ['Medir FC/SpO₂ (0x69)', 0x69],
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
      extra = ` BC cmd=0x${parseInt(hex.slice(2, 4), 16).toString(16)}`;
    }
    linhas.push(`${hora} ${dir} ${hex}${extra}`);
    if (linhas.length > 200) linhas.shift();
    if (logEl) { logEl.textContent = linhas.join('\n'); logEl.scrollTop = logEl.scrollHeight; }
  }

  function montarPainel() {
    const box = document.getElementById('ble-painel');
    if (!box) return;
    if (!suportado()) { box.innerHTML = ''; return; }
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
          <div class="ble-row ble-sweep">
            <span class="sub">Varredura</span>
            de <input id="ble-de" value="01" size="2" />
            até <input id="ble-ate" value="7f" size="2" />
            <select id="ble-modo">
              <option value="0">consulta (payload 0 — seguro)</option>
              <option value="1">iniciar (payload 1 — cuidado)</option>
            </select>
            <button id="ble-varrer">Varrer</button>
            <button id="ble-parar" disabled>Parar</button>
          </div>
          <pre id="ble-resumo" class="ble-log"></pre>
          <div class="ble-row">
            <input id="ble-hex" placeholder="hex cru (ex.: 6901...)" />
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
      if (statusEl) statusEl.textContent = 'procurando…';
      if (devsEl) devsEl.innerHTML = '<span class="sub">escaneando 8s…</span>';
      BLE.scan();
    };
    const cmdsEl = document.getElementById('ble-cmds');
    CMDS.forEach(([rotulo, key]) => {
      const b = document.createElement('button');
      b.className = 'ble-cmd';
      b.textContent = rotulo;
      b.onclick = () => { const h = frame16(key, key === 0x69 ? [1] : [], statusBit && statusBit.checked); BLE.send(h); log('>', h); };
      cmdsEl.appendChild(b);
    });
    document.getElementById('ble-send').onclick = () => {
      const h = (document.getElementById('ble-hex').value || '').replace(/[^0-9a-fA-F]/g, '').toLowerCase();
      if (h.length >= 2) { BLE.send(h); log('>', h); }
    };
    document.getElementById('ble-clear').onclick = () => { linhas.length = 0; if (logEl) logEl.textContent = ''; };
    document.getElementById('ble-disc').onclick = () => BLE.disconnect();

    const resumoEl = document.getElementById('ble-resumo');
    const btnVarrer = document.getElementById('ble-varrer');
    const btnParar = document.getElementById('ble-parar');
    btnVarrer.onclick = async () => {
      const de = parseInt(document.getElementById('ble-de').value || '01', 16) & 0x7f;
      const ate = parseInt(document.getElementById('ble-ate').value || '7f', 16) & 0x7f;
      const modo = parseInt(document.getElementById('ble-modo').value, 10);
      if (modo === 1 && !confirm('Modo "iniciar" pode disparar ações no relógio. Continuar?')) return;
      btnVarrer.disabled = true;
      btnParar.disabled = false;
      if (resumoEl) resumoEl.textContent = 'varrendo…';
      log('*', `varredura 0x${de.toString(16)}..0x${ate.toString(16)} modo=${modo}`);
      await BLE.varrer(de, ate, modo, {
        onFrame: (hex) => log('<', hex),
        onLog: (m) => log('*', m),
        onProg: (k) => { if (resumoEl) resumoEl.textContent = `varrendo… 0x${k.toString(16)}`; },
        onFim: (txt) => { if (resumoEl) resumoEl.textContent = txt; },
      });
      btnVarrer.disabled = false;
      btnParar.disabled = true;
    };
    btnParar.onclick = () => { BLE.pararVarredura(); btnParar.disabled = true; };

    BLE.onScan((lista) => {
      if (!devsEl) return;
      if (!lista.length) { devsEl.innerHTML = '<span class="sub">Nenhum dispositivo encontrado.</span>'; return; }
      devsEl.innerHTML = '';
      lista.sort((a, b) => (b.name ? 1 : 0) - (a.name ? 1 : 0)).forEach((d) => {
        const btn = document.createElement('button');
        btn.className = 'ble-dev';
        btn.textContent = `${d.name || '(sem nome)'} · ${d.address}`;
        btn.onclick = () => { if (statusEl) statusEl.textContent = 'conectando…'; BLE.connect(d.address); };
        devsEl.appendChild(btn);
      });
    });
    BLE.onEvent((t) => { if (statusEl) statusEl.textContent = t; log('*', t); });
    BLE.onData((hex) => log('<', hex));
  }

  function montar() {
    montarMedir(); // só o botão "Medir agora" na Saúde; o console vai nos Ajustes
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
