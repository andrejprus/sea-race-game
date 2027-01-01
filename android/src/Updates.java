package dev.prus.searace;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.*;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.concurrent.*;
import java.util.zip.*;

final class Updates {
    // A scheduled maintenance job must not compete with gameplay.
    // Leave the previous check time intact so the next run can retry.
    static volatile boolean racing;
    static final long HOUR = TimeUnit.HOURS.toMillis(1);
    private static final String APK = "https://searace.prus.dev/downloads/sea-stack-sprint.apk";
    private static final int LIMIT = 64 * 1024 * 1024;
    private static final ExecutorService worker = Executors.newSingleThreadExecutor();
    private static final Handler main = new Handler(Looper.getMainLooper());

    static SharedPreferences state(Context c) {
        return c.getSharedPreferences("updates", Context.MODE_PRIVATE);
    }

    private static File staged(Context c) {
        return new File(c.getFilesDir(), "update.apk");
    }

    private static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    private static long local(Context c) {
        try {
            return code(c.getPackageManager().getPackageInfo(c.getPackageName(), 0));
        } catch (PackageManager.NameNotFoundException e) {
            throw new IllegalStateException(e);
        }
    }

    static boolean pending(Context c) {
        return state(c).getLong("pending", 0) > local(c) && staged(c).isFile();
    }

    static boolean canAutoInstall(Context c) {
        return Build.VERSION.SDK_INT >= 31 && !state(c).getBoolean("confirm", false)
                && c.getPackageManager().canRequestPackageInstalls();
    }

    private static HttpURLConnection connect(boolean partial) throws IOException {
        if (racing) throw new InterruptedIOException("Racing");
        HttpURLConnection conn = (HttpURLConnection) new URL(APK).openConnection();
        conn.setConnectTimeout(12000);
        conn.setReadTimeout(20000);
        conn.setInstanceFollowRedirects(false);
        conn.setUseCaches(false);
        conn.setRequestProperty("Cache-Control", "no-cache");
        conn.setRequestProperty("Accept-Encoding", "identity");
        if (partial) conn.setRequestProperty("Range", "bytes=0-511");
        return conn;
    }

    // Only the signed archive is authoritative. The small public ZIP header
    // just avoids downloading another full copy of an already-installed game.
    private static long remote() throws Exception {
        HttpURLConnection conn = connect(true);
        try {
            int status = conn.getResponseCode();
            if (status != 206 && status != 200) throw new IOException("HTTP " + status);
            try (ZipInputStream zip = new ZipInputStream(conn.getInputStream())) {
                ZipEntry entry = zip.getNextEntry();
                if (entry == null || !"assets/release.json".equals(entry.getName())
                        || entry.getMethod() != ZipEntry.STORED || entry.getSize() < 1
                        || entry.getSize() > 400) throw new IOException("Bad release header");
                byte[] bytes = new byte[(int) entry.getSize()];
                new DataInputStream(zip).readFully(bytes);
                long version = new JSONObject(new String(bytes, StandardCharsets.UTF_8)).getLong("versionCode");
                if (version < 1 || version > Integer.MAX_VALUE) throw new IOException("Bad version");
                return version;
            }
        } finally {
            conn.disconnect();
        }
    }

    private static Signature[] signers(PackageInfo info) {
        if (Build.VERSION.SDK_INT < 28) return info.signatures;
        return info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners();
    }

    private static void validate(Context c, File file, long expected) throws Exception {
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES
                : PackageManager.GET_SIGNATURES;
        PackageManager pm = c.getPackageManager();
        PackageInfo here = pm.getPackageInfo(c.getPackageName(), flags);
        PackageInfo next = pm.getPackageArchiveInfo(file.getPath(), flags);
        Signature[] installed = signers(here);
        if (next == null || !here.packageName.equals(next.packageName) || code(next) != expected
                || expected <= code(here) || next.applicationInfo.minSdkVersion > Build.VERSION.SDK_INT
                || installed == null || installed.length == 0 || !Arrays.equals(installed, signers(next)))
            throw new SecurityException("Incompatible APK");
    }

