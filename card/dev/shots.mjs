/** Screenshots and layout checks of the card in the dev harness, driven over the Chrome DevTools protocol (no dependencies).
 *
 *  node dev/shots.mjs [--cdp http://127.0.0.1:9222] [--out DIR] [--docs]
 *
 *  Needs the dev server running (`npm run dev`) and a Chromium with remote debugging (THERAFREE_CDP, default http://127.0.0.1:9222).
 *  Shoots 390 and 1100 px wide x flat-dark, flat-light, glass-dark x running speed 2 (pressure meter and speed controls), switched on and idle (Start), off with a last-known battery, charging and low battery,
 *  then checks every one for overlapping or clipped text, and checks 320 px (no horizontal scroll) and 200 % text size (it reflows without overlap).
 *  `--docs` also writes the small pictures kept in docs/images/card-*.webp. Exits 1 when a check fails. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const cdp = arg("cdp", process.env.THERAFREE_CDP ?? "http://127.0.0.1:9222");
const out = resolve(arg("out", resolve(tmpdir(), "therafree-shots")));
const docs = process.argv.includes("--docs");
const base = arg("base", process.env.THERAFREE_DEV ?? "http://127.0.0.1:8770");
mkdirSync(out, { recursive: true });

const THEMES = ["flat-dark", "flat-light", "glass-dark"];
const WIDTHS = [390, 1100];
const SCENES = [["running2", "running"], ["idle", "idle"], ["off", "off"], ["charging", "charging"], ["low", "low"]];

async function connect() {
  const res = await fetch(`${cdp}/json/new?about:blank`, { method: "PUT" });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { ok, fail } = pending.get(m.id); pending.delete(m.id); m.error ? fail(new Error(m.error.message)) : ok(m.result); }
  };
  const send = (method, params = {}) => new Promise((ok, fail) => { const n = ++id; pending.set(n, { ok, fail }); ws.send(JSON.stringify({ id: n, method, params })); });
  const close = async () => { ws.close(); await fetch(`${cdp}/json/close/${target.id}`).catch(() => {}); };
  return { send, close };
}

const page = await connect();
const failures = [];
const rows = [];

async function shoot({ state, theme, width, text = 100, name, doc }) {
  await page.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
  const url = `${base}/dev/index.html?state=${state}&theme=${theme}&width=${width === 1100 ? 760 : width}&chrome=0&text=${text}`;
  await page.send("Page.navigate", { url });
  await new Promise((r) => setTimeout(r, 1600));
  const evaluate = async (expression) => (await page.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
  const checks = await evaluate("window.__tf.checks()");
  const rect = await evaluate("(() => { const r = document.getElementById('frame').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()");
  const clip = { x: Math.max(0, rect.x - 12), y: Math.max(0, rect.y - 12), width: Math.min(width, rect.width + 24), height: rect.height + 24, scale: 1 };
  await page.send("Emulation.setDeviceMetricsOverride", { width, height: Math.ceil(clip.y + clip.height + 8), deviceScaleFactor: 1, mobile: false });
  const png = await page.send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: false });
  writeFileSync(resolve(out, `${name}.png`), Buffer.from(png.data, "base64"));
  if (doc) {
    const webp = await page.send("Page.captureScreenshot", { format: "webp", quality: 82, clip, captureBeyondViewport: false });
    writeFileSync(resolve(root, `../docs/images/${doc}.webp`), Buffer.from(webp.data, "base64"));
  }
  const bad = [...checks.overlaps.map((o) => `overlap ${o}`), ...checks.outside.map((o) => `outside card "${o}"`), ...(checks.horizontalScroll ? [`horizontal scroll ${checks.scrollWidth} > ${checks.viewport}`] : [])];
  rows.push({ name, boxes: checks.boxes, ok: bad.length === 0 });
  for (const b of bad) failures.push(`${name}: ${b}`);
}

try {
  for (const [state, label] of SCENES) for (const theme of THEMES) for (const width of WIDTHS) {
    const keep = (state === "running2" && theme === "glass-dark" && width === 390) || (state === "running2" && theme === "flat-dark" && width === 1100) || (state === "off" && theme === "flat-light" && width === 1100) || (state === "charging" && theme === "flat-dark" && width === 390) || (state === "low" && theme === "flat-light" && width === 390);
    await shoot({ state, theme, width, name: `${label}-${theme}-${width}`, doc: docs && keep ? `card-${label}-${theme}-${width}` : undefined });
  }
  for (const state of ["running2", "idle", "low", "neverseen", "unavailable", "nodevice"]) {
    await shoot({ state, theme: "flat-dark", width: 320, name: `${state}-flat-dark-320` });
    await shoot({ state, theme: "flat-light", width: 390, text: 200, name: `${state}-flat-light-390-text200` });
    await shoot({ state, theme: "glass-dark", width: 320, text: 200, name: `${state}-glass-dark-320-text200` });
  }
} finally {
  await page.close();
}
console.log(`${rows.length} shots in ${out}; ${rows.filter((r) => r.ok).length} clean`);
for (const f of failures) console.log(`FAIL ${f}`);
process.exit(failures.length ? 1 : 0);
