import type { CSSProperties } from 'react';

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface EscolaCardItem {
  id: string;
  title: string;
  desc: string;
}

export interface FormacaoItem {
  id: string;
  badge: string;
  title: string;
  cardOverline: string;
  cardTitle: string;
  imageUrl: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
}

export interface ProjetoItem {
  id: string;
  title: string;
  desc: string;
  buttonText: string;
  link: string;
  accentColor: 'teal' | 'orange' | 'gray';
}

export type EspetaculoSpan = '8x2' | '4x1' | '5x2' | '7x1' | '3x1' | '12x1';

export interface EspetaculoImageItem {
  id: string;
  src: string;
  alt: string;
  span: EspetaculoSpan;
}

export interface BastidoresImageItem {
  id: string;
  src: string;
  alt: string;
}

export type BlockType =
  | 'heading'
  | 'text'
  | 'image'
  | 'gallery'
  | 'button'
  | 'card'
  | 'services'
  | 'products'
  | 'testimonials'
  | 'banner'
  | 'video'
  | 'form'
  | 'divider'
  | 'spacer';

export interface BlockSubItem {
  id: string;
  title: string;
  subtitle?: string;
  desc?: string;
  price?: string;
  imageUrl?: string;
  link?: string;
  buttonText?: string;
}

export interface EditorBlock {
  id: string;
  type: BlockType;
  title?: string;
  subtitle?: string;
  text?: string;
  buttonText?: string;
  buttonUrl?: string;
  imageUrl?: string;
  imageAlt?: string;
  videoUrl?: string;
  spacerHeight?: number;
  columns?: number;
  items?: BlockSubItem[];
  formFields?: {
    askPhone?: boolean;
    submitLabel?: string;
    successMessage?: string;
  };
}

export interface CustomSection {
  id: string;
  name: string;
  visible: boolean;
  title: string;
  subtitle: string;
  blocks: EditorBlock[];
}

export interface StyleValues {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  color?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  textAlign?: 'left' | 'center' | 'right';
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
  marginTop?: string;
  marginBottom?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  boxShadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  width?: string;
  maxWidth?: string;
  height?: string;
  minHeight?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
  hoverEffect?: 'none' | 'lift' | 'glow' | 'scale';
  hidden?: boolean;
}

export interface ElementStyleConfig {
  base?: StyleValues;
  tablet?: StyleValues;
  mobile?: StyleValues;
}

export const CORE_SECTION_IDS = [
  'hero',
  'escola',
  'formacoes',
  'projetos',
  'espetaculo',
  'bastidores',
  'manifesto',
  'instagram',
  'ctaFinal',
] as const;

export type CoreSectionId = (typeof CORE_SECTION_IDS)[number];

