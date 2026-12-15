import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { workArtwork } from "../src/components/work/artwork.mjs";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
const artworkDir = join(publicDir, "creative-works");
const previewRoot = "media/work-v1";
const moduleId = "virtual:work-previews";
const collageSources = new Set(Object.values(workArtwork).map((art) => art.src));
const previewOptions = {
  width: 640,
  compactWidth: 360,
  height: 1000,
  resize: { fit: "inside", withoutEnlargement: true },
  webp: { quality: 88 },
  losslessWebp: { lossless: true, effort: 5 },
};
const previewRecipe = JSON.stringify({ ...previewOptions, encoder: sharp.versions.webp });

async function generatePreview(input, outputName, maxWidth) {
  const output = join(publicDir, outputName);
  const saved = await sharp(output).metadata().catch(() => undefined);
  if (saved) return saved;

  const image = sharp(input).rotate();
  const { format } = await image.metadata();
  const converted = format === "png"
    ? image.webp(previewOptions.losslessWebp)
    : image.resize({ ...previewOptions.resize, width: maxWidth, height: previewOptions.height }).webp(previewOptions.webp);
  const { data, info } = await converted.toBuffer({ resolveWithObject: true });
  if (data.length >= input.length) return;

  await mkdir(dirname(output), { recursive: true });
  const temporary = `${output}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, data);
    await rename(temporary, output);
  } finally {
    await rm(temporary, { force: true });
  }
  return info;
}

export function workPreviews() {
  return {
    name: "work-previews",
    hooks: {
      "astro:config:setup": async ({ updateConfig }) => {
        const entries = await readdir(artworkDir, { recursive: true, withFileTypes: true });
        const sources = entries
          .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
          .map((entry) => join(entry.parentPath, entry.name))
          .sort();
        const manifest = {};

        for (let index = 0; index < sources.length; index += 8) {
          await Promise.all(sources.slice(index, index + 8).map(async (source) => {
            const name = relative(artworkDir, source).split(sep).join("/");
            const input = await readFile(source);
            const digest = createHash("sha256").update(previewRecipe).update(input).digest("hex").slice(0, 12);
            const preview = await generatePreview(input, `${previewRoot}/creative-works/${name}.${digest}.webp`, previewOptions.width);
            if (!preview) return;
            const entry = [digest, preview.width, preview.height];
            if (collageSources.has(`/creative-works/${name}`) && preview.width > previewOptions.compactWidth) {
              const compact = await generatePreview(input, `${previewRoot}/creative-works/${name}.${digest}.compact.webp`, previewOptions.compactWidth);
              if (compact) entry.push(compact.width);
            }
            manifest[name] = entry;
          }));
        }

        updateConfig({
          vite: {
            plugins: [{
              name: "work-preview-manifest",
              resolveId(id) {
                if (id === moduleId) return "\0" + id;
              },
              load(id) {
                if (id === "\0" + moduleId) return `export default ${JSON.stringify(manifest)};`;
              },
            }],
          },
        });
      },
    },
  };
}
