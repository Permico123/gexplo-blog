import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import GuideExplorer from '@/components/GuideExplorer';
import { getPublishedPosts } from '@/lib/posts';
import { isGuide } from '@/lib/types';
import { TOPICS, isPriceGuide, priceName, priceRange, priceSpan, topicLabel, topicOf } from '@/lib/topics';
import { renderArticle } from '@/lib/markdown';
import { PHOTOS, TOPIC_PHOTO, coverOf } from '@/lib/photos';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Archivo de transformación',
  description: 'Todas las ediciones del Laboratorio Editorial de GEXPLO. Cada semana documenta un avance real de la transformación hacia una empresa tecnológica de geociencia basada en datos.',
  // Fija la URL principal en gexplo.com aunque la pagina se sirva desde el subdominio
  // (los crawlers de IA bloqueados en gexplo.com la leen desde blog.gexplo.com).
  alternates: { canonical: 'https://gexplo.com/blog' },
};

const BITACORAS = 5;

const sinAcentos = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const fechaLarga = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

interface Props {
  searchParams: Promise<{ ver?: string; tema?: string }>;
}

export default async function BlogPage({ searchParams }: Props) {
  const { ver, tema } = await searchParams;
  const verTodo = ver === 'todo';
  const posts = await getPublishedPosts();
  const guias = posts.filter(isGuide);
  const bitacoras = posts.filter(p => !isGuide(p));
  const [ultima, ...anteriores] = bitacoras;

  const lista = guias.map(p => ({ post: p, nota: renderArticle(p.content, p.title, true) }));
  const items = lista.map(({ post: p, nota }) => ({
    slug: p.slug,
    title: p.title,
    minutes: nota.minutes,
    topic: topicOf(p) as string,
    price: isPriceGuide(p) ? priceSpan(nota.prices) : '',
    search: sinAcentos([p.title, p.subtitle, p.keyIdea, p.tags.join(' '), topicLabel(topicOf(p))].join(' ')),
  }));
  const precios = lista
    .filter(({ post }) => isPriceGuide(post))
    .flatMap(({ post, nota }) => {
      const r = priceRange(nota.prices);
      return r ? [{ slug: post.slug, name: priceName(post.title), value: priceSpan(nota.prices), ...r }] : [];
    })
    .sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  const temas = TOPICS.filter(t => items.some(it => it.topic === t.id)).map(t => {
    const f = TOPIC_PHOTO[t.id];
    return { id: t.id as string, label: t.label, photo: { src: f.img.src, width: f.img.width, height: f.img.height, alt: f.alt, focus: f.focus } };
  });
  const inicial = tema === 'precios' || temas.some(t => t.id === tema) ? tema! : 'todas';

  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gexplo.com';
  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog#blog`,
    name: 'Laboratorio Editorial de GEXPLO',
    description:
      'Bitacora semanal en primera persona del CEO de GEXPLO y guias tecnicas sobre aridos, arena de fractura, hidrogeologia y trazabilidad de datos ambientales.',
    url: `${SITE_URL}/blog`,
    inLanguage: 'es-AR',
    publisher: { '@id': 'https://gexplo.com/#organization' },
    author: {
      '@type': 'Person',
      '@id': 'https://gexplo.com/equipo/pedro-cardoso#person',
      name: 'Pedro Daniel Cardoso Justo',
      jobTitle: 'Geologo - CEO de GEXPLO',
      url: 'https://gexplo.com/equipo/pedro-cardoso',
      sameAs: ['https://www.linkedin.com/in/pedro-cardoso-357066b9/'],
    },
    blogPost: posts.slice(0, 20).map(p => ({
      '@type': 'BlogPosting',
      '@id': `${SITE_URL}/blog/${p.slug}`,
      headline: p.title,
      description: p.subtitle || p.keyIdea,
      datePublished: p.publishedAt,
      url: `${SITE_URL}/blog/${p.slug}`,
      keywords: p.tags.join(', '),
    })),
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <main className="gx">
        <section className="gx-portada">
          <div className="gx-ancho gx-portada-grilla">
            <h1>Guías para decidir sobre agua, suelo, arena y ambiente</h1>
            <p>
              Qué exige la normativa, cómo se hace y cuánto cuesta, explicado por el equipo que hace el trabajo.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PHOTOS.campo.img.src}
            alt={PHOTOS.campo.alt}
            width={PHOTOS.campo.img.width}
            height={PHOTOS.campo.img.height}
            fetchPriority="high"
            style={{ objectPosition: PHOTOS.campo.focus }}
          />
        </section>

        {guias.length > 0 && (
          <section id="guias" className="gx-ancho gx-guias" aria-label="Guías y recursos">
            <GuideExplorer items={items} prices={precios} groups={temas} initial={inicial} initialAll={verTodo} />
          </section>
        )}

        {ultima && (
          <section id="bitacora" className="gx-bitacora">
            <div className="gx-ancho">
              <h2>Bitácora semanal</h2>
              <p className="gx-bajada">El proceso real de la consultora, semana a semana y en primera persona.</p>
              <Link href={`/blog/${ultima.slug}`} className="gx-ultima">
                {coverOf(ultima).own && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverOf(ultima).src} alt="" loading="lazy" />
                )}
                <span>
                  <span className="gx-dato">Semana {ultima.weekNumber}, {fechaLarga(ultima.publishedAt)}</span>
                  <strong>{ultima.title}</strong>
                  <span>{ultima.keyIdea}</span>
                </span>
              </Link>
              <ol className="gx-filas gx-semanas">
                {anteriores.map((p, i) => (
                  <li key={p.id} hidden={!verTodo && i >= BITACORAS}>
                    <Link href={`/blog/${p.slug}`} className="gx-fila">
                      <span className="gx-semana-n">Semana {p.weekNumber}</span>
                      <span className="gx-fila-titulo">{p.title}</span>
                      <time className="gx-fila-dato" dateTime={p.publishedAt}>{fechaLarga(p.publishedAt)}</time>
                    </Link>
                  </li>
                ))}
              </ol>
              {!verTodo && anteriores.length > BITACORAS && (
                <Link href="/blog?ver=todo#bitacora" className="gx-mas-guias">
                  Ver las {bitacoras.length} ediciones
                </Link>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
