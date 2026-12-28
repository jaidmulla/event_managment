import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { submitInquiry } from '../lib/repository';
import { publicPhoneHref } from '../lib/publicContact';
import { validateInquiryForm, type InquiryValidationErrors } from '../lib/validation';
import { GlassPanel } from '../components/ui/GlassPanel';
import AnimatedContent from '../components/ui/AnimatedContent';
import FoldText from '../components/ui/FoldText';
import SlideCommit from '../components/ui/SlideCommit';
import {
  IconAlert,
  IconCheck,
} from '../components/icons/BrandIcons';
import type { InquiryRecord, InquiryType } from '../types/models';
import './ServicesPage.css';
import './ContactPage.css';

const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
];

export const ContactPage: React.FC = () => {
  const { services, events: upcoming, settings } = useData();
  const events = useMemo(() => upcoming.filter((event) => !event.isDemo), [upcoming]);
  const [searchParams] = useSearchParams();

  const initialType = ((): InquiryType => {
    const t = searchParams.get('type');
    if (t === 'service' || t === 'booking' || t === 'general') return t;
    return 'general';
  })();

  const [type, setType] = useState<InquiryType>(initialType);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);

  useEffect(() => {
    if (!submittedRecord || !window.matchMedia('(max-width: 760px)').matches) return;
    const frame = window.requestAnimationFrame(() => {
      successRef.current?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [submittedRecord]);

  // Sync URL preselection (strictly matching ONLY published services/events)
  useEffect(() => {
    const qType = searchParams.get('type');
    if (qType === 'service' || qType === 'booking' || qType === 'general') {
      setType(qType);
    }
    const qService = searchParams.get('service');
    if (qService) {
      const match = services.find((s) => s.id === qService || s.slug === qService);
      if (match) setSelectedServiceId(match.id);
    }
    const qEvent = searchParams.get('event');
    if (qEvent) {
      const match = events.find((e) => e.id === qEvent);
      if (match) {
        setSelectedEventId(match.id);
        setSelectedServiceId('');
      }
    }
  }, [searchParams, services, events]);

  const handleBookingTargetChange = (value: string) => {
    if (value.startsWith('evt:')) {
      setSelectedEventId(value.slice(4));
      setSelectedServiceId('');
    } else if (value.startsWith('svc:')) {
      setSelectedServiceId(value.slice(4));
      setSelectedEventId('');
    } else {
      setSelectedServiceId('');
      setSelectedEventId('');
    }
  };

  const bookingTargetValue = selectedEventId && events.some((event) => event.id === selectedEventId)
    ? `evt:${selectedEventId}`
    : selectedServiceId
    ? `svc:${selectedServiceId}`
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current) return;
    setSubmitError(null);

    // Honeypot anti-spam trap
    if (honeypot.trim().length > 0) {
      return;
    }

    const svc = type === 'general' ? undefined : services.find((s) => s.id === selectedServiceId);
    const evt = type === 'booking' ? events.find((ev) => ev.id === selectedEventId) : undefined;

    const payload = {
      type,
      fullName,
      phone,
      email,
      serviceId: svc?.id,
      serviceTitle: svc?.title,
      eventId: evt?.id,
      eventTitle: evt?.title,
      preferredDate: type === 'booking' ? preferredDate : undefined,
      preferredTime: type === 'booking' ? preferredTime : undefined,
      message,
    };

    const validationErrors = validateInquiryForm(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      if (window.matchMedia('(max-width: 760px)').matches) {
        const fieldIds: [keyof InquiryValidationErrors, string][] = [
          ['fullName', 'inq-name'], ['phone', 'inq-phone'], ['email', 'inq-email'],
          ['serviceId', 'inq-service'], ['eventOrService', 'inq-booking-target'],
          ['preferredDate', 'inq-date'], ['preferredTime', 'inq-time'], ['message', 'inq-message'],
        ];
        const invalid = fieldIds.find(([key]) => validationErrors[key]);
        if (invalid) window.requestAnimationFrame(() => {
          const field = document.getElementById(invalid[1]);
          field?.scrollIntoView({ block: 'center' });
          field?.focus({ preventScroll: true });
        });
      }
      return;
    }

    try {
      submitLock.current = true;
      setSubmitting(true);
      const saved = await submitInquiry(payload, settings.notificationEmail);
      setSubmittedRecord(saved);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit your inquiry right now. Please try again.'
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRecord(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setPreferredDate('');
    setPreferredTime('');
    setMessage('');
    setErrors({});
    setSubmitError(null);
  };

  return (
    <>
      <section className="page-hero aurora-canvas contact-page-hero" style={{ paddingBottom: '2rem' }}>
        <div className="aurora-orb aurora-orb--peach" aria-hidden="true" />
        <div className="aurora-orb aurora-orb--ice" aria-hidden="true" />
        <div className="aurora-orb aurora-orb--lavender" aria-hidden="true" />

        <div className="container container--wide">
          <AnimatedContent className="page-hero__inner" trigger="mount" distance={30} stagger={0.08}>
            <span className="eyebrow">
              <img className="eyebrow-icon contact-badge-icon" src="/communication.png" alt="" width={24} height={24} decoding="async" />
              Unified Inquiry Destination
            </span>
            <h1 className="page-hero__title"><FoldText text={"Let's connect"} trigger="mount" /></h1>
            <p className="section-lead">
              Submit a general inquiry, request details for a published service, or send a preferred
              appointment date. A successful submission displays a reference ID; preferred booking
              dates and times remain requests until availability is confirmed.
            </p>
          </AnimatedContent>
        </div>
      </section>

      <section className="section contact-page-section" style={{ paddingTop: '1.5rem' }}>
        <div className="container container--wide">
          <div className="contact-grid">
            {/* Frosted White Smart Inquiry Form */}
            <AnimatedContent className="contact-form-column" direction="horizontal" distance={38} duration={0.8} delay={0.08}>
              <GlassPanel variant="strong" radius="xl" gradientBorder className="inquiry-card">
                {submittedRecord ? (
                  <div ref={successRef} className="inquiry-success" role="status" aria-live="polite">
                    <div className="success-badge-circle">
                      <IconCheck size={32} />
                    </div>
                    <h2 style={{ fontSize: '1.65rem' }}><FoldText text={submittedRecord.type === 'booking'
                        ? 'Appointment request received'
                        : 'Inquiry submitted'} trigger="mount" /></h2>
                    <p className="section-lead" style={{ maxWidth: '46ch' }}>
                      Thank you, <strong>{submittedRecord.fullName}</strong>. Your request has been
                      saved securely for follow-up by the Trance Events and Management team.
                    </p>
                    {submittedRecord.emailStatus !== 'sent' && (
                        <p className="field__hint">Your request is saved, but email notification is not yet confirmed. Please retain your reference ID and call us if urgent.</p>
                      )}
                      <div className="success-ref">
                      <span>Reference:</span>
                      <span style={{ color: 'var(--brand-accessible)' }}>
                        {submittedRecord.referenceId}
                      </span>
                    </div>
                    {submittedRecord.type === 'booking' && (
                      <p className="field__hint" style={{ maxWidth: '46ch' }}>
                        Note: Your preferred date ({submittedRecord.preferredDate}) and time (
                        {submittedRecord.preferredTime}) are a request, not a confirmed reservation.
                        Our team will confirm availability separately.
                      </p>
                    )}
                    <SlideCommit
                      type="button"
                      onClick={resetForm}
                      label="Submit Another Inquiry"
                      accessibleLabel="Start a new inquiry"
                    />
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="contact-form-heading" style={{ marginBottom: '1.35rem' }}>
                      <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}><FoldText text={"Send an inquiry"} /></h2>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        Choose your inquiry type below — the relevant fields update automatically.
                      </p>
                    </div>

                    {/* Glass Inquiry Type Selector */}
                    <div
                      className="inquiry-type-selector"
                      role="tablist"
                      aria-label="Inquiry type"
                      style={{ marginBottom: '1.35rem' }}
                    >
                      {(
                        [
                          { id: 'general', label: 'General' },
                          { id: 'service', label: 'Service' },
                          { id: 'booking', label: 'Booking / Appt.' },
                        ] as { id: InquiryType; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="tab"
                          aria-selected={type === opt.id}
                          id={`inquiry-tab-${opt.id}`}
                          aria-controls="inquiry-fields"
                          className={`type-pill ${type === opt.id ? 'is-active' : ''}`}
                          onClick={() => {
                            setType(opt.id);
                            setErrors({});
                          }}
                        >
                          <img
                            className={`contact-tab-icon${opt.id === 'general' ? ' contact-tab-icon--communication' : ''}`}
                            src={opt.id === 'booking' ? '/Event%20Calendar.png' : opt.id === 'service' ? '/What%20We%20Do.png' : '/communication.png'}
                            alt="" width={18} height={18} decoding="async"
                          />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Anti-spam honeypot field (hidden from users & screen readers) */}
                    <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                      <label htmlFor="website-field">Website</label>
                      <input
                        id="website-field"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="conditional-fields" id="inquiry-fields" role="tabpanel" aria-labelledby={`inquiry-tab-${type}`} key={type}>
                      <div className="form-grid-2">
                        <div className="field">
                          <label className="field__label" htmlFor="inq-name">
                            Full name<span className="field__required">*</span>
                          </label>
                          <input
                            id="inq-name"
                            autoComplete="name"
                            aria-invalid={Boolean(errors.fullName)}
                            type="text"
                            className={`field__control ${errors.fullName ? 'field__control--error' : ''}`}
                            placeholder="Your full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
                          {errors.fullName && <span className="field__error">{errors.fullName}</span>}
                        </div>

                        <div className="field">
                          <label className="field__label" htmlFor="inq-phone">
                            Phone<span className="field__required">*</span>
                          </label>
                          <input
                            id="inq-phone"
                            autoComplete="tel"
                            inputMode="tel"
                            aria-invalid={Boolean(errors.phone)}
                            type="tel"
                            className={`field__control ${errors.phone ? 'field__control--error' : ''}`}
                            placeholder="Your phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                          {errors.phone && <span className="field__error">{errors.phone}</span>}
                        </div>
                      </div>

                      <div className="field">
                        <label className="field__label" htmlFor="inq-email">
                          Email address<span className="field__required">*</span>
                        </label>
                        <input
                          id="inq-email"
                          autoComplete="email"
                          inputMode="email"
                          aria-invalid={Boolean(errors.email)}
                          type="email"
                          className={`field__control ${errors.email ? 'field__control--error' : ''}`}
                          placeholder="you@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        {errors.email && <span className="field__error">{errors.email}</span>}
                      </div>

                      {type === 'service' && (
                        <div className="field">
                          <label className="field__label" htmlFor="inq-service">
                            Published service<span className="field__required">*</span>
                          </label>
                          <select
                            id="inq-service"
                            className={`field__control ${errors.serviceId ? 'field__control--error' : ''}`}
                            value={selectedServiceId}
                            onChange={(e) => setSelectedServiceId(e.target.value)}
                          >
                            <option value="">Select a published service…</option>
                            {services.map((svc) => (
                              <option key={svc.id} value={svc.id}>
                                {svc.title}
                              </option>
                            ))}
                          </select>
                          {errors.serviceId && <span className="field__error">{errors.serviceId}</span>}
                        </div>
                      )}

                      {type === 'booking' && (
                        <>
                          <div className="field">
                            <label className="field__label" htmlFor="inq-booking-target">
                              Service or upcoming event<span className="field__required">*</span>
                            </label>
                            <select
                              id="inq-booking-target"
                              className={`field__control ${errors.eventOrService ? 'field__control--error' : ''}`}
                              value={bookingTargetValue}
                              onChange={(e) => handleBookingTargetChange(e.target.value)}
                            >
                              <option value="">Select a service or event…</option>
                              <optgroup label="Published Services">
                                {services.map((svc) => (
                                  <option key={svc.id} value={`svc:${svc.id}`}>
                                    {svc.title}
                                  </option>
                                ))}
                              </optgroup>
                              {events.length > 0 && (
                                <optgroup label="Upcoming Events">
                                  {events.map((evt) => (
                                    <option key={evt.id} value={`evt:${evt.id}`}>
                                      {evt.title} ({evt.eventDate})
                                    </option>
                                  ))}
                                </optgroup>
                              )}
                            </select>
                            {errors.eventOrService && (
                              <span className="field__error">{errors.eventOrService}</span>
                            )}
                          </div>

                          <div className="form-grid-2">
                            <div className="field">
                              <label className="field__label" htmlFor="inq-date">
                                Preferred date<span className="field__required">*</span>
                              </label>
                              <input
                                id="inq-date"
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                className={`field__control ${errors.preferredDate ? 'field__control--error' : ''}`}
                                value={preferredDate}
                                onChange={(e) => setPreferredDate(e.target.value)}
                              />
                              {errors.preferredDate && (
                                <span className="field__error">{errors.preferredDate}</span>
                              )}
                            </div>

                            <div className="field">
                              <label className="field__label" htmlFor="inq-time">
                                Preferred time<span className="field__required">*</span>
                              </label>
                              <select
                                id="inq-time"
                                className={`field__control ${errors.preferredTime ? 'field__control--error' : ''}`}
                                value={preferredTime}
                                onChange={(e) => setPreferredTime(e.target.value)}
                              >
                                <option value="">Select preferred time…</option>
                                {TIME_SLOTS.map((slot) => (
                                  <option key={slot} value={slot}>
                                    {slot}
                                  </option>
                                ))}
                              </select>
                              {errors.preferredTime && (
                                <span className="field__error">{errors.preferredTime}</span>
                              )}
                            </div>
                          </div>

                          <div className="booking-rule-note">
                            <IconAlert size={17} />
                            <span>
                              A preferred date and time is a request, not a confirmed reservation.
                              Our team reviews availability and confirms separately.
                            </span>
                          </div>
                        </>
                      )}

                      <div className="field">
                        <label className="field__label" htmlFor="inq-message">
                          {type === 'general' ? 'Message' : 'Requirements / details'}
                          <span className="field__required">*</span>
                        </label>
                        <textarea
                          id="inq-message"
                          className={`field__control field__textarea ${errors.message ? 'field__control--error' : ''}`}
                          placeholder="Share your objectives, estimated guest count, or questions…"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                        />
                        {errors.message && <span className="field__error">{errors.message}</span>}
                      </div>

                      {submitError && (
                        <div className="booking-rule-note" role="alert" style={{ background: '#FEF2F2', borderColor: '#FECACA', color: '#B91C1C' }}>
                          <IconAlert size={17} />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <div className="contact-form-actions" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, paddingTop: 4 }}>
                        <SlideCommit
                          type="submit"
                          disabled={submitting}
                          inquiryIcon={type !== 'booking'}
                          label={submitting ? 'Submitting…' : type === 'booking' ? 'Request Appointment' : 'Submit Inquiry'}
                          accessibleLabel={
                            submitting
                              ? 'Submitting inquiry'
                              : type === 'booking'
                              ? 'Request Appointment'
                              : type === 'service'
                              ? 'Submit Inquiry for selected service'
                              : 'Submit Inquiry for general request'
                          }
                        />
                        <span className="field__hint">
                          Required fields marked *. A successful save displays a reference ID. Booking
                          requests are not confirmed until availability is checked separately.
                        </span>
                      </div>
                    </div>
                  </form>
                )}
              </GlassPanel>
            </AnimatedContent>

            {/* Floating Contact Information Panel */}
            <AnimatedContent className="contact-info-column" direction="horizontal" reverse distance={38} duration={0.8}>
              <GlassPanel radius="xl" className="contact-info-panel">
                <div>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}><FoldText text={"Contact Information"} /></h2>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Reach our team directly or visit us by appointment.
                  </p>
                </div>

                <div className="contact-details-list">
                  <div className="contact-detail-row">
                    <span className="icon-chip icon-chip--sm">
                      <img className="contact-detail-icon" src="/phone.png" alt="" width={28} height={28} decoding="async" />
                    </span>
                    <div>
                      <div className="contact-detail-row__label">Phone</div>
                      <div className="contact-detail-row__value">{publicPhoneHref(settings.phone) ? <a href={publicPhoneHref(settings.phone)} aria-label={`Call ${settings.companyName} at ${settings.phone}`}>{settings.phone}</a> : settings.phone}</div>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <span className="icon-chip icon-chip--sm">
                      <img className="contact-detail-icon" src="/gmail.png" alt="" width={28} height={28} decoding="async" />
                    </span>
                    <div>
                      <div className="contact-detail-row__label">Email</div>
                      <div className="contact-detail-row__value"><a href={`mailto:${settings.email}`} aria-label={`Email ${settings.companyName} at ${settings.email}`}>{settings.email}</a></div>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <span className="icon-chip icon-chip--sm">
                      <img className="contact-detail-icon contact-detail-icon--location" src="/Location.png" alt="" width={28} height={28} decoding="async" />
                    </span>
                    <div>
                      <div className="contact-detail-row__label">Address</div>
                      <div className="contact-detail-row__value">{settings.address}</div>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <span className="icon-chip icon-chip--sm">
                      <img className="contact-detail-icon" src="/Time.png" alt="" width={28} height={28} decoding="async" />
                    </span>
                    <div>
                      <div className="contact-detail-row__label">Hours</div>
                      <div className="contact-detail-row__value">{settings.businessHours}</div>
                    </div>
                  </div>
                </div>

                <div className="contact-map-box">
                  {settings.mapEmbedUrl ? (
                    <iframe
                      title="Trance Events and Management location map"
                      src={settings.mapEmbedUrl}
                      width="100%"
                      height="100%"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  ) : (
                    <div className="contact-map-placeholder">
                      <span className="icon-chip icon-chip--sm">
                        <img className="contact-detail-icon contact-detail-icon--location" src="/Location.png" alt="" width={28} height={28} decoding="async" />
                      </span>
                      <strong style={{ color: 'var(--brand-dark)' }}>Map Location</strong>
                      <span>
                        Configure the approved Google Maps embed URL inside Admin Settings to display
                        the interactive map here.
                      </span>
                    </div>
                  )}
                </div>
              </GlassPanel>
            </AnimatedContent>
          </div>
        </div>
      </section>
    </>
  );
};
