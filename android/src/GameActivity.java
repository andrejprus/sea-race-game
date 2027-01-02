package dev.prus.searace;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.Collections;

public final class GameActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private WebView game;
    private ThermalWatch thermal;
    private static final int EXPORT_REPLAY = 71;
    private boolean offline;
    private final AtomicBoolean exporting = new AtomicBoolean();
    private String pendingReplay;
    private boolean ready, prompted, requestingPermission;
    static GameActivity foreground; // Only accessed on the main thread.

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        offline = "dev.prus.searace.qa".equals(getPackageName());
        if (offline) WebView.setWebContentsDebuggingEnabled(true);
        game = new WebView(this);
        if (android.os.Build.VERSION.SDK_INT >= 29) thermal = new ThermalWatch(game);
        game.addJavascriptInterface(new Archive(), "SeaArchive");
        setContentView(game);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        final boolean olderEngine = olderWebView(settings.getUserAgentString());
        // Old emulator graphics drivers can leave the composited canvas
        // blank even when WebGL reports a complete frame.
        if (olderEngine && android.os.Build.VERSION.SDK_INT <= 28
                && ("ranchu".equals(android.os.Build.HARDWARE) || "goldfish".equals(android.os.Build.HARDWARE))) {
            game.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        }
        game.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (uri.toString().startsWith(ORIGIN + "/") && path != null && !path.contains("..")) {
                    try {
                        // Keep the same URL and origin for profiles and offline updates.
                        String entry = olderEngine && "/index.html".equals(path) ? "webview/index.html" : path.substring(1);
                        InputStream data = getAssets().open(entry);
                        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(
                                MimeTypeMap.getFileExtensionFromUrl(uri.toString()));
                        if (path.endsWith(".js")) type = "application/javascript";
                        if (path.endsWith(".woff2")) type = "font/woff2";
                        if (path.endsWith(".svg")) type = "image/svg+xml";
                        return new WebResourceResponse(type, "UTF-8", 200, "OK",
                                Collections.singletonMap("Cache-Control", "no-store"), data);
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing", null, null);
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request.isForMainFrame() && (ORIGIN + "/check").equals(request.getUrl().toString())) {
                    if (offline) return true;
                    message("Проверяем обновления…");
                    Updates.check(GameActivity.this, true, null);
                }
                return true; // Never navigate away from the bundled game.
            }

            @Override public void onPageFinished(WebView view, String url) {
                ready = true;
                if (thermal != null) thermal.refresh();
                offer(false);
            }
        });
        game.loadUrl(ORIGIN + "/index.html" + (offline ? "?debug=1" : ""));
        if (!offline) UpdateJob.schedule(this);
    }

    // Android permits the WebView package to update independently of the OS.
    // Match the rendering engine, including a factory image with no network.
    private static boolean olderWebView(String agent) {
        if (agent == null) return false;
        java.util.regex.Matcher version = java.util.regex.Pattern.compile("Chrome/([0-9]{1,4})\\.").matcher(agent);
        return version.find() && Integer.parseInt(version.group(1)) < 105;
    }

    // The local page can provide a bounded replay, never a path. Only the
    // system document picker can supply a writable content URI. No storage
    // permission or changes to localStorage are needed.
    public final class Archive {
        @JavascriptInterface public boolean exportReplay(String name, String raw) {
            if (name == null || !name.matches("sea-trial[.][a-zA-Z0-9.-]{1,93}[.]json")
                    || raw == null || raw.length() > 1024 * 1024 || !exporting.compareAndSet(false, true))
                return false;
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                pendingReplay = raw;
                Intent doc = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(doc, EXPORT_REPLAY);
                } catch (ActivityNotFoundException | SecurityException e) {
                    pendingReplay = null;
                    exporting.set(false);
                    exportFailed();
                }
            });
            return true;
        }

        @JavascriptInterface public void inRace(boolean active) {
            if (offline) return;
            game.post(() -> {
                if (isDestroyed() || isFinishing() || Updates.racing == active) return;
                Updates.racing = active;
                game.removeCallbacks(tick);
                game.removeCallbacks(retry);
                // Re-read the due time on leaving the track, even when the
                // hourly callback or an in-progress download was interrupted.
                if (!active && foreground == GameActivity.this) game.post(tick);
            });
        }
    }

    private void exportFailed() {
        if (!isDestroyed())
            game.evaluateJavascript("window.dispatchEvent(new Event('seaexporterror'))", null);
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent result) {
        super.onActivityResult(requestCode, resultCode, result);
        if (requestCode != EXPORT_REPLAY) return;
        String bytes = pendingReplay;
        pendingReplay = null;
        exporting.set(false);
        if (resultCode != RESULT_OK) return;
        Uri uri = result == null ? null : result.getData();
        if (uri == null || !"content".equals(uri.getScheme()) || bytes == null) {
            exportFailed();
            return;
        }
        new Thread(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException("No document stream");
                out.write(bytes.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException e) {
                runOnUiThread(this::exportFailed);
            }
        }, "Replay export").start();
    }

    private void immersive() {
        game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (offline || Updates.racing || foreground != GameActivity.this) return;
            Updates.check(GameActivity.this, false, null);
            long elapsed = System.currentTimeMillis() - Updates.state(GameActivity.this).getLong("checked", 0);
            // Resuming shortly before the next check must not reset the clock.
            game.postDelayed(this, elapsed < 0 || elapsed >= Updates.HOUR
                    ? Updates.HOUR : Updates.HOUR - elapsed);
        }
    };

    @Override public void onResume() {
        super.onResume();
        foreground = this;
        immersive();
        game.onResume();
        if (thermal != null) thermal.resume();
        game.removeCallbacks(tick);
        if (!offline && !Updates.racing) game.post(tick);
        if (requestingPermission) {
            requestingPermission = false;
            if (getPackageManager().canRequestPackageInstalls()) Updates.install(this, true);
            else message("Разрешение не выдано. Повторить можно в разделе Android.");
        } else offer(false);
    }

    @Override public void onPause() {
        game.removeCallbacks(tick);
        game.removeCallbacks(retry);
        if (thermal != null) thermal.pause();
        game.onPause();
        foreground = null;
        super.onPause();
    }

    @Override public void onDestroy() {
        if (foreground == null || foreground == this) Updates.racing = false;
        game.removeCallbacks(tick);
        game.removeCallbacks(retry);
        game.removeJavascriptInterface("SeaArchive");
        pendingReplay = null;
        if (thermal != null) thermal.pause();
        game.destroy();
        super.onDestroy();
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("document.body.dataset.screen === 'home'", home -> {
            if ("true".equals(home)) moveTaskToBack(true);
            else game.evaluateJavascript("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))", null);
        });
    }

    void message(String text) {
        if (isFinishing() || isDestroyed()) return;
        UpdateText.notice(game, text, localized -> {
            if (foreground == this && !Updates.racing && !isFinishing() && !isDestroyed())
                Toast.makeText(this, localized, Toast.LENGTH_SHORT).show();
        });
    }

    // An accepted install can be interrupted before Android takes over.
    // A postponed confirmation is still owed, unlike a dismissed prompt.
    void deferInstall() {
        prompted = false;
        if (!Updates.racing) offer(false);
    }

    // Defer a pending install until the player has returned from a race.
    private final Runnable retry = () -> offer(false);
    void offer(boolean manual) {
        if (offline || Updates.racing || !ready || foreground != this || !Updates.pending(this) || (prompted && !manual)) return;
        game.removeCallbacks(retry);
        UpdateText.prompt(game, copy -> {
            if (Updates.racing || foreground != this || !Updates.pending(this) || (prompted && !manual)) return;
            if (copy == null) {
                game.postDelayed(retry, 15000);
                return;
            }
            boolean permitted = getPackageManager().canRequestPackageInstalls();
            if (permitted && Updates.canAutoInstall(this)) {
                Updates.install(this, false);
                return;
            }
            prompted = true;
            AlertDialog prompt = new AlertDialog.Builder(this)
                    .setTitle(copy.get(UpdateText.TITLE))
                    .setMessage(copy.get(permitted ? UpdateText.QUESTION : UpdateText.PERMISSION))
                    .setNegativeButton(copy.get(UpdateText.LATER), null)
                    .setPositiveButton(copy.get(permitted ? UpdateText.INSTALL : UpdateText.SETTINGS), (dialog, which) -> {
                        if (permitted) Updates.install(this, true);
                        else {
                            Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + getPackageName()));
                            try {
                                requestingPermission = true;
                                startActivity(settings);
                            } catch (ActivityNotFoundException | SecurityException e) {
                                requestingPermission = false;
                                message("Установка приложений запрещена на этом устройстве.");
                            }
                        }
                    }).create();
            prompt.getWindow().getDecorView().setLayoutDirection(
                    copy.rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
            prompt.show();
        });
    }
}
