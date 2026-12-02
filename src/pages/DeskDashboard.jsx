import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Calendar, RefreshCw } from 'lucide-react';
import receptionistBgImg from '../assets/receptionist-bg.jpg';
import PatientRegistrationForm from '../components/PatientRegistrationForm';
import PatientTable from '../components/PatientTable';
import {
  fetchDoctors,
  fetchVisits,
  getTodayDateString,
} from '../lib/supabase';

function getIndiaHourDetails(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;

  const indiaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hour12: false,
  }).format(date);

  const hour24 = Number(hourStr) % 24;
  if (Number.isNaN(hour24)) return null;

  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return {
    indiaDate,
    hour24,
    label: `${hour12} ${suffix}`,
  };
}

export default function DeskDashboard() {
  const todayDate = getTodayDateString();

  const [doctors, setDoctors] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [queryErrors, setQueryErrors] = useState({
    doctors: '',
    visits: '',
  });

  const loadData = useCallback(
    async (isBackground = false) => {
      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [doctorsResult, visitsResult] = await Promise.allSettled([
        fetchDoctors(),
        fetchVisits({ visitDate: todayDate }),
      ]);

      const nextErrors = { doctors: '', visits: '' };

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

      setQueryErrors(nextErrors);
      setLoading(false);
      setRefreshing(false);
    },
    [todayDate]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    const timer = setInterval(() => {
      loadData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [loadData]);

  const hourlyByDoctor = useMemo(() => {
    const seenVisitIds = new Set();
    const countsMap = {};

    for (const doc of doctors) {
      countsMap[doc.id] = {
        doctorId: doc.id,
        doctorName: doc.name,
        totalPatients: 0,
        hours: {},
      };
    }

    for (const visit of visits) {
      if (!visit?.id || seenVisitIds.has(visit.id)) continue;
      seenVisitIds.add(visit.id);

      const details = getIndiaHourDetails(visit.registered_at);
      if (!details || details.indiaDate !== todayDate) continue;

      const docId = visit.doctor_id || 'unknown';
      if (!countsMap[docId]) {
        countsMap[docId] = {
          doctorId: docId,
          doctorName: 'Assigned Doctor',
          totalPatients: 0,
          hours: {},
        };
      }

      const bucket = countsMap[docId];
      bucket.totalPatients += 1;
      if (!bucket.hours[details.hour24]) {
        bucket.hours[details.hour24] = {
          hour24: details.hour24,
          label: details.label,
          count: 0,
        };
      }
      bucket.hours[details.hour24].count += 1;
    }

    let maxHourlyCount = 1;
    const summaryList = Object.values(countsMap).map((entry) => {
      const sortedHours = Object.values(entry.hours).sort(
        (a, b) => a.hour24 - b.hour24
      );
      for (const h of sortedHours) {
        if (h.count > maxHourlyCount) {
          maxHourlyCount = h.count;
        }
      }
      return {
        doctorId: entry.doctorId,
        doctorName: entry.doctorName,
        totalPatients: entry.totalPatients,
        hours: sortedHours,
      };
    });

    return {
      doctors: summaryList,
      maxHourlyCount,
    };
  }, [doctors, visits, todayDate]);

  return (
    <div
      className="desk-dashboard-bg"
      style={{ backgroundImage: `url(${receptionistBgImg})` }}
    >
      <div className="desk-dashboard-overlay">
        <main className="page-container desk-container">
          <div className="page-header desk-header">
            <div>
              <h1 className="page-title">Receptionist Dashboard</h1>
              <p className="page-subtitle">
                Register patients and manage today&apos;s queue
              </p>
              <span className="desk-title-accent" aria-hidden="true" />
            </div>

            <div className="header-controls">
              <div className="date-control" aria-label="Today's date in India time">
                <Calendar size={15} />
                <span>Today (IST):</span>
                <strong>{todayDate}</strong>
              </div>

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

          <div className="desk-unified-wrapper">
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

            <div className="desk-unified-card">
              <PatientRegistrationForm
                doctors={doctors}
                doctorsError={queryErrors.doctors}
                loadingDoctors={loading}
                embedded
                onRegistered={() => loadData(true)}
              />

              <PatientTable
                visits={visits}
                doctors={doctors}
                showDoctorColumn
                loading={loading}
                error={queryErrors.visits}
                embedded
                title="Today's Registered Patients"
                subtitle={`Patients registered on ${todayDate} (IST)`}
                emptyMessage="No patients have been registered today yet."
              />
            </div>

            <section className="desk-hourly-section" aria-label="Patients per doctor per hour">
              <div className="card hourly-analytics-card">
                <div className="card-header">
                  <div className="title-with-accent">
                    <span className="title-accent-bar blue" aria-hidden="true" />
                    <div>
                      <h2 className="card-title">Patients Per Doctor Per Hour</h2>
                      <p className="card-subtitle">
                        Today&apos;s registration volume grouped by hour ({todayDate} IST)
                      </p>
                    </div>
                  </div>
                  <span className="count-pill">
                    <BarChart3 size={13} style={{ marginRight: '5px' }} />
                    Hourly Stats
                  </span>
                </div>

                {loading ? (
                  <div className="empty-box">Loading hourly counts...</div>
                ) : queryErrors.visits ? (
                  <div className="alert alert-error">
                    Unable to compute hourly analytics due to visits query error.
                  </div>
                ) : hourlyByDoctor.doctors.length === 0 ? (
                  <div className="empty-box">No doctor records available.</div>
                ) : (
                  <div className="hourly-doctor-grid">
                    {hourlyByDoctor.doctors.map((doc) => (
                      <article key={doc.doctorId} className="hourly-doctor-box">
                        <div className="hourly-doctor-head">
                          <h3>{doc.doctorName}</h3>
                          <span className="pill-pink">
                            {doc.totalPatients}{' '}
                            {doc.totalPatients === 1 ? 'patient' : 'patients'}
                          </span>
                        </div>

                        {doc.hours.length === 0 ? (
                          <p className="hourly-empty-text">
                            No registrations recorded today yet.
                          </p>
                        ) : (
                          <ul className="hourly-bars-list">
                            {doc.hours.map((slot) => {
                              const widthPercent = Math.max(
                                12,
                                Math.round(
                                  (slot.count / hourlyByDoctor.maxHourlyCount) * 100
                                )
                              );
                              return (
                                <li key={slot.hour24} className="hourly-bar-row">
                                  <span className="hourly-time-label">
                                    {slot.label}
                                  </span>
                                  <div className="hourly-track" aria-hidden="true">
                                    <div
                                      className="hourly-fill"
                                      style={{ width: `${widthPercent}%` }}
                                    />
                                  </div>
                                  <span className="hourly-count-text">
                                    {slot.count}{' '}
                                    {slot.count === 1 ? 'patient' : 'patients'}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
