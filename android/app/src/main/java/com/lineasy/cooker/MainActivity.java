package com.lineasy.cooker;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;
import org.json.JSONObject;

/**
 * Affiche Nest Mansa : Maison et Cuisine. « Moi » est tenu par Cortex, le coffre, seul à lire la santé. En ligne : la dernière version du site.
 * Hors connexion : la copie embarquée, à la même adresse, donc avec la même mémoire.
 */
public class MainActivity extends AppCompatActivity {
    static volatile boolean visible;
    private static final String HOST = "lineasy.github.io";
    private static final String HOME = "https://" + HOST + "/nest-cooker/nest-dock/hub.html?v=4";
    /** Adresse d'avant le renommage du dépôt, essayée si la nouvelle n'existe pas. */
    private static final String OLD = HOME.replace("/nest-cooker/", "/cooker/");

    private FrameLayout root;
    private WebView web;
    private NestSender nest;
    private WebViewAssetLoader local;
    private volatile boolean offline;
    private String page = HOME;
    /** Envoi demandé par Nest Cortex : son cockpit chiffré, illisible ici, voyage après le # de l'adresse. */
    private static final String SEND = "com.lineasy.cooker.NEST";
    private String sealed;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        setContentView(root);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, all) -> {
            Insets i = all.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        local = new WebViewAssetLoader.Builder().setDomain(HOST).addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        nest = new NestSender(this, new NestSender.Status() {
            @Override public void say(String text) { MainActivity.this.say(text); }
            @Override public String address() { return sealed != null ? sealed : page; }
        });
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("!!(window.appBack && window.appBack())", done -> { if (!"true".equals(done)) moveTaskToBack(true); });
            }
        });
        start();
        if (state == null) { fromCortex(getIntent()); screen(getIntent()); }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        fromCortex(i);
        screen(i);
    }

    /** Cortex ramène ici sur « Maison » ou « Cuisine ». Seul un mot connu passe, jamais une adresse. */
    private String wanted;
    private void screen(Intent i) {
        String s = i == null ? null : i.getStringExtra("ecran");
        if (!"maison".equals(s) && !"cooker".equals(s)) return;
        i.removeExtra("ecran");
        wanted = s;
        open();
    }
    private void open() {
        if (wanted == null || web == null) return;
        web.evaluateJavascript("!!(window.ouvreNest && (window.ouvreNest(" + JSONObject.quote(wanted) + "), 1))", done -> { if ("true".equals(done)) wanted = null; });
    }

    private void fromCortex(Intent i) {
        if (i == null || !SEND.equals(i.getAction())) return;
        String q = i.getStringExtra("q");
        i.setAction(Intent.ACTION_MAIN);
        sealed = q != null && q.matches("[A-Za-z0-9_.-]{40,60000}") ? HOME.replace("?v=4", "?v=10") + "#q=" + q : null;
        nest.openWhenReady();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void start() {
        offline = !connected();
        page = HOME;
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "CookerApp");
        web.setWebViewClient(new Client());
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        web.loadUrl(HOME);
    }

    private boolean connected() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        Network n = cm.getActiveNetwork();
        NetworkCapabilities c = n == null ? null : cm.getNetworkCapabilities(n);
        return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
    }

    private void say(String text) {
        if (web != null) web.evaluateJavascript("window.appSay && window.appSay(" + JSONObject.quote(text) + ")", null);
    }

    private class Client extends WebViewClient {
        @Override public void onPageFinished(WebView v, String url) { open(); }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return offline ? local.shouldInterceptRequest(r.getUrl()) : null;
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) && r.hasGesture()) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { say("Aucune app pour ouvrir ce lien."); }
            return true;
        }

        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!offline && HOST.equals(r.getUrl().getHost())) { offline = true; v.post(() -> v.loadUrl(HOME)); }
        }

        @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
            if (r.isForMainFrame() && e.getStatusCode() == 404 && page.equals(HOME)) { page = OLD; v.post(() -> v.loadUrl(OLD)); }
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            root.removeView(v);
            v.destroy();
            start();
            return true;
        }
    }

    /** Ce que la page peut demander à l'app : envoyer sur la Nest, et programmer les alarmes. */
    private class Bridge {
        @JavascriptInterface public void cast() {
            runOnUiThread(() -> {
                // Un seul envoi : si Cortex est là, il prépare le cockpit puis revient ici par fromCortex.
                try { startActivity(new Intent("com.lineasy.cortex.ENVOYER").setPackage("com.lineasy.cortex")); }
                catch (ActivityNotFoundException e) { sealed = null; nest.open(); }
            });
        }

        /** « Moi » s'affiche dans Cortex : les données de santé ne passent jamais par cette app. */
        @JavascriptInterface public void moi() {
            runOnUiThread(() -> {
                try { startActivity(new Intent("com.lineasy.cortex.MOI").setPackage("com.lineasy.cortex").addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION)); }
                catch (ActivityNotFoundException e) { say("Installe ou mets à jour Cortex, le coffre-fort de ta santé."); }
            });
        }

        @JavascriptInterface public void timers(String json) {
            runOnUiThread(() -> {
                int n = AlarmReceiver.schedule(MainActivity.this, json);
                if (n > 0 && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
            });
        }
    }

    @Override protected void onResume() {
        super.onResume();
        visible = true;
        web.onResume();
        getSystemService(NotificationManager.class).cancelAll();
    }

    @Override protected void onPause() {
        visible = false;
        super.onPause();
    }

    @Override protected void onDestroy() {
        nest.close();
        web.destroy();
        super.onDestroy();
    }
}
