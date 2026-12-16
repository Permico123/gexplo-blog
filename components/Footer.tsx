import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: '#0c1712',
        fontFamily: 'var(--f-cuerpo), system-ui, sans-serif',
        color: '#9BB8A8',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '3rem 2rem',
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '2rem',
          alignItems: 'start',
        }}
      >
        {/* Brand */}
        <div>
          <div
            style={{
              fontFamily: 'var(--f-titulos), system-ui, sans-serif',
              fontSize: '1.1rem',
              fontWeight: '700',
              color: '#F8F7F4',
              marginBottom: '0.5rem',
            }}
          >
            Laboratorio Editorial de GEXPLO
          </div>
          <p style={{ fontSize: '0.97rem', maxWidth: '460px', lineHeight: '1.7', marginBottom: '1.25rem', color: '#9BB8A8' }}>
            Bitácora del CEO. Documentación semanal de la transformación de GEXPLO: de consultora ambiental a empresa tecnológica basada en datos, trazabilidad e inteligencia.
          </p>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end' }}>
          <FooterLink href="/">Inicio</FooterLink>
          <FooterLink href="/blog">Guías</FooterLink>
          <FooterLink href="/sobre">Sobre este blog</FooterLink>
        </nav>
      </div>

      <div
        style={{
          borderTop: '1px solid #26352d',
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '1.25rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span style={{ fontSize: '0.9rem', color: '#8ba397' }}>
          © {year} GEXPLO. Todos los derechos reservados.
        </span>
        <span style={{ fontSize: '0.9rem', color: '#8ba397' }}>
          Geociencia, ambiente y datos
        </span>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{ color: '#9BB8A8', textDecoration: 'none', fontSize: '0.97rem' }}
    >
      {children}
    </Link>
  );
}
