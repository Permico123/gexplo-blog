'use client';

import { useState } from 'react';

export interface GuideItem {
  slug: string;
  topic: string;
  price: boolean;
  /** Texto en minusculas y sin acentos para el buscador. */
  search: string;
  card: React.ReactNode;
}

const FIRST = 12;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/**
 * Filtro y buscador de guias. Todas las tarjetas estan siempre en el HTML
 * (las que no corresponden van ocultas), asi los buscadores ven todos los enlaces.
 */
export default function GuideExplorer({
  items,
  filters,
  initial,
  initialAll,
}: {
  items: GuideItem[];
  filters: { id: string; label: string; count: number }[];
  initial: string;
  initialAll: boolean;
}) {
  const [filter, setFilter] = useState(initial);
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(initialAll);

  const words = norm(query).split(/\s+/).filter(Boolean);
  const matches = items.filter(
    it =>
      (filter === 'todas' || (filter === 'precios' ? it.price : it.topic === filter)) &&
      words.every(w => it.search.includes(w)),
  );
  const limit = all || filter !== 'todas' || words.length > 0 ? Infinity : FIRST;
  const shown = new Set(matches.slice(0, limit).map(it => it.slug));

  function choose(id: string) {
    setFilter(id);
    const url = new URL(window.location.href);
    url.searchParams.delete('ver');
    if (id === 'todas') url.searchParams.delete('tema');
    else url.searchParams.set('tema', id);
    window.history.replaceState(null, '', url);
  }

  return (
    <>
      <div className="gx-filtros">
        <div className="gx-chips" role="group" aria-label="Filtrar guías por tema">
          {filters.map(f => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
              {f.label} <span>{f.count}</span>
            </button>
          ))}
        </div>
        <label className="gx-buscar">
          <span className="gx-solo-lector">Buscar en las guías</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar: pozo, crush test, EIA" />
        </label>
      </div>

      <ul className="gx-grilla">
        {items.map(it => (
          <li key={it.slug} hidden={!shown.has(it.slug)}>
            {it.card}
          </li>
        ))}
      </ul>

      <p className="gx-solo-lector" role="status">{matches.length} guías</p>
      {matches.length === 0 && (
        <p className="gx-vacio">
          No hay guías con esa búsqueda. Probá con otra palabra o escribinos a{' '}
          <a href="mailto:info@gexplo.com">info@gexplo.com</a>.
        </p>
      )}
      {matches.length > limit && (
        <button type="button" className="gx-boton gx-boton-claro gx-ver-mas" onClick={() => setAll(true)}>
          Ver las {matches.length} guías
        </button>
      )}
    </>
  );
}
