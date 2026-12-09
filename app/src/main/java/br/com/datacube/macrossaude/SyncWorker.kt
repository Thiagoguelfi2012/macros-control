package br.com.datacube.macrossaude

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

/*
 * Backup de 15 min (WorkManager): se o serviço tiver sido morto pelo sistema,
 * volta a subir. É um reforço do loop de 5 min do serviço.
 */
class SyncWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {
    override fun doWork(): Result {
        try {
            if (Store.ligado(applicationContext)) WatchSyncService.iniciar(applicationContext)
        } catch (_: Exception) {}
        return Result.success()
    }
}
