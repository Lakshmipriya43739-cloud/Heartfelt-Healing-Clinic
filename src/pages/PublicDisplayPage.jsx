import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Languages,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import loginReceptionBgImg from '../assets/login-reception-bg.jpg';
import {
  fetchPublicDisplay,
  getTodayDateString,
  isSupabaseConfigured,
} from '../lib/supabase';
import {
  announceQueueToken,
  buildAnnouncementText,
  clearDisplayHeartbeat,
  DISPLAY_TRANSLATIONS,
  getDisplayLanguage,
  getDisplayMuted,
  hasAnnouncedToken,
  isSpeechSynthesisSupported,
  markTokenAnnounced,
  postChannelMessage,
  setDisplayLanguage,
  setDisplayMuted,
  subscribeDisplayChannel,
  translateDoctorName,
  updateDisplayHeartbeat,
} from '../lib/voiceAnnouncement';

function DoctorAvatar({ doctorName = '' }) {
  const isFemale = /anitha|priya|meena|kavitha|divya|lakshmi|saranya/i.test(
    doctorName
  );

  return (
    <div
      className={`doctor-avatar-ring ${isFemale ? 'pink' : 'blue'}`}
      aria-hidden="true"
    >
      <svg
        width="44"
        height="44"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="24"
          cy="24"
          r="24"
          fill={isFemale ? '#FFF5F8' : '#EFF6FF'}
        />
        {isFemale ? (
          <>
            <path
              d="M15 22C15 15.5 18.8 11.5 24 11.5C29.2 11.5 33 15.5 33 22V27H15V22Z"
              fill="#334155"
            />
            <circle cx="24" cy="20.5" r="6.2" fill="#FDE2CE" />
            <path
              d="M17.8 18.8C19.5 16.5 22.8 15.6 26.8 16.2C28.4 16.5 29.7 17.4 30.2 18.8C29.4 14.8 26.7 13.2 24 13.2C20.9 13.2 18.4 15.2 17.8 18.8Z"
              fill="#1E293B"
            />
            <path
              d="M11 43C11.8 35.5 16.8 31 24 31C31.2 31 36.2 35.5 37 43H11Z"
              fill="#FFFFFF"
              stroke="#F472B6"
              strokeWidth="1.6"
            />
            <path
              d="M20.5 31.2L24 37L27.5 31.2"
              fill="#FCE7F3"
            />
            <path
              d="M18.5 32.5C18.5 36.8 20.8 39 24 39C27.2 39 29.5 36.8 29.5 32.5"
              stroke="#2563EB"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="24" cy="20.5" r="6.4" fill="#FDE2CE" />
            <path
              d="M17.5 19.2C17.8 14.6 20.6 12.2 24.3 12.2C27.9 12.2 30.3 14.7 30.5 19.2C28.9 17.2 26.5 16.3 23.6 16.3C20.9 16.3 18.9 17.4 17.5 19.2Z"
              fill="#1E293B"
            />
            <path
              d="M11 43C11.8 35.5 16.8 31 24 31C31.2 31 36.2 35.5 37 43H11Z"
              fill="#FFFFFF"
              stroke="#60A5FA"
              strokeWidth="1.6"
            />
            <path
              d="M20.5 31.2L24 37L27.5 31.2"
              fill="#DBEAFE"
            />
            <path
              d="M18.5 32.5C18.5 36.8 20.8 39 24 39C27.2 39 29.5 36.8 29.5 32.5"
              stroke="#2563EB"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}

export default function PublicDisplayPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [clock, setClock] = useState(() => new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState('');

  const [language, setLanguage] = useState(() => getDisplayLanguage());
  const [muted, setMuted] = useState(() => getDisplayMuted());
  const [lastAnnounced, setLastAnnounced] = useState('');

  const speechSupported = isSpeechSynthesisSupported();
  const initializedRef = useRef(false);
  const prevServingRef = useRef({});
  const languageRef = useRef(language);
  const mutedRef = useRef(muted);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const t = DISPLAY_TRANSLATIONS[language] || DISPLAY_TRANSLATIONS.en;

  const processQueueAnnouncements = useCallback((nextRows) => {
    const todayDate = getTodayDateString();
    const isInitialLoad = !initializedRef.current;

    for (const item of nextRows) {
      const doctorName = item?.doctor_name;
      if (!doctorName) continue;

      const currentServing = item.now_serving ?? null;
      const previousServing = prevServingRef.current[doctorName] ?? null;

      if (isInitialLoad) {
        // Record already-called numbers on initial load/reload without speaking
        prevServingRef.current[doctorName] = currentServing;
        if (currentServing != null) {
          markTokenAnnounced(todayDate, doctorName, currentServing);
        }
        continue;
      }

      if (currentServing !== previousServing) {
        prevServingRef.current[doctorName] = currentServing;

        if (
          currentServing != null &&
          !hasAnnouncedToken(todayDate, doctorName, currentServing)
        ) {
          markTokenAnnounced(todayDate, doctorName, currentServing);
          const activeLang = languageRef.current;
          const activeMuted = mutedRef.current;
          setLastAnnounced(
            buildAnnouncementText({
              tokenNumber: currentServing,
              doctorName,
              language: activeLang,
            })
          );
          announceQueueToken({
            tokenNumber: currentServing,
            doctorName,
            language: activeLang,
            muted: activeMuted,
          });
        }
      }
    }

    if (isInitialLoad) {
      initializedRef.current = true;
    }
  }, []);

  const loadDisplay = useCallback(
    async (isBackground = false) => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await fetchPublicDisplay();
        const safeRows = Array.isArray(data) ? data : [];
        setRows(safeRows);
        setLastUpdated(new Date());
        processQueueAnnouncements(safeRows);
      } catch (err) {
        setError(err.message || 'Unable to fetch live queue display.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [processQueueAnnouncements]
  );

  useEffect(() => {
    loadDisplay(false);
  }, [loadDisplay]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      loadDisplay(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadDisplay]);

  useEffect(() => {
    updateDisplayHeartbeat();
    postChannelMessage({
      type: 'STATE',
      language: languageRef.current,
      muted: mutedRef.current,
    });

    const heartbeatTimer = setInterval(updateDisplayHeartbeat, 2000);
    const unsubscribe = subscribeDisplayChannel((msg) => {
      if (msg.type === 'REQUEST_STATE') {
        postChannelMessage({
          type: 'STATE',
          language: languageRef.current,
          muted: mutedRef.current,
        });
      } else if (msg.type === 'CALL_NEXT') {
        loadDisplay(true);
      }
    });

    return () => {
      clearInterval(heartbeatTimer);
      clearDisplayHeartbeat();
      unsubscribe();
    };
  }, [loadDisplay]);

  useEffect(() => {
    const clockTimer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleLanguageChange = (nextLang) => {
    const saved = setDisplayLanguage(nextLang);
    setLanguage(saved);
  };

  const handleToggleMute = () => {
    const nextMuted = setDisplayMuted(!muted);
    setMuted(nextMuted);
    if (nextMuted && speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis cancel error
      }
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error('Fullscreen toggle failed:', err);
    }
  };

  return (
    <div
      className="display-bg-page"
      style={{ backgroundImage: `url(${loginReceptionBgImg})` }}
    >
      <div className="display-bg-overlay">
        <main className="page-container display-page">
          <div className="display-header">
            <div>
              <div className="display-badge">
                <Monitor size={15} />
                <span>{t.badge}</span>
              </div>
              <h1 className="page-title">{t.title}</h1>
              <p className="page-subtitle">{t.subtitle}</p>
            </div>
          </div>

          <div className="display-toolbar-card">
            <div className="display-controls">
              <div
                className="lang-switch"
                role="group"
                aria-label="Display language switch"
              >
                <span className="lang-switch-icon" aria-hidden="true">
                  <Languages size={15} />
                </span>
                <button
                  type="button"
                  className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                  aria-pressed={language === 'en'}
                  onClick={() => handleLanguageChange('en')}
                >
                  English
                </button>
                <button
                  type="button"
                  className={`lang-btn ${language === 'ta' ? 'active' : ''}`}
                  aria-pressed={language === 'ta'}
                  onClick={() => handleLanguageChange('ta')}
                >
                  தமிழ்
                </button>
              </div>

              {speechSupported ? (
                <button
                  type="button"
                  className={`btn ${muted ? 'btn-outline' : 'btn-soft-blue'}`}
                  onClick={handleToggleMute}
                  aria-pressed={muted}
                >
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  <span>{muted ? t.unmuteAudio : t.muteAudio}</span>
                </button>
              ) : (
                <span
                  className="voice-unsupported-pill"
                  title="Browser SpeechSynthesis API is not supported"
                >
                  <VolumeX size={14} />
                  <span>{t.voiceUnsupported}</span>
                </span>
              )}

              <div className="live-clock" aria-label="Current time">
                <span className="clock-time">
                  {clock.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
                {lastUpdated && (
                  <span className="clock-updated">
                    {t.updated}{' '}
                    {lastUpdated.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                )}
              </div>

              <label className="toggle-control">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                <span>{t.liveRefresh}</span>
              </label>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => loadDisplay(true)}
                disabled={refreshing || !isSupabaseConfigured}
              >
                <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
                <span>{t.refresh}</span>
              </button>

              <button
                type="button"
                className="btn btn-soft-pink"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                <span>{isFullscreen ? t.exitFullscreen : t.fullscreen}</span>
              </button>

              <Link to="/" className="btn btn-primary">
                <ArrowLeft size={15} />
                <span>{t.backToHome}</span>
              </Link>
            </div>
          </div>

          {lastAnnounced && (
            <div
              className="alert alert-info display-announcement-banner"
              role="status"
            >
              <Volume2 size={17} />
              <span>
                <strong>{t.lastAnnouncedPrefix}</strong> {lastAnnounced}
              </span>
            </div>
          )}

          {!isSupabaseConfigured && (
            <div className="alert alert-warning">
              Configure <code>VITE_SUPABASE_ANON_KEY</code> in your{' '}
              <code>.env</code> file to load live queue data.
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <div className="card empty-box">{t.loading}</div>
          ) : rows.length === 0 ? (
            <div className="card empty-box">{t.noQueues}</div>
          ) : (
            <section className="display-grid" aria-label="Doctor queue board">
              {rows.map((item, idx) => {
                const nextNumbers = Array.isArray(item.next_numbers)
                  ? item.next_numbers.slice(0, 3)
                  : [];
                const localizedDoctorName = translateDoctorName(
                  item.doctor_name,
                  language
                );
                const isServing = item.now_serving != null;
                const availabilityText = isServing
                  ? t.inConsultation
                  : nextNumbers.length > 0
                    ? t.queueActive
                    : t.available;

                return (
                  <article key={item.doctor_name || idx} className="display-card">
                    <header className="display-card-header">
                      <div className="display-doctor-identity">
                        <DoctorAvatar doctorName={item.doctor_name} />
                        <div>
                          <h2>{localizedDoctorName}</h2>
                          <span className="display-doctor-availability">
                            {availabilityText}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`live-indicator ${isServing ? 'active' : ''}`}
                      >
                        <span className="live-dot" aria-hidden="true" />
                        <span>{isServing ? t.serving : t.waiting}</span>
                      </span>
                    </header>

                    <div className="now-serving-panel">
                      <span className="now-serving-label">
                        {t.nowServingLabel}
                      </span>
                      <div className="now-serving-number">
                        {isServing ? `#${item.now_serving}` : '—'}
                      </div>
                      <span className="now-serving-empty">
                        {isServing ? t.proceedNote : t.noPatientCalled}
                      </span>
                    </div>

                    <div className="next-numbers-panel">
                      <span className="next-numbers-label">{t.nextLabel}</span>
                      {nextNumbers.length > 0 ? (
                        <>
                          <div className="next-numbers-list">
                            {nextNumbers.map((num) => (
                              <span key={num} className="next-number-pill">
                                #{num}
                              </span>
                            ))}
                          </div>
                          <p className="next-numbers-summary">
                            {t.nextShortLabel} – {nextNumbers.join(', ')}
                          </p>
                        </>
                      ) : (
                        <div className="next-numbers-empty">
                          {t.noWaitingNumbers}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
