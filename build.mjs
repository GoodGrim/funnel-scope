import {readFile, writeFile} from "node:fs/promises";
import {Script} from "node:vm";

const read = file => readFile(new URL(file, import.meta.url), "utf8");
let page = await read("index.html");
const css = await read("styles.css");
page = page.replace('<link rel="stylesheet" href="styles.css">', () => "<style>" + css + "</style>");
for (const name of ["core.js", "app.js"]) {
  const script = await read(name);
  new Script(script, {filename: name});
  page = page.replace('<script src="' + name + '"></script>', () => "<script>" + script + "</script>");
}
if (/<link rel|<script src/.test(page) || !page.includes(css) || page.split("<script>").length !== 3) {
  throw Error("Standalone assets did not bundle correctly");
}
await writeFile(new URL("funnel-scope.html", import.meta.url), page);
console.log("Built funnel-scope.html");
