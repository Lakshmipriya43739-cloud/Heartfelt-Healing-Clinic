import { useMemo, useState } from 'react';
import { ListChecks, Search } from 'lucide-react';
import StatusBadge from './StatusBadge';

function formatTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function PatientTable({
  visits,
  doctors = [],
  showDoctorColumn = false,
  loading = false,
  error = '',
  embedded = false,
  hideHeaderCount = false,
  accentColor = '',
  title = 'Patient List',
  subtitle = 'Search and filter clinic visits',
  emptyMessage = 'No patient visits found for this date.',
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [doctorFilter, setDoctorFilter] = useState('all');

  const doctorNameMap = useMemo(() => {
    const map = {};
    for (const doc of doctors) {
      map[doc.id] = doc.name;
    }
    return map;
  }, [doctors]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visits.filter((visit) => {
      if (statusFilter !== 'all' && visit.status !== statusFilter) {
        return false;
      }
      if (showDoctorColumn && doctorFilter !== 'all' && visit.doctor_id !== doctorFilter) {
        return false;
      }
      if (!q) return true;

      const nameMatch = (visit.patient_name || '').toLowerCase().includes(q);
      const mobileMatch = (visit.mobile || '').toLowerCase().includes(q);
      const tokenMatch = String(visit.queue_number ?? '').includes(q);
      return nameMatch || mobileMatch || tokenMatch;
    });
  }, [visits, search, statusFilter, doctorFilter, showDoctorColumn]);

  const statusCounts = useMemo(() => {
    return visits.reduce(
      (acc, v) => {
        acc.all += 1;
        if (v.status === 'waiting') acc.waiting += 1;
        else if (v.status === 'called') acc.called += 1;
        else if (v.status === 'done') acc.done += 1;
        return acc;
      },
      { all: 0, waiting: 0, called: 0, done: 0 }
    );
  }, [visits]);

  return (
    <section className={embedded ? 'desk-table-section' : 'card'}>
      <div className={embedded ? 'embedded-table-header' : 'card-header'}>
        <div className={embedded ? 'embedded-title-row' : 'title-with-accent'}>
          {embedded && <ListChecks size={18} className="embedded-list-icon" />}
          {!embedded && accentColor && (
            <span
              className={`title-accent-bar ${accentColor}`}
              aria-hidden="true"
            />
          )}
          <div>
            <h2 className="card-title">{title}</h2>
            {!embedded && subtitle && (
              <p className="card-subtitle">{subtitle}</p>
            )}
          </div>
        </div>
        {!hideHeaderCount && (
          <span className="count-pill">
            {error
              ? 'Error'
              : loading
                ? 'Loading...'
                : embedded
                  ? `Total: ${visits.length}`
                  : `${filteredVisits.length} shown`}
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <strong>Could not load visits:</strong> {error}
        </div>
      )}

      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search by patient name or mobile number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search patients by name or mobile number"
          />
        </div>

        <div className="filter-group">
          {showDoctorColumn && doctors.length > 0 && (
            <select
              className="filter-select"
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              aria-label="Filter by doctor"
            >
              <option value="all">All Doctors</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name}
                </option>
              ))}
            </select>
          )}

          <div className="status-tabs" role="tablist" aria-label="Filter by visit status">
            {[
              { key: 'all', label: `All (${statusCounts.all})` },
              { key: 'waiting', label: `Waiting (${statusCounts.waiting})` },
              { key: 'called', label: `Called (${statusCounts.called})` },
              { key: 'done', label: `Done (${statusCounts.done})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`tab-btn ${statusFilter === tab.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Queue Number</th>
              <th>Patient Name</th>
              <th>Age</th>
              <th>Mobile Number</th>
              {showDoctorColumn && <th>Doctor</th>}
              <th>Registration Time</th>
              <th>Called Time</th>
              <th>Done Time</th>
              <th>Current Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={showDoctorColumn ? 9 : 8} className="empty-cell">
                  Loading patient visits...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={showDoctorColumn ? 9 : 8} className="empty-cell">
                  Unable to display visits due to a database error.
                </td>
              </tr>
            ) : visits.length === 0 ? (
              <tr>
                <td colSpan={showDoctorColumn ? 9 : 8} className="empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : filteredVisits.length === 0 ? (
              <tr>
                <td colSpan={showDoctorColumn ? 9 : 8} className="empty-cell">
                  No registered patients match your search or filter.
                </td>
              </tr>
            ) : (
              filteredVisits.map((visit) => (
                <tr
                  key={visit.id}
                  className={visit.status === 'called' ? 'row-highlight' : ''}
                >
                  <td>
                    <span className="token-chip">#{visit.queue_number}</span>
                  </td>
                  <td className="patient-name-cell">{visit.patient_name}</td>
                  <td>{visit.age ?? '—'}</td>
                  <td>{visit.mobile || '—'}</td>
                  {showDoctorColumn && (
                    <td>{doctorNameMap[visit.doctor_id] || 'Unknown Doctor'}</td>
                  )}
                  <td className="time-cell">{formatTime(visit.registered_at)}</td>
                  <td className="time-cell">{formatTime(visit.called_at)}</td>
                  <td className="time-cell">{formatTime(visit.done_at)}</td>
                  <td>
                    <StatusBadge status={visit.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
