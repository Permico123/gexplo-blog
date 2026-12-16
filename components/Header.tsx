'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      style={{
        fontFamily: 'var(--f-cuerpo), system-ui, sans-serif',
        backgroundColor: '#fff',
        borderBottom: '1px solid #d9dfdb',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '0 clamp(1.25rem, 3vw, 2rem)',
          height: '68px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://blog.gexplo.com/logo-gexplo.png"
            alt="GEXPLO"
            width={130}
            height={28}
            style={{ objectFit: 'contain', objectPosition: 'left' }}
          />
          <div
            style={{
              width: '1px',
              height: '28px',
              backgroundColor: '#c9d1cc',
            }}
          />
          <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#10201a', lineHeight: 1.2 }}>Laboratorio Editorial</span>
        </Link>

        {/* Desktop nav */}
        <nav className="menu-escritorio" style={{ display: 'flex', gap: '1.75rem', alignItems: 'center' }}>
          <NavLink href="/blog#guias">Guías</NavLink>
          <NavLink href="/blog#bitacora">Bitácora</NavLink>
          <NavLink href="/sobre">Sobre este blog</NavLink>
        </nav>

        {/* Mobile burger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
          }}
          className="mobile-menu-btn"
          aria-label="Menú"
        >
          <div style={{ width: '22px', height: '2px', background: '#1C3A2B', marginBottom: '5px' }} />
          <div style={{ width: '22px', height: '2px', background: '#1C3A2B', marginBottom: '5px' }} />
          <div style={{ width: '22px', height: '2px', background: '#1C3A2B' }} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          style={{
            backgroundColor: '#fff',
            borderTop: '1px solid #d9dfdb',
            padding: '1rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <Link href="/blog#guias" style={{ color: '#2C3E35', textDecoration: 'none', fontSize: '1rem', padding: '0.4rem 0' }} onClick={() => setMenuOpen(false)}>
            Guías
          </Link>
          <Link href="/blog#bitacora" style={{ color: '#2C3E35', textDecoration: 'none', fontSize: '1rem', padding: '0.4rem 0' }} onClick={() => setMenuOpen(false)}>
            Bitácora
          </Link>
          <Link href="/sobre" style={{ color: '#2C3E35', textDecoration: 'none', fontSize: '0.95rem' }} onClick={() => setMenuOpen(false)}>
            Sobre este blog
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .mobile-menu-btn { display: block !important; }
          .menu-escritorio { display: none !important; }
        }
      `}</style>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        color: '#2C3E35',
        textDecoration: 'none',
        fontSize: '0.98rem',
        fontWeight: '500',
      }}
      onMouseEnter={e => ((e.target as HTMLElement).style.color = '#2D6A4F')}
      onMouseLeave={e => ((e.target as HTMLElement).style.color = '#2C3E35')}
    >
      {children}
    </Link>
  );
}
