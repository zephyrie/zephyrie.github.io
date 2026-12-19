import { writeFile } from "node:fs/promises";
import sharp from "sharp";

// Render the SVG at high resolution before reducing it to each icon size.
const source = sharp("mz-logo.svg", { density: 1152 });
const icon = size => source.clone().resize(size, size).png();

// ICO stores a six-byte header, a directory entry per size and the PNGs.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => icon(size).toBuffer()));
const directory = Buffer.alloc(6 + 16 * sizes.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);

let offset = directory.length;
for (const [index, image] of images.entries()) {
  const entry = 6 + 16 * index;
  directory[entry] = directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4); // Color planes
  directory.writeUInt16LE(32, entry + 6); // Bits per pixel
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
}

await Promise.all([
  writeFile("favicon.ico", Buffer.concat([directory, ...images])),
  writeFile("favicon-16x16.png", images[0]),
  writeFile("favicon-32x32.png", images[1]),
  icon(180).flatten({ background: "#212323" }).toFile("apple-touch-icon.png"),
  icon(192).toFile("android-chrome-192x192.png"),
  icon(512).toFile("android-chrome-512x512.png"),
]);
