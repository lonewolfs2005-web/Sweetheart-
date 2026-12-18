// Thin wrappers over native Android features (Capacitor plugins) with web
// fallbacks, so the same views work in the APK and in a browser.
//   speech → @capacitor-community/speech-recognition | Web Speech API
//   GPS    → @capacitor/geolocation                  | navigator.geolocation
//   awake  → @capacitor-community/keep-awake         | Screen Wake Lock API
//   alarms → @capacitor/local-notifications          | (not available on web)

const cache = {};
export const isNative = () => !!globalThis.Capacitor?.isNativePlatform?.();
function plugin(name) {
  if (!isNative() || !globalThis.Capacitor?.registerPlugin) return null;
  return (cache[name] ||= globalThis.Capacitor.registerPlugin(name));
}

// ---------------------------------------------------------------- speech
const WebSR = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const speechSupported = () => isNative() || !!WebSR();

// Continuous dictation. onText(fullText) is called as words arrive.
// Returns { stop(): Promise<string> }. Throws an Error with a readable message.
export async function startDictation(onText, lang = 'en-IN') {
  const SR = plugin('SpeechRecognition');
  if (SR) {
    const { available } = await SR.available().catch(() => ({ available: false }));
    if (!available) throw new Error('Speech recognition is not available on this phone. Install or update the Google app, or type your answer.');
    const perm = await SR.requestPermissions().catch(() => ({ speechRecognition: 'denied' }));
    if (perm.speechRecognition !== 'granted') throw new Error('Microphone permission was denied. Allow it in Android settings → Apps → CommissionPrep.');
    let committed = '', partial = '', active = true;
    const emit = () => onText(`${committed} ${partial}`.trim());
    const go = () => SR.start({ language: lang, partialResults: true, popup: false, maxResults: 1 }).catch(() => {});
    const l1 = await SR.addListener('partialResults', (d) => { partial = d.matches?.[0] || ''; emit(); });
    // Android stops listening after a pause; restart until the user taps Stop.
    const l2 = await SR.addListener('listeningState', (d) => {
      if (d.status === 'stopped') { if (partial) committed = `${committed} ${partial}`.trim(); partial = ''; emit(); if (active) setTimeout(go, 150); }
    });
    await go();
    return { async stop() { active = false; await SR.stop().catch(() => {}); await l1.remove(); await l2.remove(); if (partial) committed = `${committed} ${partial}`.trim(); return committed; } };
  }
  const W = WebSR();
  if (!W) throw new Error('Speech-to-text is not supported in this browser. Use Chrome, or type your answer.');
  const rec = new W();
  rec.lang = lang; rec.continuous = true; rec.interimResults = true;
  let finalText = '', active = true;
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText = `${finalText} ${t}`.trim(); else interim += t;
    }
    onText(`${finalText} ${interim}`.trim());
  };
  rec.onend = () => { if (active) { try { rec.start(); } catch { /* already started */ } } };
  let started = false;
  await new Promise((resolve, reject) => {
    const fail = (msg) => { active = false; try { rec.abort(); } catch { /* ignore */ } reject(new Error(msg)); };
    const to = setTimeout(() => { if (!started) fail('Speech recognition did not start. Check your connection and microphone, or type your answer.'); }, 5000);
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // harmless; onend restarts
      if (!started || e.error === 'not-allowed' || e.error === 'service-not-allowed') { clearTimeout(to); fail(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Microphone permission was denied.' : `Speech recognition error: ${e.error}. You can type your answer instead.`); }
    };
    rec.onstart = () => { started = true; clearTimeout(to); resolve(); };
    try { rec.start(); } catch (e) { clearTimeout(to); fail(e.message); }
  });
  return { async stop() { active = false; rec.stop(); return finalText; } };
}

// ---------------------------------------------------------------- GPS
export const gpsSupported = () => isNative() || !!globalThis.navigator?.geolocation;