export interface SiteContent {
  general: {
    logoUrl: string;
    logoAlt: string;
    navCtaText: string;
    navCtaUrl: string;
    navLinks: NavLinkItem[];
  };
  hero: {
    locationTag: string;
    titleLine1: string;
    titleHighlight: string;
    titleLine2: string;
    subtitle: string;
    pillars: string[];
    primaryBtnText: string;
    primaryBtnUrl: string;
    secondaryBtnText: string;
    secondaryBtnUrl: string;
  };
  escola: {
    visible: boolean;
    headingBefore: string;
    headingHighlight: string;
    introPrefix: string;
    introBold: string;
    introSuffix: string;
    cards: EscolaCardItem[];
  };
  formacoes: {
    visible: boolean;
    sectionTitle: string;
    items: FormacaoItem[];
  };
  projetos: {
    visible: boolean;
    sectionTitle: string;
    items: ProjetoItem[];
  };
  espetaculo: {
    visible: boolean;
    kicker: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    images: EspetaculoImageItem[];
  };
  bastidores: {
    visible: boolean;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    images: BastidoresImageItem[];
  };
  manifesto: {
    visible: boolean;
    lines: string[];
    quote: string;
  };
  instagram: {
    visible: boolean;
    handle: string;
    subtitle: string;
    buttonText: string;
    buttonUrl: string;
  };
  ctaFinal: {
    visible: boolean;
    titleLine1: string;
    titleLine2: string;
    primaryBtnText: string;
    primaryBtnUrl: string;
    secondaryBtnText: string;
    secondaryBtnUrl: string;
  };
  footer: {
    subtitle: string;
    instagramHandle: string;
    instagramUrl: string;
    locationText: string;
    creditPrefix: string;
    creditName: string;
    creditUrl: string;
  };
  sectionOrder: string[];
  sectionBlocks: Record<string, EditorBlock[]>;
  customSections: CustomSection[];
  styles: Record<string, ElementStyleConfig>;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  addedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteVersionRecord {
  id: string;
  label: string;
  kind: 'draft' | 'published' | 'restore';
  snapshot: SiteContent;
  createdBy: string;
  createdByEmail: string;
  createdAt: Date | null;
}

export interface AdminLogRecord {
  id: string;
  action: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  createdAt: Date | null;
}

export interface FormSubmissionRecord {
  id: string;
  formTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: Date | null;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  general: {
    logoUrl: '/logo.png',
    logoAlt: 'Escola Livre de Artes da Cena',
    navCtaText: 'Inscreva-se',
    navCtaUrl: 'https://docs.google.com/forms/d/1qRUJ9QW8KoLX0zy-jb_BX_8p_FyqvyzzWcFwfAEoYWg/edit',
    navLinks: [
      { id: 'nav-1', label: 'Início', href: '#inicio' },
      { id: 'nav-2', label: 'A Escola', href: '#escola' },
      { id: 'nav-3', label: 'Formações', href: '#formacoes' },
      { id: 'nav-4', label: 'Projetos', href: '#projetos' },
      { id: 'nav-5', label: 'Bastidores', href: '#bastidores' },
      { id: 'nav-6', label: 'Contato', href: '#contato' },
    ],
  },
  hero: {
    locationTag: '📍 Itinerante | RS',
    titleLine1: 'Escola Livre',
    titleHighlight: 'de Artes',
    titleLine2: 'da Cena',
    subtitle: 'Formação, criação e pensamento teatral. Um espaço para criar, pensar e fazer cena.',
    pillars: ['TEATRO', 'DRAMATURGIA', 'CRÍTICA', 'CURADORIA'],
    primaryBtnText: 'Conheça a Escola',
    primaryBtnUrl: '#escola',
    secondaryBtnText: 'Ver Formações',
    secondaryBtnUrl: '#formacoes',
  },
  escola: {
    visible: true,
    headingBefore: 'Um espaço para criar, pensar e',
    headingHighlight: 'fazer cena.',
    introPrefix: 'A',
    introBold: 'Escola Livre de Artes da Cena',
    introSuffix: 'é um espaço dedicado à formação, criação e pensamento teatral.',
    cards: [
      { id: 'card-1', title: 'Teatro', desc: 'Prática e pesquisa' },
      { id: 'card-2', title: 'Dramaturgia', desc: 'Escrita em ação' },
      { id: 'card-3', title: 'Crítica', desc: 'Olhar e reflexão' },
      { id: 'card-4', title: 'Curadoria', desc: 'Pensamento do espaço' },
    ],
  },
  formacoes: {
    visible: true,
    sectionTitle: 'Formações',
    items: [
      {
        id: 'formacao-shakespeare',
        badge: 'Inscrições Abertas',
        title: 'Oficina de Montagem Teatral',
        cardOverline: 'William',
        cardTitle: 'Shakespeare',
        imageUrl: '',
        description:
          'Mergulhe na obra de William Shakespeare através da prática de montagem teatral. Uma experiência imersiva de formação e criação.',
        buttonText: 'Quero me inscrever',
        buttonUrl: 'https://docs.google.com/forms/d/1qRUJ9QW8KoLX0zy-jb_BX_8p_FyqvyzzWcFwfAEoYWg/edit',
      },
    ],
  },
  projetos: {
    visible: true,
    sectionTitle: 'Projetos da Escola',
    items: [
      {
        id: 'proj-nucleo',
        title: 'Núcleo de Dramaturgia',
        desc: 'Um espaço de investigação e criação de textos teatrais contemporâneos.',
        buttonText: 'Conhecer',
        link: 'https://www.instagram.com/nucleodedramaturgia?igsh=b20zNWpobWVlNGxh',
        accentColor: 'teal',
      },
      {
        id: 'proj-olhares',
        title: 'Olhares da Cena',
        desc: 'Pensamento crítico, curatorial e análise de espetáculos.',
        buttonText: 'Conhecer',
        link: 'https://www.instagram.com/olharesdacena?igsh=bTg2aWVnazhpYm1l',
        accentColor: 'orange',
      },
    ],
  },
  espetaculo: {
    visible: true,
    kicker: 'Espetáculo',
    titleLine1: 'SANGUE, OURO',
    titleLine2: 'E MEMÓRIA',
    subtitle: 'Experimento Boca de Ouro',
    images: [
      {
        id: 'esp-1',
        src: 'https://i.postimg.cc/1n3p2X4M/Save-Clip-App-769553675-18108842743957346-713777019540734331-n-jpg.webp',
        alt: 'Cena do espetáculo 1',
        span: '8x2',
      },
      {
        id: 'esp-2',
        src: 'https://i.postimg.cc/WFYMvVJm/Save-Clip-App-770729883-18108842791957346-18294923159480497-n-jpg.webp',
        alt: 'Cena do espetáculo 2',
        span: '4x1',
      },
      {
        id: 'esp-3',
        src: 'https://i.postimg.cc/bDVQhP29/Save-Clip-App-771024890-18108842890957346-6316216566240242091-n-jpg.webp',
        alt: 'Cena do espetáculo 3',
        span: '4x1',
      },
      {
        id: 'esp-4',
        src: 'https://i.postimg.cc/r0wS3szC/Save-Clip-App-771939590-18108842908957346-6371178338395723974-n-jpg.webp',
        alt: 'Cena do espetáculo 4',
        span: '5x2',
      },
      {
        id: 'esp-5',
        src: 'https://i.postimg.cc/Vrkjpv57/Save-Clip-App-772074683-18108842761957346-3203534193115687267-n-jpg.webp',
        alt: 'Cena do espetáculo 5',
        span: '7x1',
      },
      {
        id: 'esp-6',
        src: 'https://i.postimg.cc/WFYMvVJ6/Save-Clip-App-772632176-18108842836957346-1907122097392656719-n-jpg.webp',
        alt: 'Cena do espetáculo 6',
        span: '4x1',
      },
      {
        id: 'esp-7',
        src: 'https://i.postimg.cc/VrZj8wbX/Save-Clip-App-772685838-18108842782957346-4167921046901194354-n-jpg.webp',
        alt: 'Cena do espetáculo 7',
        span: '3x1',
      },
      {
        id: 'esp-8',
        src: 'https://i.postimg.cc/S2xW3RjD/Save-Clip-App-772697523-18108842734957346-7732304818836760001-n-jpg.webp',
        alt: 'Cena do espetáculo 8',
        span: '12x1',
      },
    ],
  },
  bastidores: {
    visible: true,
    titleLine1: 'Por Trás',
    titleLine2: 'da Cena',
    subtitle: 'Processos, encontros, experimentações e momentos que fazem parte da criação.',
    images: [
      {
        id: 'bast-1',
        src: 'https://i.postimg.cc/vDPPYFdN/Save-Clip-App-764540143-18108236869957346-7630997006948735557-n-jpg.webp',
        alt: 'Bastidores 1',
      },
      {
        id: 'bast-2',
        src: 'https://i.postimg.cc/V577fQcx/Save-Clip-App-765051976-18108836857957346-7717238391771238957-n-jpg.webp',
        alt: 'Bastidores 2',
      },
      {
        id: 'bast-3',
        src: 'https://i.postimg.cc/nMddFbt5/Save-Clip-App-765159031-18108836848957346-1136275015168813327-n-jpg.webp',
        alt: 'Bastidores 3',
      },
      {
        id: 'bast-4',
        src: 'https://i.postimg.cc/7bBBH8yj/Save-Clip-App-765887168-18108836830957346-6823626226565327501-n-jpg.webp',
        alt: 'Bastidores 4',
      },
      {
        id: 'bast-5',
        src: 'https://i.postimg.cc/7bBBH8yd/Save-Clip-App-767641451-18108836818957346-5172198876203383188-n-jpg.webp',
        alt: 'Bastidores 5',
      },
    ],
  },
  manifesto: {
    visible: true,
    lines: ['FORMAÇÃO.', 'CRIAÇÃO.', 'PENSAMENTO.'],
    quote: 'A cena é lugar de encontro, criação e transformação.',
  },
  instagram: {
    visible: true,
    handle: '@escolalivredeartesdacena',
    subtitle: 'Acompanhe nossos processos no Instagram',
    buttonText: 'Seguir no Instagram',
    buttonUrl: 'https://www.instagram.com/escolalivredeartesdacena/',
  },
  ctaFinal: {
    visible: true,
    titleLine1: 'A CENA COMEÇA COM',
    titleLine2: 'UM ENCONTRO.',
    primaryBtnText: 'Ver Formações',
    primaryBtnUrl: '#formacoes',
    secondaryBtnText: 'Instagram',
    secondaryBtnUrl: 'https://www.instagram.com/escolalivredeartesdacena/',
  },
  footer: {
    subtitle: 'Oficina de Montagem Teatral — Shakespeare',
    instagramHandle: '@escolalivredeartesdacena',
    instagramUrl: 'https://www.instagram.com/escolalivredeartesdacena/',
    locationText: 'Porto Alegre • Itinerante • Rio Grande do Sul',
    creditPrefix: 'Produzido por',
    creditName: 'BW Bernardo Web design',
    creditUrl: 'https://bwwebdesign.vercel.app',
  },
  sectionOrder: [...CORE_SECTION_IDS],
  sectionBlocks: {},
  customSections: [],
  styles: {},
};

const DANGEROUS_TEXT_RE = /<\s*\/?\s*script|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=/gi;

function clampStr(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback.slice(0, maxLen);
  return val.replace(DANGEROUS_TEXT_RE, '').slice(0, maxLen);
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href.trim());
}

