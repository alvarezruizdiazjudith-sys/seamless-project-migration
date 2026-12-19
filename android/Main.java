package app.seamlessprojectmigration.qtmns4.personal;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

public class Main extends Activity {
  WebView web;
  String pending;
  android.widget.FrameLayout box;
  static final String BASE = "https://appassets.androidplatform.net/";

  public void onCreate(android.os.Bundle b) {
    super.onCreate(b);
    // Hide health data in Recents without blocking intentional screenshots.
    if (android.os.Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false);
    web = new WebView(this);
    box = new android.widget.FrameLayout(this);
    box.setBackgroundColor(0xfff7f2ea);
    box.addView(web);
    setContentView(box);
    applyTheme(false);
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
    web.setWebChromeClient(new WebChromeClient());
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
    web.loadUrl(BASE);
  }

  private void applyTheme(boolean dark) {
    int background = dark ? 0xff1a1214 : 0xfff7f2ea;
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
    web.evaluateJavascript(
        "document.documentElement.toggleAttribute('data-system-reduce',"
            + !android.animation.ValueAnimator.areAnimatorsEnabled()
            + ")",
        null);
  }

  public class Export {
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
      runOnUiThread(() -> applyTheme(dark));
    }

    @JavascriptInterface
    public void save(String data) {
      runOnUiThread(
          () -> {
            pending = data;
            startActivityForResult(
                new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, "athene-datos.json"),
                1);
          });
    }
  }

  protected void onActivityResult(int req, int result, Intent i) {
    super.onActivityResult(req, result, i);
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
    web.evaluateJavascript(
        "window.dispatchEvent(new Event('athene-back',{cancelable:true}))",
        result -> {
          if ("false".equals(result) || isFinishing() || isDestroyed()) return;
          if (web.canGoBack()) web.goBack();
          else moveTaskToBack(true);
        });
  }
}
