package com.thrifthelp.app;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Environment;

import androidx.core.content.FileProvider;

import java.io.File;

public class UpdateDownloadReceiver extends BroadcastReceiver {
    public static final String PREFS = "thrift_help_update";
    public static final String DOWNLOAD_ID = "download_id";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (!DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(intent.getAction())) return;
        long expected = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong(DOWNLOAD_ID, -1L);
        if (expected != intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -2L)) return;
        File apk = new File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "thrift-help-update.apk");
        if (!apk.exists()) return;
        Uri apkUri = FileProvider.getUriForFile(context, "com.thrifthelp.app.fileprovider", apk);
        Intent install = new Intent(Intent.ACTION_VIEW).setDataAndType(apkUri, "application/vnd.android.package-archive");
        install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        context.startActivity(install);
    }
}