    private static void download(Context c, long version) throws Exception {
        File part = new File(c.getFilesDir(), "download.apk");
        HttpURLConnection conn = connect(false);
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Download failed");
            long length = conn.getContentLengthLong();
            if (length < 512 || length > LIMIT) throw new IOException("Invalid APK size");
            try (InputStream in = conn.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                transfer(in, out, length, true);
            }
            validate(c, part, version);
            if (!part.renameTo(staged(c))) throw new IOException("Cannot stage APK");
            state(c).edit().putLong("pending", version).remove("confirm").apply();
        } finally {
            conn.disconnect();
            part.delete();
        }
    }

    private static void transfer(InputStream in, OutputStream out, long expected, boolean network) throws IOException {
        byte[] buffer = new byte[32768];
        int n;
        while ((n = in.read(buffer)) != -1) {
            if (network && racing) throw new InterruptedIOException("Racing");
            if ((expected -= n) < 0) throw new IOException("Oversized APK");
            out.write(buffer, 0, n);
        }
        if (expected != 0) throw new EOFException("Incomplete APK");
    }

    static void check(Context context, boolean manual, Runnable done) {
        Context c = context.getApplicationContext();
        worker.execute(() -> {
            SharedPreferences prefs = state(c);
            long now = System.currentTimeMillis();
            long age = now - prefs.getLong("checked", 0);
            // The persisted job may run a few minutes early in its flex window.
            long interval = done == null ? HOUR : HOUR - TimeUnit.MINUTES.toMillis(5);
            boolean due = manual || age < 0 || age >= interval;
            String result = null;
            try {
                long installed = local(c);
                if (prefs.contains("pending") && prefs.getLong("pending", 0) <= installed) clear(c);
                if (due && !racing) {
                    long next = remote();
                    if (next <= installed) {
                        clear(c);
                        result = "Установлена последняя версия";
                    } else if (next != prefs.getLong("pending", 0) || !pending(c)) {
                        download(c, next);
                    }
                    prefs.edit().putLong("checked", now).apply();
                }
            } catch (Exception e) {
                Log.w("SeaUpdate", "Check failed", e);
                result = "Не удалось проверить обновления. Попробуем позже.";
            }
            final String message = result;
            main.post(() -> {
                GameActivity game = GameActivity.foreground;
                if (game != null) {
                    if (manual && !racing && message != null) game.message(message);
                    game.offer(manual);
                } else if (!racing && pending(c) && canAutoInstall(c)) {
                    install(c, false);
                    // Finish the job after the queued write and commit.
                    if (done != null) worker.execute(() -> main.post(done));
                    return;
                }
                if (done != null) done.run();
            });
        });
    }

    static void clear(Context c) {
        staged(c).delete();
        state(c).edit().remove("pending").remove("confirm").apply();
    }

    static void abandon(PackageInstaller installer, int id) {
        if (id < 0) return;
        try {
            installer.abandonSession(id);
        } catch (IllegalStateException | SecurityException e) {
            // The system can remove a session before the callback arrives.
            Log.w("SeaUpdate", "Session no longer available", e);
        }
    }

    private static void defer() {
        main.post(() -> {
            GameActivity game = GameActivity.foreground;
            if (game != null) game.deferInstall();
        });
    }

    static void install(Context context, boolean interactive) {
        Context c = context.getApplicationContext();
        worker.execute(() -> {
            if (!pending(c) || (!interactive && !canAutoInstall(c))) return;
            if (racing) {
                defer();
                return;
            }
            PackageInstaller installer = c.getPackageManager().getPackageInstaller();
            int id = -1;
            try {
                File file = staged(c);
                validate(c, file, state(c).getLong("pending", 0));
                if (racing) {
                    defer();
                    return;
                }
                for (PackageInstaller.SessionInfo info : installer.getMySessions()) {
                    if (info.isActive()) return;
                    // Discard an unfinished write left by an interrupted process.
                    installer.abandonSession(info.getSessionId());
                }
                PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
                        PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(c.getPackageName());
                params.setSize(file.length());
                if (Build.VERSION.SDK_INT >= 31 && canAutoInstall(c)) {
                    params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                }
                id = installer.createSession(params);
                try (PackageInstaller.Session session = installer.openSession(id)) {
                    try (InputStream in = new FileInputStream(file);
                         OutputStream out = session.openWrite("base.apk", 0, file.length())) {
                        transfer(in, out, file.length(), false);
                        session.fsync(out);
                    }
                    Intent result = new Intent(c, InstallResult.class);
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
                    if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
                    PendingIntent callback = PendingIntent.getBroadcast(c, id, result, flags);
                    // Finish any local write, but do not hand the session to
                    // Android once play has started. Keep the validated APK.
                    if (racing) {
                        abandon(installer, id);
                        defer();
                        return;
                    }
                    session.commit(callback.getIntentSender());
                }
            } catch (Exception e) {
                Log.w("SeaUpdate", "Install failed", e);
                abandon(installer, id);
                if (e instanceof SecurityException) clear(c);
                main.post(() -> {
                    if (!racing && GameActivity.foreground != null)
                        GameActivity.foreground.message("Не удалось установить обновление.");
                });
            }
        });
    }
}
