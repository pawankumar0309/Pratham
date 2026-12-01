export interface SiteSettings {
  readonly brand_name: string;
  readonly hero_title: string;
  readonly hero_subtitle: string;
  readonly mission_badge: string;
  readonly contact_phone: string;
  readonly contact_email: string;
  readonly footer_note: string;
}

export interface ProductItem {
  readonly id?: number;
  readonly slug: string;
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly url: string;
  readonly category: string;
  readonly status: 'LIVE' | 'COMING_SOON';
  readonly sort_order: number;
  readonly is_visible: number;
}

export interface EnquiryItem {
  readonly id: number;
  readonly name: string;
  readonly phone: string;
  readonly email: string;
  readonly product_interest: string;
  readonly message: string;
  readonly status: 'new' | 'contacted' | 'resolved';
  readonly created_at: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  brand_name: 'Pratham',
  hero_title: '100% Free, Zero-Upload & Privacy-First Digital Tools for India',
  hero_subtitle:
    'Built with love for citizens, students, and businesses — fast, offline-ready tools with zero registration and complete privacy.',
  mission_badge: 'Pratham Open & Free Initiative • Zero Data Sold',
  contact_phone: '+91-00000-00000',
  contact_email: 'contact@srdigitalsolution.in',
  footer_note: 'Pratham Ecosystem — 100% Free, Secure & Privacy-First Tools for India',
};

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 1,
    slug: 'prathamdocs',
    name: 'PrathamDocs',
    tagline: '100% Offline PDF Tools Suite',
    description:
      'Merge PDFs, Split pages, and process Aadhaar, Marksheets & Certificates safely inside your browser with 0 KB uploaded.',
    url: 'https://prathamdocs.srdigitalsolution.in',
    category: 'PDF & Document Tools',
    status: 'LIVE',
    sort_order: 1,
    is_visible: 1,
  },
  {
    id: 2,
    slug: 'pratham-merge-pdf',
    name: 'Pratham Merge PDF',
    tagline: 'Join Multiple PDFs Instantly',
    description:
      'Combine up to 50 PDF files in custom order with strict security checks and instant auto-download.',
    url: 'https://prathamdocs.srdigitalsolution.in/merge-pdf',
    category: 'PDF & Document Tools',
    status: 'LIVE',
    sort_order: 2,
    is_visible: 1,
  },
  {
    id: 3,
    slug: 'pratham-split-pdf',
    name: 'Pratham Split PDF',
    tagline: 'Extract Pages or ZIP',
    description:
      'Visual page preview to extract selected pages or download compressed ZIP bundles completely offline.',
    url: 'https://prathamdocs.srdigitalsolution.in/split-pdf',
    category: 'PDF & Document Tools',
    status: 'LIVE',
    sort_order: 3,
    is_visible: 1,
  },
  {
    id: 4,
    slug: 'pratham-sarkari-photo',
    name: 'Pratham Sarkari Photo Maker',
    tagline: 'Exam Photo & Signature Resizer',
    description:
      'Instant SSC, UPSC & State Exam passport photo + signature resizing in exact KB and dimensions.',
    url: 'https://prathamdocs.srdigitalsolution.in/sarkari-photo-maker',
    category: 'Photo & Exam Tools',
    status: 'COMING_SOON',
    sort_order: 4,
    is_visible: 1,
  },
];

const LOCAL_CMS_KEY = 'pratham_hub_local_cms_v1';
const LOCAL_ENQ_KEY = 'pratham_hub_local_enquiries_v1';

function isLocalhost(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );
}

function readLocalCms(): { settings: SiteSettings; products: ProductItem[] } {
  try {
    const raw = window.localStorage.getItem(LOCAL_CMS_KEY);
    if (!raw) return { settings: DEFAULT_SETTINGS, products: DEFAULT_PRODUCTS };
    return JSON.parse(raw) as { settings: SiteSettings; products: ProductItem[] };
  } catch {
    return { settings: DEFAULT_SETTINGS, products: DEFAULT_PRODUCTS };
  }
}

