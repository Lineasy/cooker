package com.lineasy.cooker;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.mediarouter.media.MediaRouteSelector;
import androidx.mediarouter.media.MediaRouter;
import com.google.android.gms.cast.CastMediaControlIntent;
import com.google.android.gms.cast.CastStatusCodes;
import com.google.android.gms.cast.framework.CastContext;
import com.google.android.gms.cast.framework.CastSession;
import com.google.android.gms.cast.framework.SessionManagerListener;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Choix de l'écran, puis envoi de l'adresse de l'accueil à DashCast. */
class NestSender implements SessionManagerListener<CastSession> {
    interface Status { void say(String text); String address(); }

    private static final String NS = "urn:x-cast:com.madmod.dashcast";

    private final AppCompatActivity activity;
    private final Status status;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final MediaRouteSelector selector = new MediaRouteSelector.Builder()
            .addControlCategory(CastMediaControlIntent.categoryForCast(CastOptionsProvider.APP_ID)).build();
    private MediaRouter router;
    private CastContext cast;
    private AlertDialog dialog;
    private boolean sending;
    private boolean asked;
    private boolean auto;
    private final Runnable pick = this::sendToLast;

    private final MediaRouter.Callback found = new MediaRouter.Callback() {
        @Override public void onRouteAdded(MediaRouter r, MediaRouter.RouteInfo i) { refresh(); }
        @Override public void onRouteRemoved(MediaRouter r, MediaRouter.RouteInfo i) { refresh(); }
        @Override public void onRouteChanged(MediaRouter r, MediaRouter.RouteInfo i) { refresh(); }
    };
    private List<String> shown;

    NestSender(AppCompatActivity activity, Status status) {
        this.activity = activity;
        this.status = status;
        try {
            CastContext.getSharedInstance(activity, Executors.newSingleThreadExecutor())
                    .addOnSuccessListener(activity, c -> {
                        cast = c;
                        c.getSessionManager().addSessionManagerListener(this, CastSession.class);
                        if (asked) { asked = false; open(); }
                    });
        } catch (RuntimeException e) {
            cast = null; // services Google absents
        }
    }

    /** Au démarrage de l'app, Google Cast met un instant à répondre : la demande l'attend. */
    void openWhenReady() {
        if (cast != null) { open(); return; }
        asked = true;
        main.postDelayed(() -> { if (asked) { asked = false; open(); } }, 8000);
    }

    void open() {
        if (cast == null) { status.say("Google Cast n’est pas disponible sur ce téléphone."); return; }
        if (sending) return;
        if (dialog != null) { dialog.dismiss(); stopSearch(); }
        auto = false;
        router = MediaRouter.getInstance(activity);
        router.addCallback(selector, found, MediaRouter.CALLBACK_FLAG_REQUEST_DISCOVERY | MediaRouter.CALLBACK_FLAG_PERFORM_ACTIVE_SCAN);
        shown = null;
        refresh();
    }

    private List<MediaRouter.RouteInfo> screens() {
        List<MediaRouter.RouteInfo> out = new ArrayList<>();
        for (MediaRouter.RouteInfo r : router.getRoutes())
            if (!r.isDefault() && r.isEnabled() && r.matchesSelector(selector)) out.add(r);
        return out;
    }

