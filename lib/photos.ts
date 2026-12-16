import type { StaticImageData } from 'next/image';
import { Post } from './types';
import { TopicId, topicOf } from './topics';
import agua from '../assets/agua.jpg';
import ambiente from '../assets/ambiente.jpg';
import arena from '../assets/arena.jpg';
import campo from '../assets/campo.jpg';
import datos from '../assets/datos.jpg';
import muestra from '../assets/muestra.jpg';
import perforacion from '../assets/perforacion.jpg';
import planta from '../assets/planta.jpg';
import suelo from '../assets/suelo.jpg';

// Fotos de trabajo de GEXPLO. "focus" es la parte que no se puede perder al recortar.
export interface Photo {
  img: StaticImageData;
  alt: string;
  focus: string;
}

export const PHOTOS = {
  campo: { img: campo, alt: 'Geólogo de GEXPLO relevando un valle a pie', focus: '25% 78%' },
  agua: { img: agua, alt: 'Muestreo de agua desde una lancha', focus: '50% 72%' },
  perforacion: { img: perforacion, alt: 'Equipo de perforación y personal en campo', focus: '60% 45%' },
  suelo: { img: suelo, alt: 'Dos personas instalando una línea de medición en el suelo', focus: '45% 55%' },
  arena: { img: arena, alt: 'Frente de una cantera de arena', focus: '45% 55%' },
  planta: { img: planta, alt: 'Acopios y planta de clasificación de arena', focus: '60% 75%' },
  muestra: { img: muestra, alt: 'Bolsa de muestra de arena con precinto numerado', focus: '45% 55%' },
  ambiente: { img: ambiente, alt: 'Equipo de campo junto a la camioneta', focus: '4% 72%' },
  datos: { img: datos, alt: 'Medición de un punto de control con GNSS', focus: '45% 38%' },
} satisfies Record<string, Photo>;

export const TOPIC_PHOTO: Record<TopicId, Photo> = {
  agua: PHOTOS.agua,
  arena: PHOTOS.arena,
  suelo: PHOTOS.suelo,
  ambiente: PHOTOS.ambiente,
  datos: PHOTOS.datos,
};

// Guias sin foto propia: la que mejor acompana segun de que trata.
const RULES: [RegExp, Photo][] = [
  [/muestra|laboratorio|crush|turbidez|solubilidad|esfericidad|ensayos-necesita|iso-13503/, PHOTOS.muestra],
  [/planta|logistica|vaca-muerta|camion|50-100|granulometrica|guia-arena/, PHOTOS.planta],
  [/perfora|bombeo|hidrogeolog|caudal|red-monitoreo/, PHOTOS.perforacion],
  [/impacto|no-es-un-tramite/, PHOTOS.campo],
];

/** Algunas notas viejas tienen como foto un enlace que no es una imagen o es una miniatura. */
function usable(url?: string): boolean {
  if (!url || /encrypted-tbn/.test(url)) return false;
  return /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(url) || /unsplash\.com|googleusercontent\.com/.test(url);
}

export function coverOf(post: Post): { src: string; alt: string; focus: string; own: boolean; width?: number; height?: number } {
  if (usable(post.coverImage)) return { src: post.coverImage!, alt: post.title, focus: '50% 50%', own: true };
  const p = RULES.find(([re]) => re.test(post.slug))?.[1] ?? TOPIC_PHOTO[topicOf(post)];
  return { src: p.img.src, alt: p.alt, focus: p.focus, own: false, width: p.img.width, height: p.img.height };
}
