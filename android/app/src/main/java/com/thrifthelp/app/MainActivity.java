package com.thrifthelp.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebSettings;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestNotificationPermission();
        QuickCaptureService.start(this);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> request.grant(request.getResources()));
            }
        });
        webView.addJavascriptInterface(new NativeBridge(), "ThriftNative");
        webView.loadUrl("file:///android_asset/index.html");
        setContentView(webView);
        checkForUpdates();
    }

    private void checkForUpdates() {
        UpdateChecker.check(this, BuildConfig.VERSION_CODE, (versionName, versionCode, apkUrl) -> new AlertDialog.Builder(this)
                .setTitle("Nueva versión de Thrift Help")
                .setMessage("La versión " + versionName + " está disponible. ¿Quieres descargarla ahora?")
                .setNegativeButton("Más tarde", null)
                .setPositiveButton("Actualizar", (dialog, which) -> UpdateChecker.downloadAndInstall(this, apkUrl))
                .show());
    }

    private void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7042);
        }
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7043);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    private final class NativeBridge {
        @JavascriptInterface
        public String consumeQuickCaptures() {
            return QuickCaptureStore.consume(MainActivity.this);
        }

        @JavascriptInterface
        public void setQuickCaptureEnabled(boolean enabled) {
            QuickCaptureService.setEnabled(MainActivity.this, enabled);
        }
    }
}
