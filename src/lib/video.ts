/** Extracts the 11-character id from youtube.com / youtu.be / shorts / embed URLs. */
export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m?.[1] ?? null;
}

/** Privacy-friendly embed URL (no cookies until the visitor plays). */
export function youtubeEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}