export const CmsClient = {
  async getPublicCms(includeHidden = false): Promise<{
    settings: SiteSettings;
    products: ProductItem[];
  }> {
    try {
      const res = await fetch(`/api/cms${includeHidden ? '?all=1' : ''}`, { cache: 'no-store' });
      const ct = res.headers.get('content-type') ?? '';
      if (!res.ok || !ct.includes('application/json')) {
        return readLocalCms();
      }
      const data = (await res.json()) as {
        ok?: boolean;
        settings?: SiteSettings;
        products?: ProductItem[];
      };
      return {
        settings: data.settings ?? DEFAULT_SETTINGS,
        products: data.products && data.products.length > 0 ? data.products : DEFAULT_PRODUCTS,
      };
    } catch {
      return readLocalCms();
    }
  },

  async saveSettings(token: string, settings: SiteSettings): Promise<boolean> {
    if (isLocalhost() && token === 'local-preview-token') {
      const cur = readLocalCms();
      window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify({ ...cur, settings }));
      return true;
    }
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'settings', settings }),
    });
    return res.ok;
  },

  async upsertProduct(token: string, product: ProductItem): Promise<boolean> {
    if (isLocalhost() && token === 'local-preview-token') {
      const cur = readLocalCms();
      const next = product.id
        ? cur.products.map((p) => (p.id === product.id ? product : p))
        : [...cur.products, { ...product, id: Date.now() }];
      window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify({ ...cur, products: next }));
      return true;
    }
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'upsert_product', product }),
    });
    return res.ok;
  },

  async deleteProduct(token: string, productId: number): Promise<boolean> {
    if (isLocalhost() && token === 'local-preview-token') {
      const cur = readLocalCms();
      const next = cur.products.filter((p) => p.id !== productId);
      window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify({ ...cur, products: next }));
      return true;
    }
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'delete_product', productId }),
    });
    return res.ok;
  },

  async submitEnquiry(payload: {
    name: string;
    phone: string;
    email: string;
    productInterest: string;
    message: string;
  }): Promise<boolean> {
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return true;
    } catch {
      // fall through to local preview storage on localhost
    }
    if (isLocalhost()) {
      const raw = window.localStorage.getItem(LOCAL_ENQ_KEY);
      const list = raw ? (JSON.parse(raw) as EnquiryItem[]) : [];
      list.unshift({
        id: Date.now(),
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        product_interest: payload.productInterest,
        message: payload.message,
        status: 'new',
        created_at: new Date().toISOString(),
      });
      window.localStorage.setItem(LOCAL_ENQ_KEY, JSON.stringify(list));
      return true;
    }
    return false;
  },

  async listEnquiries(token: string): Promise<EnquiryItem[]> {
    if (isLocalhost() && token === 'local-preview-token') {
      const raw = window.localStorage.getItem(LOCAL_ENQ_KEY);
      return raw ? (JSON.parse(raw) as EnquiryItem[]) : [];
    }
    const res = await fetch('/api/enquiries', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { enquiries?: EnquiryItem[] };
    return data.enquiries ?? [];
  },

  async updateEnquiryStatus(
    token: string,
    id: number,
    status: 'new' | 'contacted' | 'resolved'
  ): Promise<boolean> {
    if (isLocalhost() && token === 'local-preview-token') {
      const raw = window.localStorage.getItem(LOCAL_ENQ_KEY);
      const list = raw ? (JSON.parse(raw) as EnquiryItem[]) : [];
      const next = list.map((e) => (e.id === id ? { ...e, status } : e));
      window.localStorage.setItem(LOCAL_ENQ_KEY, JSON.stringify(next));
      return true;
    }
    const res = await fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, status }),
    });
    return res.ok;
  },
};
