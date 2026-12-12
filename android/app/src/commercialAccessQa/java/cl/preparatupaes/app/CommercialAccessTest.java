package cl.preparatupaes.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.provider.Settings;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

/** Isolated emulator-only package build. No server user, receipt or entitlement is created. */
public class CommercialAccessTest {
    private ActivityScenario<MainActivity> scenario;
    private SharedPreferences prefs;
    private WebView web(MainActivity activity){return activity.findViewById(android.R.id.content).findViewWithTag("cachaste-web");}
    private String js(String script)throws Exception{
        AtomicReference<String> value=new AtomicReference<>();CountDownLatch latch=new CountDownLatch(1);
        scenario.onActivity(activity->web(activity).evaluateJavascript(script,result->{value.set(result);latch.countDown();}));
        assertTrue(latch.await(10,TimeUnit.SECONDS));return value.get();
    }
    private void waitFor(String expression)throws Exception{
        for(int n=0;n<100;n++){if("true".equals(js("Boolean("+expression+")")))return;Thread.sleep(100);}
        fail("Expected commercial access state: "+expression);
    }
    private void open(String page)throws Exception{js("window.commercialNavigationMarker=true;true");scenario.onActivity(activity->web(activity).loadUrl(page));}
    private void locked()throws Exception{waitFor("!window.commercialNavigationMarker&&document.readyState==='complete'&&location.pathname.endsWith('/suscripcion.html')&&document.getElementById('access-status')");}
    @Before public void start()throws Exception{
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("cl.preparatupaes.app",context.getPackageName());
        prefs=context.getSharedPreferences("cachaste-subscription-lease",Context.MODE_PRIVATE);prefs.edit().clear().commit();
        scenario=ActivityScenario.launch(MainActivity.class);locked();
    }
    @After public void stop(){if(scenario!=null)scenario.close();if(prefs!=null)prefs.edit().clear().commit();}
    @Test public void startupAndEveryEducationalRouteStayClosedWithoutServerAccess()throws Exception{
        js("localStorage.setItem('premium','true');localStorage.setItem('subscription','active');true");
        for(String page:new String[]{"inicio","index","science","reading","m2","history"}){
            open("file:///android_asset/"+page+".html#lesson");locked();
            open("https://appassets.androidplatform.net/assets/"+page+".html");locked();
        }
        assertFalse(prefs.contains("deadline"));
    }
    @Test public void profileAndRestorationRemainAccessibleWithoutASubscription()throws Exception{
        open("https://appassets.androidplatform.net/assets/competencia.html#perfil");
        waitFor("location.hash==='#perfil'&&document.getElementById('auth-form')");
        open("https://appassets.androidplatform.net/assets/suscripcion.html");locked();
    }
    @Test public void tutorAndBothDuelEntriesLoadFromBundledAssets()throws Exception{
        open("https://appassets.androidplatform.net/assets/tutor-interactivo.html");
        waitFor("document.querySelector('[data-water]') && document.querySelector('a[href=\"sala.html\"]') && document.querySelector('a[href=\"competencia.html#duelos\"]')");
        js("const control=document.querySelector('[data-water]'); control.value='60'; control.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('[data-compare]').click(); true");
        waitFor("document.querySelector('[data-lab-result]')?.textContent.includes('Aislaste el agua')");
        js("document.querySelector('a[href=\"sala.html\"]').click();true");
        waitFor("location.pathname.endsWith('/sala.html')&&window.CachasteRoomTransport&&document.getElementById('room-form')");
    }
    @Test public void radarShowsBundledEvidenceWithoutAnySubscription()throws Exception{
        js("document.querySelector('a[href=\"radar-paes.html\"]').click();true");
        waitFor("location.pathname.endsWith('/radar-paes.html')&&document.getElementById('radar-question')");
        js("document.querySelector('[data-column=\"2\"]').click();true");
        waitFor("document.querySelectorAll('td.radar-selected').length===4");
        assertEquals("0",js("document.querySelectorAll('a[href^=\"https:\"]').length"));
        js("document.querySelector('.radar-back').click();true");
        locked();
    }
    @Test public void clientMessagesCannotInventAServerLease()throws Exception{
        waitFor("window.CachasteAccess");
        js("window.accessReply=null;CachasteAccess.onmessage=e=>window.accessReply=JSON.parse(e.data);CachasteAccess.postMessage(JSON.stringify({id:'forged-access',action:'verify',userId:'10000000-0000-4000-8000-000000000001',token:'forged',active:true,validUntilMs:9999999999999}));true");
        waitFor("window.accessReply&&accessReply.error==='AUTH_REQUIRED'");assertFalse(prefs.contains("deadline"));
        open("file:///android_asset/index.html");locked();
    }
    @Test public void consumptionOnlyHasNoCheckoutOrBillingBridge()throws Exception{
        assertEquals("\"undefined\"",js("typeof window.CachastePlay"));
        assertEquals("0",js("document.querySelectorAll('a[href^=\"https:\"],iframe,webview,#subscribe,#restore').length"));
        assertEquals("true",js("Array.from(document.querySelectorAll('section[aria-label=Planes] h2'),e=>e.textContent).join('|')==='Plan Básico GRATIS|Semanal|Mensual|Anual'"));
        assertEquals("true",js("document.getElementById('basic-access').getAttribute('href')==='competencia.html#perfil'"));
    }
    @Test public void basicLeaseCannotOpenLegacyFullExams()throws Exception{
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        int boot=Settings.Global.getInt(context.getContentResolver(),Settings.Global.BOOT_COUNT,-1);
        long elapsed=SystemClock.elapsedRealtime();
        prefs.edit().putString("tier","basica").putString("user","10000000-0000-4000-8000-000000000001").putLong("issued",elapsed).putLong("deadline",elapsed+60000).putInt("boot",boot).commit();
        for(String page:new String[]{"index","science","reading","m2","history"}){
            open("https://appassets.androidplatform.net/assets/"+page+".html?modo=ensayo");locked();
            open("file:///android_asset/"+page+".html?modo=ensayo");locked();
        }
    }
    @Test public void cachedPremiumRequiresTheNativeLeaseAndNeverPromotesBasic()throws Exception{
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        int boot=Settings.Global.getInt(context.getContentResolver(),Settings.Global.BOOT_COUNT,-1);long elapsed=SystemClock.elapsedRealtime();
        prefs.edit().putString("tier","premium").putString("user","10000000-0000-4000-8000-000000000001").putLong("issued",elapsed).putLong("deadline",elapsed+60000).putInt("boot",boot).commit();
        js("window.cachedReply=null;CachasteAccess.onmessage=e=>window.cachedReply=JSON.parse(e.data);CachasteAccess.postMessage(JSON.stringify({id:'cached-premium',action:'cached'}));true");
        waitFor("window.cachedReply&&cachedReply.active===true&&cachedReply.tier==='premium'");
        prefs.edit().putString("tier","basica").commit();
        js("window.cachedReply=null;CachasteAccess.postMessage(JSON.stringify({id:'cached-basic',action:'cached'}));true");
        waitFor("window.cachedReply&&cachedReply.active===false");
    }
    @Test public void androidBackCanExitTheLockedSubscriptionScreen()throws Exception{
        scenario.onActivity(MainActivity::onBackPressed);
        for(int n=0;n<100&&!scenario.getState().toString().equals("DESTROYED");n++)Thread.sleep(50);
        assertEquals("DESTROYED",scenario.getState().toString());
    }
    @Test public void offlineLeaseSurvivesActivityRecreationButExpiryAndSignoutCloseAccess()throws Exception{
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        int boot=Settings.Global.getInt(context.getContentResolver(),Settings.Global.BOOT_COUNT,-1);assertTrue(boot>=0);
        long elapsed=SystemClock.elapsedRealtime();
        // Only this instrumentation APK writes a fixture lease into its disposable emulator.
        prefs.edit().putString("tier","premium").putString("user","10000000-0000-4000-8000-000000000001").putLong("issued",elapsed).putLong("deadline",elapsed+60000).putInt("boot",boot).commit();
        open("file:///android_asset/inicio.html");waitFor("location.pathname.endsWith('/inicio.html')&&document.querySelector('main')");
        scenario.recreate();waitFor("location.pathname.endsWith('/inicio.html')&&document.querySelector('main')");
        prefs.edit().putLong("deadline",SystemClock.elapsedRealtime()-1).commit();
        open("file:///android_asset/m2.html");locked();
        elapsed=SystemClock.elapsedRealtime();prefs.edit().putLong("issued",elapsed).putLong("deadline",elapsed+60000).commit();
        waitFor("window.CachasteAccess");js("CachasteAccess.postMessage(JSON.stringify({id:'logout',action:'clear'}));true");
        for(int n=0;n<100&&prefs.contains("deadline");n++)Thread.sleep(50);
        assertFalse(prefs.contains("deadline"));open("file:///android_asset/history.html");locked();
    }
}
