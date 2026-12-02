import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Search, UserPlus } from 'lucide-react';
import { registerPatient, searchPreviousPatients } from '../lib/supabase';

export default function PatientRegistrationForm({
  doctors,
  doctorsError = '',
  loadingDoctors = false,
  embedded = false,
  onRegistered,
}) {
  const [registrationType, setRegistrationType] = useState('new');
  const [lookupTerm, setLookupTerm] = useState('');
  const [lookupResults, setLookupResults] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);

  const handleLookup = async (value) => {
    setLookupTerm(value);
    setLookupError('');

    if (value.trim().length < 2) {
      setLookupResults([]);
      return;
    }

    setLookupLoading(true);
    try {
      const rows = await searchPreviousPatients(value);
      const unique = [];
      const seen = new Set();
      for (const row of rows) {
        const key = `${row.patient_name}|${row.mobile}`;
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(row);
        }
      }
      setLookupResults(unique);
    } catch (err) {
      setLookupError(err.message || 'Could not search previous visits.');
      setLookupResults([]);
    } finally {
      setLookupLoading(false);
    }
  };

  const handlePickExisting = (patient) => {
    setName(patient.patient_name || '');
    setAge(patient.age != null ? String(patient.age) : '');
    setMobile(patient.mobile || '');
    setLookupResults([]);
    setLookupTerm('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTicket(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Patient name is required.');
      return;
    }
    if (trimmedName.length < 2) {
      setError('Patient name must be at least 2 characters.');
      return;
    }

    const parsedAge = Number(age);
    if (
      age === '' ||
      Number.isNaN(parsedAge) ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 0 ||
      parsedAge > 120
    ) {
      setError('Please enter a valid whole-number age between 0 and 120.');
      return;
    }

    const normalizedMobile = mobile.replace(/[\s()-]/g, '');
    if (!/^\+?\d{10,15}$/.test(normalizedMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!doctorId) {
      setError('Please select a doctor before registering.');
      return;
    }

    setSubmitting(true);
    try {
      const queueNumber = await registerPatient({
        name: trimmedName,
        age: parsedAge,
        mobile: normalizedMobile,
        doctorId,
      });

      const assignedDoctor = doctors.find((d) => d.id === doctorId);
      setTicket({
        queueNumber,
        patientName: trimmedName,
        age: parsedAge,
        mobile: normalizedMobile,
        doctorName: assignedDoctor?.name || 'Assigned Doctor',
      });

      setName('');
      setAge('');
      setMobile('');
      setDoctorId('');
      setLookupTerm('');
      setLookupResults([]);
      if (onRegistered) {
        await onRegistered();
      }
    } catch (err) {
      setError(err.message || 'Could not register patient.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={embedded ? 'desk-reg-section' : 'card'}>
      <div className="reg-section-header">
        <span className="reg-circle-icon" aria-hidden="true">
          <UserPlus size={20} />
        </span>
        <div>
          <h2 className="card-title">Patient Registration</h2>
          <p className="card-subtitle">
            Select registration type and add patient details
          </p>
        </div>
      </div>

      <div className="reg-type-block">
        <span className="reg-type-label">Registration Type</span>
        <div
          className="reg-type-tabs"
          role="tablist"
          aria-label="Registration Type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={registrationType === 'new'}
            className={`reg-type-btn ${registrationType === 'new' ? 'active' : ''}`}
            onClick={() => {
              setRegistrationType('new');
              setLookupResults([]);
              setLookupError('');
            }}
          >
            <UserPlus size={16} />
            <span>New Patient</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={registrationType === 'existing'}
            className={`reg-type-btn ${registrationType === 'existing' ? 'active' : ''}`}
            onClick={() => setRegistrationType('existing')}
          >
            <CalendarCheck size={16} />
            <span>Existing Patient</span>
          </button>
        </div>
      </div>

      {registrationType === 'existing' && (
        <div className="existing-lookup-box">
          <label htmlFor="existing-patient-lookup">
            Find Existing Patient (by mobile or name)
          </label>
          <div className="search-input-wrap">
            <Search size={15} className="search-icon" aria-hidden="true" />
            <input
              id="existing-patient-lookup"
              type="search"
              className="search-input"
              placeholder="Type mobile number or patient name to auto-fill..."
              value={lookupTerm}
              onChange={(e) => handleLookup(e.target.value)}
            />
          </div>
          {lookupLoading && (
            <p className="lookup-hint">Searching previous visits...</p>
          )}
          {lookupError && <p className="lookup-error">{lookupError}</p>}
          {lookupResults.length > 0 && (
            <div className="lookup-results">
              {lookupResults.map((p, i) => (
                <button
                  key={`${p.mobile}-${i}`}
                  type="button"
                  className="lookup-item"
                  onClick={() => handlePickExisting(p)}
                >
                  <strong>{p.patient_name}</strong>
                  <span>
                    Age {p.age ?? '—'} &middot; {p.mobile}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {doctorsError && (
        <div className="alert alert-error" role="alert">
          <strong>Doctors failed to load:</strong> {doctorsError}
        </div>
      )}

      {!doctorsError && !loadingDoctors && doctors.length === 0 && (
        <div className="alert alert-warning" role="status">
          No doctors are available for selection. Verify Receptionist read
          access on the <code>doctors</code> table.
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {ticket && (
        <div className="ticket-banner" role="status">
          <div className="ticket-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="ticket-title">
              Patient Registered &mdash; Queue Token #{ticket.queueNumber}
            </div>
            <div className="ticket-meta">
              {ticket.patientName} (Age {ticket.age}, {ticket.mobile}) &middot;{' '}
              {ticket.doctorName}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="reg-inline-form" noValidate>
        <div className="form-field reg-field-name">
          <label htmlFor="patient-name">Patient Name</label>
          <input
            id="patient-name"
            type="text"
            placeholder="Enter patient name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            required
          />
        </div>

        <div className="form-field reg-field-age">
          <label htmlFor="patient-age">Age</label>
          <input
            id="patient-age"
            type="number"
            min="0"
            max="120"
            step="1"
            placeholder="Age"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              if (error) setError('');
            }}
            required
          />
        </div>

        <div className="form-field reg-field-mobile">
          <label htmlFor="patient-mobile">Mobile Number</label>
          <input
            id="patient-mobile"
            type="tel"
            placeholder="Enter mobile number"
            value={mobile}
            onChange={(e) => {
              setMobile(e.target.value);
              if (error) setError('');
            }}
            required
          />
        </div>

        <div className="form-field reg-field-doctor">
          <label htmlFor="patient-doctor">Select Doctor</label>
          <select
            id="patient-doctor"
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              if (error) setError('');
            }}
            disabled={loadingDoctors || Boolean(doctorsError) || doctors.length === 0}
            required
          >
            {loadingDoctors ? (
              <option value="">Loading doctors...</option>
            ) : doctorsError ? (
              <option value="">Doctors failed to load</option>
            ) : doctors.length === 0 ? (
              <option value="">No doctors available</option>
            ) : (
              <>
                <option value="">Select doctor</option>
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>

        <div className="reg-field-submit">
          <button
            type="submit"
            className="btn btn-primary reg-submit-btn"
            disabled={submitting || loadingDoctors || doctors.length === 0}
          >
            <UserPlus size={16} />
            <span>{submitting ? 'Registering...' : 'Register Patient'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
