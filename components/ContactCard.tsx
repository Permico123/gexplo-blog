const WHATSAPP = '5493434506385';

/** Cierre de una guia: el texto de GEXPLO de esa nota y como escribir. */
export default function ContactCard({ title, html }: { title: string; html: string }) {
  const text = encodeURIComponent(`Hola GEXPLO, leí "${title}" y quiero hacer una consulta.`);
  return (
    <aside className="gx-contacto" aria-label="Contacto">
      <div
        dangerouslySetInnerHTML={{
          __html: html || '<p><strong>¿Tenés un caso parecido?</strong></p><p>Contanos qué necesitás resolver y te decimos por dónde conviene empezar.</p>',
        }}
      />
      <div className="gx-contacto-botones">
        <a className="gx-boton gx-boton-verde" href={`https://wa.me/${WHATSAPP}?text=${text}`}>
          Consultar por WhatsApp
        </a>
        <a className="gx-boton gx-boton-borde" href={`mailto:info@gexplo.com?subject=${encodeURIComponent(title)}`}>
          info@gexplo.com
        </a>
      </div>
    </aside>
  );
}
