package app.seamlessprojectmigration.qtmns4.personal;

import android.app.*;
import android.content.*;
import java.time.*;
import org.json.*;

public final class Reminder extends BroadcastReceiver {
  private static final String CHANNEL = "private";
  private static final int ID = 72;

  static boolean allowed(Context c) {
    NotificationManager n = c.getSystemService(NotificationManager.class);
    NotificationChannel channel = n.getNotificationChannel(CHANNEL);
    return n.areNotificationsEnabled()
        && (channel == null || channel.getImportance() != NotificationManager.IMPORTANCE_NONE);
  }

  static void update(Context c, String config) {
    SharedPreferences prefs = c.getSharedPreferences("notices", 0);
    try {
      if (config.isEmpty()) {
        prefs.edit().clear().apply();
        c.getSystemService(NotificationManager.class).cancel(ID);
      } else prefs.edit().putString("schedule", Vault.seal(config)).apply();
      schedule(c, config);
    } catch (Exception e) {
      prefs.edit().clear().apply();
      android.widget.Toast.makeText(c, "No se pudo programar el aviso.", 1).show();
    }
  }

  private static void schedule(Context c, String config) throws Exception {
    AlarmManager alarms = c.getSystemService(AlarmManager.class);
    PendingIntent event =
        PendingIntent.getBroadcast(
            c,
            ID,
            new Intent(c, Reminder.class).setAction("athene.remind"),
            PendingIntent.FLAG_IMMUTABLE);
    alarms.cancel(event);
    if (config.isEmpty() || !allowed(c)) return;
    JSONObject data = new JSONObject(config);
    LocalTime time = LocalTime.parse(data.getString("time"));
    ZoneId zone = ZoneId.systemDefault();
    ZonedDateTime now = ZonedDateTime.now(zone);
    ZonedDateTime next = null;
    if (data.getBoolean("daily")) {
      next = now.toLocalDate().atTime(time).atZone(zone);
      if (!next.isAfter(now)) next = next.plusDays(1);
    }
    JSONArray visits = data.getJSONArray("dates");
    for (int i = 0; i < visits.length(); i++) {
      ZonedDateTime v = LocalDate.parse(visits.getString(i)).atTime(time).atZone(zone);
      if (v.isAfter(now) && (next == null || v.isBefore(next))) next = v;
    }
    // Prior installations stored only dates. Keep reading them after a package update.
    JSONArray alerts = data.optJSONArray("alerts");
    if (alerts != null) {
      for (int i = 0; i < alerts.length(); i++) {
        ZonedDateTime at = LocalDateTime.parse(alerts.getString(i)).atZone(zone);
        if (at.isAfter(now) && (next == null || at.isBefore(next))) next = at;
      }
    }
    if (next != null)
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.toInstant().toEpochMilli(), event);
  }

  public void onReceive(Context c, Intent intent) {
    String raw = c.getSharedPreferences("notices", 0).getString("schedule", null);
    if (raw == null || !allowed(c)) return;
    try {
      String data = Vault.open(raw);
      if ("athene.remind".equals(intent.getAction())) {
        NotificationManager n = c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(
            new NotificationChannel(
                CHANNEL, "Avisos personales", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open =
            PendingIntent.getActivity(
                c,
                ID,
                new Intent(c, Main.class)
                    .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP),
                PendingIntent.FLAG_IMMUTABLE);
        Notification note =
            new Notification.Builder(c, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle("ATHENE")
                .setContentText("Un momento para vos")
                .setContentIntent(open)
                .setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_SECRET)
                .build();
        n.notify(ID, note);
      }
      schedule(c, data);
    } catch (Exception ignored) {
    }
  }
}
