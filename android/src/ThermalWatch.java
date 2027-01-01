package dev.prus.searace;

import android.os.Build;
import android.os.PowerManager;
import android.os.SystemClock;
import android.webkit.WebView;

// Only created on API 29+. The WebView receives a temporary quality ceiling,
// never sensor readings. All callbacks run on the activity's main thread.
final class ThermalWatch implements Runnable {
    private static final long PERIOD = 15000, RECOVERY = 30000;
    private final WebView view;
    private final PowerManager power;
    private final PowerManager.OnThermalStatusChangedListener changed = this::onStatus;
    private boolean running, subscribed;
    private long nextForecast, coolerSince = -1;
    private int level, forecast, sent = -1;

    ThermalWatch(WebView view) {
        this.view = view;
        power = view.getContext().getSystemService(PowerManager.class);
    }

    void resume() {
        if (running || power == null) return;
        running = true;
        try {
            power.addThermalStatusListener(changed);
            subscribed = true;
        } catch (RuntimeException ignored) { /* Poll if events are unavailable. */ }
        run();
    }

    void pause() {
        running = false;
        view.removeCallbacks(this);
        if (subscribed) {
            try { power.removeThermalStatusListener(changed); }
            catch (RuntimeException ignored) { /* Ignore any queued event while stopped. */ }
            subscribed = false;
        }
        coolerSince = -1;
        sent = -1;
    }

    @Override public void run() {
        if (!running) return;
        long now = SystemClock.elapsedRealtime();
        // Android may return NaN if forecasts are requested more than once
        // in ten seconds. Keep the deadline even across a quick resume.
        if (Build.VERSION.SDK_INT >= 30 && now >= nextForecast) {
            nextForecast = now + PERIOD;
            forecast = 0;
            try {
                float risk = power.getThermalHeadroom(10);
                if (Float.isFinite(risk)) forecast = risk >= 1 ? 2 : risk >= .95f ? 1 : 0;
            } catch (RuntimeException ignored) { /* Status alone is sufficient. */ }
        }
        int status = PowerManager.THERMAL_STATUS_NONE;
        try { status = power.getCurrentThermalStatus(); }
        catch (RuntimeException ignored) { /* The service can be unavailable. */ }
        onStatus(status);
        view.postDelayed(this, PERIOD);
    }

    private void onStatus(int status) {
        if (!running) return;
        int requested = Math.max(forecast, status >= PowerManager.THERMAL_STATUS_SEVERE ? 2 :
                status >= PowerManager.THERMAL_STATUS_MODERATE ? 1 : 0);
        if (requested < level) {
            long now = SystemClock.elapsedRealtime();
            if (coolerSince < 0) coolerSince = now;
            if (now - coolerSince < RECOVERY) {
                if (sent != level) refresh();
                return;
            }
        }
        coolerSince = -1;
        level = requested;
        if (sent != level) refresh();
    }

    // The first status can arrive before the game's event handlers exist.
    void refresh() {
        if (!running) return;
        sent = level;
        view.evaluateJavascript("window.dispatchEvent(new CustomEvent('seathermal',{detail:" + level + "}))", null);
    }
}
