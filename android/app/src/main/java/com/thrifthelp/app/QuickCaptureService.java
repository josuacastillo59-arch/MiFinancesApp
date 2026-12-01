package com.thrifthelp.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.IBinder;
import android.widget.RemoteViews;

public class QuickCaptureService extends Service {
    public static final String CHANNEL_ID = "thrift_help_quick_capture_v2";
    private static final String PREFS = "thrift_help_native_capture";
    private static final String ENABLED = "enabled";
    private static final int NOTIFICATION_ID = 7042;

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
        startForeground(NOTIFICATION_ID, buildNotification());
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && QuickCaptureReceiver.ACTION_CAPTURE.equals(intent.getAction())) {
            notifyUpdated();
        }
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    public static void start(Context context) {
        if (!isEnabled(context)) return;
        Intent intent = new Intent(context, QuickCaptureService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(intent);
        else context.startService(intent);
    }

    public static void refresh(Context context) {
        if (!isEnabled(context)) return;
        Intent intent = new Intent(context, QuickCaptureService.class).setAction(QuickCaptureReceiver.ACTION_CAPTURE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(intent);
        else context.startService(intent);
    }

    public static boolean isEnabled(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(ENABLED, true);
    }

    public static void setEnabled(Context context, boolean enabled) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean(ENABLED, enabled).apply();
        if (enabled) {
            start(context);
        } else {
            context.stopService(new Intent(context, QuickCaptureService.class));
            NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            manager.cancel(NOTIFICATION_ID);
        }
    }

    private void notifyUpdated() {
        NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        manager.notify(NOTIFICATION_ID, buildNotification());
    }

    private Notification buildNotification() {
        Intent openIntent = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(this, 1, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent textIntent = new Intent(this, QuickCaptureReceiver.class).setAction(QuickCaptureReceiver.ACTION_CAPTURE);
        PendingIntent textPendingIntent = PendingIntent.getBroadcast(this, 2, textIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
        Intent voiceIntent = new Intent(this, QuickCaptureReceiver.class).setAction(QuickCaptureReceiver.ACTION_CAPTURE);
        PendingIntent voicePendingIntent = PendingIntent.getBroadcast(this, 3, voiceIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);

        RemoteInput textInput = new RemoteInput.Builder(QuickCaptureReceiver.KEY_TEXT)
                .setLabel(getString(com.thrifthelp.app.R.string.quick_capture_input_label))
                .setAllowFreeFormInput(true)
                .build();
        RemoteInput voiceInput = new RemoteInput.Builder(QuickCaptureReceiver.KEY_VOICE)
                .setLabel("Habla: 2500 almuerzo")
                .setAllowFreeFormInput(true)
                .build();

        Notification.Action voiceAction = new Notification.Action.Builder(
                com.thrifthelp.app.R.drawable.ic_stat_mic, "Dictar gasto", voicePendingIntent)
                .addRemoteInput(voiceInput)
                .setSemanticAction(Notification.Action.SEMANTIC_ACTION_REPLY)
                .build();
        Notification.Action textAction = new Notification.Action.Builder(
                com.thrifthelp.app.R.drawable.ic_stat_receipt, "Anotar gasto", textPendingIntent)
                .addRemoteInput(textInput)
                .setSemanticAction(Notification.Action.SEMANTIC_ACTION_REPLY)
                .build();

        String last = QuickCaptureStore.lastDescription(this);
        String body = last.isEmpty() ? getString(com.thrifthelp.app.R.string.quick_capture_text) : "Guardado: " + last;
        RemoteViews compactView = new RemoteViews(getPackageName(), com.thrifthelp.app.R.layout.notification_quick_capture);
        RemoteViews expandedView = new RemoteViews(getPackageName(), com.thrifthelp.app.R.layout.notification_quick_capture_expanded);
        String status = last.isEmpty() ? "LISTA PARA CAPTURAR" : "ÚLTIMO GASTO GUARDADO";
        compactView.setTextViewText(com.thrifthelp.app.R.id.notification_status, status);
        compactView.setTextViewText(com.thrifthelp.app.R.id.notification_title, "Anota un gasto");
        compactView.setTextViewText(com.thrifthelp.app.R.id.notification_hint, "Toca Dictar o Anotar para comenzar");
        expandedView.setTextViewText(com.thrifthelp.app.R.id.notification_status, status);
        expandedView.setTextViewText(com.thrifthelp.app.R.id.notification_title, "Captura rápida");
        expandedView.setTextViewText(com.thrifthelp.app.R.id.notification_hint, last.isEmpty()
                ? "Escribe o dicta algo como: 2500 almuerzo"
                : "Guardado: " + last);
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        builder
                .setSmallIcon(com.thrifthelp.app.R.drawable.ic_stat_thrift_help)
                .setContentTitle(getString(com.thrifthelp.app.R.string.quick_capture_title))
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText("Escribe o dicta algo como: 2500 almuerzo"))
                .setContentIntent(contentIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .setColor(Color.rgb(43, 184, 138))
                .setColorized(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_SERVICE)
                .setCustomContentView(compactView)
                .setCustomBigContentView(expandedView)
                .addAction(voiceAction)
                .addAction(textAction);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return builder.build();
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, getString(com.thrifthelp.app.R.string.quick_capture_channel), NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("Captura de gastos desde la cortina");
        channel.setShowBadge(false);
        channel.enableLights(true);
        channel.setLightColor(Color.rgb(43, 184, 138));
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(channel);
    }
}
