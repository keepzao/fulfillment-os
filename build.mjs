// Encrypts the case study with SITE_PASSWORD at build time.
// It never fails the deploy: if something is wrong, the reason is written to
// public/build-status.json and shown on the lock screen.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { webcrypto as wc, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const out = (name, data) => writeFileSync(join(root, "public", name), JSON.stringify(data));

async function main() {
  const pw = process.env.SITE_PASSWORD;
  if (!pw) throw new Error("SITE_PASSWORD is not set for this build. Add it in your project's environment variables (Vercel: Settings > Environment Variables · Netlify: Project configuration > Environment variables), then redeploy.");
  const src = join(root, "src", "app.html");
  if (!existsSync(src)) throw new Error("src/app.html is missing from the upload. Drop the whole folder, including src/. Found: " + readdirSync(root).join(", "));
  const html = readFileSync(src);
  const salt = randomBytes(16), iv = randomBytes(12), iter = 310000;
  const base = await wc.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  const key = await wc.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const ct = Buffer.from(await wc.subtle.encrypt({ name: "AES-GCM", iv }, key, html));
  const b64 = (b) => Buffer.from(b).toString("base64");
  out("app.enc.json", { v: 1, iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
  out("build-status.json", { ok: true, at: new Date().toISOString(), node: process.version });
  console.log(`Case study encrypted (${html.length} bytes).`);
}

main().catch((e) => {
  console.warn("Build warning: " + e.message);
  try { out("build-status.json", { ok: false, error: e.message, node: process.version, at: new Date().toISOString() }); } catch (_) {}
  process.exitCode = 0;
});
