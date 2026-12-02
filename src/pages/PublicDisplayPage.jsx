import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Maximize2, Minimize2, Monitor, RefreshCw } from 'lucide-react';
import { fetchPublicDisplay, isSupabaseConfigured } from '../lib/supabase';

export default function PublicDisplayPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [clock, setClock] = useState(() => new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState('');

  const loadDisplay = useCallback(async (isBackground = false) => {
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
      setRows(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Unable to fetch live queue display.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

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
    const clockTimer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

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
    <main className="page-container display-page">
      <div className="display-header">
        <div>
          <div className="display-badge">
            <Monitor size={15} />
            <span>Live Waiting Room Display</span>
          </div>
          <h1 className="page-title">Heartfelt – Healing Clinic Queue Status</h1>
          <p className="page-subtitle">
            Please watch your token number and proceed when called
          </p>
        </div>

        <div className="display-controls">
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
                Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </div>

          <label className="toggle-control">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Live (5s)</span>
          </label>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => loadDisplay(true)}
            disabled={refreshing || !isSupabaseConfigured}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className="btn btn-soft-pink"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>

          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured && (
        <div className="alert alert-warning">
          Configure <code>VITE_SUPABASE_ANON_KEY</code> in your <code>.env</code>{' '}
          file to load live queue data.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-box">Loading public queue board...</div>
      ) : rows.length === 0 ? (
        <div className="card empty-box">
          No active doctor queues are available right now.
        </div>
      ) : (
        <section className="display-grid" aria-label="Doctor queue board">
          {rows.map((item, idx) => {
            const nextNumbers = Array.isArray(item.next_numbers)
              ? item.next_numbers.slice(0, 3)
              : [];

            return (
              <article
                key={item.doctor_name || idx}
                className="display-card"
              >
                <header className="display-card-header">
                  <h2>{item.doctor_name}</h2>
                  <span
                    className={`live-indicator ${
                      item.now_serving != null ? 'active' : ''
                    }`}
                  >
                    {item.now_serving != null ? 'Serving' : 'Waiting'}
                  </span>
                </header>

                <div className="now-serving-panel">
                  <span className="now-serving-label">NOW SERVING</span>
                  <div className="now-serving-number">
                    {item.now_serving != null ? `#${item.now_serving}` : '—'}
                  </div>
                  {item.now_serving == null && (
                    <span className="now-serving-empty">
                      No patient currently called
                    </span>
                  )}
                </div>

                <div className="next-numbers-panel">
                  <span className="next-numbers-label">NEXT THREE IN QUEUE</span>
                  {nextNumbers.length > 0 ? (
                    <div className="next-numbers-list">
                      {nextNumbers.map((num) => (
                        <span key={num} className="next-number-pill">
                          #{num}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="next-numbers-empty">
                      No waiting queue numbers
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
