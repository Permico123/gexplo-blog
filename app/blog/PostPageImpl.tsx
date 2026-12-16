import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ContactCard from '@/components/ContactCard';
import { getPostBySlug, getPublishedPosts } from '@/lib/posts';
import { Post, isGuide, isVisible } from '@/lib/types';
import { renderArticle } from '@/lib/markdown';
import { isPriceGuide, priceSpan, topicLabel, topicOf } from '@/lib/topics';
import { coverOf } from '@/lib/photos';

// Render dinámico: cada request consulta Supabase en tiempo real.
// Evita el 404 cuando un post se publica después del último build.
export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.gexplo.com';
// Las imágenes OG se generan siempre en el subdominio (app en Vercel).
const OG_ORIGIN = 'https://blog.gexplo.com';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post || !isVisible(post)) {
    return { title: 'Edición no encontrada' };
  }

  const description = post.subtitle || post.keyIdea;
  const ogImageUrl = post.coverImage
    ? post.coverImage
    : `${OG_ORIGIN}/api/og?title=${encodeURIComponent(post.title)}&week=${post.weekNumber}&subtitle=${encodeURIComponent(post.subtitle || post.keyIdea)}`;
  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title: post.title,
    description,
    openGraph: {
      type: 'article',
      url,
      title: `${post.title} · GEXPLO`,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      publishedTime: post.publishedAt,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} · GEXPLO`,
      description,
      images: [ogImageUrl],
    },
    alternates: { canonical: url },
  };
}

/** Guias del mismo tema, primero las que comparten mas etiquetas. */
async function related(post: Post): Promise<Post[]> {
  const topic = topicOf(post);
  const tags = new Set(post.tags.map(t => t.toLowerCase()));
  const shared = (p: Post) => p.tags.filter(t => tags.has(t.toLowerCase())).length;
  return (await getPublishedPosts())
    .filter(p => p.id !== post.id && isGuide(p) && topicOf(p) === topic)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, 4);
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  // Un post agendado a futuro todavia no existe para el visitante.
  if (!post || !isVisible(post)) notFound();

  const guide = isGuide(post);
  // Si el texto empieza con la misma foto de portada, se muestra una sola vez (arriba).
  const opening = /^\s*!\[([^\]]*)\]\(([^)\s]+)[^)]*\)[ \t]*(?:\r?\n|$)/.exec(post.content);
  const samePhoto = opening && post.coverImage && opening[2].split('?')[0] === post.coverImage.split('?')[0] ? opening : null;
  const article = renderArticle(samePhoto ? post.content.slice(samePhoto[0].length) : post.content, post.title, guide);
  const topic = topicOf(post);
  const cover = coverOf(post);
  const more = guide && !article.hasMore ? await related(post) : [];
  const showToc = guide && article.toc.length >= 4;
  const tocList = (
    <ol>
      {article.toc.map(t => (
        <li key={t.id}>
          <a href={`#${t.id}`}>{t.text}</a>
        </li>
      ))}
    </ol>
  );
  const kind = guide ? topicLabel(topic) : `Semana ${post.weekNumber}`;

  // Las guias son material de referencia atemporal: mostrar fecha solo las envejece.
  // En la bitacora la fecha si es parte del contenido, asi que ahi se mantiene.
  // Ojo: esto es solo presentacion. El datePublished del schema conserva la fecha real.
  const date =
    post.publishedAt && !guide
      ? new Date(post.publishedAt).toLocaleDateString('es-AR', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
        })
      : '';

  return (
    <>
      <Header />
      <main className="gx">

        <header className="gx-ancho gx-cabecera">
          <nav aria-label="Ruta" className="gx-ruta">
            <Link href="/blog">{guide ? 'Guías' : 'Bitácora'}</Link>
            <span aria-hidden="true">/</span>
            {guide ? <Link href={`/blog?tema=${topic}`}>{kind}</Link> : <span>{kind}</span>}
          </nav>
          <h1>{post.title}</h1>
          <div className="gx-cabecera-pie">
            {post.subtitle && <p className="gx-cabecera-bajada">{post.subtitle}</p>}
            <p className="gx-dato">
              {date && <time dateTime={post.publishedAt}>{date}</time>}
              <span>{article.minutes} min de lectura</span>
            </p>
          </div>
          {(guide || cover.own) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="gx-cabecera-img"
              src={cover.src}
              alt={cover.own ? samePhoto?.[1] || cover.alt : cover.alt}
              width={cover.width}
              height={cover.height}
              fetchPriority="high"
              style={{ objectPosition: cover.focus }}
            />
          )}
        </header>

        <div className={`gx-ancho gx-cuerpo${showToc ? ' gx-con-indice' : ''}`}>
          {showToc && (
            <nav className="gx-indice" aria-label="En esta guía">
              <details>
                <summary>En esta guía</summary>
                {tocList}
              </details>
              <div>
                <p>En esta guía</p>
                {tocList}
              </div>
            </nav>
          )}

          <article>
            {post.keyIdea && (
              <p className="gx-clave">
                <strong>Idea clave</strong>
                {post.keyIdea}
              </p>
            )}
            <div className="gx-texto" dangerouslySetInnerHTML={{ __html: article.html }} />
            {(guide || article.closing) && <ContactCard title={post.title} html={article.closing} />}
          </article>
        </div>

        {more.length > 0 && (
          <section className="gx-relacionadas">
            <div className="gx-ancho">
              <h2>Seguí con estas guías</h2>
              <ul className="gx-filas">
                {more.map(p => {
                  const a = renderArticle(p.content, p.title, true);
                  return (
                    <li key={p.id}>
                      <Link href={`/blog/${p.slug}`} className="gx-fila">
                        <span className="gx-fila-titulo">{p.title}</span>
                        <span className="gx-fila-dato">{(isPriceGuide(p) && priceSpan(a.prices)) || `${a.minutes} min`}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.subtitle || post.keyIdea,
              datePublished: post.publishedAt,
              dateModified: post.updatedAt,
              author: {
                '@type': 'Person',
                '@id': 'https://gexplo.com/equipo/pedro-cardoso#person',
                name: 'Pedro Daniel Cardoso Justo',
                jobTitle: 'Geologo - CEO de GEXPLO',
                url: 'https://gexplo.com/equipo/pedro-cardoso',
                sameAs: ['https://www.linkedin.com/in/pedro-cardoso-357066b9/'],
                worksFor: { '@id': 'https://gexplo.com/#organization' },
              },
              publisher: { '@id': 'https://gexplo.com/#organization' },
              isPartOf: { '@id': `${SITE_URL}/blog#blog` },
              mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${post.slug}` },
              inLanguage: 'es-AR',
              url: `${SITE_URL}/blog/${post.slug}`,
              keywords: post.tags.join(', '),
            }),
          }}
        />
        {article.faqs.length > 1 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: article.faqs.map(f => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              }).replace(/</g, '\\u003c'),
            }}
          />
        )}
      </main>
      <Footer />
    </>
  );
}
