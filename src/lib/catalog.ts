import rawCatalogData from '../../public/assets/aistudio/catalogo_bb8c37ef.json';
import celesteJerseyImg from '../assets/images/hero_camiseta_celeste_1795729879048.jpg';
import grafitoJerseyImg from '../assets/images/hero_camiseta_grafito_1795729879168.jpg';
import blancoJerseyImg from '../assets/images/hero_camiseta_blanco_1795729880419.jpg';

export const BRAND_LOGO_SRC =
  '/assets/aistudio/futbol_logo_mejorado_v2_adc79d8f.png';

export type FinishId =
  | 'celeste-clasico'
  | 'grafito-nocturno'
  | 'blanco-mineral';

export type CatalogCategory =
  | 'all'
  | 'uruguay'
  | 'actuales'
  | 'clubes'
  | 'retros';

export type ProductCategory = Exclude<CatalogCategory, 'all'>;

export interface FinishMeta {
  name: string;
  dot: string;
}

export const FINISH_META: Record<FinishId, FinishMeta> = {
  'celeste-clasico': { name: 'Celeste Clásico', dot: '#5AB4F0' },
  'grafito-nocturno': { name: 'Grafito Nocturno', dot: '#2A323D' },
  'blanco-mineral': { name: 'Blanco Mineral', dot: '#EBF0F5' },
};

export const HERO_JERSEY_IMAGES: Record<FinishId, string> = {
  'celeste-clasico': celesteJerseyImg.src,
  'grafito-nocturno': grafitoJerseyImg.src,
  'blanco-mineral': blancoJerseyImg.src,
};

export function formatUYU(amount: number): string {
  return `$U ${amount.toLocaleString('es-UY')}`;
}

export function formatPriceLabel(price: number | null): string {
  return price !== null ? formatUYU(price) : 'Consultar';
}

export interface KitPalette {
  bg: string;
  stripe: string;
  accent: string;
  ink: string;
  pattern: 'solid' | 'stripes' | 'sash' | 'hoop';
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  displayName: string;
  variantLabel: string | null;
  team: string;
  season: string | null;
  sortYear: number;
  dorsal: string | null;
  dorsalNumber: string | null;
  dorsalPlayer: string | null;
  category: ProductCategory;
  categoryLabel: string;
  version: string;
  modalidad: string;
  isImmediateDelivery: boolean;
  modalidadLabel: string;
  price: number | null;
  coverImage: string;
  photoFallback: string | null;
  images: string[];
  palette: KitPalette;
  alt: string;
  description: string;
}

interface RawCatalogProduct {
  id_origen: string | null;
  slug_normalizado: string;
  titulo: string;
  equipo_o_seleccion: string;
  temporada_o_anio: string | null;
  dorsal: string | null;
  categoria: string | null;
  deporte: string;
  version: string;
  modalidad: string;
  precio_uyu: number | null;
  imagenes_ordenadas: string[];
  fuente: string;
  tipo: string;
  activo: boolean;
  portada: string;
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  uruguay: 'Uruguay',
  actuales: 'Selecciones',
  clubes: 'Clubes',
  retros: 'Retros',
};

export const CATALOG_CATEGORIES: { id: CatalogCategory; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'uruguay', label: 'Uruguay' },
  { id: 'actuales', label: 'Selecciones' },
  { id: 'clubes', label: 'Clubes' },
  { id: 'retros', label: 'Retros' },
];

export const JERSEY_SIZES = ['S', 'M', 'L', 'XL'] as const;
export type JerseySize = (typeof JERSEY_SIZES)[number];

