// Rasterizes public/icons/logo.svg into the PNG icons used by the manifest.
// Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const svg = await readFile(new URL("../public/icons/logo.svg", import.meta.url));

// Maskable: full-bleed background, artwork inside the 80% safe zone.
const maskable = Buffer.from(
  svg
    .toString()
    .replace('<rect width="512" height="512" rx="112" fill="#0b0b0b"/>', '<rect width="512" height="512" fill="#0b0b0b"/><g transform="translate(76.8 76.8) scale(0.7)">')
    .replace("</svg>", "</g></svg>"),
);

const out = (name) => fileURLToPath(new URL(`../public/icons/${name}`, import.meta.url));
const flat = (buf) => sharp(buf).flatten({ background: "#0b0b0b" });

await sharp(svg).resize(192, 192).png().toFile(out("icon-192.png"));
await sharp(svg).resize(512, 512).png().toFile(out("icon-512.png"));
await sharp(maskable).resize(512, 512).png().toFile(out("maskable-512.png"));
// Apple touch icons should not be transparent; iOS adds its own rounding.
await flat(maskable).resize(180, 180).png().toFile(out("apple-touch-icon.png"));
await writeFile(out("favicon.svg"), svg);
console.log("icons generated");
