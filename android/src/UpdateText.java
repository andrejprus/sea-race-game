package dev.prus.searace;

import android.webkit.ValueCallback;
import android.webkit.WebView;
import java.util.Arrays;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Use the active game dictionary, which can differ from the Android locale. */
final class UpdateText {
    static final String TITLE = "Обновление загружено";
    static final String QUESTION = "Установить новую версию игры?";
    static final String PERMISSION = "Разреши Sea Stack Sprint устанавливать обновления в настройках Android. После этого вернись в игру.";
    static final String LATER = "Позже";
    static final String INSTALL = "Установить обновление";
    static final String SETTINGS = "Настройки";

    private final JSONObject labels;
    final boolean rtl;

    private UpdateText(JSONObject result) {
        labels = result.optJSONObject("labels");
        rtl = result.optBoolean("rtl", false);
    }

    String get(String source) {
        String text = labels == null ? "" : labels.optString(source, "");
        return text.isEmpty() ? source : text;
    }

    static void prompt(WebView game, ValueCallback<UpdateText> callback) {
        read(game, true, callback, TITLE, QUESTION, PERMISSION, LATER, INSTALL, SETTINGS);
    }

    static void notice(WebView game, String source, ValueCallback<String> callback) {
        read(game, false, copy -> callback.onReceiveValue(copy.get(source)), source);
    }

    // Sample the screen and translations together. No native methods are exposed
    // to the page. A missing menu response must never trigger an installation.
    private static void read(WebView game, boolean menuOnly, ValueCallback<UpdateText> callback, String... keys) {
        String query = "(function(keys){"
                + "var screen=document.body && document.body.dataset.screen;"
                + "var i18n=window.SeaRace && SeaRace.i18n, labels={};"
                + "keys.forEach(function(k){labels[k]=i18n ? i18n.t(k) : k;});"
                + "return {menu:screen==='home'||screen==='apk',"
                + "rtl:document.documentElement.dir==='rtl',labels:labels};"
                + "})(" + new JSONArray(Arrays.asList(keys)) + ")";
        game.evaluateJavascript(query, json -> {
            JSONObject result;
            try {
                result = new JSONObject(json == null ? "{}" : json);
            } catch (JSONException ignored) {
                result = new JSONObject();
            }
            callback.onReceiveValue(menuOnly && !result.optBoolean("menu", false) ? null : new UpdateText(result));
        });
    }
}
