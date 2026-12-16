/**
 * lib/posts.ts
 *
 * Writes (createPost / updatePost / deletePost) use postgres.js via getDb()
 * which connects DIRECTLY to PostgreSQL, bypassing PostgREST and its schema
 * cache entirely.  This permanently fixes PGRST204 errors caused by stale
 * PostgREST schema caches on Supabase free tier.
 *
 * Reads still use the Supabase JS client (PostgREST SELECT * never touches
 * the schema cache for column names, only for table existence).
 */
import { createAdminClient } from './supabase';
import { getDb } from './db';
import { Post, PostInput, PostStatus, isVisible } from './types';

// ─── Row → Post mapper ─────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToPost(row: Record<string, any>): Post {
  return {
    id:          row.id as string,
    title:       row.title as string,
    subtitle:    (row.subtitle as string) || undefined,
    slug:        row.slug as string,
    keyIdea:     row.key_idea as string,
    content:     row.content as string,
    coverImage:  (row.cover_image as string) || undefined,
    tags:        (row.tags as string[]) || [],
    weekNumber:  row.week_number as number,
    status:      row.status as PostStatus,
    publishedAt: (row.published_at as string) || undefined,
    createdAt:   row.created_at as string,
    updatedAt:   row.updated_at as string,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────────────────────────

/** Todo, incluidos borradores y programados. SOLO para el panel: no usar en paginas ni rutas publicas. */
export async function getAllPosts(): Promise<Post[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(rowToPost);
  } catch (err) {
    console.error('[posts] getAllPosts error:', err);
    return [];
  }
}

export async function getPublishedPosts(): Promise<Post[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'PUBLISHED')
      .order('published_at', { ascending: false });
    if (error) throw error;
    // Excluye los programados a futuro: aparecen solos al llegar su fecha.
    return (data ?? []).map(rowToPost).filter(p => isVisible(p));
  } catch (err) {
    console.error('[posts] getPublishedPosts error:', err);
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return undefined; // no rows
      throw error;
    }
    if (!data) return undefined;
    return rowToPost(data);
  } catch (err) {
    console.error('[posts] getPostBySlug error:', err);
    return undefined;
  }
}

export async function getPostById(id: string): Promise<Post | undefined> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return undefined; // no rows
      throw error;
    }
    if (!data) return undefined;
    return rowToPost(data);
  } catch (err) {
    console.error('[posts] getPostById error:', err);
    return undefined;
  }
}

export async function createPost(input: PostInput): Promise<Post> {
  // Direct postgres.js write — bypasses PostgREST schema cache entirely.
  const sql = getDb();
  const rows = await sql`
    INSERT INTO posts
      (title, subtitle, slug, key_idea, content, cover_image, tags, week_number, status, published_at)
    VALUES (
      ${input.title},
      ${input.subtitle     || null},
      ${input.slug},
      ${input.keyIdea},
      ${input.content},
      ${input.coverImage   || null},
      ${input.tags         || []},
      ${input.weekNumber   ?? 1},
      ${input.status       || 'DRAFT'},
      ${input.publishedAt  || null}
    )
    RETURNING *
  `;
  if (!rows.length) throw new Error('[createPost] no row returned');
  return rowToPost(rows[0] as Record<string, unknown>);
}

export async function updatePost(
  id: string,
  input: Partial<PostInput>,
): Promise<Post | null> {
  try {
    const current = await getPostById(id);
    if (!current) return null;

    // Direct postgres.js write — bypasses PostgREST schema cache entirely.
    const sql = getDb();
    const rows = await sql`
      UPDATE posts SET
        title        = ${input.title        ?? current.title},
        subtitle     = ${input.subtitle     ?? current.subtitle     ?? null},
        slug         = ${input.slug         ?? current.slug},
        key_idea     = ${input.keyIdea      ?? current.keyIdea},
        content      = ${input.content      ?? current.content},
        cover_image  = ${input.coverImage   ?? current.coverImage   ?? null},
        tags         = ${input.tags         ?? current.tags         ?? []},
        week_number  = ${input.weekNumber   ?? current.weekNumber},
        status       = ${input.status       ?? current.status},
        published_at = ${input.publishedAt  ?? current.publishedAt  ?? null},
        updated_at   = now()
      WHERE id = ${id}
      RETURNING *
    `;
    if (!rows.length) return null;
    return rowToPost(rows[0] as Record<string, unknown>);
  } catch (err) {
    console.error('[posts] updatePost error:', err);
    return null;
  }
}

export async function deletePost(id: string): Promise<boolean> {
  try {
    const sql = getDb();
    await sql`DELETE FROM posts WHERE id = ${id}`;
    return true;
  } catch (err) {
    console.error('[posts] deletePost error:', err);
    return false;
  }
}
