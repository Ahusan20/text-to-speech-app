import { useState } from 'react';
import { LoaderCircle, Send } from 'lucide-react';
import { sendContactMessage } from '../services/api.js';

const contactEmail = 'shajithahusan8@gmail.com';
const emptyForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);
  const [isSending, setIsSending] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setNotice(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      setNotice({
        type: 'error',
        message: 'Please complete every field and enter a valid email address.',
      });
      return;
    }

    const message = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };
    if (Object.values(message).some((value) => !value)) {
      setNotice({
        type: 'error',
        message: 'Please complete every field and enter a valid email address.',
      });
      return;
    }

    setIsSending(true);
    setNotice(null);
    try {
      const result = await sendContactMessage(message);
      setForm(emptyForm);
      setNotice({ type: 'success', message: result.message });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '';
      setNotice({
        type: 'error',
        message: error instanceof TypeError
          ? 'We could not reach the contact service. Please try again later.'
          : errorMessage || 'Your message could not be sent. Please try again later.',
      });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="workspace info-page contact-page" aria-labelledby="contact-title">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h1 id="contact-title">Get in Touch</h1>
          <p className="page-description">
            Have a question or some feedback? We would love to hear from you.
          </p>
          <a className="contact-address" href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>
      </div>

      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <div className="contact-form-row">
          <label className="contact-field" htmlFor="contact-name">
            Name
            <input
              id="contact-name"
              name="name"
              type="text"
              value={form.name}
              onChange={updateField}
              autoComplete="name"
              maxLength={100}
              required
            />
          </label>
          <label className="contact-field" htmlFor="contact-email">
            Email
            <input
              id="contact-email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
        </div>
        <label className="contact-field" htmlFor="contact-subject">
          Subject
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={updateField}
            maxLength={160}
            required
          />
        </label>
        <label className="contact-field" htmlFor="contact-message">
          Message
          <textarea
            id="contact-message"
            name="message"
            value={form.message}
            onChange={updateField}
            rows={6}
            maxLength={5000}
            required
          />
        </label>

        {notice && (
          <p className={`contact-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            {notice.message}
          </p>
        )}

        <button className="contact-submit" type="submit" disabled={isSending}>
          {isSending ? <LoaderCircle className="contact-spinner" size={16} /> : <Send size={15} />}
          {isSending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
