package app.seamlessprojectmigration.qtmns4.personal;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.CalendarContract;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

public class Main extends Activity {
  WebView web;
  String pending;
  byte[] pendingFile;
  android.widget.FrameLayout box;
  static final String BASE = "https://appassets.androidplatform.net/";

  private android.widget.Button unlock;
  private boolean started, authenticating, changing;
  private volatile boolean locked;
  private ValueCallback<Uri[]> picker;

  private boolean usesLock() {
    return getPreferences(MODE_PRIVATE).getBoolean("lock", false);
  }

  private void display(boolean block) {
    locked = block;
    if (usesLock() || android.os.Build.VERSION.SDK_INT < 33)
      getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    web.setVisibility(block ? View.INVISIBLE : View.VISIBLE);
    unlock.setVisibility(block ? View.VISIBLE : View.GONE);
    if (!block && !started) {
      started = true;
      web.loadUrl(BASE);
    }
  }

  private void authDone(boolean success) {
    authenticating = false;
    if (changing && success) {
      getPreferences(MODE_PRIVATE).edit().putBoolean("lock", !usesLock()).apply();
      web.evaluateJavascript("window.dispatchEvent(new Event('athene-settings'))", null);
    }
    changing = false;
    if (success) display(false);
  }

  private void authenticate(boolean change) {
    if (authenticating) return;
    android.app.KeyguardManager km = getSystemService(android.app.KeyguardManager.class);
    if (!km.isDeviceSecure()) {
      Toast.makeText(
              this,
              "Configurá el bloqueo de pantalla de Android para continuar.",
              Toast.LENGTH_LONG)
          .show();
      return;
    }
    changing = change;
    authenticating = true;
    try {
      if (android.os.Build.VERSION.SDK_INT >= 30) biometric();
      else
        startActivityForResult(
            km.createConfirmDeviceCredentialIntent("ATHENE", "Confirmá tu identidad"), 2);
    } catch (Exception e) {
      authDone(false);
      Toast.makeText(this, "No se pudo iniciar el desbloqueo.", 1).show();
    }
  }

  @android.annotation.TargetApi(30)
  private void biometric() {
    new android.hardware.biometrics.BiometricPrompt.Builder(this)
        .setTitle("ATHENE")
        .setSubtitle("Confirmá tu identidad")
        .setAllowedAuthenticators(
            android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_STRONG
                | android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL)
        .build()
        .authenticate(
            new android.os.CancellationSignal(),
            getMainExecutor(),
            new android.hardware.biometrics.BiometricPrompt.AuthenticationCallback() {
              public void onAuthenticationSucceeded(
                  android.hardware.biometrics.BiometricPrompt.AuthenticationResult result) {
                authDone(true);
              }

              public void onAuthenticationError(int code, CharSequence message) {
                authDone(false);
              }
            });
  }

  @Override
  protected void onStop() {
    if (usesLock()) display(true);
    super.onStop();
  }

