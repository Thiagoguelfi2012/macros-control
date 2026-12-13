/*
 * Ponte com o app nativo (Health Connect).
 *
 * Só funciona dentro da casca Android (o WebView injeta window.AndroidHealth).
 * Fora dela, Health.naApp() é false e a aba Saúde cai no modo manual.
 *
 * O nativo responde de forma assíncrona chamando window.__hcResolve(reqId, json).
 */
(function () {
  const pend = new Map();
  let seq = 0;

  window.__hcResolve = function (reqId, jsonStr) {
    const p = pend.get(reqId);
    if (!p) return;
    pend.delete(reqId);
    try {
      p.resolve(JSON.parse(jsonStr));
    } catch (e) {
      p.resolve(null);
    }
  };

  const AH = () => (typeof window !== 'undefined' ? window.AndroidHealth : null);

  function naApp() {
    try {
      const ah = AH();
      return !!(ah && typeof ah.ping === 'function' && ah.ping() === 'ok');
    } catch {
      return false;
    }
  }

  // Métodos assíncronos do nativo recebem (reqId, ...args) e resolvem via __hcResolve.
  function chamar(metodo, ...args) {
    return new Promise((resolve, reject) => {
      const ah = AH();
      if (!ah || typeof ah[metodo] !== 'function') {
        reject(new Error('ponte indisponível'));
        return;
      }
      const reqId = `r${Date.now().toString(36)}_${seq++}`;
      const to = setTimeout(() => {
        if (pend.has(reqId)) {
          pend.delete(reqId);
          reject(new Error('tempo esgotado ao falar com o app'));
        }
      }, 90000);
      pend.set(reqId, {
        resolve: (v) => {
          clearTimeout(to);
          resolve(v);
        },
        reject,
      });
      try {
        ah[metodo](reqId, ...args);
      } catch (e) {
        clearTimeout(to);
        pend.delete(reqId);
        reject(e);
      }
    });
  }

  window.Health = {
    naApp,
    // síncronos
    status() {
      try {
        return AH() ? AH().status() : 'unavailable';
      } catch {
        return 'unavailable';
      }
    },
    // assíncronos (Promise)
    pedirPermissoes() {
      return chamar('requestPermissions');
    },
    permissoesConcedidas() {
      return chamar('granted');
    },
    ler(tiposCsv, iniISO, fimISO, originsCsv) {
      const ah = AH();
      if (ah && typeof ah.sources === 'function') return chamar('read', tiposCsv, iniISO, fimISO, originsCsv || '');
      return chamar('read', tiposCsv, iniISO, fimISO); // APK antigo (sem filtro de fonte)
    },
    // totais diários deduplicados (passos/calorias/distância); dias YYYY-MM-DD
    agregar(tiposCsv, iniDia, fimDia, zone, originsCsv) {
      const ah = AH();
      if (ah && typeof ah.sources === 'function') return chamar('aggregate', tiposCsv, iniDia, fimDia, zone || '', originsCsv || '');
      return chamar('aggregate', tiposCsv, iniDia, fimDia, zone || ''); // APK antigo
    },
    // apps que gravaram esses tipos no período (para o usuário escolher a fonte)
    fontes(tiposCsv, iniISO, fimISO) {
      return chamar('sources', tiposCsv, iniISO, fimISO);
    },
    // envia os treinos para o Health Connect (aparecem no Google Fit)
    escreverTreinos(arr) {
      return chamar('escreverTreinos', JSON.stringify(arr || []));
    },
    temEscrita() {
      try {
        const ah = AH();
        return !!(ah && typeof ah.escreverTreinos === 'function');
      } catch {
        return false;
      }
    },
    temAgregacao() {
      try {
        const ah = AH();
        return !!(ah && typeof ah.aggregate === 'function');
      } catch {
        return false;
      }
    },
    temFontes() {
      try {
        const ah = AH();
        return !!(ah && typeof ah.sources === 'function');
      } catch {
        return false;
      }
    },
  };
})();
