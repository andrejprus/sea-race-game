package dev.prus.searace;

import android.app.job.*;
import android.content.ComponentName;
import android.content.Context;

public final class UpdateJob extends JobService {
    private static final int ID = 731;

    static void schedule(Context context) {
        JobScheduler scheduler = context.getSystemService(JobScheduler.class);
        JobInfo job = scheduler.getPendingJob(ID);
        if (job != null && job.getIntervalMillis() == Updates.HOUR) return;
        scheduler.schedule(new JobInfo.Builder(ID, new ComponentName(context, UpdateJob.class))
                .setPeriodic(Updates.HOUR)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true)
                .build());
    }

    private JobParameters current;

    @Override public boolean onStartJob(JobParameters params) {
        current = params;
        Updates.check(this, false, () -> {
            if (current == params) {
                current = null;
                jobFinished(params, false);
            }
        });
        return true;
    }

    @Override public boolean onStopJob(JobParameters params) {
        current = null;
        return true;
    }
}
