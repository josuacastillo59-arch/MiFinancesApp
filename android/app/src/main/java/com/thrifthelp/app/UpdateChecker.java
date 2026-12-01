package com.thrifthelp.app;

import android.content.Context;
import android.app.DownloadManager;
import android.net.Uri;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.File;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class UpdateChecker {
    private static final String RELEASE_API = "https://api.github.com/repos/josuacastillo59-arch/MiFinancesApp/releases/tags/android-latest";
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    public interface Callback {
        void onUpdate(String versionName, int versionCode, String apkUrl);
    }

    private UpdateChecker() { }

    public static void check(Context context, int currentVersionCode, Callback callback) {
        EXECUTOR.execute(() -> {
            try {
                JSONObject release = new JSONObject(get(RELEASE_API));
                JSONArray assets = release.optJSONArray("assets");
                String versionUrl = null;
                String apkUrl = null;
                if (assets != null) {
                    for (int index = 0; index < assets.length(); index++) {
                        JSONObject asset = assets.getJSONObject(index);
                        String name = asset.optString("name");
                        if ("version.json".equals(name)) versionUrl = asset.optString("browser_download_url");
                        if ("app-release.apk".equals(name)) apkUrl = asset.optString("browser_download_url");
                    }
                }
                if (versionUrl == null || apkUrl == null) return;
                String cacheBustedVersionUrl = versionUrl + (versionUrl.contains("?") ? "&" : "?") + "update=" + System.currentTimeMillis();
                JSONObject version = new JSONObject(get(cacheBustedVersionUrl));
                int remoteCode = version.optInt("versionCode", 0);
                String remoteName = version.optString("versionName", "");
                if (remoteCode > currentVersionCode) {
                    String finalApkUrl = apkUrl;
                    MAIN.post(() -> callback.onUpdate(remoteName, remoteCode, finalApkUrl));
                }
            } catch (Exception ignored) {
                // Updates are optional; an unavailable private release must not block the app.
            }
        });
    }

    public static void downloadAndInstall(Context context, String apkUrl) {
        File target = new File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "thrift-help-update.apk");
        if (target.exists()) target.delete();
        DownloadManager.Request request = new DownloadManager.Request(Uri.parse(apkUrl))
                .setTitle("Actualizando Thrift Help")
                .setDescription("Descargando la nueva versión")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, "thrift-help-update.apk");
        long id = ((DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(request);
        context.getSharedPreferences(UpdateDownloadReceiver.PREFS, Context.MODE_PRIVATE).edit().putLong(UpdateDownloadReceiver.DOWNLOAD_ID, id).apply();
    }

    private static String get(String urlValue) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(urlValue).openConnection();
        connection.setConnectTimeout(8000);
        connection.setReadTimeout(10000);
        connection.setUseCaches(false);
        connection.setRequestProperty("Accept", "application/vnd.github+json");
        connection.setRequestProperty("User-Agent", "ThriftHelp-Android");
        connection.setRequestProperty("Cache-Control", "no-cache");
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream()))) {
            StringBuilder result = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) result.append(line);
            return result.toString();
        } finally {
            connection.disconnect();
        }
    }
}
