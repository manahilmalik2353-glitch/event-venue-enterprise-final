import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Briefcase, UtensilsCrossed, Trees, ArrowRight,
  CalendarCheck, ShieldCheck, Building2, Phone, Mail, MapPin, Star,
} from 'lucide-react';
import Reveal from '../components/Reveal';
import CountUp from '../components/CountUp';

const venues = [
  { title: 'Wedding Halls', icon: Heart, img: '/images/wedding.jpg', text: 'Grand halls for your once in a lifetime day.' },
  { title: 'Conference Halls', icon: Briefcase, img: '/images/conference.jpg', text: 'Modern spaces for meetings and summits.' },
  { title: 'Banquet Halls', icon: UtensilsCrossed, img: '/images/banquet.jpg', text: 'Elegant dining for dinners and parties.' },
  { title: 'Outdoor Spaces', icon: Trees, img: '/images/outdoor.jpg', text: 'Lush gardens and lawns under open sky.' },
];

const stats = [
  { end: 5, suffix: '+', label: 'Branches' },
  { end: 18, suffix: '+', label: 'Venues' },
  { end: 500, suffix: '+', label: 'Events Hosted' },
  { end: 98, suffix: '%', label: 'Happy Clients' },
];

const features = [
  { icon: CalendarCheck, title: 'Smart Booking', text: 'Check availability and book in seconds, with no double bookings.' },
  { icon: Building2, title: 'Many Branches, One System', text: 'Every branch is managed from one beautiful dashboard.' },
  { icon: ShieldCheck, title: 'Safe and Secure', text: 'Role based access keeps every branch data private.' },
];

const gallery = [
  { img: '/images/wedding.jpg', cls: 'g1' },
  { img: '/images/banquet.jpg', cls: '' },
  { img: '/images/outdoor.jpg', cls: '' },
  { img: '/images/story.jpg', cls: 'g4' },
  { img: '/images/conference.jpg', cls: '' },
  { img: '/images/hero.jpg', cls: '' },
];

const marqueeWords = ['Weddings', 'Conferences', 'Banquets', 'Outdoor Events', 'Birthdays', 'Receptions'];

