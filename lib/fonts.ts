import localFont from 'next/font/local';

// Las mismas tipografias de gexplo.com, servidas desde el propio blog.
export const titulos = localFont({
  src: '../assets/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  variable: '--f-titulos',
  display: 'swap',
});

export const cuerpo = localFont({
  src: [
    { path: '../assets/dm-sans-latin-wght-normal.woff2', weight: '100 1000', style: 'normal' },
    { path: '../assets/dm-sans-latin-wght-italic.woff2', weight: '100 1000', style: 'italic' },
  ],
  variable: '--f-cuerpo',
  display: 'swap',
});
