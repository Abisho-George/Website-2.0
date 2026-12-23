/**
 * Blog images have smaller copies beside the original, as name-800w.webp and
 * name-1200w.webp, so phones and cards don't download the 1600 px original.
 * Plain string helpers, safe on both server and client.
 */
type Img = { src: string; w: number };

export function srcSetOf(img: Img) {
  const widths = [800, 1200].filter((w) => w < img.w);
  return [...widths.map((w) => `${img.src.replace(/\.webp$/, `-${w}w.webp`)} ${w}w`), `${img.src} ${img.w}w`].join(", ");
}

/** The 800 px copy, for cards. */
export const smallSrc = (img: Img) => (img.w > 800 ? img.src.replace(/\.webp$/, "-800w.webp") : img.src);
