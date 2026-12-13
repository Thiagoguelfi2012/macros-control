package br.com.datacube.macrossaude

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.BloodPressureRecord
import androidx.health.connect.client.records.BodyTemperatureRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.ExerciseSegment
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.LocalDate
import kotlin.reflect.KClass
import java.time.LocalDateTime
import java.time.Period
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.time.Duration
import java.time.Instant

/*
 * Casca mínima: um WebView que carrega o app (GitHub Pages) e expõe o Health
 * Connect à página por uma ponte JS genérica. Toda a lógica de tela/dados vive
 * no site, então atualizações do app não exigem um APK novo — só exigiriam se
 * fosse preciso ler um tipo de dado ainda não suportado aqui.
 *
 * Contrato da ponte (window.AndroidHealth):
 *   ping() -> "ok"
 *   status() -> "available" | "update_required" | "unavailable"
 *   requestPermissions(reqId)         -> resolve com JSON array das permissões concedidas
 *   granted(reqId)                    -> resolve com JSON array das permissões já concedidas
 *   read(reqId, tiposCsv, iniISO, fimISO) -> resolve com JSON array de leituras
 * Resultado assíncrono entregue via window.__hcResolve(reqId, jsonString).
 * Tipos: passos, batimentos, batimentos_repouso, pressao, spo2, calorias,
 *        distancia, temperatura, sono.
 */
class MainActivity : AppCompatActivity() {

    private val appUrl = "https://thiagoguelfi2012.github.io/macros-control/?app=android"
    private lateinit var webView: WebView
    private val scope = CoroutineScope(Dispatchers.Main)

    private val permsLeitura: Set<String> = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(RestingHeartRateRecord::class),
        HealthPermission.getReadPermission(BloodPressureRecord::class),
        HealthPermission.getReadPermission(OxygenSaturationRecord::class),
        HealthPermission.getReadPermission(TotalCaloriesBurnedRecord::class),
        HealthPermission.getReadPermission(DistanceRecord::class),
        HealthPermission.getReadPermission(BodyTemperatureRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(WeightRecord::class)
    )

    // escrita: enviar os treinos para o Health Connect (aparecem no Google Fit)
    private val permsEscrita: Set<String> = setOf(
        HealthPermission.getWritePermission(ExerciseSessionRecord::class),
        HealthPermission.getWritePermission(ActiveCaloriesBurnedRecord::class)
    )
    private val permsTodas: Set<String> = permsLeitura + permsEscrita

    private var pendingPermReq = ""
    private val permLauncher: ActivityResultLauncher<Set<String>> =
        registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { granted ->
            resolve(pendingPermReq, JSONArray(granted.toList()).toString())
            pendingPermReq = ""
        }

    // ---- BLE: a conexão vive no WatchBle (singleton), mantida pelo serviço em
    // primeiro plano. A Activity só encaminha os eventos para o WebView. ----
    private var pedirScanDepois = false
    private val blePermLauncher: ActivityResultLauncher<Array<String>> =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { res ->
            val ok = res.values.all { it }
            if (ok && pedirScanDepois) { pedirScanDepois = false; WatchBle.scan() }
            else if (!ok) jsBle("window.__bleEvent && window.__bleEvent('erro:permissao')")
        }

