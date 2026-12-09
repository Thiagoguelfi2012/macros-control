package br.com.datacube.macrossaude

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/*
 * Dispara na hora do alarme (mesmo com o app fechado): manda o serviço vibrar o
 * relógio, desativa os alarmes "uma vez" já disparados e reagenda os próximos.
 */
class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        try { WatchSyncService.dispararAlarme(context) } catch (_: Exception) {}
        try { Alarmes.desativarUmaVezDisparados(context) } catch (_: Exception) {}
        try { Alarmes.reagendar(context) } catch (_: Exception) {}
    }
}
