const DISPLAY_LANG_KEY = 'clinicflow_display_language';
const DISPLAY_MUTED_KEY = 'clinicflow_display_muted';
const ANNOUNCED_TOKENS_KEY = 'clinicflow_announced_tokens';
const DISPLAY_HEARTBEAT_KEY = 'clinicflow_display_active_at';
const CHANNEL_NAME = 'clinicflow_display_channel';

const TAMIL_DOCTOR_MAP = {
  'dr. anitha': 'டாக்டர் அனிதா',
  'dr. karthik': 'டாக்டர் கார்த்திக்',
};

export const DISPLAY_TRANSLATIONS = {
  en: {
    badge: 'Live Waiting Room Display',
    title: 'Heartfelt – Healing Clinic Queue Status',
    subtitle: 'Please watch your token number and proceed when called',
    updated: 'Updated',
    liveRefresh: 'Live (5s)',
    refresh: 'Refresh',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    backToHome: 'Back to Home',
    loading: 'Loading public queue board...',
    noQueues: 'No active doctor queues are available right now.',
    serving: 'Serving',
    waiting: 'Waiting',
    nowServingLabel: 'NOW SERVING',
    noPatientCalled: 'No patient currently called',
    nextLabel: 'NEXT IN QUEUE',
    nextShortLabel: 'Next',
    noWaitingNumbers: 'No waiting queue numbers',
    muteAudio: 'Mute Voice',
    unmuteAudio: 'Unmute Voice',
    voiceUnsupported: 'Voice unavailable',
    lastAnnouncedPrefix: 'Last announced:',
    tokenWord: 'Token',
    inConsultation: 'In Consultation',
    queueActive: 'Queue Active',
    available: 'Available for Consultation',
    proceedNote: 'Please proceed to consultation room',
  },
  ta: {
    badge: 'நேரலை காத்திருப்பு அறை திரை',
    title: 'ஹார்ட்ஃபெல்ட் – ஹீலிங் கிளினிக் வரிசை நிலை',
    subtitle: 'உங்கள் டோக்கன் எண்ணைக் கவனித்து, அழைக்கப்படும் போது உள்ளே செல்லவும்',
    updated: 'புதுப்பிப்பு',
    liveRefresh: 'நேரலை (5வி)',
    refresh: 'புதுப்பி',
    fullscreen: 'முழுத்திரை',
    exitFullscreen: 'வெளியேறு',
    backToHome: 'முகப்பிற்கு',
    loading: 'வரிசை விவரங்கள் ஏற்றப்படுகின்றன...',
    noQueues: 'தற்போது செயலில் உள்ள மருத்துவர் வரிசைகள் இல்லை.',
    serving: 'அழைக்கப்படுகிறது',
    waiting: 'காத்திருக்கிறது',
    nowServingLabel: 'தற்போது அழைக்கப்படுபவர்',
    noPatientCalled: 'தற்போது யாரும் அழைக்கப்படவில்லை',
    nextLabel: 'அடுத்து',
    nextShortLabel: 'அடுத்து',
    noWaitingNumbers: 'காத்திருப்பு எண்கள் இல்லை',
    muteAudio: 'குரலை முடக்கு',
    unmuteAudio: 'குரலை இயக்கு',
    voiceUnsupported: 'குரல் வசதி இல்லை',
    lastAnnouncedPrefix: 'கடைசி அறிவிப்பு:',
    tokenWord: 'டோக்கன்',
    inConsultation: 'ஆலோசனையில் உள்ளார்',
    queueActive: 'வரிசை செயல்பாட்டில்',
    available: 'ஆலோசனைக்கு தயார்',
    proceedNote: 'ஆலோசனை அறைக்குச் செல்லவும்',
  },
};

export function translateDoctorName(name, language = 'en') {
  if (!name) return '';
  if (language !== 'ta') return name;

  const trimmed = name.trim();
  const mapped = TAMIL_DOCTOR_MAP[trimmed.toLowerCase()];
  if (mapped) return mapped;

  if (/^dr\.?\s+/i.test(trimmed)) {
    return trimmed.replace(/^dr\.?\s+/i, 'டாக்டர் ');
  }
  return trimmed;
}

