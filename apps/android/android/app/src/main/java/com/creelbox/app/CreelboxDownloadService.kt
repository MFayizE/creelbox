package com.creelbox.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

/**
 * Android dataSync Foreground Service keeping active downloads alive while backgrounded,
 * showing live progress in the notification shade, and handling Android 15+ onTimeout cleanly.
 */
class CreelboxDownloadService : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        ensureChannels(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        try {
            val notification = buildProgressNotification(this, latest)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIF_ID_PROGRESS, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
            } else {
                startForeground(NOTIF_ID_PROGRESS, notification)
            }
        } catch (e: Exception) {
            refused(e)
            stopSelf(startId)
            return START_NOT_STICKY
        }
        refusalReported = false
        // The downloads may have ended while Android was starting this.
        if (!session.started(this, startId)) stopSelf(startId)
        return START_NOT_STICKY
    }

    override fun onTimeout(startId: Int, fgsType: Int) {
        Log.w(TAG, "Android's time limit for background downloads was reached")
        onTimeoutHandler?.invoke(session.timedOut())
        val manager = getSystemService(NotificationManager::class.java)
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val alert = NotificationCompat.Builder(this, CHANNEL_ALERTS)
            .setSmallIcon(R.drawable.ic_stat_creelbox)
            .setContentTitle("Background time limit reached")
            .setContentText("Android paused background downloads after 6 hours. Tap to resume.")
            .setContentIntent(openIntent)
            .setAutoCancel(true)
            .build()
        manager?.notify(NOTIF_ID_ALERT, alert)
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf(startId)
    }

    override fun onDestroy() {
        session.destroyed(this)
        super.onDestroy()
    }

    private class Progress(val title: String, val detail: String, val percent: Int, val indeterminate: Boolean)

    companion object {
        private const val TAG = "CreelboxDownloadService"
        const val CHANNEL_PROGRESS = "creelbox_downloads"
        const val CHANNEL_ALERTS = "creelbox_alerts"
        private const val NOTIF_ID_PROGRESS = 4101
        private const val NOTIF_ID_ALERT = 4102
        private val noticeIds = mapOf(DownloadNotices.Kind.SAVED to 4103, DownloadNotices.Kind.FAILED to 4104, DownloadNotices.Kind.WAITING to 4105)
        private const val NOTIF_THROTTLE_MS = 500L

        internal val session = DownloadSession()
        private val notices = DownloadNotices()

        @Volatile
        private var latest = Progress("Downloading", "Preparing transfer…", 0, true)

        @Volatile
        private var lastNotifyMs = 0L

        @Volatile
        private var refusalReported = false

        /** Gets the runs to stop. */
        @Volatile
        var onTimeoutHandler: ((List<String>) -> Unit)? = null

        /** Android would not start the service: downloads go on, but Android may stop them in the background. */
        @Volatile
        var onRefusedHandler: ((String) -> Unit)? = null

        private fun refused(cause: Exception) {
            session.startRefused()
            // Every progress update tries again. Once is enough to know.
            if (refusalReported) return
            refusalReported = true
            Log.w(TAG, "Android refused the foreground service, so a background download may be stopped", cause)
            onRefusedHandler?.invoke(cause.message ?: cause.javaClass.simpleName)
        }

        private fun buildProgressNotification(context: Context, progress: Progress): Notification {
            val openIntent = PendingIntent.getActivity(
                context,
                0,
                Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            return NotificationCompat.Builder(context, CHANNEL_PROGRESS)
                .setSmallIcon(R.drawable.ic_stat_creelbox)
                .setContentTitle(progress.title)
                .setContentText(progress.detail)
                .setContentIntent(openIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setProgress(100, progress.percent.coerceIn(0, 100), progress.indeterminate)
                .build()
        }

        fun ensureChannels(context: Context) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
            val manager = context.getSystemService(NotificationManager::class.java) ?: return
            val progressChannel = NotificationChannel(
                CHANNEL_PROGRESS,
                "Active downloads",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows live download progress while Creelbox runs in the background."
                setShowBadge(false)
            }
            val alertChannel = NotificationChannel(
                CHANNEL_ALERTS,
                "Download alerts",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Notifies when downloads finish or pause."
            }
            manager.createNotificationChannel(progressChannel)
            manager.createNotificationChannel(alertChannel)
        }

        fun startOrUpdate(
            context: Context,
            title: String,
            detail: String,
            percent: Int,
            indeterminate: Boolean = false
        ) {
            val now = System.currentTimeMillis()
            if (!indeterminate && now - lastNotifyMs < NOTIF_THROTTLE_MS) return
            lastNotifyMs = now
            val progress = Progress(title, detail, percent, indeterminate)
            latest = progress
            if (session.requestStart()) {
                try {
                    ensureChannels(context)
                    ContextCompat.startForegroundService(context, Intent(context, CreelboxDownloadService::class.java))
                } catch (e: Exception) {
                    refused(e)
                }
                return
            }
            try {
                // Only while the service is up: a later notification would stay behind without it.
                session.whileOn {
                    context.getSystemService(NotificationManager::class.java)
                        ?.notify(NOTIF_ID_PROGRESS, buildProgressNotification(context, progress))
                }
            } catch (e: Exception) {
                Log.w(TAG, "Could not update the download notification", e)
            }
        }

        /** Stops the service, and its notification with it, unless a download runs or the queue has more. */
        fun stopIfIdle() {
            val stop = session.takeStop()
            // A refusal of a later download is news again.
            if (stop != null || session.activeRuns().isEmpty()) refusalReported = false
            (stop?.owner as? Service)?.stopSelf(stop.startId)
        }

        /** Tells how a download ended. A notification that is still there changes without a sound. */
        internal fun notifyEnded(context: Context, kind: DownloadNotices.Kind, title: String, detail: String) {
            try {
                ensureChannels(context)
                val manager = context.getSystemService(NotificationManager::class.java) ?: return
                val openIntent = PendingIntent.getActivity(
                    context,
                    1,
                    Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                val notice = notices.add(kind, title, detail)
                val notif = NotificationCompat.Builder(context, CHANNEL_ALERTS)
                    .setSmallIcon(R.drawable.ic_stat_creelbox)
                    .setContentTitle(notice.title)
                    .setContentText(notice.text)
                    .setContentIntent(openIntent)
                    .setAutoCancel(true)
                    .setOnlyAlertOnce(true)
                    .build()
                manager.notify(noticeIds.getValue(kind), notif)
            } catch (e: Exception) {
                Log.w(TAG, "Could not tell how a download ended", e)
            }
        }

        /** The user is in the app, where the list says it all. */
        fun noticesSeen(context: Context) {
            notices.seen()
            val manager = context.getSystemService(NotificationManager::class.java) ?: return
            for (id in noticeIds.values) manager.cancel(id)
        }
    }
}
