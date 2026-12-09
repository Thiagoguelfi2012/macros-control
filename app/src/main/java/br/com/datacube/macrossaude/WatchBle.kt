package br.com.datacube.macrossaude

import android.content.Context
import java.util.concurrent.CopyOnWriteArrayList

/*
 * Conexão BLE compartilhada (um dono só). Antes a conexão vivia na Activity/WebView
 * e morria ao trocar de aba ou fechar o app. Agora ela mora aqui, num singleton que
 * o serviço em primeiro plano mantém vivo — e tanto as telas (JS) quanto o loop de
 * medição usam a MESMA conexão.
 *
 * Distribui os eventos do BleManager para vários ouvintes (a ponte do WebView + o
 * serviço). O BleManager em si continua "burro" (só cano NUS).
 */
object WatchBle {
    private var ble: BleManager? = null
    private val ouvintes = CopyOnWriteArrayList<BleManager.Ouvinte>()

    @Volatile var conectado: Boolean = false
        private set
    @Volatile var endereco: String? = null
        private set

    fun init(ctx: Context) {
        if (ble != null) return
        ble = BleManager(ctx.applicationContext, object : BleManager.Ouvinte {
            override fun onScan(json: String) { ouvintes.forEach { safe { it.onScan(json) } } }
            override fun onEvent(tipo: String) {
                when (tipo) {
                    "ready" -> conectado = true
                    "disconnected", "no_service", "no_notify", "no_write" -> conectado = false
                    else -> if (tipo.startsWith("erro")) conectado = false
                }
                ouvintes.forEach { safe { it.onEvent(tipo) } }
            }
            override fun onData(hex: String) { ouvintes.forEach { safe { it.onData(hex) } } }
        })
    }

    private inline fun safe(b: () -> Unit) { try { b() } catch (_: Exception) {} }

    fun addOuvinte(o: BleManager.Ouvinte) { if (!ouvintes.contains(o)) ouvintes.add(o) }
    fun removeOuvinte(o: BleManager.Ouvinte) { ouvintes.remove(o) }

    fun scan() { ble?.scan() }

    fun connect(address: String) {
        endereco = address
        ble?.connect(address)
    }

    fun send(bytes: ByteArray): Boolean = ble?.send(bytes) ?: false

    fun disconnect() {
        try { ble?.disconnect() } catch (_: Exception) {}
        conectado = false
    }

    /** Monta um frame de 16 bytes: [key][14 payload][checksum = soma(0..14) & 0xFF]. */
    fun frame(key: Int, payload: ByteArray = ByteArray(0)): ByteArray {
        val f = ByteArray(16)
        f[0] = (key and 0x7f).toByte()
        val n = if (payload.size < 14) payload.size else 14
        for (i in 0 until n) f[1 + i] = payload[i]
        var sum = 0
        for (i in 0..14) sum += f[i].toInt() and 0xff
        f[15] = (sum and 0xff).toByte()
        return f
    }
}
