package br.com.datacube.macrossaude

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/*
 * No boot (e ao atualizar o app): reagenda os alarmes e, se o serviço estava
 * ligado, volta a subir o serviço de monitoramento.
 */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        try { Alarmes.reagendar(context) } catch (_: Exception) {}
        try {
            if (Store.ligado(context)) WatchSyncService.iniciar(context)
        } catch (_: Exception) {}
    }
}
