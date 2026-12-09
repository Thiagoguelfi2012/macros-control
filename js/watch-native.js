/*
 * Ponte com o serviço nativo em segundo plano (window.AndroidWatch).
 * - Importa as leituras coletadas com o app fechado (buffer) para o banco.
 * - Expõe window.WatchNative para a UI dos Ajustes (ligar/desligar, bateria,
 *   alarmes). Fora do app Android, tudo vira no-op e WatchNative.disponivel()=false.
 */
(function () {
  const AW = () => (typeof window !== 'undefined' && window.AndroidWatch) ? window.AndroidWatch : null;

  window.WatchNative = {
    disponivel() { try { return !!(AW() && AW().disponivel()); } catch { return false; } },
    ligado() { try { return !!(AW() && AW().ligado()); } catch { return false; } },
    iniciar(addr, vibraHex) { try { AW().iniciar(addr || '', vibraHex || ''); } catch {} },
    parar() { try { AW().parar(); } catch {} },
    medirAgora() { try { AW().medirAgora(); } catch {} },
    setAlarmes(arr) { try { AW().setAlarmes(JSON.stringify(arr || [])); } catch {} },
    getAlarmes() { try { return JSON.parse(AW().getAlarmes() || '[]'); } catch { return null; } },
    setVibra(hex) { try { AW().setVibra(hex || ''); } catch {} },
    botaoFrame() { try { return AW().botaoFrame() || ''; } catch { return ''; } },
    ignorandoBateria() { try { return !!AW().ignorandoBateria(); } catch { return true; } },
    pedirBateria() { try { AW().pedirBateria(); } catch {} },
    abrirAutostart() { try { AW().abrirAutostart(); } catch {} },
  };

  // Importa o buffer (leituras feitas com o app fechado) para o banco local.
  async function importarBuffer() {
    const aw = AW();
    if (!aw || typeof MacroDB === 'undefined') return;
    let arr = [];
    try { arr = JSON.parse(aw.pendentes() || '[]'); } catch { arr = []; }
    if (!Array.isArray(arr) || !arr.length) return;
    let n = 0;
    for (const r of arr) {
      if (!r || !r.tipo || r.valor == null || !r.ts) continue;
      const reg = { tipo: r.tipo, valor: Number(r.valor), ts: r.ts, origem: r.origem || 'relogio' };
      if (r.valor2 != null) reg.valor2 = Number(r.valor2);
      try { await MacroDB.saveSaude(reg); n++; } catch {}
    }
    try { aw.limparBuffer(); } catch {}
    if (n && window.__saudeRender) { try { window.__saudeRender(); } catch {} }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', importarBuffer);
  else importarBuffer();
})();
