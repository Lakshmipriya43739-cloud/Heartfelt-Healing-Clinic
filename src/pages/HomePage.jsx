import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Clock, Mail, MapPin, Monitor, Phone } from 'lucide-react';
import heroClinicImg from '../assets/hero-clinic.jpg';

export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const id = hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <main className="homepage">
      {/* Section 1: Full-screen Hero */}
      <section
        id="home"
        className="hero-fullscreen"
        style={{ backgroundImage: `url(${heroClinicImg})` }}
      >
        <div className="hero-overlay" aria-hidden="true" />
        <div id="about" className="hero-center-content">
          <p className="hero-clinic-name">Heartfelt – Healing Clinic</p>
          <h1 className="hero-title">Your Health, Our Priority</h1>
          <p className="hero-description">
            Welcome to Heartfelt – Healing Clinic. We combine warm, attentive
            medical consultations with an organized digital queue system so
            every patient check-in and visit feels calm, clear, and respectful
            of your time.
          </p>
          <Link to="/display" className="btn btn-primary btn-lg hero-cta">
            <Monitor size={18} />
            <span>Public Display</span>
          </Link>
        </div>
      </section>

      {/* Section 2: Clinic Contact Details */}
      <section id="contact" className="contact-details-section">
        <div className="section-inner">
          <div className="contact-card">
            <div className="contact-header">
              <span className="section-kicker">Contact Details</span>
              <h2>Heartfelt – Healing Clinic</h2>
              <p>
                General healthcare clinic supporting walk-in registration and
                live waiting room queue updates.
              </p>
            </div>

            <div className="contact-info-grid">
              <div className="contact-info-item">
                <span className="contact-icon-badge blue" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div>
                  <strong>Clinic Address</strong>
                  <span>[Add clinic address here]</span>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-icon-badge pink" aria-hidden="true">
                  <Phone size={18} />
                </span>
                <div>
                  <strong>Contact Number</strong>
                  <span>[Add clinic phone number here]</span>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-icon-badge blue" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <strong>Email Address</strong>
                  <span>[Add clinic email address here]</span>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-icon-badge pink" aria-hidden="true">
                  <Clock size={18} />
                </span>
                <div>
                  <strong>Opening Hours</strong>
                  <span>[Add clinic opening hours here]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
