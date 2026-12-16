'use client';

import { useState } from 'react';

/** Foto de cabecera. Si el enlace dejo de existir, no se muestra (en vez de verse rota). */
export default function CoverImage(props: React.ComponentProps<'img'>) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      {...props}
      // Si fallo antes de que cargue la pagina, "onError" ya no avisa: se revisa al montar.
      ref={el => {
        if (el?.complete && el.naturalWidth === 0) setBroken(true);
      }}
      onError={() => setBroken(true)}
    />
  );
}
