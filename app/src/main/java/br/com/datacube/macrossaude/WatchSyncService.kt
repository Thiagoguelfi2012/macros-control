package br.com.datacube.macrossaude

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import org.json.JSONObject
import java.time.Instant

/*
 * Serviço em primeiro plano que mantém a conexão com o relógio VIVA (independente
 * de qual aba está aberta ou do app estar fechado), mede os batimentos a cada
 * 5 min (guardando num buffer que a web importa ao abrir) e dispara os alarmes.
 */
class WatchSyncService : Service() {

    companion object {
        const val CH = "watch_sync"
        const val NOTIF_ID = 4201
        const val ACTION_ALARME = "br.com.datacube.macrossaude.ALARME"
        const val ACTION_MEDIR = "br.com.datacube.macrossaude.MEDIR"
        const val CICLO_MS = 5 * 60 * 1000L
        const val PRIMEIRA_MS = 20_000L
        const val MED_TIMEOUT_MS = 48_000L

        fun iniciar(c: Context) {
            val i = Intent(c, WatchSyncService::class.java)
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i) else c.startService(i)
        }

        fun parar(c: Context) {
            try { c.stopService(Intent(c, WatchSyncService::class.java)) } catch (_: Exception) {}
        }

        fun dispararAlarme(c: Context) {
            val i = Intent(c, WatchSyncService::class.java).setAction(ACTION_ALARME)
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i) else c.startService(i)
        }
    }

    private val handler = Handler(Looper.getMainLooper())
    private var cicloAtivo = false
    private var medindo = false
    private var hrAtual = 0
    private var framesMed = 0
    private var vibrando = false
    private var ultimaVibra = 0L

    private val ouvinte = object : BleManager.Ouvinte {
        override fun onScan(json: String) {}
        override fun onEvent(tipo: String) {
            when (tipo) {
                "ready" -> notificar("Relógio conectado")
                "disconnected", "no_service", "no_notify", "no_write" -> {
                    notificar("Relógio desconectado — reconectando…")
                    agendarReconexao()
                }
            }
        }
        override fun onData(hex: String) {
            if (medindo) parseHr(hex)
            if (vibrando) checarBotao(hex)
        }
    }

    private val cicloR = Runnable {
        medirAgora()
        handler.removeCallbacks(cicloRef)
        handler.postDelayed(cicloRef, CICLO_MS)
    }
    // referência estável para remover/reagendar
    private val cicloRef: Runnable get() = cicloR
    private val fimMedR = Runnable { finalizarMedicao() }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        criarCanal()
        startForeground(NOTIF_ID, notif("Monitorando o relógio"))
        WatchBle.init(this)
        WatchBle.addOuvinte(ouvinte)
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        WatchBle.removeOuvinte(ouvinte)
        super.onDestroy()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val lig = Store.ligado(this)
        if (lig) {
            garantirConexao()
            if (!cicloAtivo) {
                cicloAtivo = true
                handler.removeCallbacks(cicloRef)
                handler.postDelayed(cicloRef, PRIMEIRA_MS)
            }
        }
        when (intent?.action) {
            ACTION_ALARME -> vibrar()
            ACTION_MEDIR -> medirAgora()
        }
        if (!lig && intent?.action != ACTION_ALARME) {
            stopSelf()
            return START_NOT_STICKY
        }
        return START_STICKY
    }

    // ---- conexão ----
    private fun garantirConexao() {
        val a = Store.getEndereco(this)
        if (!a.isNullOrEmpty() && !WatchBle.conectado) WatchBle.connect(a)
    }

    private fun agendarReconexao() {
        if (!Store.ligado(this)) return
        handler.postDelayed({ garantirConexao() }, 10_000)
    }

    // ---- medição ----
    private fun medirAgora() {
        if (medindo) return
        garantirConexao()
        medindo = true
        hrAtual = 0
        framesMed = 0
        notificar("Medindo batimentos…")
        // o 1º disparo pode se perder enquanto a conexão assenta: reforça 1x
        handler.postDelayed({ WatchBle.send(WatchBle.frame(0x69, byteArrayOf(1))) }, 1500)
        WatchBle.send(WatchBle.frame(0x69, byteArrayOf(1)))
        handler.removeCallbacks(fimMedR)
        handler.postDelayed(fimMedR, MED_TIMEOUT_MS)
    }

    private fun parseHr(hex: String) {
        if (hex.length != 32) return
        val key = try { Integer.parseInt(hex.substring(0, 2), 16) and 0x7f } catch (_: Exception) { -1 }
        if (key != 0x69) return
        framesMed++
        val hr = try { Integer.parseInt(hex.substring(6, 8), 16) } catch (_: Exception) { 0 }
        if (hr in 30..220) hrAtual = hr
    }

    private fun finalizarMedicao() {
        if (!medindo) return
        medindo = false
        try { WatchBle.send(WatchBle.frame(0x69, byteArrayOf(0))) } catch (_: Exception) {}
        val hr = hrAtual
        if (hr in 30..220) {
            val o = JSONObject()
            o.put("tipo", "batimentos")
            o.put("valor", hr.toDouble())
            o.put("ts", Instant.now().toString())
            o.put("origem", "relogio")
            Store.addLeitura(this, o)
            notificar("Última FC: $hr bpm")
        } else {
            notificar(if (framesMed > 0) "Sem batimento (relógio no pulso?)" else "Relógio não respondeu")
        }
    }

    // ---- alarme (repete o 0x50 a cada 10s até o botão físico; cap de 4 min) ----
    private val vibraR = Runnable { baterVibra() }
    private val vibraRef: Runnable get() = vibraR
    private val capVibraR = Runnable { pararVibra("Alarme encerrado") }

    private fun vibrar() {
        garantirConexao()
        vibrando = true
        notificar("Alarme — vibrando (aperte o botão do relógio)")
        baterVibra()
        handler.removeCallbacks(capVibraR)
        handler.postDelayed(capVibraR, 4 * 60 * 1000L)
    }

    private fun baterVibra() {
        if (!vibrando) return
        ultimaVibra = System.currentTimeMillis()
        val bytes = hexToBytes(Store.getVibra(this))
        if (WatchBle.conectado) WatchBle.send(bytes) else garantirConexao()
        handler.removeCallbacks(vibraRef)
        handler.postDelayed(vibraRef, 10_000) // o buzz dura ~8s; repete a cada 10s
    }

    private fun checarBotao(hex: String) {
        if (hex.length != 32) return
        if (System.currentTimeMillis() - ultimaVibra <= 2000) return // ignora eco do próprio envio
        // qualquer pacote recebido para a vibração — e guardamos o hex p/ mapear o botão
        Store.setBotaoFrame(this, hex)
        pararVibra("Alarme parado (pacote $hex)")
    }

    private fun pararVibra(msg: String? = null) {
        if (!vibrando) return
        vibrando = false
        handler.removeCallbacks(vibraRef)
        handler.removeCallbacks(capVibraR)
        if (msg != null) notificar(msg)
        if (!Store.ligado(this)) handler.postDelayed({ if (!Store.ligado(this)) stopSelf() }, 2000)
    }

    private fun hexToBytes(hex: String): ByteArray {
        val limpo = hex.replace(" ", "")
        val n = limpo.length / 2
        val out = ByteArray(n)
        for (i in 0 until n) {
            out[i] = ((Character.digit(limpo[i * 2], 16) shl 4) + Character.digit(limpo[i * 2 + 1], 16)).toByte()
        }
        return out
    }

    // ---- notificação ----
    private fun criarCanal() {
        if (Build.VERSION.SDK_INT >= 26) {
            val ch = NotificationChannel(CH, "Relógio", NotificationManager.IMPORTANCE_LOW)
            ch.description = "Monitoramento do relógio em segundo plano"
            (getSystemService(NotificationManager::class.java)).createNotificationChannel(ch)
        }
    }

    private fun notif(texto: String): Notification {
        val abrir = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java),
            if (Build.VERSION.SDK_INT >= 23) PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            else PendingIntent.FLAG_UPDATE_CURRENT
        )
        val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CH) else {
            @Suppress("DEPRECATION") Notification.Builder(this)
        }
        return b.setContentTitle("Macros Saúde")
            .setContentText(texto)
            .setSmallIcon(android.R.drawable.ic_menu_today)
            .setOngoing(true)
            .setContentIntent(abrir)
            .build()
    }

    private fun notificar(texto: String) {
        try {
            (getSystemService(NotificationManager::class.java)).notify(NOTIF_ID, notif(texto))
        } catch (_: Exception) {}
    }
}
