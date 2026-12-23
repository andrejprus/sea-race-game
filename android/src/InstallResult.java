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
            if (game != null && confirm != null) {
                game.startActivity(confirm);
            } else {
                // Android blocks starting activities from the background.
                // Keep the verified file for the next visit to the menu.
                int id = intent.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1);
                if (id >= 0) c.getPackageManager().getPackageInstaller().abandonSession(id);
            }
        } else {
            Log.w("SeaUpdate", "PackageInstaller status " + status);
            Updates.state(c).edit().putBoolean("confirm", true).apply();
            if (game != null) game.message("Обновление не установлено. Повторить можно в разделе Android.");
        }
    }
}