    private val notifLauncher: ActivityResultLauncher<String> =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    private fun blePerms(): Array<String> =
        if (Build.VERSION.SDK_INT >= 31)
            arrayOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT)
        else
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION)

    private val bleForwarder = object : BleManager.Ouvinte {
        override fun onScan(json: String) { jsBle("window.__bleScan && window.__bleScan(${jsStr(json)})") }
        override fun onEvent(tipo: String) { jsBle("window.__bleEvent && window.__bleEvent(${jsStr(tipo)})") }
        override fun onData(hex: String) { jsBle("window.__bleData && window.__bleData(${jsStr(hex)})") }
    }

    private fun jsBle(code: String) { runOnUiThread { webView.evaluateJavascript(code, null) } }
    private fun jsStr(s: String): String = "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"

    private fun hexToBytes(hex: String): ByteArray {
        val limpo = hex.replace(" ", "").replace(":", "")
        val n = limpo.length / 2
        val out = ByteArray(n)
        for (i in 0 until n) {
            out[i] = ((Character.digit(limpo[i * 2], 16) shl 4) + Character.digit(limpo[i * 2 + 1], 16)).toByte()
        }
        return out
    }

    inner class BleBridge {
        @JavascriptInterface
        fun suportado(): Boolean = packageManager.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE)

        @JavascriptInterface
        fun scan() {
            val faltam = blePerms().any {
                ContextCompat.checkSelfPermission(this@MainActivity, it) != PackageManager.PERMISSION_GRANTED
            }
            if (faltam) {
                pedirScanDepois = true
                runOnUiThread { blePermLauncher.launch(blePerms()) }
            } else {
                WatchBle.scan()
            }
        }

        @JavascriptInterface
        fun connect(address: String) {
            Store.setEndereco(this@MainActivity, address)
            WatchBle.connect(address)
        }

        @JavascriptInterface
        fun send(hex: String): Boolean = WatchBle.send(hexToBytes(hex))

        @JavascriptInterface
        fun disconnect() { WatchBle.disconnect() }
    }

    // Ponte do serviço em segundo plano (window.AndroidWatch).
    inner class WatchBridge {
        @JavascriptInterface fun disponivel(): Boolean = true
        @JavascriptInterface fun ligado(): Boolean = Store.ligado(this@MainActivity)

        @JavascriptInterface
        fun iniciar(address: String, vibraHex: String) {
            if (address.isNotEmpty()) Store.setEndereco(this@MainActivity, address)
            if (vibraHex.isNotEmpty()) Store.setVibra(this@MainActivity, vibraHex)
            Store.setLigado(this@MainActivity, true)
            if (Build.VERSION.SDK_INT >= 33) runOnUiThread { notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) }
            WatchSyncService.iniciar(this@MainActivity)
            agendarWorker()
        }

        @JavascriptInterface
        fun parar() {
            Store.setLigado(this@MainActivity, false)
            WatchSyncService.parar(this@MainActivity)
            cancelarWorker()
        }

        @JavascriptInterface
        fun medirAgora() {
            val i = Intent(this@MainActivity, WatchSyncService::class.java).setAction(WatchSyncService.ACTION_MEDIR)
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i) else startService(i)
        }

        @JavascriptInterface fun pendentes(): String = Store.getBuffer(this@MainActivity).toString()
        @JavascriptInterface fun botaoFrame(): String = Store.getBotaoFrame(this@MainActivity)
        @JavascriptInterface fun limparBuffer() { Store.limparBuffer(this@MainActivity) }
        @JavascriptInterface fun getAlarmes(): String = Store.getAlarmes(this@MainActivity).toString()

        @JavascriptInterface
        fun setAlarmes(json: String) {
            Store.setAlarmes(this@MainActivity, json)
            Alarmes.reagendar(this@MainActivity)
        }

        @JavascriptInterface
        fun setVibra(hex: String) { if (hex.isNotEmpty()) Store.setVibra(this@MainActivity, hex) }

        @JavascriptInterface
        fun ignorandoBateria(): Boolean {
            val pm = getSystemService(Context.POWER_SERVICE) as android.os.PowerManager
            return if (Build.VERSION.SDK_INT >= 23) pm.isIgnoringBatteryOptimizations(packageName) else true
        }

        @JavascriptInterface
        fun pedirBateria() {
            if (Build.VERSION.SDK_INT < 23) return
            try {
                val i = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(i)
            } catch (_: Exception) {
                try {
                    startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun abrirAutostart() {
            val tentativas = listOf(
                Intent().setClassName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"),
                Intent().setClassName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartDetailManageActivity")
            )
            for (i in tentativas) {
                try { i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); return } catch (_: Exception) {}
            }
            try {
                startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                )
            } catch (_: Exception) {}
        }
    }

    private fun agendarWorker() {
        val req = androidx.work.PeriodicWorkRequestBuilder<SyncWorker>(15, java.util.concurrent.TimeUnit.MINUTES).build()
        androidx.work.WorkManager.getInstance(this)
            .enqueueUniquePeriodicWork("watch_sync", androidx.work.ExistingPeriodicWorkPolicy.UPDATE, req)
    }

    private fun cancelarWorker() {
        androidx.work.WorkManager.getInstance(this).cancelUniqueWork("watch_sync")
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val action = intent?.action
        if (action == "androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" ||
            action == "android.intent.action.VIEW_PERMISSION_USAGE"
        ) {
            AlertDialog.Builder(this)
                .setTitle("Macros Saúde")
                .setMessage(
                    "O app lê seus dados do Health Connect (passos, batimentos, pressão, " +
                        "oxigenação, calorias, distância, sono e temperatura) apenas para exibir no " +
                        "seu diário. Os dados ficam no seu aparelho e na sua conta do app; nada é " +
                        "compartilhado com terceiros."
                )
                .setPositiveButton("OK", null)
                .show()
        }

        WatchBle.init(this)
        WatchBle.addOuvinte(bleForwarder)

        webView = WebView(this)
        setContentView(webView)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.databaseEnabled = true
        webView.webViewClient = WebViewClient()
        // Sem um WebChromeClient, window.confirm()/alert() não mostram diálogo no
        // WebView e confirm() retorna false — quebrando botões como "Descartar".
        webView.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                AlertDialog.Builder(this@MainActivity)
                    .setMessage(message)
                    .setCancelable(false)
                    .setPositiveButton("OK") { _, _ -> result?.confirm() }
                    .show()
                return true
            }
            override fun onJsConfirm(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                AlertDialog.Builder(this@MainActivity)
                    .setMessage(message)
                    .setCancelable(false)
                    .setPositiveButton("OK") { _, _ -> result?.confirm() }
                    .setNegativeButton("Cancelar") { _, _ -> result?.cancel() }
                    .show()
                return true
            }
        }
        webView.addJavascriptInterface(Bridge(), "AndroidHealth")
        webView.addJavascriptInterface(BleBridge(), "AndroidBle")
        webView.addJavascriptInterface(WatchBridge(), "AndroidWatch")
        webView.loadUrl(appUrl)

        // se o serviço estava ligado, garante que suba ao abrir o app
        if (Store.ligado(this)) WatchSyncService.iniciar(this)
    }

    override fun onDestroy() {
        WatchBle.removeOuvinte(bleForwarder)
        super.onDestroy()
    }

    @Deprecated("compat")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    private fun resolve(reqId: String, json: String) {
        if (reqId.isEmpty()) return
        val safe = json.replace("\\", "\\\\").replace("'", "\\'")
        runOnUiThread {
            webView.evaluateJavascript("window.__hcResolve && window.__hcResolve('$reqId','$safe')", null)
        }
    }

    private fun reg(tipo: String, ts: Instant, valor: Double, valor2: Double?): JSONObject {
        val o = JSONObject()
        o.put("tipo", tipo)
        o.put("ts", ts.toString())
        o.put("valor", valor)
        if (valor2 != null) o.put("valor2", valor2)
        return o
    }

    private fun aggObj(tipo: String, dia: String, valor: Double): JSONObject {
        val o = JSONObject()
        o.put("tipo", tipo)
        o.put("dia", dia)
        o.put("valor", valor)
        return o
    }

    // Lê TODAS as páginas (ascendingOrder + pageToken). Sem isso, só vinha a 1ª
    // página (1000 registros, mais antigos primeiro) e as leituras recentes do dia
    // ficavam de fora — por isso o card de batimentos ficava desatualizado.
    private suspend fun <T : Record> todos(
        client: HealthConnectClient,
        tipo: KClass<T>,
        range: TimeRangeFilter,
        origins: Set<DataOrigin>
    ): List<T> {
        val acc = ArrayList<T>()
        var token: String? = null
        var paginas = 0
        do {
            val resp = client.readRecords(ReadRecordsRequest(tipo, range, origins, true, 5000, token))
            acc.addAll(resp.records)
            token = resp.pageToken
            paginas++
        } while (token != null && paginas < 20)
        return acc
    }

    private suspend fun lerTipo(client: HealthConnectClient, t: String, range: TimeRangeFilter, out: JSONArray, origins: Set<DataOrigin>) {
        when (t) {
            "passos" -> todos(client, StepsRecord::class, range, origins)
                .forEach { out.put(reg("passos", it.endTime, it.count.toDouble(), null)) }
            "calorias" -> todos(client, TotalCaloriesBurnedRecord::class, range, origins)
                .forEach { out.put(reg("calorias", it.endTime, it.energy.inKilocalories, null)) }
            "distancia" -> todos(client, DistanceRecord::class, range, origins)
                .forEach { out.put(reg("distancia", it.endTime, it.distance.inMeters, null)) }
            "pressao" -> todos(client, BloodPressureRecord::class, range, origins)
                .forEach { out.put(reg("pressao", it.time, it.systolic.inMillimetersOfMercury, it.diastolic.inMillimetersOfMercury)) }
            "spo2" -> todos(client, OxygenSaturationRecord::class, range, origins)
                .forEach { out.put(reg("spo2", it.time, it.percentage.value, null)) }
            "temperatura" -> todos(client, BodyTemperatureRecord::class, range, origins)
                .forEach { out.put(reg("temperatura", it.time, it.temperature.inCelsius, null)) }
            "batimentos_repouso" -> todos(client, RestingHeartRateRecord::class, range, origins)
                .forEach { out.put(reg("batimentos_repouso", it.time, it.beatsPerMinute.toDouble(), null)) }
            "batimentos" -> todos(client, HeartRateRecord::class, range, origins)
                .forEach { r -> r.samples.forEach { s -> out.put(reg("batimentos", s.time, s.beatsPerMinute.toDouble(), null)) } }
            "sono" -> todos(client, SleepSessionRecord::class, range, origins)
                .forEach { out.put(reg("sono", it.endTime, Duration.between(it.startTime, it.endTime).toMinutes().toDouble(), null)) }
            "peso" -> todos(client, WeightRecord::class, range, origins)
                .forEach { out.put(reg("peso", it.time, it.weight.inKilograms, null)) }
        }
    }

    // Pacotes (fontes) que gravaram cada tipo no período — para o usuário escolher.
    private suspend fun coletarFontes(client: HealthConnectClient, tipos: List<String>, range: TimeRangeFilter): Set<String> {
        val s = mutableSetOf<String>()
        val vazio = emptySet<DataOrigin>()
        for (t in tipos) {
            try {
                val recs = when (t) {
                    "passos" -> client.readRecords(ReadRecordsRequest(StepsRecord::class, range, vazio)).records
                    "calorias" -> client.readRecords(ReadRecordsRequest(TotalCaloriesBurnedRecord::class, range, vazio)).records
                    "distancia" -> client.readRecords(ReadRecordsRequest(DistanceRecord::class, range, vazio)).records
                    "pressao" -> client.readRecords(ReadRecordsRequest(BloodPressureRecord::class, range, vazio)).records
                    "spo2" -> client.readRecords(ReadRecordsRequest(OxygenSaturationRecord::class, range, vazio)).records
                    "temperatura" -> client.readRecords(ReadRecordsRequest(BodyTemperatureRecord::class, range, vazio)).records
                    "batimentos_repouso" -> client.readRecords(ReadRecordsRequest(RestingHeartRateRecord::class, range, vazio)).records
                    "batimentos" -> client.readRecords(ReadRecordsRequest(HeartRateRecord::class, range, vazio)).records
                    "sono" -> client.readRecords(ReadRecordsRequest(SleepSessionRecord::class, range, vazio)).records
                    else -> emptyList()
                }
                for (rec in recs) s.add(rec.metadata.dataOrigin.packageName)
            } catch (_: Exception) {
            }
        }
        return s
    }

    private fun parseOrigins(csv: String): Set<DataOrigin> =
        csv.split(",").map { it.trim() }.filter { it.isNotEmpty() }.map { DataOrigin(it) }.toSet()

    inner class Bridge {
        @JavascriptInterface
        fun ping(): String = "ok"

        @JavascriptInterface
        fun status(): String = when (HealthConnectClient.getSdkStatus(this@MainActivity)) {
            HealthConnectClient.SDK_AVAILABLE -> "available"
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "update_required"
            else -> "unavailable"
        }

        @JavascriptInterface
        fun requestPermissions(reqId: String) {
            pendingPermReq = reqId
            runOnUiThread { permLauncher.launch(permsTodas) }
        }

        @JavascriptInterface
        fun granted(reqId: String) {
            scope.launch {
                try {
                    val client = HealthConnectClient.getOrCreate(this@MainActivity)
                    val g = withContext(Dispatchers.IO) { client.permissionController.getGrantedPermissions() }
                    resolve(reqId, JSONArray(g.toList()).toString())
                } catch (e: Exception) {
                    resolve(reqId, "[]")
                }
            }
        }

        @JavascriptInterface
        fun read(reqId: String, tiposCsv: String, iniISO: String, fimISO: String, originsCsv: String) {
            scope.launch {
                val out = JSONArray()
                try {
                    val client = HealthConnectClient.getOrCreate(this@MainActivity)
                    val range = TimeRangeFilter.between(Instant.parse(iniISO), Instant.parse(fimISO))
                    val origins = parseOrigins(originsCsv)
                    val tipos = tiposCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                    withContext(Dispatchers.IO) {
                        for (t in tipos) {
                            try {
                                lerTipo(client, t, range, out, origins)
                            } catch (_: Exception) {
                                // tipo sem permissão/sem dados: ignora e segue
                            }
                        }
                    }
                } catch (e: Exception) {
                    val err = JSONObject()
                    err.put("erro", e.message ?: e.toString())
                    out.put(err)
                }
                resolve(reqId, out.toString())
            }
        }

        // Escreve os treinos no Health Connect (sessão de exercício + calorias
        // ativas), para aparecerem no Google Fit. clientRecordId evita duplicar
        // em reenvios: o mesmo treino atualiza o registro em vez de criar outro.
        @JavascriptInterface
        fun escreverTreinos(reqId: String, json: String) {
            scope.launch {
                try {
                    val client = HealthConnectClient.getOrCreate(this@MainActivity)
                    val arr = JSONArray(json)
                    val registros = ArrayList<androidx.health.connect.client.records.Record>()
                    val zi = java.time.ZoneId.systemDefault()
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        val ini = Instant.parse(o.getString("inicio"))
                        val fim = Instant.parse(o.getString("fim"))
                        if (!fim.isAfter(ini)) continue
                        val offIni = zi.rules.getOffset(ini)
                        val offFim = zi.rules.getOffset(fim)
                        val sid = o.optString("id", i.toString())
                        val titulo = o.optString("titulo", "Treino")
                        // segmento cobrindo a sessão inteira: tenta fazer o Google
                        // contar a duração toda como ativa (como no add manual),
                        // em vez de reprocessar pela detecção de movimento.
                        val segmentos = listOf(
                            ExerciseSegment(
                                startTime = ini, endTime = fim,
                                segmentType = ExerciseSegment.EXERCISE_SEGMENT_TYPE_OTHER_WORKOUT
                            )
                        )
                        registros.add(
                            ExerciseSessionRecord(
                                startTime = ini, startZoneOffset = offIni,
                                endTime = fim, endZoneOffset = offFim,
                                exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING,
                                title = titulo,
                                segments = segmentos,
                                metadata = Metadata(clientRecordId = "treino-$sid")
                            )
                        )
                    }
                    if (registros.isNotEmpty()) withContext(Dispatchers.IO) { client.insertRecords(registros) }
                    resolve(reqId, JSONObject().put("ok", registros.size).toString())
                } catch (e: Exception) {
                    resolve(reqId, JSONObject().put("erro", e.message ?: e.toString()).toString())
                }
            }
        }

        // Lista os pacotes (apps) que gravaram esses tipos no período.
        @JavascriptInterface
        fun sources(reqId: String, tiposCsv: String, iniISO: String, fimISO: String) {
            scope.launch {
                val arr = JSONArray()
                try {
                    val client = HealthConnectClient.getOrCreate(this@MainActivity)
                    val range = TimeRangeFilter.between(Instant.parse(iniISO), Instant.parse(fimISO))
                    val tipos = tiposCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                    val fontes = withContext(Dispatchers.IO) { coletarFontes(client, tipos, range) }
                    for (p in fontes) arr.put(p)
                } catch (_: Exception) {
                }
                resolve(reqId, arr.toString())
            }
        }

        // Totais diários DEDUPLICADOS (passos/calorias/distancia). A agregação do
        // Health Connect resolve sobreposição entre fontes — igual ao que o Google
        // Fit mostra — em vez de somar registros repetidos. Dias no fuso informado.
        @JavascriptInterface
        fun aggregate(reqId: String, tiposCsv: String, iniDia: String, fimDia: String, zoneIdStr: String, originsCsv: String) {
            scope.launch {
                val out = JSONArray()
                try {
                    val client = HealthConnectClient.getOrCreate(this@MainActivity)
                    val ini = LocalDate.parse(iniDia).atStartOfDay()
                    // fim pode ser uma data (YYYY-MM-DD, início do dia) ou um
                    // instante ISO com 'T' (ex.: agora) — para o dia atual ir só
                    // até agora e não incluir a projeção futura do Google.
                    val fim = if (fimDia.contains("T"))
                        LocalDateTime.ofInstant(Instant.parse(fimDia), ZoneId.systemDefault())
                    else
                        LocalDate.parse(fimDia).atStartOfDay()
                    val origins = parseOrigins(originsCsv)
                    val tipos = tiposCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                    val metrics = mutableSetOf<androidx.health.connect.client.aggregate.AggregateMetric<*>>()
                    if (tipos.contains("passos")) metrics.add(StepsRecord.COUNT_TOTAL)
                    if (tipos.contains("calorias")) metrics.add(TotalCaloriesBurnedRecord.ENERGY_TOTAL)
                    if (tipos.contains("distancia")) metrics.add(DistanceRecord.DISTANCE_TOTAL)
                    if (metrics.isEmpty()) {
                        resolve(reqId, "[]")
                        return@launch
                    }
                    withContext(Dispatchers.IO) {
                        val resp = client.aggregateGroupByPeriod(
                            AggregateGroupByPeriodRequest(
                                metrics = metrics,
                                timeRangeFilter = TimeRangeFilter.between(ini, fim),
                                timeRangeSlicer = Period.ofDays(1),
                                dataOriginFilter = origins
                            )
                        )
                        for (bucket in resp) {
                            val dia = bucket.startTime.toLocalDate().toString()
                            val r = bucket.result
                            r[StepsRecord.COUNT_TOTAL]?.let { out.put(aggObj("passos", dia, it.toDouble())) }
                            r[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.let { out.put(aggObj("calorias", dia, it.inKilocalories)) }
                            r[DistanceRecord.DISTANCE_TOTAL]?.let { out.put(aggObj("distancia", dia, it.inMeters)) }
                        }
                    }
                } catch (e: Exception) {
                    val err = JSONObject()
                    err.put("erro", e.message ?: e.toString())
                    out.put(err)
                }
                resolve(reqId, out.toString())
            }
        }
    }
}
