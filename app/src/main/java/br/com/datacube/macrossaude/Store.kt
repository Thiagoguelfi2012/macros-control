package br.com.datacube.macrossaude

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/*
 * Armazenamento simples (SharedPreferences) do serviço do relógio:
 * - endereço do relógio (para reconectar sozinho)
 * - se o serviço está ligado
 * - frame de vibração (alarmes)
 * - buffer de leituras coletadas com o app fechado (a web importa ao abrir)
 * - lista de alarmes (fonte de verdade no aparelho)
 */
object Store {
    private const val PREF = "macros_watch"
    private const val MAX_BUFFER = 500

    private fun sp(c: Context) = c.getSharedPreferences(PREF, Context.MODE_PRIVATE)

    fun setEndereco(c: Context, a: String) { sp(c).edit().putString("addr", a).apply() }
    fun getEndereco(c: Context): String? = sp(c).getString("addr", null)

    fun setLigado(c: Context, v: Boolean) { sp(c).edit().putBoolean("on", v).apply() }
    fun ligado(c: Context): Boolean = sp(c).getBoolean("on", false)

    // frame de vibração (0x50 contínuo por padrão: 0x50 + 14 zeros + checksum 0x50)
    fun setVibra(c: Context, hex: String) { sp(c).edit().putString("vibra", hex).apply() }
    fun getVibra(c: Context): String = sp(c).getString("vibra", "50000000000000000000000000000050") ?: ""

    // ---- buffer de leituras ----
    fun addLeitura(c: Context, o: JSONObject) {
        val arr = getBuffer(c)
        arr.put(o)
        while (arr.length() > MAX_BUFFER) arr.remove(0)
        sp(c).edit().putString("buffer", arr.toString()).apply()
    }

    fun getBuffer(c: Context): JSONArray =
        try { JSONArray(sp(c).getString("buffer", "[]") ?: "[]") } catch (_: Exception) { JSONArray() }

    fun limparBuffer(c: Context) { sp(c).edit().putString("buffer", "[]").apply() }

    // frame que parou a vibração (candidato ao "botão físico") — p/ mapear depois
    fun setBotaoFrame(c: Context, hex: String) { sp(c).edit().putString("botao", hex).apply() }
    fun getBotaoFrame(c: Context): String = sp(c).getString("botao", "") ?: ""

    // ---- alarmes ----
    fun setAlarmes(c: Context, json: String) { sp(c).edit().putString("alarmes", json).apply() }

    fun getAlarmes(c: Context): JSONArray =
        try { JSONArray(sp(c).getString("alarmes", "[]") ?: "[]") } catch (_: Exception) { JSONArray() }
}
