/**
 * Conversor Markdown -> HTML del blog.
 *
 * Alcance: contenido editorial propio, escrito desde /admin.
 * NO es un sanitizador completo. La deuda tecnica es migrar a un parser
 * Markdown con sanitizacion formal (por ejemplo remark + rehype-sanitize).
 *
 * renderMarkdown(): HTML simple.
 * renderArticle():  lo mismo, mas lo que necesita la pagina de una nota: indice,
 * preguntas frecuentes, tabla de precios con barras, pasos numerados y cierre.
 * Todo sale de como ya se escriben las guias: no hace falta sintaxis nueva.
 */

/** Allowlist de destinos. Todo lo demas se degrada a texto plano. */
export function isSafeHref(raw: string): boolean {
  const href = raw.trim();
  if (!href) return false;
  if (/^\/\//.test(href)) return false; // bloquea URLs protocol-relative //host/path
  if (/^(\/|#|\.\/|\.\.\/)/.test(href)) return true;
  return /^(https?:|mailto:|tel:)/i.test(href);
}

export function escapeAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ─── Texto en linea ────────────────────────────────────────────────

function inline(text: string): string {
  return text
    // Imagenes antes que enlaces porque ![alt](src) contiene [alt](src)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, alt: string, src: string) =>
      isSafeHref(src)
        ? `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async">`
        : escapeAttr(alt)
    )
    // Enlaces Markdown. Sin target="_blank" y sin rel automatico.
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, label: string, href: string) =>
      isSafeHref(href) ? `<a href="${escapeAttr(href)}">${label}</a>` : label
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>');
}

/** Neutralizacion minima del HTML crudo. Va sobre el texto completo, antes de separar lineas. */
function stripDangerous(s: string): string {
  return s
    .replace(/<\s*\/?\s*(script|iframe|object|embed|form|style)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

/** Texto sin marcas, para el indice y los datos estructurados. */
export function plain(md: string): string {
  return md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(s: string): string {
  return plain(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Bloques ───────────────────────────────────────────────────────

type Block =
  | { t: 'h'; level: 2 | 3 | 4; text: string }
  | { t: 'p'; text: string; tight: boolean } // tight: sin linea en blanco antes
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[]; start: number }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'quote'; lines: string[] }
  | { t: 'hr' };

const RE_UL = /^\s{0,3}[-*+]\s+(.+)$/;
const RE_OL = /^\s{0,3}(\d{1,3})[.)]\s+(.+)$/;
const RE_HR = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const RE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function cells(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

function parse(content: string): Block[] {
  const lines = stripDangerous(content.replace(/\r\n?/g, '\n')).split('\n');
  const out: Block[] = [];
  let blank = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) { blank = true; continue; }

    const h = /^(#{1,4}) (.+)$/.exec(line);
    if (h) {
      out.push({ t: 'h', level: Math.max(2, h[1].length) as 2 | 3 | 4, text: h[2].trim() });
    } else if (RE_HR.test(line)) {
      out.push({ t: 'hr' });
    } else if (/^\s*\|/.test(line) && RE_SEP.test(lines[i + 1] ?? '')) {
      const head = cells(line);
      const rows: string[][] = [];
      i++;
      while (/^\s*\|/.test(lines[i + 1] ?? '')) rows.push(cells(lines[++i]));
      out.push({ t: 'table', head, rows });
    } else if (/^> ?/.test(line)) {
      const q = [line.replace(/^> ?/, '')];
      while (/^>/.test(lines[i + 1] ?? '')) q.push(lines[++i].replace(/^> ?/, ''));
      out.push({ t: 'quote', lines: q.filter(l => l.trim()) });
    } else if (RE_UL.test(line) || RE_OL.test(line)) {
      const ordered = !RE_UL.test(line);
      const re = ordered ? RE_OL : RE_UL;
      const items: string[] = [];
      const start = ordered ? Number(RE_OL.exec(line)![1]) : 1;
      for (;;) {
        const m = re.exec(lines[i])!;
        items.push((ordered ? m[2] : m[1]).trim());
        // Continuacion con sangria: pertenece al mismo item.
        while (/^\s{2,}\S/.test(lines[i + 1] ?? '') && !RE_UL.test(lines[i + 1]) && !RE_OL.test(lines[i + 1])) {
          items[items.length - 1] += ' ' + lines[++i].trim();
        }
        // Items separados por una linea en blanco siguen siendo la misma lista.
        let next = i + 1;
        while (next < lines.length && !lines[next].trim()) next++;
        const nm = next < lines.length ? re.exec(lines[next]) : null;
        if (!nm || (ordered && Number(nm[1]) !== start + items.length)) break;
        i = next;
      }
      out.push(ordered ? { t: 'ol', items, start } : { t: 'ul', items });
    } else {
      out.push({ t: 'p', text: line.trim(), tight: !blank });
    }
    blank = false;
  }
  return out;
}

// ─── Precios ───────────────────────────────────────────────────────

export interface PriceRow {
  label: string;
  value: string;
  lo?: number;
  hi?: number;
  open?: boolean; // termina en "+"
}

const RE_PRICE = /USD\s*([\d.]+)\s*(?:[–—-]|a)\s*(?:USD\s*)?([\d.]+)\s*(\+)?/;

function priceRow(label: string, value: string): PriceRow {
  const m = RE_PRICE.exec(value);
  const num = (s: string) => Number(s.replace(/\./g, ''));
  return {
    label: plain(label).replace(/:$/, ''),
    value: plain(value).replace(/\.$/, ''),
    ...(m ? { lo: num(m[1]), hi: num(m[2]), open: !!m[3] } : {}),
  };
}

/** "Etiqueta: USD 80–150" con o sin negrita. */
function priceFromLine(s: string): PriceRow | null {
  const m = /^(?:\*\*)?([^:*]{3,110}?)(?::\*\*|\*\*:|:)\s*(.{3,80})$/.exec(s.trim());
  if (!m) return null;
  return /USD|según/i.test(m[2]) ? priceRow(m[1], m[2]) : null;
}

/** Filas de precio si el bloque es una lista de precios; si no, null. */
function asPrices(rows: (PriceRow | null)[]): PriceRow[] | null {
  if (rows.length < 2 || rows.some(r => !r)) return null;
  const ok = rows as PriceRow[];
  return ok.filter(r => r.lo !== undefined).length >= 2 ? ok : null;
}

function pricesHtml(rows: PriceRow[], bars: boolean): string {
  const max = Math.max(...rows.map(r => r.hi ?? 0));
  const body = rows
    .map(r => {
      let bar = '';
      if (bars) {
        if (r.lo !== undefined && r.hi !== undefined) {
          const left = (r.lo / max) * 100;
          const width = Math.max(2.5, ((r.hi - r.lo) / max) * 100);
          bar = `<span class="gx-barra${r.open ? ' gx-barra-abierta' : ''}" aria-hidden="true"><i style="left:${Math.min(left, 97.5).toFixed(1)}%;width:${width.toFixed(1)}%"></i></span>`;
        } else {
          bar = '<span class="gx-barra" aria-hidden="true"></span>';
        }
      }
      return `<tr><th scope="row">${r.label}</th><td>${bar}<span class="gx-valor">${r.value}</span></td></tr>`;
    })
    .join('');
  return `<div class="gx-precios${bars ? '' : ' gx-precios-simple'}"><table><tbody>${body}</tbody></table></div>`;
}

// ─── Render ────────────────────────────────────────────────────────

function listHtml(items: string[], tag: 'ul' | 'ol', start = 1): string {
  const attr = tag === 'ol' && start !== 1 ? ` start="${start}"` : '';
  return `<${tag}${attr}>${items.map(i => `<li>${inline(i)}</li>`).join('\n')}</${tag}>`;
}

function tableHtml(head: string[], rows: string[][]): string {
  return (
    '<div class="gx-tabla"><table><thead><tr>' +
    head.map(c => `<th scope="col">${inline(c)}</th>`).join('') +
    '</tr></thead><tbody>' +
    rows.map(r => `<tr>${head.map((_h, i) => `<td>${inline(r[i] ?? '')}</td>`).join('')}</tr>`).join('') +
    '</tbody></table></div>'
  );
}

function paragraph(text: string): string {
  // Imagen o HTML de bloque en linea propia: sin <p> alrededor.
  const html = inline(text);
  if (/^!\[[^\]]*\]\([^)]*\)$/.test(text) && /^<img\b/.test(html)) return html;
  if (/^<(h[2-4]|ul|ol|li|p|blockquote|hr|div|table|figure|img)\b/i.test(text)) return html;
  return `<p>${html}</p>`;
}

function blockHtml(b: Block): string {
  switch (b.t) {
    case 'h': return `<h${b.level}>${inline(b.text)}</h${b.level}>`;
    case 'p': return paragraph(b.text);
    case 'ul': return listHtml(b.items, 'ul');
    case 'ol': return listHtml(b.items, 'ol', b.start);
    case 'table': return tableHtml(b.head, b.rows);
    case 'quote': return `<blockquote>${b.lines.map(l => `<p>${inline(l)}</p>`).join('')}</blockquote>`;
    case 'hr': return '<hr>';
  }
}

export function renderMarkdown(content: string): string {
  return parse(content).map(blockHtml).join('\n');
}

export interface Article {
  html: string;
  /** Texto de cierre de GEXPLO, separado para mostrarlo junto a los botones de contacto. */
  closing: string;
  toc: { id: string; text: string }[];
  faqs: { q: string; a: string }[];
  /** Primer bloque de precios de la nota, si tiene. */
  prices: PriceRow[];
  /** Ya trae sus propias lecturas recomendadas. */
  hasMore: boolean;
  minutes: number;
}

const RE_FAQ = /^preguntas frecuentes/i;
const RE_MORE = /^(para seguir leyendo|la serie completa)/i;
const RE_STEP = /^(?:(etapa|paso)\s+)?(\d{1,2})[.:]\s+(.+)$/i;

/**
 * guide: en las guias, un renglon entero en negrita funciona como subtitulo y
 * una pregunta suelta se destaca. En la bitacora el texto queda como fue escrito.
 */
export function renderArticle(content: string, title = '', guide = false): Article {
  const blocks = parse(content);
  const html: string[] = [];
  const toc: Article['toc'] = [];
  const faqs: Article['faqs'] = [];
  const closing: string[] = [];
  const ids = new Set<string>();
  let prices: PriceRow[] = [];
  let hasMore = false;
  let section: 'text' | 'faq' | 'more' = 'text';

  // Lista de precios: la primera lleva barras; si se repite al final, va simple.
  const pushPrices = (rows: PriceRow[]) => {
    html.push(pricesHtml(rows, prices.length === 0));
    if (prices.length === 0) prices = rows;
  };

  const question = (b: Block | undefined): string | null => {
    if (!b) return null;
    if (b.t === 'h' && b.level > 2) return b.text;
    if (b.t !== 'p') return null;
    const m = /^\*\*(.+\?)\*\*$/.exec(b.text);
    return m ? m[1] : null;
  };

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];

    // Cierre: desde "GEXPLO ..." (en negrita o como subtitulo ###) hasta el proximo separador.
    const opensClosing =
      (b.t === 'p' && /^\*\*GEXPLO\b/.test(b.text)) || (b.t === 'h' && b.level > 2 && /^GEXPLO\b/.test(b.text));
    if (opensClosing && blocks.slice(i + 1).every(n => n.t !== 'h')) {
      if (html[html.length - 1] === '<hr>') html.pop();
      let j = i;
      for (; j < blocks.length && blocks[j].t !== 'hr'; j++) {
        const c = blocks[j];
        closing.push(c.t === 'h' ? `<p><strong>${inline(c.text)}</strong></p>` : blockHtml(c));
      }
      i = j - 1;
      continue;
    }

    if (b.t === 'h') {
      // Titulo repetido al principio del texto.
      if (i === 0 && plain(b.text) === title.trim()) continue;

      if (b.level === 2) {
        section = RE_FAQ.test(b.text) ? 'faq' : RE_MORE.test(b.text) ? 'more' : 'text';
        if (section === 'more') hasMore = true;
      }
      let id = '';
      if (b.level === 2) {
        const base = slugify(b.text) || 'seccion';
        id = base;
        for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
        ids.add(id);
        if (section !== 'more') toc.push({ id, text: plain(b.text) });
      }
      const step = RE_STEP.exec(b.text);
      const inner = step
        ? `<span class="gx-n" aria-hidden="true">${step[2]}</span><span class="gx-solo-lector">${step[1] ? `${step[1]} ` : ''}${step[2]}: </span><span class="gx-paso-texto">${inline(step[3])}</span>`
        : inline(b.text);
      const cls = step ? ' class="gx-paso"' : '';
      html.push(`<h${b.level}${id ? ` id="${id}"` : ''}${cls}>${inner}</h${b.level}>`);
      continue;
    }

    // Preguntas frecuentes: pregunta en negrita (o ###) y todo lo que sigue hasta la proxima.
    if (section === 'faq') {
      const q = question(b);
      if (q) {
        const answer: Block[] = [];
        while (i + 1 < blocks.length) {
          const n = blocks[i + 1];
          if (n.t === 'hr' || (n.t === 'h' && n.level === 2) || question(n)) break;
          if (n.t === 'p' && /^\*\*GEXPLO\b/.test(n.text)) break;
          answer.push(n);
          i++;
        }
        faqs.push({
          q: plain(q),
          a: answer.map(a => (a.t === 'p' ? plain(a.text) : 'items' in a ? a.items.map(plain).join('; ') : '')).filter(Boolean).join(' '),
        });
        html.push(
          `<details class="gx-faq"${faqs.length === 1 ? ' open' : ''}><summary>${inline(q)}</summary><div>${answer.map(blockHtml).join('\n')}</div></details>`,
        );
        continue;
      }
    }

    if (b.t === 'ul') {
      const rows = asPrices(b.items.map(priceFromLine));
      if (rows) { pushPrices(rows); continue; }
    }

    if (b.t === 'table' && b.head.length === 2 && /rango|valor|precio|costo/i.test(b.head[1])) {
      const rows = asPrices(b.rows.map(r => priceRow(r[0], r[1] ?? '')));
      if (rows) { pushPrices(rows); continue; }
    }

    if (b.t === 'p') {
      // Renglones seguidos del tipo "Etiqueta: USD 80–150".
      const run = [b.text];
      for (let j = i + 1; j < blocks.length; j++) {
        const n = blocks[j];
        if (n.t !== 'p' || !n.tight || !priceFromLine(n.text)) break;
        run.push(n.text);
      }
      const rows = asPrices(run.map(priceFromLine));
      if (rows) { pushPrices(rows); i += run.length - 1; continue; }

      // Aviso legal al pie: un parrafo entero en cursiva despues del cierre.
      if (closing.length && /^\*[^*].*[^*]\*$/.test(b.text)) {
        if (html[html.length - 1] === '<hr>') html.pop();
        html.push(`<p class="gx-nota">${inline(b.text.slice(1, -1))}</p>`);
        continue;
      }
    }

    if (guide && b.t === 'p') {
      const bold = /^\*\*([^*]+)\*\*$/.exec(b.text)?.[1].trim();
      const line = bold ?? b.text;
      if (/^¿[^?]{8,170}\?$/.test(line)) {
        html.push(`<p class="gx-pregunta">${inline(line)}</p>`);
        continue;
      }
      if (bold && bold.length < 90 && !/[=.:]$|=/.test(bold) && blocks[i + 1] && blocks[i + 1].t !== 'h') {
        const step = RE_STEP.exec(bold);
        html.push(
          step
            ? `<h3 class="gx-paso"><span class="gx-n" aria-hidden="true">${step[2]}</span><span class="gx-solo-lector">${step[2]}: </span><span class="gx-paso-texto">${inline(step[3])}</span></h3>`
            : `<h3>${inline(bold)}</h3>`,
        );
        continue;
      }
    }

    if (section === 'more' && (b.t === 'ul' || b.t === 'ol')) {
      html.push(`<div class="gx-mas">${blockHtml(b)}</div>`);
      continue;
    }

    html.push(blockHtml(b));
  }

  while (html[html.length - 1] === '<hr>') html.pop();

  return {
    html: html.join('\n'),
    closing: closing.join('\n'),
    toc,
    faqs: faqs.filter(f => f.a),
    prices,
    hasMore,
    minutes: Math.max(1, Math.round(plain(content).split(' ').length / 200)),
  };
}
