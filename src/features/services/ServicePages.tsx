import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Upload } from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { formatBDT } from '@/domain/pricing/money';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export function PreOrderPage() {
  usePageMeta({ title: 'Pre-Order Sourcing Request | NOVA Circuit' });
  const submitInquiry = useStore((s) => s.submitInquiry);
  const [productName, setProductName] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [consent, setConsent] = useState(false);
  const [createdId, setCreatedId] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setFileError('Only image files are allowed for pre-order preview.');
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setFileError('File exceeds 5 MB limit.');
      return;
    }
    setFileName(`${f.name} (${Math.round(f.size / 1024)} KB — local preview only)`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || fileError) return;
    const inq = submitInquiry('preorder', { productName, name, phone, email, subject, notes, fileName });
    setCreatedId(inq.id);
  };

  return (
    <div className="nc-container pb-12 max-w-2xl">
      <Breadcrumbs items={[{ label: 'Pre-Order' }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold">Pre-Order Sourcing Request (Demo)</h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Request an upcoming or custom-configuration device. Creates a local demo inquiry ID without placing a binding charge.
          </p>
        </div>

        {createdId ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-5 h-5" /> Local Request Recorded: <span className="font-mono">{createdId}</span>
            </div>
            <p className="text-xs text-emerald-900">Your demo pre-order inquiry was saved locally. No external submission occurred.</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => { setCreatedId(''); setProductName(''); }} className="rounded-lg bg-[#111111] text-white text-xs font-bold px-4 py-2 cursor-pointer">
                Submit Another
              </button>
              <Link to="/" className="rounded-lg bg-white border border-[var(--border-subtle)] text-xs font-bold px-4 py-2">
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <label className="block font-semibold space-y-1">
              Product Name or Model URL *
              <input type="text" required value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Helio Forge 16 Ultra 32GB" className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm" />
            </label>

            <label className="block font-semibold space-y-1">
              Optional Reference Image (Max 5 MB, local only)
              <div className="flex items-center gap-3 rounded-[10px] border border-dashed border-[var(--border-warm)] bg-[var(--bg-warm-tint)] p-3">
                <Upload className="w-4 h-4 text-[var(--accent-bronze)]" />
                <input type="file" accept="image/*" onChange={handleFile} className="text-xs" />
              </div>
              {fileName ? <p className="text-[11px] text-[var(--badge-stock-bg)]">{fileName}</p> : null}
              {fileError ? <p className="text-[11px] text-red-600">{fileError}</p> : null}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block font-semibold space-y-1">
                Your Name *
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
              </label>
              <label className="block font-semibold space-y-1">
                Fictional Phone *
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
              </label>
              <label className="block font-semibold space-y-1">
                Demo Email *
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
              </label>
              <label className="block font-semibold space-y-1">
                Subject *
                <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
              </label>
            </div>

            <label className="block font-semibold space-y-1">
              Configuration Notes
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-[10px] border border-[var(--border-subtle)] p-3" />
            </label>

            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[var(--accent-bronze)]" />
              <span>
                I agree to the sample <Link to="/pre-order-policy" className="underline text-[var(--accent-bronze)]">Pre-Order Policy</Link> (local simulation).
              </span>
            </label>

            <div className="flex items-center gap-3">
              <button type="submit" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-3 cursor-pointer">
                Submit Demo Request
              </button>
              <Link to="/" className="text-xs font-semibold text-[var(--text-secondary)] hover:underline">
                Back to Home
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function TradeInPage() {
  usePageMeta({ title: 'Demo Trade-In Estimator | NOVA Circuit' });
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const submitInquiry = useStore((s) => s.submitInquiry);

  const [deviceModel, setDeviceModel] = useState('Nova Circuit Aster 15 Pro');
  const [screenOk, setScreenOk] = useState(true);
  const [batteryOk, setBatteryOk] = useState(true);
  const [boxIncluded, setBoxIncluded] = useState(true);
  const [requestId, setRequestId] = useState('');

  if (!sessionCustomerId) {
    return (
      <div className="nc-container py-12 max-w-xl text-center">
        <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-8 space-y-4">
          <h1 className="text-2xl font-extrabold">Sign In Required for Demo Trade-In</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Matches the verified authentication gate on the reference storefront. Sign in with any fictional demo profile to estimate your trade-in value.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/auth/login?redirect=/trade-in" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-2.5">
              Demo Sign In
            </Link>
            <Link to="/auth/registration" className="rounded-[10px] bg-[var(--accent-sand)] text-[#111111] text-sm font-bold px-6 py-2.5">
              Register Demo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const baseValues: Record<string, number> = {
    'Nova Circuit Aster 15 Pro': 6200000,
    'Orbit Slate 10 Pro': 1850000,
    'Helio Forge 13 Ultrabook': 5400000,
    'Lumen Pulse Watch Gen 2': 450000,
  };
  let estimate = baseValues[deviceModel] ?? 3000000;
  if (!screenOk) estimate = Math.round(estimate * 0.65);
  if (!batteryOk) estimate = Math.round(estimate * 0.85);
  if (!boxIncluded) estimate = Math.round(estimate * 0.94);

  const handleLock = () => {
    const inq = submitInquiry('trade-in', { deviceModel, screenOk, batteryOk, boxIncluded, estimatePaisa: estimate });
    setRequestId(inq.id);
  };

  return (
    <div className="nc-container pb-12 max-w-2xl">
      <Breadcrumbs items={[{ label: 'Trade-In' }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-extrabold">Demo Device Trade-In Estimator</h1>
        <label className="block text-xs font-semibold space-y-1">
          Select Fictional Device Model
          <select value={deviceModel} onChange={(e) => setDeviceModel(e.target.value)} className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3 bg-white text-sm">
            {Object.keys(baseValues).map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={screenOk} onChange={(e) => setScreenOk(e.target.checked)} className="accent-[var(--accent-bronze)]" />
            <span>Display has no cracks or burn-in</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={batteryOk} onChange={(e) => setBatteryOk(e.target.checked)} className="accent-[var(--accent-bronze)]" />
            <span>Battery health above 85%</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={boxIncluded} onChange={(e) => setBoxIncluded(e.target.checked)} className="accent-[var(--accent-bronze)]" />
            <span>Original box &amp; charger included</span>
          </label>
        </div>

        <div className="rounded-[16px] bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[var(--accent-bronze)]">Simulated Trade-In Estimate</div>
            <div className="text-2xl font-extrabold text-[var(--accent-price-gold)] tabular-nums">{formatBDT(estimate)}</div>
          </div>
          <button type="button" onClick={handleLock} className="rounded-[10px] bg-[#111111] text-white text-xs font-bold px-5 py-3 cursor-pointer">
            Save Demo Request
          </button>
        </div>
        {requestId ? (
          <p className="text-xs font-bold text-[var(--badge-stock-bg)]" role="status">
            Saved local trade-in request {requestId}.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function SupportPage() {
  usePageMeta({ title: 'Support & Contact | NOVA Circuit' });
  const submitInquiry = useStore((s) => s.submitInquiry);
  const branches = catalogRepo.getBranches();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inq = submitInquiry('support', { name, email, product, message });
    setTicketId(inq.id);
    setMessage('');
  };

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Support' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">Customer Support &amp; Branches</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-6 rounded-[20px] bg-white border border-[var(--border-card)] p-6 space-y-4 text-xs">
          <h2 className="text-lg font-bold">Open a Local Demo Ticket</h2>
          <input type="text" required placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
          <input type="email" required placeholder="Demo Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
          <input type="text" placeholder="Related Product (optional)" value={product} onChange={(e) => setProduct(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
          <textarea required rows={4} placeholder="Describe how we can help..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-[10px] border border-[var(--border-subtle)] p-3" />
          <button type="submit" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-2.5 cursor-pointer">
            Submit Ticket
          </button>
          {ticketId ? (
            <p className="text-xs font-bold text-[var(--badge-stock-bg)]" role="status">
              Demo ticket created locally: {ticketId}
            </p>
          ) : null}
        </form>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {branches.map((br) => (
            <div key={br.id} className="rounded-[16px] bg-white border border-[var(--border-card)] p-4 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--accent-bronze)]">
                <MapPin className="w-4 h-4 shrink-0" /> {br.city}
              </div>
              <div className="font-bold">{br.name}</div>
              <p className="text-[var(--text-secondary)]">{br.address}</p>
              <p className="text-[var(--text-muted)]">{br.hours}</p>
              <p className="font-mono">{br.phone}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CorporatePage() {
  usePageMeta({ title: 'Corporate & B2B Solutions | NOVA Circuit' });
  const submitInquiry = useStore((s) => s.submitInquiry);
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [meetingDate, setMeetingDate] = useState('2026-12-10');
  const [leadId, setLeadId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inq = submitInquiry('corporate', { company, contact, email, meetingDate });
    setLeadId(inq.id);
  };

  return (
    <div className="nc-container pb-12 max-w-2xl">
      <Breadcrumbs items={[{ label: 'Corporate' }]} />
      <form onSubmit={handleSubmit} className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-4 text-xs">
        <h1 className="text-2xl font-extrabold">Corporate &amp; Bulk Procurement (Demo)</h1>
        <p className="text-[var(--text-secondary)]">Schedule a simulated B2B hardware consultation for enterprise laptops, monitors, and accessories.</p>
        <input type="text" required placeholder="Fictional Company Name" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" required placeholder="Contact Person" value={contact} onChange={(e) => setContact(e.target.value)} className="h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
          <input type="email" required placeholder="Work Demo Email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
        </div>
        <label className="block font-semibold space-y-1">
          Preferred Meeting Date
          <input type="date" required value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
        </label>
        <button type="submit" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-3 cursor-pointer">
          Request B2B Consultation
        </button>
        {leadId ? <p className="text-xs font-bold text-[var(--badge-stock-bg)]" role="status">Corporate lead logged locally: {leadId}</p> : null}
      </form>
    </div>
  );
}

export function FeedbackPage() {
  usePageMeta({ title: 'Send Feedback | NOVA Circuit' });
  const submitInquiry = useStore((s) => s.submitInquiry);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState('');
  const [fileErr, setFileErr] = useState('');
  const [feedbackId, setFeedbackId] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileErr('');
    const f = e.target.files?.[0];
    if (!f) return;
    const validType = f.type.startsWith('image/') || f.type === 'application/pdf';
    if (!validType) {
      setFileErr('Only image or PDF attachments are accepted.');
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setFileErr('Attachment exceeds 5 MB maximum size.');
      return;
    }
    setAttachment(`${f.name} (${Math.round(f.size / 1024)} KB)`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fileErr) return;
    const inq = submitInquiry('feedback', { name, subject, description, attachment });
    setFeedbackId(inq.id);
    setDescription('');
  };

  return (
    <div className="nc-container pb-12 max-w-2xl">
      <Breadcrumbs items={[{ label: 'Feedback' }]} />
      <form onSubmit={handleSubmit} className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-4 text-xs">
        <h1 className="text-2xl font-extrabold">Send Your Feedback (Demo)</h1>
        <input type="text" required placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
        <input type="text" required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3" />
        <textarea required rows={4} placeholder="Share your experience or suggestion..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-[10px] border border-[var(--border-subtle)] p-3" />
        <label className="block font-semibold space-y-1">
          Optional Attachment (Image or PDF, up to 5 MB — local validation only)
          <input type="file" accept="image/*,application/pdf" onChange={handleFile} className="block w-full text-xs mt-1" />
          {attachment ? <span className="text-[11px] text-[var(--badge-stock-bg)]">Selected: {attachment}</span> : null}
          {fileErr ? <span className="text-[11px] text-red-600">{fileErr}</span> : null}
        </label>
        <button type="submit" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-3 cursor-pointer">
          Submit Feedback
        </button>
        {feedbackId ? <p className="text-xs font-bold text-[var(--badge-stock-bg)]" role="status">Feedback saved locally: {feedbackId}</p> : null}
      </form>
    </div>
  );
}

export function StoresPage() {
  usePageMeta({ title: 'Store Locations | NOVA Circuit' });
  const [cityFilter, setCityFilter] = useState('All');
  const branches = catalogRepo.getBranches();
  const cities = ['All', ...Array.from(new Set(branches.map((b) => b.city)))];
  const visible = cityFilter === 'All' ? branches : branches.filter((b) => b.city === cityFilter);

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Store Locations' }]} />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Fictional NOVA Circuit Hubs</h1>
        <div className="flex flex-wrap gap-1.5">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                cityFilter === c ? 'bg-[var(--accent-bronze)] text-white' : 'bg-[var(--bg-surface-muted)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((br) => (
          <div key={br.id} className="rounded-[18px] bg-white border border-[var(--border-card)] p-5 space-y-2 text-xs">
            <div className="text-xs font-bold uppercase text-[var(--accent-bronze)]">{br.city}</div>
            <h2 className="text-base font-extrabold">{br.name}</h2>
            <p className="text-[var(--text-secondary)]">{br.address}</p>
            <p className="text-[var(--text-muted)]">{br.hours}</p>
            <p className="font-mono font-semibold">{br.phone}</p>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {br.services.map((s) => (
                <span key={s} className="rounded-full bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] px-2.5 py-0.5 text-[11px] font-semibold">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
