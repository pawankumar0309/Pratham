import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  Lock,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CmsClient,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  type ProductItem,
  type SiteSettings,
} from '../services/CmsClient';
import { PrathamLogo } from '../components/PrathamLogo';

interface HomePageProps {
  readonly onOpenAdmin: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenAdmin }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productInterest, setProductInterest] = useState('PrathamDocs');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    void CmsClient.getPublicCms(false).then((data) => {
      setSettings(data.settings);
      setProducts(data.products);
    });
  }, []);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSent(false);
    setSubmitting(true);
    const ok = await CmsClient.submitEnquiry({ name, phone, email, productInterest, message });
    setSubmitting(false);
    if (!ok) {
      setFormError('Could not submit enquiry. Please check fields and try again.');
      return;
    }
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-slate-900">
      {/* Header matching PrathamDocs Saffron-Ivory Theme */}
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <PrathamLogo size={40} />
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900">
                {settings.brand_name}
              </p>
              <p className="text-[11px] font-semibold text-orange-700">
                100% Free • Privacy-First • For India
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero Data Sold
            </span>
            <a
              href="#products"
              className="rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-orange-700"
            >
              Explore Products
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:py-12">
        {/* Hero Section */}
        <section className="rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 shadow-xs sm:p-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            {settings.mission_badge}
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            {settings.hero_title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {settings.hero_subtitle}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://prathamdocs.srdigitalsolution.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-700"
            >
              <span>Launch PrathamDocs</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-5 py-3 text-sm font-bold text-orange-800 transition hover:bg-orange-50"
            >
              <span>Request a Free Tool / Contact</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* Core Pratham Values */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-2.5 text-sm font-extrabold text-slate-900">100% Privacy-First</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              All Pratham tools run directly inside your browser — your personal files stay on your device.
            </p>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs">
            <HeartHandshake className="h-6 w-6 text-orange-600" />
            <h2 className="mt-2.5 text-sm font-extrabold text-slate-900">Lifetime Free &amp; Open</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Built for students, cyber cafes, and citizens across India — no subscriptions or hidden locks.
            </p>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs">
            <Lock className="h-6 w-6 text-amber-600" />
            <h2 className="mt-2.5 text-sm font-extrabold text-slate-900">Dynamic Pratham Hub</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every new Pratham utility and service is published dynamically from our central CMS.
            </p>
          </div>
        </section>

        {/* Dynamic Products Showcase */}
        <section id="products" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Pratham Products &amp; Live Tools</h2>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">
                Click any live product below to open it directly.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            {products.map((product) => (
              <div
                key={product.slug}
                className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs transition hover:border-orange-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                      {product.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        product.status === 'LIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {product.status === 'LIVE' ? 'LIVE' : 'COMING SOON'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">{product.name}</h3>
                  <p className="text-xs font-bold text-orange-700">{product.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{product.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-orange-50">
                  {product.status === 'LIVE' ? (
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 hover:text-orange-700"
                    >
                      <span>Open {product.name}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">Launching Soon</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Open Feedback & Enquiry Form */}
        <section
          id="enquiry"
          className="grid gap-6 rounded-3xl border border-orange-200 bg-white p-6 shadow-xs sm:grid-cols-5 sm:p-8"
        >
          <div className="space-y-3 sm:col-span-2">
            <h2 className="text-xl font-black text-slate-900">
              Suggest a Free Tool or Contact Us
            </h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Want a new free tool under the Pratham initiative or need help with PrathamDocs? Send us a message anytime.
            </p>
            <div className="space-y-2 pt-2 text-xs font-bold text-slate-700">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-orange-600" />
                <span>{settings.contact_phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-orange-600" />
                <span>{settings.contact_email}</span>
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleEnquirySubmit(e)} className="space-y-3 sm:col-span-3">
            {sent && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Thank you! Your message has been saved.</span>
              </div>
            )}
            {formError && <p className="text-xs font-bold text-red-600">{formError}</p>}

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-orange-500 focus:outline-none"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp *"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (Optional)"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-orange-500 focus:outline-none"
              />
              <select
                value={productInterest}
                onChange={(e) => setProductInterest(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-orange-500 focus:outline-none"
              >
                <option value="PrathamDocs">PrathamDocs</option>
                <option value="New Tool Suggestion">New Free Tool Suggestion</option>
                <option value="General Enquiry">General Enquiry</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message or tool idea... *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-orange-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
            </button>
          </form>
        </section>
      </main>

      <footer className="border-t border-orange-100 bg-white px-4 py-5 text-center text-xs text-slate-500">
        <p>{settings.footer_note}</p>
        <p className="mt-1 font-medium text-slate-600">
          © {new Date().getFullYear()} SR Digital Solution • MSME (Udyam): UDYAM-MP-10-0195090 • Made in India
        </p>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="mt-1.5 cursor-pointer text-[11px] font-bold text-slate-400 hover:text-orange-600"
        >
          Admin CMS
        </button>
      </footer>
    </div>
  );
};
