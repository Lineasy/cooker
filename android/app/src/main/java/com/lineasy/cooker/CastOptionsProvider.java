package com.lineasy.cooker;

import android.content.Context;
import com.google.android.gms.cast.LaunchOptions;
import com.google.android.gms.cast.framework.CastOptions;
import com.google.android.gms.cast.framework.OptionsProvider;
import com.google.android.gms.cast.framework.SessionProvider;
import java.util.List;

/** Le récepteur est DashCast, un service Cast public qui affiche l'adresse qu'on lui envoie. */
public class CastOptionsProvider implements OptionsProvider {
    static final String APP_ID = "84912283";

    @Override
    public CastOptions getCastOptions(Context context) {
        // Relancer le récepteur à chaque envoi : une page déjà affichée n'écoute plus les messages de DashCast.
        LaunchOptions launch = new LaunchOptions.Builder().setRelaunchIfRunning(true).build();
        return new CastOptions.Builder()
                .setReceiverApplicationId(APP_ID)
                .setLaunchOptions(launch)
                .setStopReceiverApplicationWhenEndingSession(false)
                .setResumeSavedSession(false)
                .setEnableReconnectionService(false)
                .build();
    }

    @Override
    public List<SessionProvider> getAdditionalSessionProviders(Context context) {
        return null;
    }
}
