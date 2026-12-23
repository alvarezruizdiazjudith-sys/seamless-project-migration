package app.seamlessprojectmigration.qtmns4.personal;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class HealthWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
    int layout = context.getResources().getIdentifier("health_widget", "layout", context.getPackageName());
    int button = context.getResources().getIdentifier("widget_open", "id", context.getPackageName());
    Intent launch = new Intent(context, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    PendingIntent open = PendingIntent.getActivity(context, 81, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    for (int id : ids) {
      RemoteViews views = new RemoteViews(context.getPackageName(), layout);
      views.setOnClickPendingIntent(button, open);
      manager.updateAppWidget(id, views);
    }
  }
}
