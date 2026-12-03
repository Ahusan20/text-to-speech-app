import { ArrowUpRight, Mail } from 'lucide-react';

const contactEmail = 'shajithahusan8@gmail.com';

export default function ContactPage() {
  return (
    <section className="workspace info-page contact-page" aria-labelledby="contact-title">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h1 id="contact-title">Get in touch.</h1>
          <p className="page-description">
            Questions, feedback, or ideas for Vox Studio? Send an email.
          </p>
        </div>
      </div>

      <div className="info-panel contact-panel">
        <span className="info-feature-icon"><Mail size={20} /></span>
        <h2>Contact us</h2>
        <p>Use the link below to open a message in your default email app.</p>
        <a
          className="contact-email"
          href={`mailto:${contactEmail}?subject=${encodeURIComponent('Vox Studio inquiry')}`}
        >
          <span>{contactEmail}</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
