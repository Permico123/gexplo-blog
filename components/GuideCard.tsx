import Link from 'next/link';
import TopicArt from './TopicArt';
import { Post } from '@/lib/types';
import { isPriceGuide, priceSpan, topicLabel, topicOf } from '@/lib/topics';
import { renderArticle } from '@/lib/markdown';

/** Tarjeta de una guia: foto o ilustracion, tema, titulo y, si es de precios, el rango. */
export default function GuideCard({ post }: { post: Post }) {
  const topic = topicOf(post);
  const article = renderArticle(post.content, post.title);
  const price = isPriceGuide(post) ? priceSpan(article.prices) : '';

  return (
    <Link href={`/blog/${post.slug}`} className="gx-tarjeta">
      <span className="gx-tarjeta-img">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImage} alt="" loading="lazy" decoding="async" />
        ) : (
          <TopicArt topic={topic} seed={post.slug} />
        )}
        {price && <span className="gx-tarjeta-precio" aria-hidden="true">{price}</span>}
      </span>
      <span className="gx-tarjeta-meta">
        {topicLabel(topic)} · {article.minutes} min
      </span>
      <h3>{post.title}</h3>
      {price && <span className="gx-tarjeta-precio-celular">{price}</span>}
    </Link>
  );
}
