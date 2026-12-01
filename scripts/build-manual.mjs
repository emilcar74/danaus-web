import { readFile, writeFile } from "node:fs/promises";
import MarkdownIt from "markdown-it";

const sourceFile = new URL("../../Docs/Manual.md", import.meta.url);
const targetFile = new URL("../manual.html", import.meta.url);
const [source, template] = await Promise.all([
  readFile(sourceFile, "utf8"),
  readFile(targetFile, "utf8")
]);

const markdown = new MarkdownIt();
const chapters = [];

markdown.core.ruler.push("manual-navigation", ({ tokens }) => {
  for (const [index, token] of tokens.entries()) {
    if (token.type === "heading_open") {
      const label = tokens[index + 1].children.map((child) => child.content).join("");
      const base = label.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-");
      let id = base;
      for (let suffix = 1; chapters.some((chapter) => chapter.id === id); suffix++) {
        id = `${base}-${suffix}`;
      }
      token.attrSet("id", id);
      chapters.push({ label, id, level: Number(token.tag.slice(1)) });
    }
    for (const child of token.children ?? []) {
      if (child.type === "link_open" && child.attrGet("href") === "https://danaus.app/support.html") {
        child.attrSet("href", "support.html");
      }
    }
  }
});

const environment = {};
const tokens = markdown.parse(source, environment);
const contentStart = tokens.findIndex((token) => token.type === "heading_open" && token.tag === "h2");
if (contentStart < 0) throw new Error("El manual necesita un encabezado de capítulo de nivel 2.");

const intro = markdown.renderer.render(tokens.slice(0, contentStart), markdown.options, environment);
const body = markdown.renderer.render(tokens.slice(contentStart), markdown.options, environment);
const index = chapters.filter(({ level }) => level > 1).map(({ id, label, level }) =>
  `<li class="chapter-level-${level}"><a href="#${id}">${markdown.utils.escapeHtml(label)}</a></li>`
).join("\n");

function replaceRegion(html, name, content) {
  const start = `<!-- manual:${name}:start -->`;
  const end = `<!-- manual:${name}:end -->`;
  const first = html.indexOf(start);
  const last = html.indexOf(end, first + start.length);
  if (first === -1 || last === -1) throw new Error(`Falta la región ${name} en manual.html.`);
  return html.slice(0, first + start.length) + "\n" + content.trimEnd() + "\n" + html.slice(last);
}

let page = replaceRegion(template, "intro", intro);
page = replaceRegion(page, "index", index);
page = replaceRegion(page, "body", body);
await writeFile(targetFile, page);
