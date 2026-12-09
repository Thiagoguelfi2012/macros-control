package br.com.datacube.macrossaude

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import java.util.Calendar

/*
 * Agenda os alarmes do relógio via AlarmManager exato (disparam mesmo com o app
 * fechado). Cada disparo chama o AlarmReceiver, que manda o serviço vibrar.
 * Alarme sem dias = toca uma vez (desativado após disparar). Com dias = repete.
 */
object Alarmes {
    private const val SLOTS = 50

    fun reagendar(c: Context) {
        val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        for (rc in 0 until SLOTS) am.cancel(pending(c, rc))
        val arr = Store.getAlarmes(c)
        var rc = 0
        for (i in 0 until arr.length()) {
            if (rc >= SLOTS) break
            val a = arr.optJSONObject(i) ?: continue
            if (!a.optBoolean("ativo", true)) continue
            val next = proxima(a.optString("hora"), a.optJSONArray("dias")) ?: continue
            val pi = pending(c, rc++)
            try {
                if (Build.VERSION.SDK_INT >= 23)
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi)
                else
                    am.setExact(AlarmManager.RTC_WAKEUP, next, pi)
            } catch (_: SecurityException) {
                am.set(AlarmManager.RTC_WAKEUP, next, pi)
            }
        }
    }

    // Marca como inativos os alarmes "uma vez" (sem dias) cujo horário é o atual.
    fun desativarUmaVezDisparados(c: Context) {
        val arr = Store.getAlarmes(c)
        val cal = Calendar.getInstance()
        val agora = String.format("%02d:%02d", cal.get(Calendar.HOUR_OF_DAY), cal.get(Calendar.MINUTE))
        var mudou = false
        for (i in 0 until arr.length()) {
            val a = arr.optJSONObject(i) ?: continue
            val dias = a.optJSONArray("dias")
            val semDias = dias == null || dias.length() == 0
            if (a.optBoolean("ativo", true) && semDias && a.optString("hora") == agora) {
                a.put("ativo", false)
                mudou = true
            }
        }
        if (mudou) Store.setAlarmes(c, arr.toString())
    }

    private fun pending(c: Context, rc: Int): PendingIntent {
        val i = Intent(c, AlarmReceiver::class.java)
        var flags = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) flags = flags or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(c, 7000 + rc, i, flags)
    }

    // Próxima ocorrência (epoch ms). dias = índices 0..6 no padrão JS (0=domingo).
    private fun proxima(hora: String, dias: JSONArray?): Long? {
        val p = hora.split(":")
        if (p.size < 2) return null
        val h = p[0].toIntOrNull() ?: return null
        val m = p[1].toIntOrNull() ?: return null
        val agora = Calendar.getInstance()
        val base = Calendar.getInstance()
        base.set(Calendar.HOUR_OF_DAY, h)
        base.set(Calendar.MINUTE, m)
        base.set(Calendar.SECOND, 0)
        base.set(Calendar.MILLISECOND, 0)

        if (dias == null || dias.length() == 0) {
            if (base.timeInMillis <= agora.timeInMillis) base.add(Calendar.DAY_OF_YEAR, 1)
            return base.timeInMillis
        }
        val set = HashSet<Int>()
        for (i in 0 until dias.length()) set.add(dias.optInt(i))
        for (add in 0..7) {
            val cand = base.clone() as Calendar
            cand.add(Calendar.DAY_OF_YEAR, add)
            val dow = cand.get(Calendar.DAY_OF_WEEK) - 1 // Calendar: domingo=1 -> 0
            if (set.contains(dow) && cand.timeInMillis > agora.timeInMillis) return cand.timeInMillis
        }
        return null
    }
}
