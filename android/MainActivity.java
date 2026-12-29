package com.mostafakhanderoo.dayridge;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/index.html";
    private byte[] pending;
    private WebView web;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return !HOME.equals(r.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                String path = r.getUrl().getPath();
                if ("appassets.androidplatform.net".equals(r.getUrl().getAuthority())
                        && path != null && !path.contains("..")) {
                    String mime = path.endsWith(".js") ? "application/javascript" :
                            path.endsWith(".css") ? "text/css" :
                            path.endsWith(".svg") ? "image/svg+xml" :
                            path.endsWith(".woff2") ? "font/woff2" : "text/html";
                    try {
                        return new WebResourceResponse(mime, null, getAssets().open(path.substring(1)));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain", "utf-8", null);
            }
        });
        web.addJavascriptInterface(new Export(), "DayridgeFiles");
        web.loadUrl(HOME);
    }

    public class Export {
        @JavascriptInterface public void save(String name, String data) {
            runOnUiThread(() -> {
                if (pending != null) return;
                pending = data.getBytes(StandardCharsets.UTF_8);
                Intent create = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(name.endsWith(".csv") ? "text/csv" : "application/json")
                        .putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(create, 1); }
                catch (RuntimeException e) { failed(); }
            });
        }
    }

    private void failed() {
        pending = null;
        Toast.makeText(this, "Export failed", Toast.LENGTH_LONG).show();
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != 1) return;
        try {
            if (result == RESULT_OK) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    out.write(pending);
                }
            }
        } catch (IOException | RuntimeException e) { failed(); }
        finally { pending = null; }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(() => {const el=document.querySelector('dialog[open] [data-action=close],body.drawer #shade'); if(el)el.click();return !!el})()",
                result -> { if (!"true".equals(result)) moveTaskToBack(true); });
    }
}
