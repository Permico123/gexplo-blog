import { Post } from './types';
import { PriceRow } from './markdown';

// Tema de cada guia, deducido de la direccion, el titulo y las etiquetas.
// No requiere cargar nada nuevo desde el panel.
export type TopicId = 'agua' | 'arena' | 'suelo' | 'ambiente' | 'datos';

export const TOPICS: { id: TopicId; label: string }[] = [
  { id: 'agua', label: 'Agua' },
  { id: 'arena', label: 'Arena' },
  { id: 'suelo', label: 'Suelo y pasivos' },
  { id: 'ambiente', label: 'Ambiente' },
  { id: 'datos', label: 'Datos y tecnología' },
];

// El orden importa: "pasivo ambiental de una estacion" es suelo, no ambiente.
const RULES: [TopicId, RegExp][] = [
  ['datos', /trazabilidad|blockchain|-ia-|leapfrog|laboratorio-propio|integrada/],
  ['suelo', /estacion|suelo|pasivo|remediar|hidrocarburos/],
  ['arena', /arena|crush|aridos|cantera|iso-13503|granulometrica/],
  ['agua', /agua|pozo|hidrogeolog|acuifero|bombeo|corufa/],
  ['ambiente', /ambiental|monitore|impacto/],
];

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');

export function topicOf(post: Pick<Post, 'slug' | 'title' | 'tags'>): TopicId {
  for (const source of [`-${post.slug}-`, `-${slug(post.title)}-`, `-${post.tags.map(slug).join('-')}-`]) {
    for (const [id, re] of RULES) if (re.test(source)) return id;
  }
  return 'datos';
}

export function topicLabel(id: TopicId): string {
  return TOPICS.find(t => t.id === id)!.label;
}

export function isPriceGuide(post: Pick<Post, 'title'>): boolean {
  return /cu[aá]nto\s+(cuesta|sale|vale)/i.test(post.title);
}

/** "USD 80 a 600" a partir de los precios de la nota. */
export function priceSpan(rows: PriceRow[]): string {
  const priced = rows.filter(r => r.lo !== undefined && r.hi !== undefined);
  if (!priced.length) return '';
  const lo = Math.min(...priced.map(r => r.lo!));
  const top = priced.reduce((a, b) => (b.hi! > a.hi! ? b : a));
  const f = (n: number) => n.toLocaleString('es-AR');
  return `USD ${f(lo)} a ${f(top.hi!)}${top.open ? ' o más' : ''}`;
}

/** Minimo y maximo de una guia de precios, para compararla con las demas. */
export function priceRange(rows: PriceRow[]): { lo: number; hi: number; open: boolean } | null {
  const priced = rows.filter(r => r.lo !== undefined && r.hi !== undefined);
  if (!priced.length) return null;
  const top = priced.reduce((a, b) => (b.hi! > a.hi! ? b : a));
  return { lo: Math.min(...priced.map(r => r.lo!)), hi: top.hi!, open: !!top.open };
}

/** "¿Cuánto cuesta un análisis de agua de pozo?" -> "Análisis de agua de pozo" */
export function priceName(title: string): string {
  const t = title
    .replace(/^¿?\s*cu[aá]nto\s+(cuesta|sale|vale)\s+/i, '')
    .replace(/\?.*$/, '')
    .replace(/^(un|una|el|la)\s+/i, '')
    .replace(/\s+en\s+20\d\d$/, '')
    .replace(/\s+en argentina$/i, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
