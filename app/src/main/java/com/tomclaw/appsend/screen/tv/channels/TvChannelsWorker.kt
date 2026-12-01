package com.tomclaw.appsend.screen.tv.channels

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit

/** Rafraîchit les chaînes de l'écran d'accueil (toutes les heures + au démarrage d'Appteka TV). */
class TvChannelsWorker(context: Context, params: WorkerParameters) : Worker(context, params) {

    override fun doWork(): Result = try {
        TvHomeChannels.sync(applicationContext)
        Result.success()
    } catch (e: Exception) {
        Log.w("TvChannelsWorker", "Rafraîchissement des chaînes échoué", e)
        Result.retry()
    }

    companion object {
        private const val PERIODIC = "atv_home_channels"
        private const val NOW = "atv_home_channels_now"

        /** Programme la mise à jour horaire et lance un rafraîchissement immédiat. */
        fun schedule(context: Context) {
            if (!TvHomeChannels.isSupported(context)) return
            runCatching {
                val constraints = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
                val wm = WorkManager.getInstance(context.applicationContext)
                wm.enqueueUniquePeriodicWork(
                    PERIODIC,
                    ExistingPeriodicWorkPolicy.KEEP,
                    PeriodicWorkRequestBuilder<TvChannelsWorker>(1, TimeUnit.HOURS)
                        .setConstraints(constraints).build()
                )
                wm.enqueueUniqueWork(
                    NOW,
                    ExistingWorkPolicy.REPLACE,
                    OneTimeWorkRequestBuilder<TvChannelsWorker>().setConstraints(constraints).build()
                )
            }.onFailure { Log.w("TvChannelsWorker", "Programmation impossible", it) }
        }
    }
}

/**
 * Le lanceur Android TV envoie INITIALIZE_PROGRAMS juste après l'installation :
 * les chaînes apparaissent sans attendre la première ouverture de l'appli.
 */
class TvChannelsInitReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        TvChannelsWorker.schedule(context)
    }
}
