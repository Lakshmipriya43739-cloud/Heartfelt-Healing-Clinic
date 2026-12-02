import { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { registerPatient } from '../lib/supabase';

export default function PatientRegistrationForm({
  doctors,
  doctorsError = '',
  loadingDoctors = false,
  onRegistered,
}) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);

  const selectedDoctorId = doctorId || (doctors[0]?.id ?? '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTicket(null);

    if (!name.trim()) {
      setError('Patient name is required.');
      return;
    }
    const parsedAge = Number(age);
    if (!age || Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 130) {
      setError('Please enter a valid age between 0 and 130.');
      return;
    }
    if (!mobile.trim() || mobile.trim().length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (!selectedDoctorId) {
      setError('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const queueNumber = await registerPatient({
        name,
        age: parsedAge,
        mobile,
        doctorId: selectedDoctorId,
      });

      const assignedDoctor = doctors.find((d) => d.id === selectedDoctorId);
      setTicket({
        queueNumber,
        patientName: name.trim(),
        doctorName: assignedDoctor?.name || 'Assigned Doctor',
      });

      setName('');
      setAge('');
      setMobile('');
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
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Register Patient</h2>
          <p className="card-subtitle">
            Assign the next queue token via clinic registration
          </p>
        </div>
        <span className="pill-accent">Receptionist Desk</span>
      </div>

      {doctorsError && (
        <div className="alert alert-error" role="alert">
          <strong>Doctors failed to load:</strong> {doctorsError}
        </div>
      )}

      {!doctorsError && !loadingDoctors && doctors.length === 0 && (
        <div className="alert alert-warning" role="status">
          No doctors are available for selection. Verify Receptionist read access on the <code>doctors</code> table.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {ticket && (
        <div className="ticket-banner" role="status">
          <div className="ticket-icon">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="ticket-title">
              Token #{ticket.queueNumber} Issued
            </div>
            <div className="ticket-meta">
              {ticket.patientName} &middot; {ticket.doctorName}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-field form-span-2">
          <label htmlFor="patient-name">Patient Full Name</label>
          <input
            id="patient-name"
            type="text"
            placeholder="e.g. Priya Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="patient-age">Age</label>
          <input
            id="patient-age"
            type="number"
            min="0"
            max="130"
            placeholder="e.g. 32"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="patient-mobile">Mobile Number</label>
          <input
            id="patient-mobile"
            type="tel"
            placeholder="e.g. 9876543210"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />
        </div>

        <div className="form-field form-span-2">
          <label htmlFor="patient-doctor">Select Doctor</label>
          <select
            id="patient-doctor"
            value={selectedDoctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={doctors.length === 0}
            required
          >
            {loadingDoctors ? (
              <option value="">Loading doctors...</option>
            ) : doctorsError ? (
              <option value="">Doctors failed to load</option>
            ) : doctors.length === 0 ? (
              <option value="">No doctors available</option>
            ) : (
              doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-actions form-span-2">
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || doctors.length === 0}
          >
            <UserPlus size={16} />
            <span>{submitting ? 'Registering...' : 'Generate Queue Token'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
