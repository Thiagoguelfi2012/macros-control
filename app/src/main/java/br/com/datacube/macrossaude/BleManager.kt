package br.com.datacube.macrossaude

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.bluetooth.BluetoothStatusCodes
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanResult
import android.bluetooth.le.BluetoothLeScanner
import android.content.Context
import android.os.Build
import android.os.Handler
import android.os.Looper
import java.util.UUID

/*
 * Cano BLE "burro" para o relógio QWatch Pro (chip Realtek, serviço NUS).
 * Não conhece o protocolo: só conecta, ativa o notify, manda bytes crus e
 * devolve os frames recebidos. Toda a lógica de comandos fica no web (JS).
 *
 * Serviço NUS do relógio (da engenharia reversa):
 *   dados:  6e40fff0-b5a3-f393-e0a9-e50e24dcca9e
 *   notify: 6e400003-...  (relógio -> app)
 *   write:  6e400002-...  (app -> relógio)
 */
@SuppressLint("MissingPermission")
class BleManager(private val ctx: Context, private val ouvinte: Ouvinte) {

    interface Ouvinte {
        fun onScan(json: String) // lista de dispositivos encontrados
        fun onEvent(tipo: String) // connected, disconnected, ready, no_service, erro:*
        fun onData(hex: String) // frame recebido (hex)
    }

    companion object {
        val SVC: UUID = UUID.fromString("6e40fff0-b5a3-f393-e0a9-e50e24dcca9e")
        val NOTIFY: UUID = UUID.fromString("6e400003-b5a3-f393-e0a9-e50e24dcca9e")
        val WRITE: UUID = UUID.fromString("6e400002-b5a3-f393-e0a9-e50e24dcca9e")
        val CCCD: UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")
    }

    private val handler = Handler(Looper.getMainLooper())
    private val adapter: BluetoothAdapter? by lazy {
        (ctx.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter
    }
    private var scanner: BluetoothLeScanner? = null
    private var gatt: BluetoothGatt? = null
    private var writeChar: BluetoothGattCharacteristic? = null
    private val achados = LinkedHashMap<String, String>() // address -> name
    private var escaneando = false

    private val scanCb = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, r: ScanResult) {
            val dev = r.device ?: return
            val nome = (dev.name ?: r.scanRecord?.deviceName ?: "").trim()
            achados[dev.address] = nome
        }
    }

    fun scan() {
        val sc = adapter?.bluetoothLeScanner
        if (adapter?.isEnabled != true || sc == null) {
            ouvinte.onEvent("erro:bluetooth_desligado")
            ouvinte.onScan("[]")
            return
        }
        if (escaneando) return
        achados.clear()
        scanner = sc
        try {
            escaneando = true
            sc.startScan(scanCb)
        } catch (e: Exception) {
            escaneando = false
            ouvinte.onEvent("erro:scan:${e.message}")
            ouvinte.onScan("[]")
            return
        }
        handler.postDelayed({
            try { sc.stopScan(scanCb) } catch (_: Exception) {}
            escaneando = false
            val sb = StringBuilder("[")
            var first = true
            for ((addr, nome) in achados) {
                if (!first) sb.append(",")
                first = false
                sb.append("{\"address\":\"").append(addr).append("\",\"name\":\"")
                    .append(nome.replace("\\", "").replace("\"", "")).append("\"}")
            }
            sb.append("]")
            ouvinte.onScan(sb.toString())
        }, 8000)
    }

    fun connect(address: String) {
        val dev: BluetoothDevice = try {
            adapter?.getRemoteDevice(address) ?: run { ouvinte.onEvent("erro:device"); return }
        } catch (e: Exception) {
            ouvinte.onEvent("erro:address")
            return
        }
        try { gatt?.close() } catch (_: Exception) {}
        gatt = dev.connectGatt(ctx, false, gattCb, BluetoothDevice.TRANSPORT_LE)
    }

    fun send(bytes: ByteArray): Boolean {
        val g = gatt ?: return false
        val c = writeChar ?: return false
        return try {
            if (Build.VERSION.SDK_INT >= 33) {
                g.writeCharacteristic(c, bytes, BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE) == BluetoothStatusCodes.SUCCESS
            } else {
                @Suppress("DEPRECATION") run {
                    c.value = bytes
                    c.writeType = BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
                    g.writeCharacteristic(c)
                }
            }
        } catch (e: Exception) {
            false
        }
    }

    fun disconnect() {
        try { gatt?.disconnect() } catch (_: Exception) {}
        try { gatt?.close() } catch (_: Exception) {}
        gatt = null
        writeChar = null
    }

    private val gattCb = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
            if (newState == BluetoothProfile.STATE_CONNECTED) {
                ouvinte.onEvent("connected")
                handler.post { try { g.discoverServices() } catch (_: Exception) {} }
            } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                ouvinte.onEvent("disconnected")
            }
        }

        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            val svc = g.getService(SVC)
            if (svc == null) {
                ouvinte.onEvent("no_service")
                return
            }
            writeChar = svc.getCharacteristic(WRITE)
            val n = svc.getCharacteristic(NOTIFY)
            if (n == null) {
                ouvinte.onEvent("no_notify")
                return
            }
            g.setCharacteristicNotification(n, true)
            val d = n.getDescriptor(CCCD)
            if (d != null) {
                try {
                    if (Build.VERSION.SDK_INT >= 33) {
                        g.writeDescriptor(d, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE)
                    } else {
                        @Suppress("DEPRECATION") run {
                            d.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
                            g.writeDescriptor(d)
                        }
                    }
                } catch (_: Exception) {}
            }
            ouvinte.onEvent(if (writeChar != null) "ready" else "no_write")
        }

        // API 33+
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic, value: ByteArray) {
            if (c.uuid == NOTIFY) ouvinte.onData(hex(value))
        }

        // API < 33
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic) {
            if (c.uuid == NOTIFY) {
                @Suppress("DEPRECATION")
                ouvinte.onData(hex(c.value ?: ByteArray(0)))
            }
        }
    }

    private fun hex(b: ByteArray): String {
        val sb = StringBuilder(b.size * 2)
        for (x in b) sb.append("%02x".format(x))
        return sb.toString()
    }
}
