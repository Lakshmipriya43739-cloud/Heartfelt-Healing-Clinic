import { Link } from 'react-router-dom';
import { Activity, Clock, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <Link to="/" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <Activity size={20} strokeWidth={2.5} />
            </span>
            <span className="brand-text">
              <span className="brand-name">Heartfelt – Healing Clinic</span>
              <span className="brand-tagline">Patient Management System</span>
            </span>
          </Link>
          <p className="footer-copy">
            Compassionate outpatient care supported by clear walk-in
            registration and real-time queue transparency.
          </p>
        </div>

        <div className="footer-col">
          <h4>Navigation</h4>
          <ul className="footer-links">
            <li>
              <Link to="/#home">Home</Link>
            </li>
            <li>
              <Link to="/#about">About Us</Link>
            </li>
            <li>
              <Link to="/#services">Services</Link>
            </li>
            <li>
              <Link to="/#contact">Contact</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Portals</h4>
          <ul className="footer-links">
            <li>
              <Link to="/display">Public Queue Display</Link>
            </li>
            <li>
              <Link to="/login">Receptionist Login</Link>
            </li>
            <li>
              <Link to="/login">Doctor Login</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Clinic Info</h4>
          <ul className="footer-contact">
            <li>
              <MapPin size={15} />
              <span>Outpatient Reception, Ground Floor</span>
            </li>
            <li>
              <Clock size={15} />
              <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
            </li>
            <li>
              <Phone size={15} />
              <span>+91 98000 00000</span>
            </li>
            <li>
              <Mail size={15} />
              <span>care@heartfelthealing.clinic</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          &copy; {new Date().getFullYear()} Heartfelt – Healing Clinic. All
          rights reserved.
        </span>
      </div>
    </footer>
  );
}
