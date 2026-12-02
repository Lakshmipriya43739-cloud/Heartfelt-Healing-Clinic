import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Clock,
  HeartHandshake,
  Mail,
  MapPin,
  Monitor,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import heroClinicImg from '../assets/hero-clinic.jpg';

export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <main className="homepage">
      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="section-inner hero-grid">
          <div className="hero-content">
            <span className="hero-pill">
              <HeartHandshake size={15} aria-hidden="true" />
              <span>Heartfelt – Healing Clinic</span>
            </span>

            <h1 className="hero-title">Your Health, Our Priority</h1>

            <p className="hero-description">
              Welcome to Heartfelt – Healing Clinic. We combine warm, attentive
              medical consultations with an organized digital queue system so
              every patient check-in and visit feels calm, clear, and respectful
              of your time.
            </p>

            <div className="hero-actions">
              <Link to="/display" className="btn btn-primary btn-lg">
                <Monitor size={18} />
                <span>Public Queue Display</span>
                <ArrowRight size={16} />
              </Link>

              <Link to="/login" className="btn btn-soft-blue btn-lg">
                <Users size={18} />
                <span>Receptionist Login</span>
              </Link>

              <Link to="/login" className="btn btn-soft-pink btn-lg">
                <Stethoscope size={18} />
                <span>Doctor Login</span>
              </Link>
            </div>

            <div className="hero-trust-row">
              <div className="trust-item">
                <ShieldCheck size={17} className="trust-icon-blue" />
                <span>Privacy-first waiting room display</span>
              </div>
              <div className="trust-item">
                <Clock size={17} className="trust-icon-pink" />
                <span>Live token updates every 5 seconds</span>
              </div>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-image-frame">
              <img
                src={heroClinicImg}
                alt="Doctor smiling and speaking warmly with a patient inside Heartfelt – Healing Clinic"
                className="hero-image"
              />
              <div className="hero-floating-card">
                <span className="floating-dot" aria-hidden="true" />
                <div>
                  <strong>Patient-Centered Care</strong>
                  <span>Smooth walk-in check-in &amp; live token tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="home-section about-section">
        <div className="section-inner">
          <div className="section-intro centered">
            <span className="section-kicker">About Us</span>
            <h2>Compassionate Care, Thoughtfully Organized</h2>
            <p>
              At Heartfelt – Healing Clinic, we believe quality healthcare starts
              the moment you walk through our doors. Our front desk and medical
              team work together to keep waiting rooms peaceful and queues
              transparent.
            </p>
          </div>

          <div className="about-grid">
            <article className="info-card info-card-blue">
              <div className="info-icon-wrap blue">
                <HeartHandshake size={22} />
              </div>
              <h3>Warm, Unrushed Visits</h3>
              <p>
                Every patient is welcomed at reception, assigned a clear queue
                token, and cared for with empathy and undivided attention during
                their consultation.
              </p>
            </article>

            <article className="info-card info-card-pink">
              <div className="info-icon-wrap pink">
                <Activity size={22} />
              </div>
              <h3>Clear Queue Visibility</h3>
              <p>
                Our live Public Queue Display keeps families informed of the
                currently serving token and upcoming numbers without displaying
                any private patient details.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="home-section services-section">
        <div className="section-inner">
          <div className="section-intro centered">
            <span className="section-kicker pink">Our Services</span>
            <h2>Simple, Connected Clinic Care</h2>
            <p>
              Everything patients and clinic staff need for a smooth daily
              outpatient experience.
            </p>
          </div>

          <div className="services-grid">
            <article className="service-card">
              <div className="service-icon blue">
                <UserCheck size={22} />
              </div>
              <h3>Walk-In Check-In</h3>
              <p>
                Fast front-desk patient registration with instant queue token
                generation for your selected doctor.
              </p>
            </article>

            <article className="service-card">
              <div className="service-icon pink">
                <Stethoscope size={22} />
              </div>
              <h3>Doctor Consultations</h3>
              <p>
                Dedicated doctor queue management allowing physicians to call
                the next waiting patient seamlessly.
              </p>
            </article>

            <article className="service-card">
              <div className="service-icon blue">
                <Monitor size={22} />
              </div>
              <h3>Public Queue Board</h3>
              <p>
                Clear waiting-room display showing now serving and upcoming
                tokens automatically refreshed every 5 seconds.
              </p>
            </article>

            <article className="service-card">
              <div className="service-icon pink">
                <ShieldCheck size={22} />
              </div>
              <h3>Private &amp; Secure</h3>
              <p>
                Role-separated access for receptionists and doctors while
                keeping patient names and phone numbers off public screens.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="home-section contact-section">
        <div className="section-inner">
          <div className="contact-banner">
            <div className="contact-details">
              <span className="section-kicker">Contact &amp; Visit</span>
              <h2>Visit Heartfelt – Healing Clinic</h2>
              <p>
                Check the live waiting room queue before heading in, or reach
                our front desk team during clinic hours for walk-in
                registration assistance.
              </p>

              <div className="contact-list">
                <div className="contact-item">
                  <MapPin size={18} className="contact-icon-blue" />
                  <span>Main Outpatient Reception Desk, Ground Floor</span>
                </div>
                <div className="contact-item">
                  <Clock size={18} className="contact-icon-pink" />
                  <span>Monday – Saturday &middot; 9:00 AM – 8:00 PM IST</span>
                </div>
                <div className="contact-item">
                  <Phone size={18} className="contact-icon-blue" />
                  <span>Front Desk Support: +91 98000 00000</span>
                </div>
                <div className="contact-item">
                  <Mail size={18} className="contact-icon-pink" />
                  <span>care@heartfelthealing.clinic</span>
                </div>
              </div>
            </div>

            <div className="contact-actions-card">
              <h3>Quick Portal Access</h3>
              <p>Choose the view you need right now:</p>
              <div className="contact-btn-stack">
                <Link to="/display" className="btn btn-primary btn-block">
                  <Monitor size={17} />
                  <span>Public Queue Display</span>
                </Link>
                <Link to="/login" className="btn btn-soft-blue btn-block">
                  <Users size={17} />
                  <span>Receptionist Login</span>
                </Link>
                <Link to="/login" className="btn btn-soft-pink btn-block">
                  <Stethoscope size={17} />
                  <span>Doctor Login</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