export function sanitizeHref(href: string, fallback = '#'): string {
  const trimmed = (href || '').trim();
  if (!trimmed) return fallback;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return fallback;
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed) ||
    /^tel:/i.test(trimmed)
  ) {
    return trimmed.slice(0, 500);
  }
  return `https://${trimmed}`.slice(0, 500);
}

export function sanitizeImageUrl(url: string, fallback = ''): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  if (/^(javascript|vbscript|data:text|data:application)/i.test(trimmed)) return fallback;
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return fallback;
}

export function sanitizeVideoEmbedUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
        return `https://www.youtube-nocookie.com/embed/${vParam}`;
      }
      const match = parsed.pathname.match(/\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,20})/);
      if (match?.[1]) {
        return `https://www.youtube-nocookie.com/embed/${match[1]}`;
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace('/', '').trim();
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
    }
    if (host.includes('vimeo.com')) {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
      if (match?.[1]) {
        return `https://player.vimeo.com/video/${match[1]}`;
      }
    }
  } catch {
    return '';
  }
  return '';
}

const ALLOWED_FONTS = new Set([
  'Georgia',
  'Playfair Display',
  'Plus Jakarta Sans',
  'Lora',
]);
const ALLOWED_WEIGHTS = new Set(['300', '400', '500', '600', '700', '800', '900']);
const ALLOWED_ALIGNS = new Set(['left', 'center', 'right']);
const ALLOWED_SHADOWS = new Set(['none', 'sm', 'md', 'lg', 'xl']);
const ALLOWED_FITS = new Set(['cover', 'contain', 'fill']);
const ALLOWED_HOVERS = new Set(['none', 'lift', 'glow', 'scale']);
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SIZE_RE = /^\d{1,4}(\.\d{1,2})?(px|rem|em|%)$/;

function sanitizeColor(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : undefined;
}

function sanitizeDim(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (trimmed === 'auto' || trimmed === 'full') return trimmed;
  return SIZE_RE.test(trimmed) ? trimmed : undefined;
}

