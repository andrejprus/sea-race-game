package dev.prus.searace;

import android.content.*;
import android.content.pm.PackageInstaller;
import android.util.Log;

public final class InstallResult extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        GameActivity game = GameActivity.foreground;
        if (status == PackageInstaller.STATUS_SUCCESS) {
            Updates.clear(c);
        } else if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Updates.state(c).edit().putBoolean("confirm", true).apply();
            Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (game != null && !Updates.racing && confirm != null) {
                game.startActivity(confirm);
            } else {
                // This reply can arrive in the background or just after
                // launch. Keep the verified file for the next menu visit.
                int id = intent.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1);
                Updates.abandon(c.getPackageManager().getPackageInstaller(), id);
                if (game != null && Updates.racing) game.deferInstall();
            }
        } else {
            Log.w("SeaUpdate", "PackageInstaller status " + status);
            Updates.state(c).edit().putBoolean("confirm", true).apply();
            if (game != null && !Updates.racing) game.message("Обновление не установлено. Повторить можно в разделе Android.");
        }
    }
}