// onPos({lat, lon, acc, t}). Returns { stop(), background }.
// In the Android app, tracking runs in a foreground service with a visible
// "Run in progress" notification, so it keeps counting with the screen off or
// another app open. Elsewhere it falls back to normal GPS (screen must stay on).
export async function watchGps(onPos, onError) {
  const B = plugin('BackgroundGeolocation');
  if (B) {
    const id = await B.addWatcher({
      backgroundTitle: 'CommissionPrep: run in progress',
      backgroundMessage: 'Tracking distance. Open the app to pause or finish.',
      requestPermissions: true, stale: false, distanceFilter: 0,
    }, (loc, err) => {
      if (err) {
        if (err.code === 'NOT_AUTHORIZED') {
          const msg = 'Location permission was denied. Allow it in Android settings → Apps → CommissionPrep → Permissions.';
          onError?.(new Error(msg));
          if (globalThis.confirm?.('Location is off for this app. Open settings to allow it?')) B.openSettings();
        } else onError?.(err);
        return;
      }
      if (loc) onPos({ lat: loc.latitude, lon: loc.longitude, acc: loc.accuracy, t: loc.time || Date.now() });
    });
    return { stop: () => B.removeWatcher({ id }), background: true };
  }
  const G = plugin('Geolocation');
  if (G) {
    const p = await G.requestPermissions().catch(() => ({ location: 'denied' }));
    if (p.location !== 'granted' && p.coarseLocation !== 'granted') throw new Error('Location permission was denied. Allow it in Android settings → Apps → CommissionPrep → Permissions.');
    const id = await G.watchPosition({ enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }, (pos, err) => {
      if (err) { onError?.(err); return; }
      if (pos) onPos({ lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, t: pos.timestamp });
    });
    return { stop: () => G.clearWatch({ id }) };
  }
  if (!navigator.geolocation) throw new Error('GPS is not available on this device.');
  const id = navigator.geolocation.watchPosition(
    (pos) => onPos({ lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, t: pos.timestamp }),
    (e) => onError?.(e), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  return { stop: () => navigator.geolocation.clearWatch(id) };
}

// ---------------------------------------------------------------- keep screen on
export async function keepAwake(on) {
  const K = plugin('KeepAwake');
  if (K) { await (on ? K.keepAwake() : K.allowSleep()).catch(() => {}); return; }
  try {
    if (on && navigator.wakeLock) cache.lock = await navigator.wakeLock.request('screen');
    else if (!on && cache.lock) { await cache.lock.release(); cache.lock = null; }
  } catch { /* not supported or denied: fine */ }
}

// ---------------------------------------------------------------- reminders
export const remindersSupported = () => !!plugin('LocalNotifications');

export async function scheduleReminders({ on, study, run }) {
  const N = plugin('LocalNotifications');
  if (!N) return on ? 'Saved. Reminders only fire in the Android app.' : 'Saved.';
  await N.cancel({ notifications: [{ id: 101 }, { id: 102 }] }).catch(() => {});
  if (!on) return 'Reminders turned off.';
  const p = await N.requestPermissions().catch(() => ({ display: 'denied' }));
  if (p.display !== 'granted') return 'Notification permission was denied. Allow it in Android settings to get reminders.';
  const at = (hm) => { const [hour, minute] = String(hm).split(':').map(Number); return { hour: hour || 0, minute: minute || 0 }; };
  await N.schedule({ notifications: [
    { id: 101, title: 'Study time', body: "Open your planner: today's tasks are ready.", schedule: { on: at(study), allowWhileIdle: true } },
    { id: 102, title: 'Fitness', body: 'Time for your run or workout. Log it in the app.', schedule: { on: at(run), allowWhileIdle: true } },
  ] });
  return `Daily reminders set for about ${study} (study) and ${run} (fitness). Android may deliver them a few minutes late to save battery.`;
}

// ---------------------------------------------------------------- files
// Save a text file the person can keep. Android apps ignore browser downloads,
// so in the app the file is written to the cache and handed to the Android
// share sheet (save to Files or Drive, send on WhatsApp or email).
export async function saveTextFile(name, text, mime = 'application/json') {
  const F = plugin('Filesystem'), S = plugin('Share');
  if (F && S) {
    const { uri } = await F.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    await S.share({ title: name, dialogTitle: 'Save or send your backup', files: [uri] });
    return 'shared';
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
}