export function sanitizeStyleValues(raw: unknown): StyleValues | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const clean: StyleValues = {};

  if (typeof r.fontFamily === 'string' && ALLOWED_FONTS.has(r.fontFamily)) {
    clean.fontFamily = r.fontFamily;
  }
  const fs = sanitizeDim(r.fontSize);
  if (fs) clean.fontSize = fs;
  if (typeof r.fontWeight === 'string' && ALLOWED_WEIGHTS.has(r.fontWeight)) {
    clean.fontWeight = r.fontWeight;
  }
  const color = sanitizeColor(r.color);
  if (color) clean.color = color;
  const bg = sanitizeColor(r.backgroundColor);
  if (bg) clean.backgroundColor = bg;
  if (typeof r.backgroundImage === 'string') {
    const safeBgImg = sanitizeImageUrl(r.backgroundImage);
    if (safeBgImg) clean.backgroundImage = safeBgImg;
  }
  if (typeof r.textAlign === 'string' && ALLOWED_ALIGNS.has(r.textAlign)) {
    clean.textAlign = r.textAlign as StyleValues['textAlign'];
  }
  const pt = sanitizeDim(r.paddingTop);
  if (pt) clean.paddingTop = pt;
  const pb = sanitizeDim(r.paddingBottom);
  if (pb) clean.paddingBottom = pb;
  const pl = sanitizeDim(r.paddingLeft);
  if (pl) clean.paddingLeft = pl;
  const pr = sanitizeDim(r.paddingRight);
  if (pr) clean.paddingRight = pr;
  const mt = sanitizeDim(r.marginTop);
  if (mt) clean.marginTop = mt;
  const mb = sanitizeDim(r.marginBottom);
  if (mb) clean.marginBottom = mb;
  const br = sanitizeDim(r.borderRadius);
  if (br) clean.borderRadius = br;
  const bw = sanitizeDim(r.borderWidth);
  if (bw) clean.borderWidth = bw;
  const bc = sanitizeColor(r.borderColor);
  if (bc) clean.borderColor = bc;
  if (typeof r.boxShadow === 'string' && ALLOWED_SHADOWS.has(r.boxShadow)) {
    clean.boxShadow = r.boxShadow as StyleValues['boxShadow'];
  }
  const w = sanitizeDim(r.width);
  if (w) clean.width = w;
  const mw = sanitizeDim(r.maxWidth);
  if (mw) clean.maxWidth = mw;
  const h = sanitizeDim(r.height);
  if (h) clean.height = h;
  const mh = sanitizeDim(r.minHeight);
  if (mh) clean.minHeight = mh;
  if (typeof r.objectFit === 'string' && ALLOWED_FITS.has(r.objectFit)) {
    clean.objectFit = r.objectFit as StyleValues['objectFit'];
  }
  if (typeof r.hoverEffect === 'string' && ALLOWED_HOVERS.has(r.hoverEffect)) {
    clean.hoverEffect = r.hoverEffect as StyleValues['hoverEffect'];
  }
  if (typeof r.hidden === 'boolean') {
    clean.hidden = r.hidden;
  }

  return Object.keys(clean).length > 0 ? clean : undefined;
}

const ALLOWED_BLOCK_TYPES = new Set<BlockType>([
  'heading',
  'text',
  'image',
  'gallery',
  'button',
  'card',
  'services',
  'products',
  'testimonials',
  'banner',
  'video',
  'form',
  'divider',
  'spacer',
]);

function sanitizeBlock(raw: unknown, idx: number): EditorBlock | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const type = ALLOWED_BLOCK_TYPES.has(r.type as BlockType) ? (r.type as BlockType) : 'text';
  const block: EditorBlock = {
    id: clampStr(r.id, `blk-${idx + 1}`, 60),
    type,
  };
  if (typeof r.title === 'string') block.title = clampStr(r.title, '', 160);
  if (typeof r.subtitle === 'string') block.subtitle = clampStr(r.subtitle, '', 240);
  if (typeof r.text === 'string') block.text = clampStr(r.text, '', 2000);
  if (typeof r.buttonText === 'string') block.buttonText = clampStr(r.buttonText, '', 60);
  if (typeof r.buttonUrl === 'string') block.buttonUrl = sanitizeHref(r.buttonUrl, '#');
  if (typeof r.imageUrl === 'string') block.imageUrl = sanitizeImageUrl(r.imageUrl, '');
  if (typeof r.imageAlt === 'string') block.imageAlt = clampStr(r.imageAlt, '', 140);
  if (typeof r.videoUrl === 'string') block.videoUrl = clampStr(r.videoUrl, '', 500);
  if (typeof r.spacerHeight === 'number' && Number.isFinite(r.spacerHeight)) {
    block.spacerHeight = Math.max(8, Math.min(320, Math.round(r.spacerHeight)));
  }
  if (typeof r.columns === 'number' && [2, 3, 4].includes(r.columns)) {
    block.columns = r.columns;
  }
  if (Array.isArray(r.items)) {
    block.items = r.items.slice(0, 12).map((sub, si) => {
      const s = (sub && typeof sub === 'object' ? sub : {}) as Record<string, unknown>;
      const item: NonNullable<EditorBlock['items']>[number] = {
        id: clampStr(s.id, `sub-${si + 1}`, 60),
        title: clampStr(s.title, 'Item', 120),
      };
      if (typeof s.subtitle === 'string') item.subtitle = clampStr(s.subtitle, '', 120);
      if (typeof s.desc === 'string') item.desc = clampStr(s.desc, '', 500);
      if (typeof s.price === 'string') item.price = clampStr(s.price, '', 40);
      if (typeof s.imageUrl === 'string') item.imageUrl = sanitizeImageUrl(s.imageUrl, '');
      if (typeof s.link === 'string') item.link = sanitizeHref(s.link, '#');
      if (typeof s.buttonText === 'string') item.buttonText = clampStr(s.buttonText, '', 60);
      return item;
    });
  }
  if (r.formFields && typeof r.formFields === 'object') {
    const ff = r.formFields as Record<string, unknown>;
    block.formFields = {
      askPhone: typeof ff.askPhone === 'boolean' ? ff.askPhone : true,
      submitLabel: clampStr(ff.submitLabel, 'Enviar Mensagem', 60),
      successMessage: clampStr(ff.successMessage, 'Mensagem enviada com sucesso! Em breve entraremos em contato.', 240),
    };
  }
  return block;
}

