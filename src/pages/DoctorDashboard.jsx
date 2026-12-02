import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCheck,
  CheckCircle,
  Clock,
  PhoneCall,
  RefreshCw,
  Stethoscope,
  Users,
} from 'lucide-react';
import PatientTable from '../components/PatientTable';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import {
  callNextPatient,
  fetchDoctors,
  fetchVisits,
  getTodayDateString,
  markDone,
} from '../lib/supabase';

export default function DoctorDashboard() {
  const { doctorId } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [doctorName, setDoctorName] = useState('Doctor');
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const loadDoctorData = useCallback(
    async (isBackground = false) => {
      if (!doctorId) {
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
        const [doctorRows, visitRows] = await Promise.all([
          fetchDoctors(),
          fetchVisits({ visitDate: selectedDate, doctorId }),
        ]);

        const me = doctorRows.find((d) => d.id === doctorId);
        if (me?.name) {
          setDoctorName(me.name);
        }
        setVisits(visitRows);
      } catch (err) {
        setError(err.message || 'Failed to load doctor queue.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [doctorId, selectedDate]
  );

  useEffect(() => {
    loadDoctorData(false);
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
          message: `Now calling Token #${nextToken}.`,
        });
      }
      await loadDoctorData(true);
    } catch (err) {
      setError(err.message || 'Could not call next patient.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkDone = async () => {
    setError('');
    setFeedback(null);
    setActionLoading(true);

    try {
      await markDone();
      setFeedback({
        type: 'success',
        message: 'Current consultation marked as done.',
      });
      await loadDoctorData(true);
    } catch (err) {
      setError(err.message || 'Could not mark consultation as done.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <div className="doctor-badge-line">
            <span className="pill-pink">Doctor Portal</span>
          </div>
          <h1 className="page-title">{doctorName}</h1>
          <p className="page-subtitle">
            Manage your consultation queue, call the next patient, and mark visits done
          </p>
        </div>

        <div className="header-controls">
          <label className="date-control">
            <span>Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => loadDoctorData(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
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

      <section className="stats-grid" aria-label="Doctor queue summary">
        <StatCard
          icon={Clock}
          label="Waiting"
          value={waitingVisits.length}
          subtitle="Ready to be called"
          accent="blue"
        />
        <StatCard
          icon={Stethoscope}
          label="Currently Called"
          value={calledVisits.length}
          subtitle={currentPatient ? `Token #${currentPatient.queue_number}` : 'Idle'}
          accent="pink"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed"
          value={doneCount}
          subtitle={`On ${selectedDate}`}
          accent="neutral"
        />
        <StatCard
          icon={Users}
          label="Total Assigned"
          value={visits.length}
          subtitle="All statuses"
          accent="blue"
        />
      </section>

      <section className="doctor-control-grid">
        <div className="card current-patient-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Current Consultation</h2>
              <p className="card-subtitle">
                Active patient called into your consultation room
              </p>
            </div>
            {currentPatient && (
              <span className="pill-pink">In Consultation</span>
            )}
          </div>

          {loading ? (
            <div className="empty-box">Loading current patient...</div>
          ) : currentPatient ? (
            <div className="active-patient-box">
              <div className="active-token-badge">
                <span className="token-caption">TOKEN</span>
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
                    {calledVisits.length} active called visits will be marked done together.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-box">
              No patient is currently called. Use <strong>Call Next Patient</strong> to
              begin.
            </div>
          )}

          <div className="doctor-action-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleCallNext}
              disabled={actionLoading}
            >
              <PhoneCall size={18} />
              <span>
                {actionLoading ? 'Processing...' : 'Call Next Patient'}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-pink btn-lg"
              onClick={handleMarkDone}
              disabled={actionLoading || calledVisits.length === 0}
            >
              <CheckCheck size={18} />
              <span>Mark Done</span>
            </button>
          </div>
        </div>

        <div className="card next-up-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Up Next</h2>
              <p className="card-subtitle">Next waiting patients in line</p>
            </div>
            <span className="count-pill">{waitingVisits.length} waiting</span>
          </div>

          {nextWaiting ? (
            <div className="next-patient-preview">
              <div className="next-highlight">
                <span className="token-chip lg">#{nextWaiting.queue_number}</span>
                <div>
                  <div className="next-name">{nextWaiting.patient_name}</div>
                  <div className="next-meta">
                    Age {nextWaiting.age ?? '—'} &middot; {nextWaiting.mobile || '—'}
                  </div>
                </div>
              </div>

              {waitingVisits.length > 1 && (
                <div className="upcoming-list">
                  <span className="dq-label">Following</span>
                  {waitingVisits.slice(1, 5).map((item) => (
                    <div key={item.id} className="upcoming-row">
                      <span className="mini-token">#{item.queue_number}</span>
                      <span>{item.patient_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="empty-box">No patients waiting right now.</div>
          )}
        </div>
      </section>

      <PatientTable
        visits={visits}
        title="My Patient List"
        subtitle={`Patients assigned to ${doctorName} on ${selectedDate}`}
      />
    </main>
  );
}