    /** La liste se complète au fur et à mesure que les écrans répondent. */
    private void refresh() {
        if (router == null || activity.isFinishing()) return;
        List<MediaRouter.RouteInfo> routes = screens();
        List<String> names = new ArrayList<>();
        for (MediaRouter.RouteInfo r : routes) names.add(r.getName());
        if (names.equals(shown)) return;
        shown = names;
        AlertDialog old = dialog;
        // Le dernier écran choisi est repris tout seul, après un court instant pour en toucher un autre ou annuler.
        MediaRouter.RouteInfo last = last(routes);
        if (last != null && !auto) { auto = true; main.postDelayed(pick, 1500); }
        AlertDialog.Builder b = new AlertDialog.Builder(activity).setTitle(last != null ? "Envoi vers " + last.getName() + "…" : "Envoyer sur la Nest")
                .setNegativeButton("Annuler", (d, w) -> d.cancel()).setOnCancelListener(d -> stopSearch());
        if (names.isEmpty()) b.setMessage("Recherche des écrans…\n\nLe téléphone doit être sur le même Wi-Fi que la Nest Hub, sans VPN.");
        else b.setItems(names.toArray(new String[0]), (d, i) -> { prefs().edit().putString("nest", routes.get(i).getId()).apply(); send(routes.get(i)); });
        dialog = b.show();
        if (old != null) old.dismiss();
    }

    private SharedPreferences prefs() { return activity.getSharedPreferences("envoi", Context.MODE_PRIVATE); }

    private MediaRouter.RouteInfo last(List<MediaRouter.RouteInfo> routes) {
        String id = prefs().getString("nest", null);
        for (MediaRouter.RouteInfo r : routes) if (r.getId().equals(id)) return r;
        return null;
    }

    private void sendToLast() {
        if (router == null || sending || activity.isFinishing()) return;
        MediaRouter.RouteInfo r = last(screens());
        AlertDialog d = dialog;
        if (r != null) { send(r); if (d != null) d.dismiss(); } else auto = false;
    }

    private void stopSearch() {
        main.removeCallbacks(pick);
        if (router != null) router.removeCallback(found);
        router = null;
        dialog = null;
    }

    private void send(MediaRouter.RouteInfo route) {
        MediaRouter r = router;
        stopSearch();
        sending = true;
        status.say("Connexion à " + route.getName() + "…");
        main.postDelayed(timeout, 25000);
        if (cast.getSessionManager().getCurrentSession() == null) { r.selectRoute(route); return; }
        cast.getSessionManager().endCurrentSession(true);
        main.postDelayed(() -> { if (sending) r.selectRoute(route); }, 2000);
    }

    private final Runnable timeout = () -> end("La Nest Hub n’a pas répondu. Réessaie.");

    private void end(String text) {
        main.removeCallbacks(timeout);
        sending = false;
        status.say(text);
    }

    @Override public void onSessionStarted(CastSession session, String id) {
        if (!sending) return;
        try {
            String message = new JSONObject().put("url", status.address()).put("force", true).put("reload", false).put("reload_time", 0).toString();
            session.sendMessage(NS, message).setResultCallback(result -> {
                int code = result.getStatus().getStatusCode();
                if (sending && !result.getStatus().isSuccess() && code != CastStatusCodes.CANCELED) end("Échec de l’envoi (code " + code + ").");
            });
            // DashCast se remplace par la page et peut ne pas répondre.
            // La connexion reste ouverte : se déconnecter volontairement peut faire fermer l'écran sur la Nest.
            main.postDelayed(() -> { if (sending) end("Envoyé. Regarde la Nest Hub."); }, 4000);
        } catch (Exception e) {
            end("Échec de l’envoi.");
        }
    }

    @Override public void onSessionStartFailed(CastSession s, int error) { if (sending) end("Connexion impossible (code " + error + ")."); }
    @Override public void onSessionStarting(CastSession s) { }
    @Override public void onSessionEnding(CastSession s) { }
    @Override public void onSessionEnded(CastSession s, int error) { }
    @Override public void onSessionResuming(CastSession s, String id) { }
    @Override public void onSessionResumed(CastSession s, boolean suspended) { }
    @Override public void onSessionResumeFailed(CastSession s, int error) { }
    @Override public void onSessionSuspended(CastSession s, int reason) { }

    void close() {
        if (dialog != null) dialog.dismiss();
        stopSearch();
        main.removeCallbacksAndMessages(null);
        if (cast != null) cast.getSessionManager().removeSessionManagerListener(this, CastSession.class);
    }
}
