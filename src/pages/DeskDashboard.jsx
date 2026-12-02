import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  Clock,
  RefreshCw,
  Stethoscope,
  Users,
} from 'lucide-react';
import PatientRegistrationForm from '../components/PatientRegistrationForm';
import PatientTable from '../components/PatientTable';
import StatCard from '../components/StatCard';
import {
  fetchDoctors,
  fetchQueueCounters,
  fetchVisits,
  getTodayDateString,
} from '../lib/supabase';

export default function DeskDashboard() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [doctors, setDoctors] = useState([]);
  const [visits, setVisits] = useState([]);
  const [counters, setCounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [queryErrors, setQueryErrors] = useState({
    doctors: '',
    visits: '',
    counters: '',
  });

  const loadData = useCallback(
    async (isBackground = false) => {
      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [doctorsResult, visitsResult, countersResult] =
        await Promise.allSettled([
          fetchDoctors(),
          fetchVisits({ visitDate: selectedDate }),
          fetchQueueCounters(selectedDate),
        ]);

      const nextErrors = { doctors: '', visits: '', counters: '' };

      if (doctorsResult.status === 'fulfilled') {
        setDoctors(doctorsResult.value);
      } else {
        setDoctors([]);
        nextErrors.doctors =
          doctorsResult.reason?.message || 'Failed to load doctors.';
      }

      if (visitsResult.status === 'fulfilled') {
        setVisits(visitsResult.value);
      } else {
        setVisits([]);
        nextErrors.visits =
          visitsResult.reason?.message || 'Failed to load visits.';
      }

      if (countersResult.status === 'fulfilled') {
        setCounters(countersResult.value);
      } else {
        setCounters([]);
        nextErrors.counters =
          countersResult.reason?.message || 'Failed to load queue counters.';
      }

      setQueryErrors(nextErrors);
      setLoading(false);
      setRefreshing(false);
    },
    [selectedDate]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      loadData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadData]);

  const stats = useMemo(() => {
    if (loading || queryErrors.visits) {
      return {
        total: '—',
        waiting: '—',
        called: '—',
        done: '—',
      };
    }

    const waiting = visits.filter((v) => v.status === 'waiting').length;
    const called = visits.filter((v) => v.status === 'called').length;
    const done = visits.filter((v) => v.status === 'done').length;
    return {
      total: visits.length,
      waiting,
      called,
      done,
    };
  }, [visits, loading, queryErrors.visits]);

  const doctorQueues = useMemo(() => {
    const counterMap = {};
    for (const c of counters) {
      counterMap[c.doctor_id] = c.last_number;
    }

    return doctors.map((doctor) => {
      const docVisits = visits.filter((v) => v.doctor_id === doctor.id);
      const serving = docVisits.find((v) => v.status === 'called') || null;
      const waitingList = docVisits
        .filter((v) => v.status === 'waiting')
        .sort((a, b) => a.queue_number - b.queue_number);
      const doneCount = docVisits.filter((v) => v.status === 'done').length;
      const maxVisitToken = docVisits.reduce(
        (max, v) => Math.max(max, v.queue_number || 0),
        0
      );
      const lastIssued = counterMap[doctor.id] ?? maxVisitToken;

      return {
        doctor,
        serving,
        waitingList,
        doneCount,
        lastIssued,
      };
    });
  }, [doctors, visits, counters]);

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Receptionist Dashboard</h1>
          <p className="page-subtitle">
            Register patients, monitor doctor queues, and search daily visits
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

          <label className="toggle-control">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Auto-refresh (15s)</span>
          </label>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => loadData(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {queryErrors.doctors && (
        <div className="alert alert-error" role="alert">
          <strong>Doctors query failed:</strong> {queryErrors.doctors}
        </div>
      )}

      {queryErrors.visits && (
        <div className="alert alert-error" role="alert">
          <strong>Visits query failed:</strong> {queryErrors.visits}
        </div>
      )}

      {queryErrors.counters && (
        <div className="alert alert-error" role="alert">
          <strong>Queue counters query failed:</strong> {queryErrors.counters}
        </div>
      )}

      <section className="stats-grid" aria-label="Queue summary">
        <StatCard
          icon={Users}
          label="Total Patients"
          value={stats.total}
          subtitle={queryErrors.visits ? 'Unavailable (query error)' : `For ${selectedDate}`}
          accent="blue"
        />
        <StatCard
          icon={Clock}
          label="Waiting"
          value={stats.waiting}
          subtitle={queryErrors.visits ? 'Unavailable (query error)' : 'Waiting in queue'}
          accent="blue"
        />
        <StatCard
          icon={Stethoscope}
          label="Currently Called"
          value={stats.called}
          subtitle={queryErrors.visits ? 'Unavailable (query error)' : 'Active consultations'}
          accent="pink"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed"
          value={stats.done}
          subtitle={queryErrors.visits ? 'Unavailable (query error)' : 'Marked done'}
          accent="neutral"
        />
      </section>

      <section className="queue-overview-section">
        <div className="section-heading">
          <h2>Queue Management by Doctor</h2>
          <span>Live status across consultation rooms</span>
        </div>

        {loading ? (
          <div className="card empty-box">Loading doctor queues...</div>
        ) : queryErrors.doctors ? (
          <div className="card empty-box">
            Unable to load doctor queues: {queryErrors.doctors}
          </div>
        ) : doctorQueues.length === 0 ? (
          <div className="card empty-box">
            No doctors returned from the database. Check whether the Front Desk role has read access to the <code>doctors</code> table.
          </div>
        ) : (
          <div className="doctor-queue-grid">
            {doctorQueues.map(
              ({ doctor, serving, waitingList, doneCount, lastIssued }) => (
                <article key={doctor.id} className="doctor-queue-card">
                  <div className="dq-top">
                    <div>
                      <h3>{doctor.name}</h3>
                      <span className="dq-meta">
                        Last Token Issued:{' '}
                        {queryErrors.counters && queryErrors.visits
                          ? '—'
                          : `#${lastIssued || 0}`}
                      </span>
                    </div>
                    <span className="dq-waiting-pill">
                      {queryErrors.visits ? '— waiting' : `${waitingList.length} waiting`}
                    </span>
                  </div>

                  <div className="dq-serving-box">
                    <span className="dq-label">Now Serving</span>
                    {queryErrors.visits ? (
                      <div className="dq-idle">Unavailable (visits failed)</div>
                    ) : serving ? (
                      <div className="dq-serving-info">
                        <span className="dq-token">#{serving.queue_number}</span>
                        <span className="dq-patient">{serving.patient_name}</span>
                      </div>
                    ) : (
                      <div className="dq-idle">No active patient</div>
                    )}
                  </div>

                  <div className="dq-next-box">
                    <span className="dq-label">Next in Queue</span>
                    {queryErrors.visits ? (
                      <span className="dq-idle-sm">Unavailable (visits failed)</span>
                    ) : waitingList.length > 0 ? (
                      <div className="token-list">
                        {waitingList.slice(0, 4).map((w) => (
                          <span key={w.id} className="mini-token" title={w.patient_name}>
                            #{w.queue_number}
                          </span>
                        ))}
                        {waitingList.length > 4 && (
                          <span className="mini-token more">
                            +{waitingList.length - 4}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="dq-idle-sm">Queue is empty</span>
                    )}
                  </div>

                  <div className="dq-footer">
                    <span>
                      Completed today: {queryErrors.visits ? '—' : doneCount}
                    </span>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>

      <section className="desk-main-grid">
        <PatientRegistrationForm
          doctors={doctors}
          doctorsError={queryErrors.doctors}
          loadingDoctors={loading}
          onRegistered={() => loadData(true)}
        />

        <PatientTable
          visits={visits}
          doctors={doctors}
          showDoctorColumn
          loading={loading}
          error={queryErrors.visits}
          title="Patient List & Search"
          subtitle="Search registered patients by name, mobile, or queue number"
        />
      </section>
    </main>
  );
}
