import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Paperclip, Trash2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { ConsultationEnquiry } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { ACCEPTED_IMAGE_TYPES, formatFileSize } from '../services/storageAdapter';

interface AttachedRef {
  id: string;
  file: File;
  previewUrl: string;
}

export function ContactPage() {
  const { state, submitEnquiry } = useStudio();
  const { config } = state;
  const [searchParams] = useSearchParams();

  const prefilledArtist = searchParams.get('artist') || 'No preference / Studio match';
  const prefilledRef = searchParams.get('ref') || '';

  const publishedArtists = useMemo(
    () =>
      [...state.artists]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.artists]
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredContact, setPreferredContact] = useState<'email' | 'phone' | 'instagram'>(
    'email'
  );
  const [artistPreference, setArtistPreference] = useState(prefilledArtist);
  const [serviceType, setServiceType] =
    useState<ConsultationEnquiry['serviceType']>('Custom Tattoo');
  const [ideaDescription, setIdeaDescription] = useState(
    prefilledRef ? `Interested in a custom piece inspired by "${prefilledRef}". ` : ''
  );
  const [placement, setPlacement] = useState('');
  const [approximateSize, setApproximateSize] = useState('');
  const [preferredAvailability, setPreferredAvailability] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [attachments, setAttachments] = useState<AttachedRef[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<ConsultationEnquiry | null>(null);

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const next: AttachedRef[] = [];
    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          attachments: 'Reference attachments must be JPEG, PNG, WebP, or AVIF images.',
        }));
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          attachments: `"${file.name}" exceeds the 10 MB reference limit.`,
        }));
        continue;
      }
      next.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next].slice(0, 5));
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.attachments;
        return copy;
      });
    }
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (preferredContact === 'phone' && !phone.trim()) {
      nextErrors.phone = 'Please provide a phone number if phone is your preferred contact method.';
    }
    if (!ideaDescription.trim() || ideaDescription.trim().length < 15) {
      nextErrors.ideaDescription =
        'Please describe your tattoo or piercing idea (at least 15 characters).';
    }
    if (serviceType === 'Custom Tattoo' && !placement.trim()) {
      nextErrors.placement = 'Please indicate the desired body placement.';
    }
    if (!consentGiven) {
      nextErrors.consent =
        'Please confirm consent so the studio may review and respond to your enquiry.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const record = submitEnquiry({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      preferredContact,
      artistPreference,
      serviceType,
      ideaDescription: ideaDescription.trim(),
      placement: placement.trim() || 'Not specified',
      approximateSize: approximateSize.trim() || 'Not specified',
      preferredAvailability: preferredAvailability.trim() || 'Flexible',
      referenceFileNames: attachments.map((a) => a.file.name),
      consentGiven,
    });

    attachments.forEach((a) => URL.revokeObjectURL(a.previewUrl));
    setAttachments([]);
    setSubmittedRecord(record);
  };

  return (
    <>
      <SeoHead
        title={`Contact & Consultation Enquiry — ${config.name}`}
        description={`Submit a custom tattoo or piercing consultation enquiry for ${config.name} at ${config.streetAddress}, Regina, SK, or call ${config.phoneDisplay}.`}
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="max-w-2xl space-y-3 pb-10 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Consultations &amp; Enquiries
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.04] tracking-tight">
            Contact the Studio
          </h1>
          <p className="text-base text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
            Submitting this form sends a consultation enquiry so an artist can review your idea. It does not confirm a booked appointment or guarantee specific dates.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Consultation Form */}
          <div className="lg:col-span-7">
            {submittedRecord ? (
              <div className="border border-[#D8D2C7] dark:border-[#262626] bg-white dark:bg-[#121212] p-7 sm:p-10 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-6 h-6 text-[#2D6A4F] dark:text-[#74C69D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-3xl">Enquiry Recorded (Demo Preview)</h2>
                    <p className="text-sm text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
                      Thank you, {submittedRecord.name}. Your consultation details have been validated and stored in this browser&apos;s local demonstration environment. Production launch connects this form to a secure backend with spam protection and direct studio email delivery.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#ECE7DE] dark:border-[#1E1E1E] text-sm">
                  <div>
                    <dt className="text-xs text-[#6E675D] dark:text-[#8E877C]">Service</dt>
                    <dd className="font-medium mt-0.5">{submittedRecord.serviceType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6E675D] dark:text-[#8E877C]">Artist Preference</dt>
                    <dd className="font-medium mt-0.5">{submittedRecord.artistPreference}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6E675D] dark:text-[#8E877C]">Placement</dt>
                    <dd className="font-medium mt-0.5">{submittedRecord.placement}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6E675D] dark:text-[#8E877C]">Approximate Size</dt>
                    <dd className="font-medium mt-0.5">{submittedRecord.approximateSize}</dd>
                  </div>
                </dl>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRecord(null);
                      setName('');
                      setEmail('');
                      setPhone('');
                      setIdeaDescription('');
                      setPlacement('');
                      setApproximateSize('');
                      setPreferredAvailability('');
                      setConsentGiven(false);
                    }}
                    className="px-5 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
                  >
                    Send Another Enquiry
                  </button>
                  <a
                    href={config.phoneHref}
                    className="text-sm font-medium underline underline-offset-4 text-[#5C564D] dark:text-[#A39C91]"
                  >
                    Or call {config.phoneDisplay}
                  </a>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] p-6 sm:p-9"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-name" className="block text-xs font-medium mb-2">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enq-email" className="block text-xs font-medium mb-2">
                      Email Address *
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-phone" className="block text-xs font-medium mb-2">
                      Phone Number (Optional)
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      placeholder="(306) 555-0199"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enq-contact-pref" className="block text-xs font-medium mb-2">
                      Preferred Contact Method
                    </label>
                    <select
                      id="enq-contact-pref"
                      value={preferredContact}
                      onChange={(e) =>
                        setPreferredContact(e.target.value as 'email' | 'phone' | 'instagram')
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone Call / SMS</option>
                      <option value="instagram">Instagram DM</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-service" className="block text-xs font-medium mb-2">
                      Enquiry Type
                    </label>
                    <select
                      id="enq-service"
                      value={serviceType}
                      onChange={(e) =>
                        setServiceType(e.target.value as ConsultationEnquiry['serviceType'])
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    >
                      <option value="Custom Tattoo">Custom Tattoo Consultation</option>
                      <option value="Body Piercing">Body Piercing Enquiry</option>
                      <option value="Walk-In Question">Walk-In Availability Question</option>
                      <option value="General Enquiry">General Studio Enquiry</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-artist" className="block text-xs font-medium mb-2">
                      Artist Preference
                    </label>
                    <select
                      id="enq-artist"
                      value={artistPreference}
                      onChange={(e) => setArtistPreference(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    >
                      <option value="No preference / Studio match">
                        No preference — match me by style
                      </option>
                      {publishedArtists.map((artist) => (
                        <option key={artist.id} value={artist.name}>
                          {artist.name} ({artist.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-idea" className="block text-xs font-medium mb-2">
                    Tattoo or Piercing Idea &amp; Description *
                  </label>
                  <textarea
                    id="enq-idea"
                    rows={4}
                    required
                    value={ideaDescription}
                    onChange={(e) => setIdeaDescription(e.target.value)}
                    placeholder="Describe your concept, style direction (black & grey, traditional, fine line, colour), and any key elements..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                  />
                  {errors.ideaDescription && (
                    <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                      {errors.ideaDescription}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label htmlFor="enq-placement" className="block text-xs font-medium mb-2">
                      Body Placement {serviceType === 'Custom Tattoo' ? '*' : ''}
                    </label>
                    <input
                      id="enq-placement"
                      type="text"
                      value={placement}
                      onChange={(e) => setPlacement(e.target.value)}
                      placeholder="e.g. Inner forearm"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                    {errors.placement && (
                      <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                        {errors.placement}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enq-size" className="block text-xs font-medium mb-2">
                      Approximate Size
                    </label>
                    <input
                      id="enq-size"
                      type="text"
                      value={approximateSize}
                      onChange={(e) => setApproximateSize(e.target.value)}
                      placeholder="e.g. 5 × 7 inches"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-availability" className="block text-xs font-medium mb-2">
                      General Availability
                    </label>
                    <input
                      id="enq-availability"
                      type="text"
                      value={preferredAvailability}
                      onChange={(e) => setPreferredAvailability(e.target.value)}
                      placeholder="e.g. Weekday afternoons"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626] text-[#141311] dark:text-[#F3F1EC]"
                    />
                  </div>
                </div>

                {/* Optional Reference Image Attachments */}
                <div>
                  <label htmlFor="enq-files" className="block text-xs font-medium mb-2">
                    Reference Images (Optional, up to 5 images)
                  </label>
                  <label
                    htmlFor="enq-files"
                    className="flex items-center justify-center gap-2.5 px-4 py-5 border border-dashed border-[#CFC8BC] dark:border-[#2E2E2E] bg-[#F8F6F2] dark:bg-[#0D0D0D] hover:border-[#8C6A34] dark:hover:border-[#C8A468] cursor-pointer text-xs sm:text-sm text-[#5C564D] dark:text-[#A39C91] transition-colors"
                  >
                    <Paperclip className="w-4 h-4" aria-hidden="true" />
                    <span>Select reference images (JPEG, PNG, WebP, AVIF)</span>
                    <input
                      id="enq-files"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleFileAdd}
                      className="sr-only"
                    />
                  </label>
                  {errors.attachments && (
                    <p className="mt-1.5 text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                      {errors.attachments}
                    </p>
                  )}

                  {attachments.length > 0 && (
                    <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {attachments.map((att) => (
                        <li
                          key={att.id}
                          className="flex items-center gap-3 p-2 border border-[#E2DDD4] dark:border-[#242424] bg-[#F8F6F2] dark:bg-[#0D0D0D]"
                        >
                          <img
                            src={att.previewUrl}
                            alt={att.file.name}
                            className="w-11 h-11 object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">{att.file.name}</p>
                            <p className="text-[11px] font-mono text-[#6E675D] dark:text-[#8E877C] tabular-nums">
                              {formatFileSize(att.file.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttachment(att.id)}
                            aria-label={`Remove ${att.file.name}`}
                            className="p-1.5 text-[#6E675D] hover:text-[#A4243B] dark:hover:text-[#F28482]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Consent & Honest Enquiry Disclosure */}
                <div className="pt-2 space-y-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#8C6A34]"
                    />
                    <span className="text-xs text-[#544E45] dark:text-[#A8A196] leading-relaxed">
                      I understand that submitting this form is a consultation enquiry—not a confirmed appointment—and I consent to {config.name} reviewing the details provided in order to respond.
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="text-xs text-[#A4243B] dark:text-[#F28482]" role="alert">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] hover:bg-[#8C6A34] dark:hover:bg-[#C8A468] dark:hover:text-[#0A0A0A] transition-colors"
                  >
                    Submit Consultation Enquiry
                  </button>
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">
                    Validated locally in demo mode.
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Verified Studio Details Sidebar */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] p-7 space-y-6">
              <div>
                <p className="text-xs text-[#6E675D] dark:text-[#8E877C] mb-1">Parlour Location</p>
                <p className="font-serif text-2xl">{config.name}</p>
                <address className="not-italic mt-2 text-sm text-[#4D473F] dark:text-[#B8B1A6] leading-relaxed">
                  {config.streetAddress}
                  <br />
                  {config.city}, {config.province} {config.postalCode}
                  <br />
                  {config.country}
                </address>
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#8C6A34] dark:text-[#C8A468] hover:underline underline-offset-4"
                >
                  Open Directions in Google Maps
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="pt-5 border-t border-[#ECE7DE] dark:border-[#1E1E1E] space-y-2.5 text-sm">
                <div>
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Telephone</p>
                  <a
                    href={config.phoneHref}
                    className="font-medium tabular-nums hover:text-[#8C6A34] dark:hover:text-[#C8A468]"
                  >
                    {config.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Email</p>
                  <a
                    href={`mailto:${config.email}`}
                    className="font-medium break-all hover:text-[#8C6A34] dark:hover:text-[#C8A468]"
                  >
                    {config.email}
                  </a>
                </div>
              </div>

              <div className="pt-5 border-t border-[#ECE7DE] dark:border-[#1E1E1E] space-y-2.5">
                <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">Listed Studio Hours</p>
                <dl className="space-y-1.5 text-sm">
                  {config.hours.map((h, i) => (
                    <div key={i} className="flex justify-between gap-3">
                      <dt className="text-[#5C564D] dark:text-[#A39C91]">{h.days}</dt>
                      <dd className="font-medium tabular-nums">{h.hours}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-xs text-[#6E675D] dark:text-[#8E877C] leading-relaxed pt-1">
                  {config.hoursVerificationNote}
                </p>
              </div>

              <div className="pt-5 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex items-center gap-6 text-sm">
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium hover:text-[#8C6A34] dark:hover:text-[#C8A468]"
                >
                  Instagram
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={config.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium hover:text-[#8C6A34] dark:hover:text-[#C8A468]"
                >
                  Facebook
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
