// Stripping metadata must not change how a PNG looks.
import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { hasMetadata, stripMetadata } from "./strip-photo-metadata.mjs";

// A 64x64 gradient with 4,096 colours, far more than a 256-colour palette holds.
const size = 64;
function gradient(channels) {
  const data = Buffer.alloc(size * size * channels);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      data.set([x * 4, y * 4, (x + y) * 2, 255 - x].slice(0, channels), (y * size + x) * channels);
    }
  }
  return data;
}

const exif = { IFD0: { Make: "Test camera" }, IFD3: { GPSLatitudeRef: "S", GPSLatitude: "27/1 28/1 0/1" } };

for (const [mode, channels] of [["RGB", 3], ["RGBA", 4]]) {
  test(`an ${mode} PNG keeps its colour mode and every pixel`, async () => {
    const pixels = gradient(channels);
    const input = await sharp(pixels, { raw: { width: size, height: size, channels } }).png().withExif(exif).toBuffer();
    assert.ok(hasMetadata(await sharp(input).metadata()), "the test image should start with metadata");

    const output = await stripMetadata(input);
    const meta = await sharp(output).metadata();
    assert.equal(hasMetadata(meta), false);
    assert.equal(meta.format, "png");
    assert.equal(meta.isPalette, false);
    assert.equal(meta.channels, channels);
    assert.ok(pixels.equals(await sharp(output).raw().toBuffer()), "pixels changed");
  });
}

for (const format of ["jpeg", "webp"]) {
  test(`a ${format} is still written at quality 90`, async () => {
    const raw = { raw: { width: size, height: size, channels: 3 } };
    const input = await sharp(gradient(3), raw).toFormat(format).withExif(exif).toBuffer();
    const output = await stripMetadata(input);
    assert.equal(hasMetadata(await sharp(output).metadata()), false);
    assert.ok(output.equals(await sharp(input).toFormat(format, { quality: 90 }).toBuffer()));
  });
}
