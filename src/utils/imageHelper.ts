export function buildWebpSrcSet(src: string): string | undefined {
  if (!src || !src.endsWith('.webp')) return undefined;
  if (src === '/logo.webp') {
    return '/logo.webp 64w, /logo-128.webp 128w';
  }
  const base = src.slice(0, -5);
  return `${base}-640.webp 640w, ${src} 1280w`;
}
