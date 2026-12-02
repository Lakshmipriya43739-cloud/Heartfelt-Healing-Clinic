import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  PhoneCall,
  Stethoscope,
  Users,
} from 'lucide-react';
import doctorBgImg from '../assets/doctor-bg.jpg';
import PatientTable from '../components/PatientTable';
import { useAuth } from '../context/AuthContext';
import {
  callNextPatient,
  fetchDoctors,
  fetchVisits,
  getTodayDateString,
  markDone,
} from '../lib/supabase';
import {
  announceQueueToken,
  getDisplayLanguage,
  getDisplayMuted,
  hasAnnouncedToken,
  isDisplayTabActive,
  markTokenAnnounced,
  postChannelMessage,
  subscribeDisplayChannel,
} from '../lib/voiceAnnouncement';

function getFormattedIndiaDate() {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

function ConsultationEmptyIllustration() {
  return (
    <svg
      width="88"
      height="78"
      viewBox="0 0 88 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="44" cy="69" rx="32" ry="6" fill="#EFF6FF" />
      <path
        d="M21 57C16 49 17 39 23 34C24 42 26 50 28 57H21Z"
        fill="#BFDBFE"
      />
      <path
        d="M67 57C72 49 71 39 65 34C64 42 62 50 60 57H67Z"
        fill="#BFDBFE"
      />
      <rect
        x="26"
        y="14"
        width="36"
        height="48"
        rx="7"
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth="2.4"
      />
      <rect x="35" y="9" width="18" height="9" rx="4" fill="#3B82F6" />
      <circle cx="44" cy="37" r="11" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1.8" />
      <path
        d="M44 32V42M39 37H49"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M34 53H54"
        stroke="#BFDBFE"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function DoctorDashboard() {
  const { doctorId } = useAuth();
  const todayDate = getTodayDateString();
  const formattedDate = getFormattedIndiaDate();

  const [doctorName, setDoctorName] = useState('Doctor');
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const displayPrefsRef = useRef({
    language: getDisplayLanguage(),
    muted: getDisplayMuted(),
  });

  useEffect(() => {
    postChannelMessage({ type: 'REQUEST_STATE' });
    const unsubscribe = subscribeDisplayChannel((msg) => {
      if (msg.type === 'STATE') {
        displayPrefsRef.current = {
          language: msg.language === 'ta' ? 'ta' : 'en',
          muted: Boolean(msg.muted),
        };
      }
    });
    return unsubscribe;
  }, []);

  const loadDoctorData = useCallback(
    async (isBackground = false) => {
      if (!doctorId) {
        setVisits([]);
        setError('No doctor ID found for this account.');
        setLoading(false);
        return;
      }

      if (!isBackground) {
        setLoading(true);
      }
      setError('');

      try {
        const [doctorsResult, visitsResult] = await Promise.allSettled([
          fetchDoctors(),
          fetchVisits({ visitDate: todayDate, doctorId }),
        ]);

        if (doctorsResult.status === 'fulfilled') {
          const me = doctorsResult.value.find((d) => d.id === doctorId);
          if (me?.name) {
            setDoctorName(me.name);
          }
        }

        if (visitsResult.status === 'fulfilled') {
          setVisits(visitsResult.value);
        } else {
          setVisits([]);
          setError(
            visitsResult.reason?.message || 'Failed to load doctor queue.'
          );
        }
      } catch (err) {
        setError(err.message || 'Failed to load doctor queue.');
      } finally {
        setLoading(false);
      }
    },
    [doctorId, todayDate]
  );

  useEffect(() => {
    loadDoctorData(false);
  }, [loadDoctorData]);

  useEffect(() => {
    const timer = setInterval(() => {
      loadDoctorData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [loadDoctorData]);

  const calledVisits = useMemo(
    () =>
      visits
        .filter((v) => v.status === 'called')
        .sort((a, b) => a.queue_number - b.queue_number),
    [visits]
  );

  const waitingVisits = useMemo(
    () =>
      visits
        .filter((v) => v.status === 'waiting')
        .sort((a, b) => a.queue_number - b.queue_number),
    [visits]
  );

  const doneCount = useMemo(
    () => visits.filter((v) => v.status === 'done').length,
    [visits]
  );

  const currentPatient = calledVisits[calledVisits.length - 1] || null;
  const nextWaiting = waitingVisits[0] || null;
  const countsUnavailable = loading || Boolean(error);

  const handleCallNext = async () => {
    setError('');
    setFeedback(null);
    setActionLoading(true);

    try {
      const nextToken = await callNextPatient();
      if (nextToken === null || nextToken === undefined) {
        setFeedback({
          type: 'info',
          message: 'No waiting patients left in your queue right now.',
        });
      } else {
        setFeedback({
          type: 'success',
          message: `Now calling Queue #${nextToken}.`,
        });

        // Notify any open Public Display tab so it fetches & speaks right away
        postChannelMessage({
          type: 'CALL_NEXT',
          doctorName,
          tokenNumber: nextToken,
        });

        // If Public Display is not open in another tab, announce directly here once
        if (
          !isDisplayTabActive() &&
          !hasAnnouncedToken(todayDate, doctorName, nextToken)
        ) {
          markTokenAnnounced(todayDate, doctorName, nextToken);
          const { language, muted } = displayPrefsRef.current;
          announceQueueToken({
            tokenNumber: nextToken,
            doctorName,
            language,
            muted,
          });
        }
      }
      await loadDoctorData(true);
    } catch (err) {
      setError(err.message || 'Could not call next patient.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkDone = async () => {
    const confirmed = window.confirm(
      'This will mark all currently called visits for today as done. Continue?'
    );
    if (!confirmed) return;

    setError('');
    setFeedback(null);
    setActionLoading(true);

    try {
      await markDone();
      setFeedback({
        type: 'success',
        message: 'All currently called visits for today have been marked as done.',
      });
      await loadDoctorData(true);
    } catch (err) {
      setError(err.message || 'Could not mark consultation as done.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div
      className="doctor-dashboard-bg"
      style={{ backgroundImage: `url(${doctorBgImg})` }}
    >
      <div className="doctor-dashboard-overlay">
        <main className="page-container doctor-container">
          <div className="doctor-header-block">
            <h1 className="doctor-greeting">{doctorName}</h1>
            <div className="doctor-date-pill">
              <Calendar size={14} aria-hidden="true" />
              <span>{formattedDate}</span>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {feedback && (
            <div
              className={`alert ${
                feedback.type === 'success' ? 'alert-success' : 'alert-info'
              }`}
              role="status"
            >
              {feedback.message}
            </div>
          )}

          <div className="doctor-top-area">
            <section
              className="doctor-summary-grid"
              aria-label="Patient summary"
            >
              <article className="doc-stat-card doc-stat-blue">
                <span className="doc-stat-icon blue" aria-hidden="true">
                  <Users size={22} />
                </span>
                <div>
                  <span className="doc-stat-label">Waiting Patients</span>
                  <div className="doc-stat-value">
                    {countsUnavailable ? '—' : waitingVisits.length}
                  </div>
                </div>
              </article>

              <article className="doc-stat-card doc-stat-pink">
                <span className="doc-stat-icon pink" aria-hidden="true">
                  <Stethoscope size={22} />
                </span>
                <div>
                  <span className="doc-stat-label">Currently Consulting</span>
                  <div className="doc-stat-value">
                    {countsUnavailable ? '—' : calledVisits.length}
                  </div>
                </div>
              </article>

              <article className="doc-stat-card doc-stat-mint">
                <span className="doc-stat-icon mint" aria-hidden="true">
                  <CheckCircle2 size={22} />
                </span>
                <div>
                  <span className="doc-stat-label">Completed Today</span>
                  <div className="doc-stat-value">
                    {countsUnavailable ? '—' : doneCount}
                  </div>
                </div>
              </article>
            </section>

            <section className="doctor-mid-grid">
              <div className="card doc-card">
                <div className="title-with-accent">
                  <span className="title-accent-bar blue" aria-hidden="true" />
                  <h2 className="card-title">Current Consultation</h2>
                </div>

                {loading ? (
                  <div className="empty-box">Loading current consultation...</div>
                ) : currentPatient ? (
                  <div className="active-patient-box doc-active-box">
                    <div className="active-token-badge">
                      <span className="token-caption">QUEUE</span>
                      <strong>#{currentPatient.queue_number}</strong>
                    </div>

                    <div className="active-patient-details">
                      <h3>{currentPatient.patient_name}</h3>
                      <div className="patient-meta-row">
                        <span>Age: {currentPatient.age ?? '—'}</span>
                        <span>&bull;</span>
                        <span>Mobile: {currentPatient.mobile || '—'}</span>
                      </div>
                      {calledVisits.length > 1 && (
                        <p className="multi-called-note">
                          {calledVisits.length} active called visits will be
                          marked done together.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="doc-empty-consultation">
                    <ConsultationEmptyIllustration />
                    <p>No patient is being consulted</p>
                  </div>
                )}

                <div className="doc-action-row">
                  <button
                    type="button"
                    className="btn btn-primary doc-call-btn"
                    onClick={handleCallNext}
                    disabled={actionLoading || !doctorId}
                  >
                    <PhoneCall size={17} />
                    <span>
                      {actionLoading ? 'Processing...' : 'Call Next Patient'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-pink doc-complete-btn"
                    onClick={handleMarkDone}
                    disabled={
                      actionLoading || !doctorId || calledVisits.length === 0
                    }
                    title="Marks all currently called visits for today as done"
                  >
                    <Check size={17} />
                    <span>Complete Visit</span>
                  </button>
                </div>

                {calledVisits.length > 0 && (
                  <p className="done-helper-note doc-helper-centered">
                    Completing a visit marks all currently called visits for
                    today as done.
                  </p>
                )}
              </div>

              <div className="card doc-card">
                <div className="title-with-accent">
                  <span className="title-accent-bar pink" aria-hidden="true" />
                  <h2 className="card-title">Up Next</h2>
                </div>

                {loading ? (
                  <div className="empty-box">Loading next patient...</div>
                ) : nextWaiting ? (
                  <div className="doc-upnext-tile">
                    <span className="doc-upnext-token">
                      #{nextWaiting.queue_number}
                    </span>
                    <div>
                      <div className="doc-upnext-name">
                        {nextWaiting.patient_name}
                      </div>
                      <div className="doc-upnext-meta">
                        Age: {nextWaiting.age ?? '—'} &bull;{' '}
                        {nextWaiting.mobile || '—'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-box">No patients waiting right now.</div>
                )}
              </div>
            </section>
          </div>

          <PatientTable
            visits={visits}
            loading={loading}
            error={error}
            hideHeaderCount
            accentColor="blue"
            title="Today's Patient Queue"
            subtitle=""
            emptyMessage="No patients assigned to your queue today yet."
          />
        </main>
      </div>
    </div>
  );
}
