// Reads the colours out of src/styles/global.css, so what can't use CSS variables (the
// preview images, the icons, the theme-color tag and the checks) has no copies of its own.
// Run from the repo root, as npm scripts and the Astro build do.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "src/styles/global.css"), "utf8");

/**
 * A token's hex value, following var().
 * @param {string} name for example "--color-bg"
 * @returns {string}
 */
export function token(name) {
  const value = css.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, "m"))?.[1].trim();
  const alias = value?.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (alias) return token(alias);
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} isn't a hex colour in global.css`);
  return value;
}