  public void onCreate(android.os.Bundle b) {
    super.onCreate(b);
    // Hide health data in Recents without blocking intentional screenshots.
    if (android.os.Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false);
    web = new WebView(this);
    box = new android.widget.FrameLayout(this);
    box.addView(web);
    unlock = new android.widget.Button(this);
    unlock.setText("Desbloquear ATHENE");
    unlock.setOnClickListener(v -> authenticate(false));
    box.addView(unlock, new android.widget.FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
    setContentView(box);
    // Match the last WebView palette before the first frame, including while locked.
    applyTheme(getPreferences(MODE_PRIVATE).getBoolean("nightPalette", false));
    if (android.os.Build.VERSION.SDK_INT >= 35)
      box.setOnApplyWindowInsetsListener(
          (v, i) -> {
            android.graphics.Insets x =
                i.getInsets(
                    WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.ime());
            v.setPadding(x.left, x.top, x.right, x.bottom);
            return WindowInsets.CONSUMED;
          });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setWebChromeClient(
        new WebChromeClient() {
          public boolean onShowFileChooser(
              WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (locked || picker != null) return false;
            picker = callback;
            try {
              startActivityForResult(
                  new Intent(Intent.ACTION_OPEN_DOCUMENT)
                      .addCategory(Intent.CATEGORY_OPENABLE)
                      .setType("*/*"),
                  3);
            } catch (Exception e) {
              picker = null;
              return false;
            }
            return true;
          }
        });
    web.addJavascriptInterface(new Export(), "Athene");
    web.setWebViewClient(
        new WebViewClient() {
          public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (u.toString().startsWith(BASE)) return false;
            if (r.isForMainFrame() && "https".equals(u.getScheme()))
              try {
                startActivity(new Intent(Intent.ACTION_VIEW, u));
              } catch (Exception ignored) {
                Toast.makeText(Main.this, "No se encontró un navegador", 1).show();
              }
            return true;
          }

          public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
            if (!r.getUrl().toString().startsWith(BASE)) return blank();
            String p = r.getUrl().getPath().substring(1);
            if (p.contains("..")) return blank();
            if (!p.contains(".")) p = "index.html";
            String mime =
                p.endsWith(".js")
                    ? "application/javascript"
                    : p.endsWith(".css")
                        ? "text/css"
                        : p.endsWith(".woff2")
                            ? "font/woff2"
                            : p.endsWith(".webp") ? "image/webp" : "text/html";
            try {
              return new WebResourceResponse(mime, "UTF-8", getAssets().open(p));
            } catch (IOException e) {
              return blank();
            }
          }

          WebResourceResponse blank() {
            return new WebResourceResponse("text/plain", "UTF-8", null);
          }
        });
    if (android.os.Build.VERSION.SDK_INT >= 33)
      getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, () -> onBackPressed());
    display(usesLock());
  }

  private void applyTheme(boolean dark) {
    int background = dark ? 0xff141316 : 0xfff6f4f4;
    box.setBackgroundColor(background);
    web.setBackgroundColor(background);
    getWindow()
        .getDecorView()
        .setSystemUiVisibility(
            dark
                ? 0
                : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    getWindow().setStatusBarColor(background);
    getWindow().setNavigationBarColor(background);
  }

  @Override
  protected void onResume() {
    super.onResume();
    refreshNotices();
    web.evaluateJavascript(
        "document.documentElement.toggleAttribute('data-system-reduce',"
            + !android.animation.ValueAnimator.areAnimatorsEnabled()
            + ")",
        null);
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
    super.onRequestPermissionsResult(code, permissions, results);
    if (code == 73) refreshNotices();
  }

  private void refreshNotices() {
    new Reminder().onReceive(this, new Intent());
    web.evaluateJavascript("window.dispatchEvent(new Event('athene-settings'))", null);
  }

  public class Export {
    @JavascriptInterface
    public void calendar(String dates) {
      if (dates == null || !dates.matches("[0-9]{8}(T[0-9]{6}Z)?/[0-9]{8}(T[0-9]{6}Z)?")) return;
      runOnUiThread(
          () -> {
            if (locked || isFinishing()) return;
            try {
              String[] parts = dates.split("/");
              boolean allDay = parts[0].length() == 8;
              long start = eventMillis(parts[0], allDay);
              long end = eventMillis(parts[1], allDay);
              if (end - start != (allDay ? 86400000L : 1800000L)) return;
              // Hand off a draft to Google Calendar. No read/write access to calendars.
              Intent insert =
                  new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI)
                      .setPackage("com.google.android.calendar")
                      .putExtra(CalendarContract.Events.TITLE, "Turno personal")
                      .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start)
                      .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end)
                      .putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, allDay)
                      .putExtra(
                          CalendarContract.Events.ACCESS_LEVEL,
                          CalendarContract.Events.ACCESS_PRIVATE);
              try {
                startActivity(insert);
              } catch (android.content.ActivityNotFoundException e) {
                Uri page =
                    Uri.parse("https://calendar.google.com/calendar/render")
                        .buildUpon()
                        .appendQueryParameter("action", "TEMPLATE")
                        .appendQueryParameter("text", "Turno personal")
                        .appendQueryParameter("dates", dates)
                        .build();
                startActivity(new Intent(Intent.ACTION_VIEW, page));
              }
            } catch (Exception e) {
              Toast.makeText(
                      Main.this, "No se pudo abrir Google Calendar. El turno sigue en ATHENE.", 1)
                  .show();
            }
          });
    }

    private long eventMillis(String part, boolean allDay) {
      LocalDateTime utc =
          allDay
              ? LocalDate.parse(part, DateTimeFormatter.BASIC_ISO_DATE).atStartOfDay()
              : LocalDateTime.parse(
                  part, DateTimeFormatter.ofPattern("uuuuMMdd'T'HHmmss'Z'", java.util.Locale.ROOT));
      return utc.toInstant(ZoneOffset.UTC).toEpochMilli();
    }

    @JavascriptInterface
    public boolean permitted() {
      return Reminder.allowed(Main.this);
    }

    @JavascriptInterface
    public void reminders(String config, boolean request) {
      runOnUiThread(
          () -> {
            if (request) {
              if (!locked && android.os.Build.VERSION.SDK_INT >= 33 && !permitted())
                requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 73);
            } else Reminder.update(Main.this, config);
          });
    }

    @JavascriptInterface
    public boolean lockEnabled() {
      return usesLock();
    }

    @JavascriptInterface
    public void toggleLock() {
      runOnUiThread(
          () -> {
            if (!locked) authenticate(true);
          });
    }

    @JavascriptInterface
    public String seal(String data) {
      try {
        return locked ? null : Vault.seal(data);
      } catch (Exception e) {
        return null;
      }
    }

    @JavascriptInterface
    public String open(String data) {
      try {
        return locked ? null : Vault.open(data);
      } catch (Exception e) {
        return null;
      }
    }

    @JavascriptInterface
    public boolean motionEnabled() {
      return android.animation.ValueAnimator.areAnimatorsEnabled();
    }

    @JavascriptInterface
    public void tap() {
      runOnUiThread(
          () -> {
            if (web.hasWindowFocus())
              web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
          });
    }

    @JavascriptInterface
    public void theme(boolean dark) {
      runOnUiThread(
          () -> {
            applyTheme(dark);
            getPreferences(MODE_PRIVATE).edit().putBoolean("nightPalette", dark).apply();
          });
    }

    @JavascriptInterface
    public void save(String data) {
      writeFile(data, "athene-datos.json");
    }

    @JavascriptInterface
    public void backup(String data) {
      writeFile(data, "athene-copia.athene");
    }

    @JavascriptInterface
    public void saveFile(String name, String mime, String data) {
      if (locked || data == null || data.length() > 4000000 || name == null || name.length() > 150) return;
      if (!("application/pdf".equals(mime) || "image/jpeg".equals(mime) || "image/png".equals(mime))) return;
      runOnUiThread(() -> {
        if (locked || pending != null || pendingFile != null) return;
        try {
          pendingFile = android.util.Base64.decode(data, android.util.Base64.DEFAULT);
          startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType(mime)
            .putExtra(Intent.EXTRA_TITLE, name.replaceAll("[^\\p{L}\\p{N} ._-]", "_")), 4);
        } catch (Exception e) {
          pendingFile = null;
          Toast.makeText(Main.this, "No se pudo abrir el selector de archivos", 1).show();
        }
      });
    }
    private void writeFile(String data, String name) {
      if (locked) return;
      runOnUiThread(
          () -> {
            if (locked || pending != null || pendingFile != null) return;
            pending = data;
            try {
              startActivityForResult(
                  new Intent(Intent.ACTION_CREATE_DOCUMENT)
                      .addCategory(Intent.CATEGORY_OPENABLE)
                      .setType("application/json")
                      .putExtra(Intent.EXTRA_TITLE, name),
                  1);
            } catch (Exception e) {
              pending = null;
              Toast.makeText(Main.this, "No se pudo abrir el selector de archivos", 1).show();
            }
          });
    }
  }

  protected void onActivityResult(int req, int result, Intent i) {
    super.onActivityResult(req, result, i);
    if (req == 2) {
      authDone(result == RESULT_OK);
      return;
    }
    if (req == 3 && picker != null) {
      picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, i));
      picker = null;
      return;
    }
    if (req == 4) {
      if (result == RESULT_OK && i != null && pendingFile != null) {
        try (OutputStream o = getContentResolver().openOutputStream(i.getData())) {
          o.write(pendingFile);
          Toast.makeText(this, "Archivo guardado", 0).show();
        } catch (Exception e) {
          Toast.makeText(this, "No se pudo guardar", 1).show();
        }
      }
      pendingFile = null;
      return;
    }
    if (req == 1 && result == RESULT_OK && i != null && pending != null) {
      try (OutputStream o = getContentResolver().openOutputStream(i.getData())) {
        o.write(pending.getBytes("UTF-8"));
        Toast.makeText(this, "Datos guardados", 0).show();
      } catch (Exception e) {
        Toast.makeText(this, "No se pudo guardar", 1).show();
      }
    }
    pending = null;
  }

  public void onBackPressed() {
    if (locked) {
      moveTaskToBack(true);
      return;
    }
    web.evaluateJavascript(
        "window.dispatchEvent(new Event('athene-back',{cancelable:true}))",
        result -> {
          if ("false".equals(result) || isFinishing() || isDestroyed()) return;
          if (web.canGoBack()) web.goBack();
          else moveTaskToBack(true);
        });
  }
}
