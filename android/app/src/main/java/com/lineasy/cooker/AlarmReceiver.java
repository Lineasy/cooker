package com.lineasy.cooker;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/** Minuteurs de cuisine : une alarme Android par minuteur, pour sonner même si l'app est fermée. */
public class AlarmReceiver extends BroadcastReceiver {
    private static final String CHANNEL = "minuteurs";
    private static final int MAX = 12;

    private static PendingIntent pending(Context c, int i, String title, String text) {
        Intent n = new Intent(c, AlarmReceiver.class).putExtra("i", i).putExtra("title", title).putExtra("text", text);
        return PendingIntent.getBroadcast(c, i, n, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent app(Context c) {
        return PendingIntent.getActivity(c, 100, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Remplace toutes les alarmes par la liste envoyée par la page. Renvoie le nombre de minuteurs. */
    static int schedule(Context c, String json) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        for (int i = 0; i < MAX; i++) am.cancel(pending(c, i, "", ""));
        int n = 0;
        try {
            JSONArray list = new JSONArray(json);
            for (int k = 0; k < list.length() && n < MAX; k++) {
                JSONObject t = list.getJSONObject(k);
                long end = t.getLong("end");
                if (end <= System.currentTimeMillis()) continue;
                PendingIntent p = pending(c, n++, t.getString("title"), t.getString("text"));
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setAlarmClock(new AlarmManager.AlarmClockInfo(end, app(c)), p);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, p);
            }
        } catch (org.json.JSONException e) {
            return n;
        }
        return n;
    }

    @Override
    public void onReceive(Context c, Intent in) {
        if (MainActivity.visible) return; // l'app ouverte sonne elle-même
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Minuteurs", NotificationManager.IMPORTANCE_HIGH);
        ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[]{0, 500, 300, 500, 300, 500});
        nm.createNotificationChannel(ch);
        Notification n = new NotificationCompat.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_timer).setColor(0xFFFF3D71)
                .setContentTitle(in.getStringExtra("title")).setContentText(in.getStringExtra("text"))
                .setCategory(NotificationCompat.CATEGORY_ALARM).setPriority(NotificationCompat.PRIORITY_MAX)
                .setContentIntent(app(c)).setAutoCancel(true).build();
        n.flags |= Notification.FLAG_INSISTENT; // sonne jusqu'à ce qu'on touche la notification
        nm.notify(in.getIntExtra("i", 0), n);
    }
}
