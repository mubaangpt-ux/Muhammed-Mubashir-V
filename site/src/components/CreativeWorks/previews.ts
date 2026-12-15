import previews from "virtual:work-previews";

export function artworkPreview(original: string, sizes?: string) {
  const preview = previews[original.replace(/^\/creative-works\//, "")];
  if (!preview) return { src: original };
  const [digest, width, height, compactWidth] = preview;
  const base = `/media/work-v1${original}.${digest}`;
  return {
    src: `${base}.webp`,
    width,
    height,
    srcSet: compactWidth && sizes ? `${base}.compact.webp ${compactWidth}w, ${base}.webp ${width}w` : undefined,
    sizes: compactWidth ? sizes : undefined,
  };
}
