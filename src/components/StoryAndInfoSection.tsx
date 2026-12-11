import { Clock, ExternalLink, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import lineupImg from '../../assets/five-drink-lineup-reference.png';
import { BRAND_PILLARS, CAFE_INFO } from '../data/cafeConfig';

export function StoryAndInfoSection() {
  return (
    <>
      {/* Section 5 — Café Brand Story */}
      <section id="story" className="story" aria-label="SIP & SWIRL brand story">
        <div className="story-inner">
          <div className="story-header">
            <div>
              <span className="story-eyebrow">OUR STORY</span>
              <h2 className="story-head disp">
                EVERY CUP
                <br />
                HAS A STORY
              </h2>
            </div>
            <p className="story-lead">
              {CAFE_INFO.brandName} brings together five signature iced drinks—crafted fresh to
              order with balanced layers, clean ingredients, and unhurried café craft.
            </p>
          </div>

          <div className="story-grid">
            <div className="story-photo-wrap">
              <img
                src={lineupImg}
                alt="Complete SIP & SWIRL five-drink lineup"
                className="story-photo"
              />
            </div>

            <div className="story-pillars">
              {BRAND_PILLARS.map((pillar) => (
                <div key={pillar.num} className="pillar-card">
                  <span className="pillar-num">{pillar.num}</span>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <p className="pillar-body">{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6 — Café Business Information (Configurable Placeholders) */}
      <footer id="visit" className="visit" aria-label="Café information">
        <div className="visit-inner">
          <div className="visit-top">
            <div>
              <span className="visit-eyebrow">VISIT &amp; ORDER INFO</span>
              <h2 className="visit-head disp">{CAFE_INFO.brandName}</h2>
            </div>
            <p className="visit-note">{CAFE_INFO.orderInfo}</p>
          </div>

          <div className="visit-grid">
            <div className="visit-card">
              <div className="visit-card-head">
                <MapPin size={16} />
                <span>Location</span>
              </div>
              <p className="visit-val">{CAFE_INFO.addressPlaceholder}</p>
              <p className="visit-sub">{CAFE_INFO.cityPlaceholder}</p>
              <a href={CAFE_INFO.mapsLinkPlaceholder} className="visit-link">
                <span>Google Maps (Placeholder)</span>
                <ExternalLink size={13} />
              </a>
            </div>

            <div className="visit-card">
              <div className="visit-card-head">
                <Clock size={16} />
                <span>Opening Hours</span>
              </div>
              {CAFE_INFO.hours.map((h) => (
                <div key={h.days} className="visit-hours-row">
                  <span>{h.days}</span>
                  <span>{h.time}</span>
                </div>
              ))}
            </div>

            <div className="visit-card">
              <div className="visit-card-head">
                <Phone size={16} />
                <span>Contact</span>
              </div>
              <p className="visit-val">{CAFE_INFO.phonePlaceholder}</p>
              <p className="visit-sub visit-icon-line">
                <Mail size={13} />
                <span>{CAFE_INFO.emailPlaceholder}</span>
              </p>
              <p className="visit-sub visit-icon-line">
                <Instagram size={13} />
                <span>{CAFE_INFO.instagramPlaceholder}</span>
              </p>
            </div>
          </div>

          <div className="visit-bottom">
            <span>© {new Date().getFullYear()} {CAFE_INFO.brandName} · Demonstration Prototype</span>
            <span>All prices &amp; contact fields are configurable placeholders</span>
          </div>
        </div>
      </footer>
    </>
  );
}
