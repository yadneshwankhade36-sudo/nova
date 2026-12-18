// Captures a running page into a single self-contained HTML preview
// (inline CSS, real images, no JS). Usage: node scripts/capture-preview.mjs / out.html
import fs from "node:fs";

const [route = "/", out = "preview/home.html"] = process.argv.slice(2);
const base = "http://localhost:3000";

const html = await (await fetch(base + route)).text();
const cssHref = html.match(/<link rel="stylesheet" href="([^"]+\.css[^"]*)"/)?.[1];
const css = cssHref ? await (await fetch(base + cssHref)).text() : "";
let body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? "";

body = body
  .replace(/<script[\s\S]*?<\/script>/g, "")
  .replace(/<link\b[^>]*>/g, "")
  .replace(/\ssrcSet="[^"]*"/gi, "")
  .replace(/\ssrcset="[^"]*"/gi, "")
  .replace(/\ssizes="[^"]*"/gi, "")
  .replace(/src="\/_next\/image\?url=([^&"]+)[^"]*"/g, (_, enc) => `src="${decodeURIComponent(enc)}"`)
  .replace(/(<a\b[^>]*?)\shref="[^"]*"/g, '$1 href="#"')
  .replace(/(<form\b[^>]*?)\saction="[^"]*"/g, '$1 action="#"');

const doc = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>NOVA preview ${route}</title><style>${css}</style></head>
<body>${body}</body></html>`;

fs.mkdirSync(out.split("/").slice(0, -1).join("/") || ".", { recursive: true });
fs.writeFileSync(out, doc);
console.log(`wrote ${out} (${(doc.length / 1024).toFixed(0)} kB)`);