export function getDisplayLanguage() {
  try {
    const saved = window.sessionStorage.getItem(DISPLAY_LANG_KEY);
    return saved === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

export function setDisplayLanguage(lang) {
  const safeLang = lang === 'ta' ? 'ta' : 'en';
  try {
    window.sessionStorage.setItem(DISPLAY_LANG_KEY, safeLang);
  } catch {
    // Ignore storage restriction errors
  }
  postChannelMessage({
    type: 'STATE',
    language: safeLang,
    muted: getDisplayMuted(),
  });
  return safeLang;
}

export function getDisplayMuted() {
  try {
    return window.sessionStorage.getItem(DISPLAY_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setDisplayMuted(muted) {
  const nextMuted = Boolean(muted);
  try {
    window.sessionStorage.setItem(DISPLAY_MUTED_KEY, String(nextMuted));
  } catch {
    // Ignore storage restriction errors
  }
  postChannelMessage({
    type: 'STATE',
    language: getDisplayLanguage(),
    muted: nextMuted,
  });
  return nextMuted;
}

export function isSpeechSynthesisSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

function readAnnouncedMap() {
  try {
    const raw = window.sessionStorage.getItem(ANNOUNCED_TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function hasAnnouncedToken(visitDate, doctorName, tokenNumber) {
  if (!visitDate || !doctorName || tokenNumber == null) return false;
  const key = `${visitDate}::${doctorName}`;
  const map = readAnnouncedMap();
  return map[key] === Number(tokenNumber);
}

export function markTokenAnnounced(visitDate, doctorName, tokenNumber) {
  if (!visitDate || !doctorName || tokenNumber == null) return;
  try {
    const key = `${visitDate}::${doctorName}`;
    const map = readAnnouncedMap();
    map[key] = Number(tokenNumber);
    window.sessionStorage.setItem(ANNOUNCED_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function buildAnnouncementText({ tokenNumber, doctorName, language = 'en' }) {
  const safeDoctor = translateDoctorName(doctorName || 'your doctor', language);
  if (language === 'ta') {
    return `டோக்கன் எண் ${tokenNumber}, தயவுசெய்து ${safeDoctor} அவர்களிடம் செல்லவும்.`;
  }
  return `Token number ${tokenNumber}, please proceed to ${safeDoctor}.`;
}

export function announceQueueToken({
  tokenNumber,
  doctorName,
  language = 'en',
  muted = false,
}) {
  if (muted || tokenNumber == null || !isSpeechSynthesisSupported()) {
    return false;
  }

  try {
    const text = buildAnnouncementText({ tokenNumber, doctorName, language });
    const utterance = new window.SpeechSynthesisUtterance(text);
    const targetLang = language === 'ta' ? 'ta-IN' : 'en-IN';
    utterance.lang = targetLang;
    utterance.rate = 0.95;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const prefix = language === 'ta' ? 'ta' : 'en';
    const preferredVoice =
      voices.find((v) => v.lang?.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith(prefix));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn('Browser voice announcement skipped:', err);
    return false;
  }
}

export function postChannelMessage(payload) {
  if (typeof window === 'undefined' || typeof window.BroadcastChannel !== 'function') {
    return;
  }
  try {
    const channel = new window.BroadcastChannel(CHANNEL_NAME);
    channel.postMessage(payload);
    channel.close();
  } catch {
    // Ignore BroadcastChannel errors
  }
}

export function subscribeDisplayChannel(onMessage) {
  if (typeof window === 'undefined' || typeof window.BroadcastChannel !== 'function') {
    return () => {};
  }
  try {
    const channel = new window.BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event?.data) {
        onMessage(event.data);
      }
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}

export function updateDisplayHeartbeat() {
  try {
    window.localStorage.setItem(DISPLAY_HEARTBEAT_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export function clearDisplayHeartbeat() {
  try {
    window.localStorage.removeItem(DISPLAY_HEARTBEAT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isDisplayTabActive() {
  try {
    const ts = Number(window.localStorage.getItem(DISPLAY_HEARTBEAT_KEY) || 0);
    return Date.now() - ts < 4500;
  } catch {
    return false;
  }
}
