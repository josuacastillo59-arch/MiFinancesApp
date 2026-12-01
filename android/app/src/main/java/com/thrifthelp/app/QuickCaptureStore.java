package com.thrifthelp.app;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class QuickCaptureStore {
    private static final String PREFS = "thrift_help_native_capture";
    private static final String QUEUE = "queue";
    private static final String LAST = "last_capture";
    private static final Pattern AMOUNT = Pattern.compile("(?:₡|CRC|colones?)?\\s*(\\d[\\d.,]*)", Pattern.CASE_INSENSITIVE);

    private QuickCaptureStore() { }

    public static void enqueue(Context context, String transcript) {
        SharedPreferences preferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray queue = readArray(preferences.getString(QUEUE, "[]"));
        JSONObject entry = parse(transcript);
        queue.put(entry);
        preferences.edit().putString(QUEUE, queue.toString()).putString(LAST, entry.optString("description", transcript)).apply();
    }

    public static String consume(Context context) {
        SharedPreferences preferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String value = preferences.getString(QUEUE, "[]");
        preferences.edit().remove(QUEUE).apply();
        return value;
    }

    public static String lastDescription(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(LAST, "");
    }

    private static JSONArray readArray(String value) {
        try {
            return new JSONArray(value);
        } catch (JSONException ignored) {
            return new JSONArray();
        }
    }

    private static JSONObject parse(String transcript) {
        JSONObject result = new JSONObject();
        Matcher matcher = AMOUNT.matcher(transcript);
        String description = transcript;
        int amount = 0;
        if (matcher.find()) {
            amount = parseAmount(matcher.group(1));
            description = transcript.substring(0, matcher.start()) + " " + transcript.substring(matcher.end());
        }
        description = cleanDescription(description);
        try {
            result.put("amount", amount);
            result.put("description", description.isEmpty() ? "Gasto desde notificación" : description);
            result.put("category", guessCategory(transcript));
            result.put("transcript", transcript);
            result.put("capturedAt", System.currentTimeMillis());
        } catch (JSONException ignored) {
            // JSONObject.put only fails for an invalid key, which is not possible here.
        }
        return result;
    }

    private static int parseAmount(String raw) {
        String value = raw.replace(" ", "");
        if (value.contains(",") && value.contains(".")) {
            value = value.lastIndexOf(',') > value.lastIndexOf('.')
                    ? value.replace(".", "").replace(',', '.')
                    : value.replace(",", "");
        } else if (value.contains(",")) {
            String[] parts = value.split(",");
            value = parts[parts.length - 1].length() == 2 ? value.replace(',', '.') : value.replace(",", "");
        } else if (value.contains(".") && value.substring(value.lastIndexOf('.') + 1).length() == 3) {
            value = value.replace(".", "");
        }
        try {
            return Math.round(Float.parseFloat(value));
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }

    private static String cleanDescription(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\b(anota|anotar|registra|registrar|gasto|gaste|pague|pague)\\b", "")
                .replaceAll("\\b(en|por|de)\\b", "")
                .replaceAll("\\s+", " ")
                .trim();
        return normalized.isEmpty() ? "" : Character.toUpperCase(normalized.charAt(0)) + normalized.substring(1);
    }

    private static String guessCategory(String transcript) {
        String value = transcript.toLowerCase(Locale.ROOT);
        if (value.contains("comida") || value.contains("almuerzo") || value.contains("cena") || value.contains("desayuno")) return "Comida";
        if (value.contains("bus") || value.contains("taxi") || value.contains("uber") || value.contains("gasolina")) return "Transporte";
        if (value.contains("super") || value.contains("compra")) return "Compras";
        if (value.contains("casa") || value.contains("alquiler")) return "Vivienda";
        return "Otros";
    }
}
