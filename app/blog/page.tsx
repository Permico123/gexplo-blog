import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import GuideCard from '@/components/GuideCard';
import GuideExplorer from '@/components/GuideExplorer';
import { getPublishedPosts } from '@/lib/posts';
import { Post, isGuide } from '@/lib/types';
import { TOPICS, isPriceGuide, topicLabel, topicOf } from '@/lib/topics';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Archivo de transformación',
  description: 'Todas las ediciones del Laboratorio Editorial de GEXPLO. Cada semana documenta un avance real de la transformación hacia una empresa tecnológica de geociencia basada en datos.',
  // Fija la URL principal en gexplo.com aunque la pagina se sirva desde el subdominio
  // (los crawlers de IA bloqueados en gexplo.com la leen desde blog.gexplo.com).
  alternates: { canonical: 'https://gexplo.com/blog' },
};

const BITACORAS = 6;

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

  const cantidad = (f: (p: Post) => boolean) => guias.filter(f).length;
  const filtros = [
    { id: 'todas', label: 'Todas', count: guias.length },
    { id: 'precios', label: 'Cuánto cuesta', count: cantidad(isPriceGuide) },
    ...TOPICS.map(t => ({ id: t.id as string, label: t.label, count: cantidad(p => topicOf(p) === t.id) })),
  ].filter(f => f.count > 0);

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
            <div>
              <h1>Guías para decidir sobre agua, suelo, arena y ambiente</h1>
              <p>
                Qué exige la normativa, cómo se hace y cuánto cuesta, explicado por el equipo que hace el trabajo.
              </p>
            </div>
            {ultima && (
              <Link href={`/blog/${ultima.slug}`} className="gx-ultima">
                {ultima.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ultima.coverImage} alt="" />
                )}
                <span>
                  <span className="gx-ultima-meta">Última bitácora · Semana {ultima.weekNumber}</span>
                  <strong>{ultima.title}</strong>
                </span>
              </Link>
            )}
          </div>
        </section>

        {guias.length > 0 && (
          <section id="guias" className="gx-ancho gx-seccion" aria-label="Guías y recursos">
            <GuideExplorer
              filters={filtros}
              initial={filtros.some(f => f.id === tema) ? tema! : 'todas'}
              initialAll={verTodo}
              items={guias.map(p => ({
                slug: p.slug,
                topic: topicOf(p),
                price: isPriceGuide(p),
                search: sinAcentos([p.title, p.subtitle, p.keyIdea, p.tags.join(' '), topicLabel(topicOf(p))].join(' ')),
                card: <GuideCard post={p} />,
              }))}
            />
          </section>
        )}

        {ultima && (
          <section id="bitacora" className="gx-bitacora">
            <div className="gx-ancho gx-seccion">
              <h2>Bitácora semanal</h2>
              <p className="gx-bajada">El proceso real de la consultora, semana a semana y en primera persona.</p>
              <ol className="gx-semanas">
                {[ultima, ...anteriores].map((p, i) => (
                  <li key={p.id} hidden={!verTodo && i >= BITACORAS}>
                    <Link href={`/blog/${p.slug}`}>
                      <span className="gx-semana-n">
                        <span>Semana</span> {p.weekNumber}
                      </span>
                      <span>
                        <strong>{p.title}</strong>
                        <span className="gx-semana-idea">{p.keyIdea}</span>
                      </span>
                      <time dateTime={p.publishedAt}>{fechaLarga(p.publishedAt)}</time>
                    </Link>
                  </li>
                ))}
              </ol>
              {!verTodo && bitacoras.length > BITACORAS && (
                <Link href="/blog?ver=todo#bitacora" className="gx-boton gx-boton-claro gx-ver-mas">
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