export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* ---------- Header ---------- */}
      <header className={`lp-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="lp-logo">Grand<span>Venues</span></div>
        <nav className="lp-links">
          <a href="#home">Home</a>
          <a href="#venues">Venues</a>
          <a href="#gallery">Gallery</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <Link to="/login" className="btn btn-gold">Login</Link>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="lp-hero" id="home">
        <div className="orb" style={{ width: 300, height: 300, top: 80, left: -100, background: 'rgba(201,162,75,0.10)' }}></div>
        <div className="orb" style={{ width: 180, height: 180, bottom: 40, left: '40%', background: 'rgba(248,241,214,0.07)', animationDelay: '3s' }}></div>
        <span className="spark" style={{ top: '22%', left: '46%', fontSize: 24 }}>✦</span>
        <span className="spark" style={{ top: '68%', left: '8%', fontSize: 16, animationDelay: '1s' }}>✦</span>
        <span className="spark" style={{ top: '16%', right: '6%', fontSize: 18, animationDelay: '2s' }}>✦</span>

        <div className="lp-hero-left">
          <span className="lp-eyebrow hero-anim-1">Wedding · Conference · Banquet · Outdoor</span>
          <h1 className="hero-anim-2">
            Celebrate Every Moment, <span className="script">Beautifully</span> Yours
          </h1>
          <p className="hero-anim-3">
            GrandVenues brings together elegant halls and gardens across every
            branch. Plan, book and manage your perfect event with grace.
          </p>
          <div className="lp-buttons hero-anim-4">
            <Link to="/login" className="btn btn-gold">Book a Venue <ArrowRight size={16} /></Link>
            <a href="#venues" className="btn btn-outline">Explore Venues</a>
          </div>
        </div>

        <div className="lp-hero-right">
          <div className="lp-arch-wrap">
            <div className="lp-ring"></div>
            <div className="lp-arch"><div className="lp-arch-img"></div></div>
            <div className="lp-float f1">
              <b>Royal Wedding Hall</b>
              Booked for 5 December ✓
            </div>
            <div className="lp-float f2">
              <b style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                <Star size={15} fill="#c9a24b" color="#c9a24b" /> 4.9
              </b>
              Guest rating
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Scrolling strip ---------- */}
      <div className="marquee">
        <div className="marquee-track">
          {[...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}>{w} <span style={{ color: 'var(--burgundy)' }}>✦</span></span>
          ))}
        </div>
      </div>

      {/* ---------- Venue types ---------- */}
      <section className="lp-section" id="venues">
        <Reveal>
          <div className="lp-heading">
            <span className="lp-eyebrow">Our Signature</span>
            <h2>Spaces for <span className="script" style={{ color: 'var(--gold)' }}>every</span> occasion</h2>
            <p>From intimate dinners to grand weddings, find the perfect venue.</p>
          </div>
        </Reveal>

        <div className="venue-grid">
          {venues.map((v, i) => (
            <Reveal key={v.title} delay={i * 130}>
              <div className="venue-card">
                <div className="venue-bg" style={{ backgroundImage: `url(${v.img})` }}></div>
                <div className="venue-overlay">
                  <div className="venue-icon"><v.icon size={20} /></div>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="lp-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <h3><CountUp end={s.end} suffix={s.suffix} /></h3>
            <p>{s.label}</p>
          </div>
        ))}
      </section>

      {/* ---------- Gallery ---------- */}
      <section className="lp-section" id="gallery">
        <Reveal>
          <div className="lp-heading">
            <span className="lp-eyebrow">Moments</span>
            <h2>A little <span className="script" style={{ color: 'var(--gold)' }}>inspiration</span></h2>
            <p>A peek at the celebrations our venues have hosted.</p>
          </div>
        </Reveal>

        <div className="gallery">
          {gallery.map((g, i) => (
            <div className={`g-item ${g.cls}`} key={i}>
              <div className="g-img" style={{ backgroundImage: `url(${g.img})` }}></div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="lp-section lp-about" id="about">
        <Reveal>
          <div className="lp-about-img"><div className="zoom"></div></div>
        </Reveal>
        <Reveal delay={150}>
          <div className="lp-about-text">
            <span className="lp-eyebrow" style={{ color: 'var(--gold)' }}>Why GrandVenues</span>
            <h2>Your story, <span className="script" style={{ color: 'var(--gold)' }}>our passion</span></h2>
            <p>
              We own beautiful venues in many cities, and we manage them all with
              one smart system, so your event feels effortless.
            </p>
            {features.map((f) => (
              <div className="feature" key={f.title}>
                <div className="venue-icon"><f.icon size={20} /></div>
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="lp-cta">
        <div className="orb" style={{ width: 200, height: 200, top: -60, left: '8%', background: 'rgba(123,24,48,0.12)' }}></div>
        <div className="orb" style={{ width: 150, height: 150, bottom: -40, right: '10%', background: 'rgba(255,255,255,0.3)', animationDelay: '2s' }}></div>
        <Reveal>
          <h2>Ready to plan something <span className="script" style={{ color: 'var(--burgundy)' }}>unforgettable?</span></h2>
          <p>Login to check availability and reserve your date.</p>
          <Link to="/login" className="btn btn-primary">Get Started <ArrowRight size={16} /></Link>
        </Reveal>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="lp-footer" id="contact">
        <div className="lp-footer-grid">
          <div>
            <div className="lp-logo" style={{ marginBottom: 12 }}>Grand<span>Venues</span></div>
            <p style={{ display: 'block' }}>Where every celebration finds its perfect place.</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#venues">Venues</a></li>
              <li><a href="#gallery">Gallery</a></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><Phone size={15} /> +92 300 0000000</li>
              <li><Mail size={15} /> info@grandvenues.com</li>
              <li><MapPin size={15} /> Islamabad, Pakistan</li>
            </ul>
          </div>
        </div>
        <div className="lp-copy">© 2026 GrandVenues. All rights reserved.</div>
      </footer>
    </>
  );
}