const TEAM_PALETTES: Record<string, KitPalette> = {
  uruguay: {
    bg: '#4FA9DC',
    stripe: '#0B1233',
    accent: '#F6F8FA',
    ink: '#0B1233',
    pattern: 'solid',
  },
  'peñarol (curcc)': {
    bg: '#14171D',
    stripe: '#F2C21A',
    accent: '#F2C21A',
    ink: '#F6F8FA',
    pattern: 'stripes',
  },
  peñarol: {
    bg: '#14171D',
    stripe: '#F2C21A',
    accent: '#F2C21A',
    ink: '#F6F8FA',
    pattern: 'stripes',
  },
  nacional: {
    bg: '#F2F5F8',
    stripe: '#143B82',
    accent: '#C8202F',
    ink: '#0B1233',
    pattern: 'hoop',
  },
  'manchester united': {
    bg: '#B81D24',
    stripe: '#161920',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  noruega: {
    bg: '#C01E35',
    stripe: '#0F2A5A',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'sash',
  },
  como: {
    bg: '#12499B',
    stripe: '#0B214A',
    accent: '#7AC4F5',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  españa: {
    bg: '#B61A2C',
    stripe: '#EAB308',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  liverpool: {
    bg: '#A6192E',
    stripe: '#14453B',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  arsenal: {
    bg: '#C8102E',
    stripe: '#EAEFF4',
    accent: '#F2C21A',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  boca: {
    bg: '#0E2E6D',
    stripe: '#F2C01E',
    accent: '#F2C01E',
    ink: '#F6F8FA',
    pattern: 'hoop',
  },
  alemania: {
    bg: '#ECEFF4',
    stripe: '#1A1F28',
    accent: '#C8202F',
    ink: '#121820',
    pattern: 'sash',
  },
  italia: {
    bg: '#1652A4',
    stripe: '#0C214A',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  colombia: {
    bg: '#E8BA1A',
    stripe: '#123472',
    accent: '#C8202F',
    ink: '#0B1233',
    pattern: 'solid',
  },
  'real madrid': {
    bg: '#EFF2F6',
    stripe: '#1C2541',
    accent: '#C29D3B',
    ink: '#121820',
    pattern: 'solid',
  },
  argentina: {
    bg: '#68B4E4',
    stripe: '#F4F7FA',
    accent: '#0B1233',
    ink: '#0B1233',
    pattern: 'stripes',
  },
  brasil: {
    bg: '#E8C117',
    stripe: '#177344',
    accent: '#123472',
    ink: '#0B1233',
    pattern: 'solid',
  },
  barcelona: {
    bg: '#1B3678',
    stripe: '#9A1D3D',
    accent: '#E8BA1A',
    ink: '#F6F8FA',
    pattern: 'stripes',
  },
  camerún: {
    bg: '#166E41',
    stripe: '#C8202F',
    accent: '#F2C21A',
    ink: '#F6F8FA',
    pattern: 'solid',
  },
  'cabo verde': {
    bg: '#16468A',
    stripe: '#C81D25',
    accent: '#F2C21A',
    ink: '#F6F8FA',
    pattern: 'hoop',
  },
  escocia: {
    bg: '#122248',
    stripe: '#2D4D91',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'sash',
  },
  marruecos: {
    bg: '#9E1B24',
    stripe: '#14663B',
    accent: '#F6F8FA',
    ink: '#F6F8FA',
    pattern: 'hoop',
  },
  'inter miami': {
    bg: '#E88FB2',
    stripe: '#171A21',
    accent: '#171A21',
    ink: '#14171D',
    pattern: 'solid',
  },
  portugal: {
    bg: '#9C1B28',
    stripe: '#165A38',
    accent: '#EAB308',
    ink: '#F6F8FA',
    pattern: 'sash',
  },
};

const DEFAULT_PALETTE: KitPalette = {
  bg: '#17203D',
  stripe: '#303E63',
  accent: '#5AB4F0',
  ink: '#F6F8FA',
  pattern: 'solid',
};

function getPaletteForItem(team: string, slug: string): KitPalette {
  if (slug === 'nacional-2026-golero') {
    return {
      bg: '#16243D',
      stripe: '#2A7EC8',
      accent: '#C8F526',
      ink: '#F6F8FA',
      pattern: 'sash',
    };
  }
  const key = team.trim().toLowerCase();
  return TEAM_PALETTES[key] ?? DEFAULT_PALETTE;
}

function parseDorsal(dorsal: string | null): {
  number: string | null;
  player: string | null;
} {
  if (!dorsal) return { number: null, player: null };
  const match = dorsal.match(/#(\d+)/);
  const number = match ? match[1] : null;
  const player = dorsal.replace(/#\d+/, '').trim() || null;
  return { number, player };
}

function parseSortYear(season: string | null): number {
  if (!season) return 2025;
  const match = season.match(/\d{4}/g);
  if (!match || match.length === 0) return 2025;
  return Number(match[match.length - 1]);
}

function parseVariantLabel(slug: string): string | null {
  const match = slug.match(/-v(\d+)$/);
  if (!match) return null;
  return `Edición ${match[1]}`;
}

function normalizeCategory(raw: string | null): ProductCategory {
  if (
    raw === 'uruguay' ||
    raw === 'actuales' ||
    raw === 'clubes' ||
    raw === 'retros'
  ) {
    return raw;
  }
  return 'clubes';
}

function buildDescription(item: {
  team: string;
  season: string | null;
  dorsal: string | null;
  category: ProductCategory;
  version: string;
  isImmediateDelivery: boolean;
}): string {
  const parts: string[] = [];
  if (item.category === 'retros') {
    parts.push(
      `Edición retro de colección de ${item.team}${
        item.season ? ` temporada ${item.season}` : ''
      }.`
    );
  } else if (item.category === 'uruguay') {
    parts.push(
      `Camiseta de fútbol uruguayo ${item.team}${
        item.season ? ` ${item.season}` : ''
      } con terminaciones de alta definición.`
    );
  } else {
    parts.push(
      `Camiseta ${item.team}${
        item.season ? ` temporada ${item.season}` : ''
      } confeccionada en tejido técnico respirable.`
    );
  }

  if (item.dorsal) {
    parts.push(`Incluye estampado dorsal ${item.dorsal}.`);
  }
  if (item.version && item.version !== 'A confirmar') {
    parts.push(`Versión ${item.version}.`);
  }
  parts.push(
    item.isImmediateDelivery
      ? 'Stock disponible para entrega inmediata y envíos a los 19 departamentos de Uruguay.'
      : 'Disponibilidad y talle a confirmar con despacho a todo el Uruguay.'
  );
  return parts.join(' ');
}

const rawProducts = (rawCatalogData.productos ?? []) as RawCatalogProduct[];

export const CATALOG_PRODUCTS: CatalogProduct[] = rawProducts
  .filter((item) => item.activo && item.tipo === 'producto')
  .map((item) => {
    const category = normalizeCategory(item.categoria);
    const { number: dorsalNumber, player: dorsalPlayer } = parseDorsal(
      item.dorsal
    );
    const variantLabel = parseVariantLabel(item.slug_normalizado);
    const isImmediateDelivery = item.modalidad === 'entrega_inmediata';
    const displayName = variantLabel
      ? `${item.titulo} (${variantLabel})`
      : item.titulo;
    const palette = getPaletteForItem(
      item.equipo_o_seleccion,
      item.slug_normalizado
    );

    const photoFallback =
      item.slug_normalizado === 'uruguay-2026' ? celesteJerseyImg.src : null;

    return {
      id: item.slug_normalizado,
      slug: item.slug_normalizado,
      name: item.titulo,
      displayName,
      variantLabel,
      team: item.equipo_o_seleccion,
      season: item.temporada_o_anio,
      sortYear: parseSortYear(item.temporada_o_anio),
      dorsal: item.dorsal,
      dorsalNumber,
      dorsalPlayer,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      version: item.version || 'A confirmar',
      modalidad: item.modalidad,
      isImmediateDelivery,
      modalidadLabel: isImmediateDelivery
        ? 'Entrega inmediata'
        : 'A confirmar',
      price: typeof item.precio_uyu === 'number' ? item.precio_uyu : null,
      coverImage: item.portada || item.imagenes_ordenadas[0] || '',
      photoFallback,
      images:
        item.imagenes_ordenadas && item.imagenes_ordenadas.length > 0
          ? item.imagenes_ordenadas
          : item.portada
            ? [item.portada]
            : [],
      palette,
      alt: `${item.titulo} — Fútbol en la Piel`,
      description: buildDescription({
        team: item.equipo_o_seleccion,
        season: item.temporada_o_anio,
        dorsal: item.dorsal,
        category,
        version: item.version,
        isImmediateDelivery,
      }),
    };
  });