export function sanitizeSiteContent(raw: Partial<SiteContent> | null | undefined): SiteContent {
  const d = DEFAULT_SITE_CONTENT;
  if (!raw || typeof raw !== 'object') return structuredClone(d);

  const generalRaw = raw.general ?? d.general;
  const heroRaw = raw.hero ?? d.hero;
  const escolaRaw = raw.escola ?? d.escola;
  const formacoesRaw = raw.formacoes ?? d.formacoes;
  const projetosRaw = raw.projetos ?? d.projetos;
  const espetaculoRaw = raw.espetaculo ?? d.espetaculo;
  const bastidoresRaw = raw.bastidores ?? d.bastidores;
  const manifestoRaw = raw.manifesto ?? d.manifesto;
  const instagramRaw = raw.instagram ?? d.instagram;
  const ctaFinalRaw = raw.ctaFinal ?? d.ctaFinal;
  const footerRaw = raw.footer ?? d.footer;

  const customSectionsClean: CustomSection[] = (
    Array.isArray(raw.customSections) ? raw.customSections : []
  )
    .slice(0, 20)
    .map((sec, idx) => ({
      id: clampStr(sec?.id, `sec-${idx + 1}`, 60),
      name: clampStr(sec?.name, `Seção ${idx + 1}`, 80),
      visible: typeof sec?.visible === 'boolean' ? sec.visible : true,
      title: clampStr(sec?.title, '', 140),
      subtitle: clampStr(sec?.subtitle, '', 300),
      blocks: (Array.isArray(sec?.blocks) ? sec.blocks : [])
        .slice(0, 20)
        .map((b, bi) => sanitizeBlock(b, bi))
        .filter((b): b is EditorBlock => b !== null),
    }));

  const validSectionIds = new Set<string>([
    ...CORE_SECTION_IDS,
    ...customSectionsClean.map((s) => s.id),
  ]);

  const rawOrder = Array.isArray(raw.sectionOrder) ? raw.sectionOrder : [...CORE_SECTION_IDS];
  const seenOrder = new Set<string>();
  const cleanOrder: string[] = [];
  for (const id of rawOrder) {
    if (typeof id === 'string' && validSectionIds.has(id) && !seenOrder.has(id)) {
      seenOrder.add(id);
      cleanOrder.push(id);
    }
  }
  for (const coreId of CORE_SECTION_IDS) {
    if (!seenOrder.has(coreId)) {
      seenOrder.add(coreId);
      cleanOrder.push(coreId);
    }
  }
  for (const customSec of customSectionsClean) {
    if (!seenOrder.has(customSec.id)) {
      seenOrder.add(customSec.id);
      cleanOrder.push(customSec.id);
    }
  }

  const cleanSectionBlocks: Record<string, EditorBlock[]> = {};
  if (raw.sectionBlocks && typeof raw.sectionBlocks === 'object') {
    for (const [secId, blocks] of Object.entries(raw.sectionBlocks).slice(0, 30)) {
      if (Array.isArray(blocks) && blocks.length > 0) {
        const sanitizedBlocks = blocks
          .slice(0, 20)
          .map((b, bi) => sanitizeBlock(b, bi))
          .filter((b): b is EditorBlock => b !== null);
        if (sanitizedBlocks.length > 0) {
          cleanSectionBlocks[secId.slice(0, 60)] = sanitizedBlocks;
        }
      }
    }
  }

  const cleanStyles: Record<string, ElementStyleConfig> = {};
  if (raw.styles && typeof raw.styles === 'object') {
    for (const [elId, cfg] of Object.entries(raw.styles).slice(0, 200)) {
      if (cfg && typeof cfg === 'object') {
        const base = sanitizeStyleValues((cfg as ElementStyleConfig).base);
        const tablet = sanitizeStyleValues((cfg as ElementStyleConfig).tablet);
        const mobile = sanitizeStyleValues((cfg as ElementStyleConfig).mobile);
        if (base || tablet || mobile) {
          cleanStyles[elId.slice(0, 80)] = {
            ...(base ? { base } : {}),
            ...(tablet ? { tablet } : {}),
            ...(mobile ? { mobile } : {}),
          };
        }
      }
    }
  }

  return {
    general: {
      logoUrl: sanitizeImageUrl(generalRaw.logoUrl, d.general.logoUrl),
      logoAlt: clampStr(generalRaw.logoAlt, d.general.logoAlt, 120),
      navCtaText: clampStr(generalRaw.navCtaText, d.general.navCtaText, 60),
      navCtaUrl: sanitizeHref(generalRaw.navCtaUrl, d.general.navCtaUrl),
      navLinks: (Array.isArray(generalRaw.navLinks) ? generalRaw.navLinks : d.general.navLinks)
        .slice(0, 10)
        .map((item, i) => ({
          id: clampStr(item?.id, `nav-${i + 1}`, 60),
          label: clampStr(item?.label, 'Link', 40),
          href: sanitizeHref(item?.href, '#inicio'),
        })),
    },
    hero: {
      locationTag: clampStr(heroRaw.locationTag, d.hero.locationTag, 80),
      titleLine1: clampStr(heroRaw.titleLine1, d.hero.titleLine1, 80),
      titleHighlight: clampStr(heroRaw.titleHighlight, d.hero.titleHighlight, 80),
      titleLine2: clampStr(heroRaw.titleLine2, d.hero.titleLine2, 80),
      subtitle: clampStr(heroRaw.subtitle, d.hero.subtitle, 400),
      pillars: (Array.isArray(heroRaw.pillars) ? heroRaw.pillars : d.hero.pillars)
        .slice(0, 8)
        .map((p) => clampStr(p, '', 40))
        .filter((p) => p.length > 0),
      primaryBtnText: clampStr(heroRaw.primaryBtnText, d.hero.primaryBtnText, 60),
      primaryBtnUrl: sanitizeHref(heroRaw.primaryBtnUrl, d.hero.primaryBtnUrl),
      secondaryBtnText: clampStr(heroRaw.secondaryBtnText, d.hero.secondaryBtnText, 60),
      secondaryBtnUrl: sanitizeHref(heroRaw.secondaryBtnUrl, d.hero.secondaryBtnUrl),
    },
    escola: {
      visible: typeof escolaRaw.visible === 'boolean' ? escolaRaw.visible : d.escola.visible,
      headingBefore: clampStr(escolaRaw.headingBefore, d.escola.headingBefore, 140),
      headingHighlight: clampStr(escolaRaw.headingHighlight, d.escola.headingHighlight, 100),
      introPrefix: clampStr(escolaRaw.introPrefix, d.escola.introPrefix, 40),
      introBold: clampStr(escolaRaw.introBold, d.escola.introBold, 120),
      introSuffix: clampStr(escolaRaw.introSuffix, d.escola.introSuffix, 250),
      cards: (Array.isArray(escolaRaw.cards) ? escolaRaw.cards : d.escola.cards)
        .slice(0, 8)
        .map((c, i) => ({
          id: clampStr(c?.id, `card-${i + 1}`, 60),
          title: clampStr(c?.title, 'Eixo', 60),
          desc: clampStr(c?.desc, '', 120),
        })),
    },
    formacoes: {
      visible:
        typeof formacoesRaw.visible === 'boolean' ? formacoesRaw.visible : d.formacoes.visible,
      sectionTitle: clampStr(formacoesRaw.sectionTitle, d.formacoes.sectionTitle, 80),
      items: (Array.isArray(formacoesRaw.items) ? formacoesRaw.items : d.formacoes.items)
        .slice(0, 12)
        .map((f, i) => ({
          id: clampStr(f?.id, `formacao-${i + 1}`, 60),
          badge: clampStr(f?.badge, 'Inscrições Abertas', 60),
          title: clampStr(f?.title, 'Nova Formação', 120),
          cardOverline: clampStr(f?.cardOverline, '', 60),
          cardTitle: clampStr(f?.cardTitle, '', 80),
          imageUrl: sanitizeImageUrl(f?.imageUrl ?? '', ''),
          description: clampStr(f?.description, '', 1000),
          buttonText: clampStr(f?.buttonText, 'Inscreva-se', 60),
          buttonUrl: sanitizeHref(f?.buttonUrl, '#'),
        })),
    },
    projetos: {
      visible:
        typeof projetosRaw.visible === 'boolean' ? projetosRaw.visible : d.projetos.visible,
      sectionTitle: clampStr(projetosRaw.sectionTitle, d.projetos.sectionTitle, 80),
      items: (Array.isArray(projetosRaw.items) ? projetosRaw.items : d.projetos.items)
        .slice(0, 12)
        .map((p, i) => ({
          id: clampStr(p?.id, `proj-${i + 1}`, 60),
          title: clampStr(p?.title, 'Novo Projeto', 100),
          desc: clampStr(p?.desc, '', 500),
          buttonText: clampStr(p?.buttonText, 'Conhecer', 60),
          link: sanitizeHref(p?.link, '#'),
          accentColor:
            p?.accentColor === 'orange' || p?.accentColor === 'gray' ? p.accentColor : 'teal',
        })),
    },
    espetaculo: {
      visible:
        typeof espetaculoRaw.visible === 'boolean' ? espetaculoRaw.visible : d.espetaculo.visible,
      kicker: clampStr(espetaculoRaw.kicker, d.espetaculo.kicker, 60),
      titleLine1: clampStr(espetaculoRaw.titleLine1, d.espetaculo.titleLine1, 80),
      titleLine2: clampStr(espetaculoRaw.titleLine2, d.espetaculo.titleLine2, 80),
      subtitle: clampStr(espetaculoRaw.subtitle, d.espetaculo.subtitle, 160),
      images: (Array.isArray(espetaculoRaw.images)
        ? espetaculoRaw.images
        : d.espetaculo.images
      )
        .slice(0, 20)
        .map((img, i) => ({
          id: clampStr(img?.id, `esp-${i + 1}`, 60),
          src: sanitizeImageUrl(img?.src ?? '', ''),
          alt: clampStr(img?.alt, 'Cena do espetáculo', 140),
          span: (['8x2', '4x1', '5x2', '7x1', '3x1', '12x1'] as const).includes(
            img?.span as EspetaculoSpan
          )
            ? (img.span as EspetaculoSpan)
            : '4x1',
        })),
    },
    bastidores: {
      visible:
        typeof bastidoresRaw.visible === 'boolean' ? bastidoresRaw.visible : d.bastidores.visible,
      titleLine1: clampStr(bastidoresRaw.titleLine1, d.bastidores.titleLine1, 80),
      titleLine2: clampStr(bastidoresRaw.titleLine2, d.bastidores.titleLine2, 80),
      subtitle: clampStr(bastidoresRaw.subtitle, d.bastidores.subtitle, 300),
      images: (Array.isArray(bastidoresRaw.images)
        ? bastidoresRaw.images
        : d.bastidores.images
      )
        .slice(0, 20)
        .map((img, i) => ({
          id: clampStr(img?.id, `bast-${i + 1}`, 60),
          src: sanitizeImageUrl(img?.src ?? '', ''),
          alt: clampStr(img?.alt, 'Bastidores', 140),
        })),
    },
    manifesto: {
      visible:
        typeof manifestoRaw.visible === 'boolean' ? manifestoRaw.visible : d.manifesto.visible,
      lines: (Array.isArray(manifestoRaw.lines) ? manifestoRaw.lines : d.manifesto.lines)
        .slice(0, 6)
        .map((l) => clampStr(l, '', 60))
        .filter((l) => l.length > 0),
      quote: clampStr(manifestoRaw.quote, d.manifesto.quote, 220),
    },
    instagram: {
      visible:
        typeof instagramRaw.visible === 'boolean' ? instagramRaw.visible : d.instagram.visible,
      handle: clampStr(instagramRaw.handle, d.instagram.handle, 80),
      subtitle: clampStr(instagramRaw.subtitle, d.instagram.subtitle, 160),
      buttonText: clampStr(instagramRaw.buttonText, d.instagram.buttonText, 60),
      buttonUrl: sanitizeHref(instagramRaw.buttonUrl, d.instagram.buttonUrl),
    },
    ctaFinal: {
      visible:
        typeof ctaFinalRaw.visible === 'boolean' ? ctaFinalRaw.visible : d.ctaFinal.visible,
      titleLine1: clampStr(ctaFinalRaw.titleLine1, d.ctaFinal.titleLine1, 80),
      titleLine2: clampStr(ctaFinalRaw.titleLine2, d.ctaFinal.titleLine2, 80),
      primaryBtnText: clampStr(ctaFinalRaw.primaryBtnText, d.ctaFinal.primaryBtnText, 60),
      primaryBtnUrl: sanitizeHref(ctaFinalRaw.primaryBtnUrl, d.ctaFinal.primaryBtnUrl),
      secondaryBtnText: clampStr(ctaFinalRaw.secondaryBtnText, d.ctaFinal.secondaryBtnText, 60),
      secondaryBtnUrl: sanitizeHref(ctaFinalRaw.secondaryBtnUrl, d.ctaFinal.secondaryBtnUrl),
    },
    footer: {
      subtitle: clampStr(footerRaw.subtitle, d.footer.subtitle, 160),
      instagramHandle: clampStr(footerRaw.instagramHandle, d.footer.instagramHandle, 80),
      instagramUrl: sanitizeHref(footerRaw.instagramUrl, d.footer.instagramUrl),
      locationText: clampStr(footerRaw.locationText, d.footer.locationText, 160),
      creditPrefix: clampStr(footerRaw.creditPrefix, d.footer.creditPrefix, 60),
      creditName: clampStr(footerRaw.creditName, d.footer.creditName, 80),
      creditUrl: sanitizeHref(footerRaw.creditUrl, d.footer.creditUrl),
    },
    sectionOrder: cleanOrder,
    sectionBlocks: cleanSectionBlocks,
    customSections: customSectionsClean,
    styles: cleanStyles,
  };
}

