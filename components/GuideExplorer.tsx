'use client';

import { useState } from 'react';

export interface GuideItem {
  slug: string;
  title: string;
  minutes: number;
  topic: string;
  /** "USD 800 a 5.000" si es una guia de precios. */
  price: string;
  /** Texto en minusculas y sin acentos para el buscador. */
  search: string;
}
export interface PriceItem {
  slug: string;
  name: string;
  value: string;
  lo: number;
  hi: number;
  open: boolean;
}
export interface TopicGroup {
  id: string;
  label: string;
  photo: { src: string; alt: string; focus: string; width: number; height: number };
}

const FIRST = 6;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function Row({ it, hidden }: { it: GuideItem; hidden?: boolean }) {
  return (
    <li hidden={hidden}>
      <a href={`/blog/${it.slug}`} className="gx-fila">
        <span className="gx-fila-titulo">{it.title}</span>
        <span className="gx-fila-dato">{it.price || `${it.minutes} min`}</span>
      </a>
    </li>
  );
}

/** Rangos de todas las guias de precios sobre una misma escala (logaritmica, por decadas). */
function PriceTable({ rows }: { rows: PriceItem[] }) {
  const lo = Math.floor(Math.log10(Math.min(...rows.map(r => r.lo))) * 2) / 2;
  const hi = Math.ceil(Math.log10(Math.max(...rows.map(r => r.hi))) * 2) / 2;
  const x = (n: number) => ((Math.log10(n) - lo) / (hi - lo)) * 100;
  const ticks = [10, 100, 1000, 10000, 100000, 1000000].filter(t => x(t) >= 0 && x(t) <= 98);
  return (
    <div className="gx-tarifas">
      <div className="gx-tarifas-escala" aria-hidden="true">
        <span className="gx-dato">Escala en USD</span>
        <span className="gx-eje">
          {ticks.map(t => (
            <i key={t} style={{ left: `${x(t)}%` }}>{t.toLocaleString('es-AR')}</i>
          ))}
        </span>
        <span />
      </div>
      <ul>
        {rows.map(r => (
          <li key={r.slug}>
            <a href={`/blog/${r.slug}`}>
              <span className="gx-tarifa-nombre">{r.name}</span>
              <span className="gx-eje" aria-hidden="true">
                {ticks.map(t => <i key={t} style={{ left: `${x(t)}%` }} />)}
                <b className={r.open ? 'abierta' : undefined} style={{ left: `${x(r.lo)}%`, width: `${Math.max(1.5, x(r.hi) - x(r.lo))}%` }} />
              </span>
              <span className="gx-tarifa-valor">{r.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Indice de guias por tema, con filtro y buscador. Todos los enlaces estan siempre
 * en el HTML (los que no corresponden van ocultos), asi los buscadores los ven.
 */
export default function GuideExplorer({
  items,
  prices,
  groups,
  initial,
  initialAll,
}: {
  items: GuideItem[];
  prices: PriceItem[];
  groups: TopicGroup[];
  initial: string;
  initialAll: boolean;
}) {
  const [filter, setFilter] = useState(initial);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>(initialAll ? groups.map(g => g.id) : []);

  const words = norm(query).split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const found = searching ? items.filter(it => words.every(w => it.search.includes(w))) : [];
  const tabs = [
    { id: 'todas', label: 'Todas' },
    ...(prices.length > 1 ? [{ id: 'precios', label: 'Cuánto cuesta' }] : []),
    ...groups.map(g => ({ id: g.id, label: g.label })),
  ];

  function choose(id: string) {
    setFilter(id);
    setQuery('');
    const url = new URL(window.location.href);
    url.searchParams.delete('ver');
    if (id === 'todas') url.searchParams.delete('tema');
    else url.searchParams.set('tema', id);
    window.history.replaceState(null, '', url);
  }

  return (
    <>
      <div className="gx-barra-temas">
        <div className="gx-temas" role="group" aria-label="Filtrar guías por tema">
          {tabs.map(t => (
            <button key={t.id} type="button" aria-pressed={!searching && filter === t.id} onClick={() => choose(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="gx-buscar">
          <span className="gx-solo-lector">Buscar en las guías</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar pozo, crush test, EIA" />
        </label>
      </div>

      <p className="gx-solo-lector" role="status">{searching ? `${found.length} guías encontradas` : ''}</p>
      {searching && (
        <section className="gx-resultados" aria-label="Resultados de la búsqueda">
          {found.length > 0 ? (
            <ul className="gx-filas">{found.map(it => <Row key={it.slug} it={it} />)}</ul>
          ) : (
            <p>
              No hay guías con esa búsqueda. Probá con otra palabra o escribinos a{' '}
              <a href="mailto:info@gexplo.com">info@gexplo.com</a>.
            </p>
          )}
        </section>
      )}

      {prices.length > 1 && (
        <section className="gx-tema-precios" hidden={searching || (filter !== 'todas' && filter !== 'precios')}>
          <h2>Cuánto cuesta</h2>
          <p className="gx-bajada">Rangos orientativos en dólares. El valor final depende del caso y se cierra con un presupuesto a medida.</p>
          <PriceTable rows={prices} />
        </section>
      )}

      {groups.map(g => {
        // Las de precios ya estan arriba, en la tabla: aca van al final.
        const list = items.filter(it => it.topic === g.id).sort((a, b) => Number(!!a.price) - Number(!!b.price));
        const all = filter === g.id || open.includes(g.id);
        return (
          <section key={g.id} className="gx-tema" hidden={searching || (filter !== 'todas' && filter !== g.id)}>
            <div className="gx-tema-foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.photo.src} alt={g.photo.alt} width={g.photo.width} height={g.photo.height} loading="lazy" decoding="async" style={{ objectPosition: g.photo.focus }} />
            </div>
            <div>
              <h2>{g.label}</h2>
              <ul className="gx-filas">
                {list.map((it, i) => <Row key={it.slug} it={it} hidden={!all && i >= FIRST} />)}
              </ul>
              {!all && list.length > FIRST && (
                <button type="button" className="gx-mas-guias" onClick={() => setOpen([...open, g.id])}>
                  Ver las {list.length} guías de {g.label.toLowerCase()}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
