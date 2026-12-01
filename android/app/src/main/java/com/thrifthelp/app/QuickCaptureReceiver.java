package com.thrifthelp.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.app.RemoteInput;

public class QuickCaptureReceiver extends BroadcastReceiver {
    public static final String ACTION_CAPTURE = "com.thrifthelp.app.ACTION_CAPTURE";
    public static final String KEY_TEXT = "thrift_help_text_input";
    public static final String KEY_VOICE = "thrift_help_voice_input";

    @Override
    public void onReceive(Context context, Intent intent) {
        Bundle results = RemoteInput.getResultsFromIntent(intent);
        if (results == null) return;
        CharSequence text = results.getCharSequence(KEY_VOICE);
        if (text == null) text = results.getCharSequence(KEY_TEXT);
        if (text == null || text.toString().trim().isEmpty()) return;
        QuickCaptureStore.enqueue(context, text.toString().trim());
        QuickCaptureService.refresh(context);
    }
}