export function resolveMergedStyleValues(
  stylesMap: Record<string, ElementStyleConfig> | undefined,
  elementId: string,
  device: DeviceMode
): StyleValues {
  const cfg = stylesMap?.[elementId];
  if (!cfg) return {};
  if (device === 'tablet') {
    return { ...(cfg.base || {}), ...(cfg.tablet || {}) };
  }
  if (device === 'mobile') {
    return { ...(cfg.base || {}), ...(cfg.tablet || {}), ...(cfg.mobile || {}) };
  }
  return { ...(cfg.base || {}) };
}

const SHADOW_MAP: Record<NonNullable<StyleValues['boxShadow']>, string> = {
  none: 'none',
  sm: '0 1px 3px rgba(0,0,0,0.08)',
  md: '0 4px 12px rgba(0,0,0,0.12)',
  lg: '0 10px 25px rgba(0,0,0,0.15)',
  xl: '0 20px 40px rgba(0,0,0,0.2)',
};

export function styleValuesToCSS(val: StyleValues): CSSProperties {
  const css: CSSProperties = {};
  if (val.fontFamily) css.fontFamily = `"${val.fontFamily}", serif`;
  if (val.fontSize) css.fontSize = val.fontSize;
  if (val.fontWeight) css.fontWeight = Number(val.fontWeight);
  if (val.color) css.color = val.color;
  if (val.backgroundColor) css.backgroundColor = val.backgroundColor;
  if (val.backgroundImage) {
    css.backgroundImage = `url("${val.backgroundImage}")`;
    css.backgroundSize = 'cover';
    css.backgroundPosition = 'center';
  }
  if (val.textAlign) css.textAlign = val.textAlign;
  if (val.paddingTop) css.paddingTop = val.paddingTop;
  if (val.paddingBottom) css.paddingBottom = val.paddingBottom;
  if (val.paddingLeft) css.paddingLeft = val.paddingLeft;
  if (val.paddingRight) css.paddingRight = val.paddingRight;
  if (val.marginTop) css.marginTop = val.marginTop;
  if (val.marginBottom) css.marginBottom = val.marginBottom;
  if (val.borderRadius) css.borderRadius = val.borderRadius;
  if (val.borderWidth) {
    css.borderWidth = val.borderWidth;
    css.borderStyle = 'solid';
  }
  if (val.borderColor) css.borderColor = val.borderColor;
  if (val.boxShadow) css.boxShadow = SHADOW_MAP[val.boxShadow];
  if (val.width && val.width !== 'full') css.width = val.width;
  if (val.maxWidth) css.maxWidth = val.maxWidth === 'full' ? '100%' : val.maxWidth;
  if (val.height) css.height = val.height;
  if (val.minHeight) css.minHeight = val.minHeight;
  if (val.objectFit) css.objectFit = val.objectFit;
  return css;
}

