import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Inbox,
  Layers,
  Lock,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  CmsClient,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  type EnquiryItem,
  type ProductItem,
  type SiteSettings,
} from '../services/CmsClient';

interface AdminCmsPageProps {
  readonly onBackHome: () => void;
}

type Tab = 'products' | 'settings' | 'enquiries';

function isLocalhost(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );
}

export const AdminCmsPage: React.FC<AdminCmsPageProps> = ({ onBackHome }) => {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [tab, setTab] = useState<Tab>('products');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [newProduct, setNewProduct] = useState<ProductItem>({
    slug: '',
    name: '',
    tagline: '',
    description: '',
    url: 'https://prathamdocs.srdigitalsolution.in',
    category: 'PDF & Document Tools',
    status: 'LIVE',
    sort_order: 5,
    is_visible: 1,
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAll = async (authToken: string) => {
    const [cms, enq] = await Promise.all([
      CmsClient.getPublicCms(true),
      CmsClient.listEnquiries(authToken),
    ]);
    setSettings(cms.settings);
    setProducts(cms.products);
    setEnquiries(enq);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username: username.trim(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setErrorMsg(data.error ?? 'Invalid credentials.');
        return;
      }
      setToken(data.token);
      setPassword('');
      await loadAll(data.token);
    } catch {
      setErrorMsg('Auth service unavailable.');
    }
  };

  const handleLocalPreview = async () => {
    if (!isLocalhost()) return;
    setToken('local-preview-token');
    await loadAll('local-preview-token');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setStatusMsg(null);
    const ok = await CmsClient.saveSettings(token, settings);
    if (ok) setStatusMsg('Site settings saved dynamically!');
    else setErrorMsg('Failed to save settings.');
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setStatusMsg(null);
    const ok = await CmsClient.upsertProduct(token, newProduct);
    if (ok) {
      setStatusMsg('Product added dynamically!');
      setNewProduct({
        slug: '',
        name: '',
        tagline: '',
        description: '',
        url: 'https://prathamdocs.srdigitalsolution.in',
        category: 'PDF & Document Tools',
        status: 'LIVE',
        sort_order: products.length + 1,
        is_visible: 1,
      });
      await loadAll(token);
    }
  };

  const handleDeleteProduct = async (id?: number) => {
    if (!token || !id) return;
    const ok = await CmsClient.deleteProduct(token, id);
    if (ok) await loadAll(token);
  };

  const handleEnquiryStatus = async (id: number, next: 'new' | 'contacted' | 'resolved') => {
    if (!token) return;
    await CmsClient.updateEnquiryStatus(token, id, next);
    await loadAll(token);
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-orange-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Pratham Home
        </button>

        <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-50 pb-4">
            <div>
              <h1 className="text-xl font-black text-slate-900">Pratham Dynamic CMS Admin</h1>
              <p className="text-xs text-slate-500">
                Manage site content, dynamic products, and user enquiries
              </p>
            </div>
            {token && (
              <button
                type="button"
                onClick={() => setToken(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            )}
          </div>

          {errorMsg && <p className="mt-3 text-xs font-bold text-red-600">{errorMsg}</p>}
          {statusMsg && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{statusMsg}</span>
            </div>
          )}

          {!token ? (
            <div className="mt-5 max-w-md space-y-4">
              <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Admin Username"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-10 text-sm font-semibold focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
                >
                  Sign In
                </button>
              </form>

              {isLocalhost() && (
                <button
                  type="button"
                  onClick={() => void handleLocalPreview()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Open Local Preview CMS (localhost only)
                </button>
              )}
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-orange-50 pb-3">
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold ${
                    tab === 'products' ? 'bg-orange-600 text-white' : 'bg-orange-50 text-slate-700'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Products ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('settings')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold ${
                    tab === 'settings' ? 'bg-orange-600 text-white' : 'bg-orange-50 text-slate-700'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  Site Settings
                </button>
                <button
                  type="button"
                  onClick={() => setTab('enquiries')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold ${
                    tab === 'enquiries' ? 'bg-orange-600 text-white' : 'bg-orange-50 text-slate-700'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5" />
                  Enquiries ({enquiries.length})
                </button>
              </div>

              {tab === 'products' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    {products.map((p) => (
                      <div
                        key={p.slug}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-slate-900">{p.name}</span>
                          <span className="ml-2 text-slate-500">({p.url})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => void handleAddProduct(e)}
                    className="space-y-3 rounded-2xl border border-orange-100 bg-[#FFFBF5] p-4"
                  >
                    <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                      <Plus className="h-4 w-4 text-orange-600" />
                      Add New Dynamic Product / Link
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Slug (e.g. pratham-compress)"
                        value={newProduct.slug}
                        onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Product Name"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Tagline"
                        value={newProduct.tagline}
                        onChange={(e) => setNewProduct({ ...newProduct, tagline: e.target.value })}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="url"
                        required
                        placeholder="Live URL"
                        value={newProduct.url}
                        onChange={(e) => setNewProduct({ ...newProduct, url: e.target.value })}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Short description..."
                      value={newProduct.description}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, description: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-700"
                    >
                      Save Product
                    </button>
                  </form>
                </div>
              )}

              {tab === 'settings' && (
                <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={settings.brand_name}
                      onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
                      placeholder="Brand Name"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={settings.mission_badge}
                      onChange={(e) => setSettings({ ...settings, mission_badge: e.target.value })}
                      placeholder="Mission Badge"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                  <input
                    type="text"
                    value={settings.hero_title}
                    onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                    placeholder="Hero Title"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={settings.hero_subtitle}
                    onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                    placeholder="Hero Subtitle"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={settings.contact_phone}
                      onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                      placeholder="Contact Phone"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                    <input
                      type="email"
                      value={settings.contact_email}
                      onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                      placeholder="Contact Email"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-orange-700"
                  >
                    Save Site Settings
                  </button>
                </form>
              )}

              {tab === 'enquiries' && (
                <div className="space-y-2.5">
                  {enquiries.length === 0 ? (
                    <p className="text-xs text-slate-500">No enquiries yet.</p>
                  ) : (
                    enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-xl border border-orange-100 bg-orange-50/40 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-slate-900">
                            {enq.name} • {enq.phone}
                          </span>
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(
                                enq.id,
                                e.target.value as 'new' | 'contacted' | 'resolved'
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                        <p className="mt-1 text-slate-700">{enq.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