export function createNewId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultBlock(type: BlockType): EditorBlock {
  const id = createNewId('blk');
  switch (type) {
    case 'heading':
      return { id, type, title: 'Novo Título em Destaque' };
    case 'text':
      return {
        id,
        type,
        text: 'Clique neste texto para editar o parágrafo diretamente pelo painel de propriedades.',
      };
    case 'image':
      return {
        id,
        type,
        imageUrl: 'https://i.postimg.cc/1n3p2X4M/Save-Clip-App-769553675-18108842743957346-713777019540734331-n-jpg.webp',
        imageAlt: 'Imagem ilustrativa da escola',
        subtitle: '',
      };
    case 'gallery':
      return {
        id,
        type,
        title: 'Galeria de Imagens',
        columns: 3,
        items: [
          {
            id: createNewId('gal'),
            title: 'Foto 1',
            imageUrl: 'https://i.postimg.cc/vDPPYFdN/Save-Clip-App-764540143-18108236869957346-7630997006948735557-n-jpg.webp',
          },
          {
            id: createNewId('gal'),
            title: 'Foto 2',
            imageUrl: 'https://i.postimg.cc/V577fQcx/Save-Clip-App-765051976-18108836857957346-7717238391771238957-n-jpg.webp',
          },
          {
            id: createNewId('gal'),
            title: 'Foto 3',
            imageUrl: 'https://i.postimg.cc/nMddFbt5/Save-Clip-App-765159031-18108836848957346-1136275015168813327-n-jpg.webp',
          },
        ],
      };
    case 'button':
      return {
        id,
        type,
        buttonText: 'Saiba Mais',
        buttonUrl: '#formacoes',
      };
    case 'card':
      return {
        id,
        type,
        title: 'Oficina Especial',
        subtitle: 'Novo Módulo',
        text: 'Espaço dedicado ao aprofundamento prático em criação cênica e pesquisa teatral.',
        buttonText: 'Ver detalhes',
        buttonUrl: '#contato',
      };
    case 'services':
      return {
        id,
        type,
        title: 'Nossos Serviços & Atividades',
        columns: 3,
        items: [
          { id: createNewId('srv'), title: 'Oficinas Presenciais', desc: 'Encontros semanais de prática teatral e pesquisa corporal.' },
          { id: createNewId('srv'), title: 'Mentoria Dramatúrgica', desc: 'Acompanhamento individual de projetos de escrita cênica.' },
          { id: createNewId('srv'), title: 'Curadoria e Debates', desc: 'Rodas de conversa e análise crítica de espetáculos.' },
        ],
      };
    case 'products':
      return {
        id,
        type,
        title: 'Cursos & Publicações',
        columns: 2,
        items: [
          {
            id: createNewId('prd'),
            title: 'Caderno de Dramaturgia',
            price: 'R$ 45,00',
            desc: 'Coletânea de textos e exercícios cênicos produzidos pelos núcleos da escola.',
            buttonText: 'Adquirir',
            link: '#contato',
          },
          {
            id: createNewId('prd'),
            title: 'Curso Intensivo de Cena',
            price: 'Inscrições Abertas',
            desc: 'Imersão prática de final de semana com direção e jogos teatrais.',
            buttonText: 'Inscrever-se',
            link: '#formacoes',
          },
        ],
      };
    case 'testimonials':
      return {
        id,
        type,
        title: 'Depoimentos',
        columns: 2,
        items: [
          {
            id: createNewId('dep'),
            title: 'Mariana Souza',
            subtitle: 'Atriz e pesquisadora',
            desc: 'Um espaço raro de escuta e criação rigorosa. As oficinas transformaram minha relação com o texto em cena.',
          },
          {
            id: createNewId('dep'),
            title: 'Lucas Almeida',
            subtitle: 'Dramaturgo',
            desc: 'O Núcleo de Dramaturgia oferece ferramentas reais para experimentar e lapidar a escrita teatral.',
          },
        ],
      };
    case 'banner':
      return {
        id,
        type,
        subtitle: 'Destaque Especial',
        title: 'Temporada de Oficinas e Encontros Abertos',
        text: 'Participe das próximas turmas itinerantes no Rio Grande do Sul.',
        buttonText: 'Quero Participar',
        buttonUrl: '#formacoes',
      };
    case 'video':
      return {
        id,
        type,
        title: 'Registro em Vídeo',
        videoUrl: '',
      };
    case 'form':
      return {
        id,
        type,
        title: 'Entre em Contato',
        subtitle: 'Envie sua dúvida ou manifeste interesse em nossas formações.',
        formFields: {
          askPhone: true,
          submitLabel: 'Enviar Mensagem',
          successMessage: 'Mensagem enviada com sucesso! Em breve nossa equipe responderá.',
        },
      };
    case 'divider':
      return { id, type };
    case 'spacer':
      return { id, type, spacerHeight: 48 };
  }
}

export function createDefaultCustomSection(index: number): CustomSection {
  return {
    id: createNewId('sec'),
    name: `Nova Seção ${index}`,
    visible: true,
    title: 'Nova Seção de Conteúdo',
    subtitle: 'Arraste novos elementos da biblioteca lateral para compor esta seção.',
    blocks: [createDefaultBlock('text')],
  };
}
