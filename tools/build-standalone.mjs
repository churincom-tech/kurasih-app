import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logic = fs.readFileSync(path.join(root, "game-logic.js"), "utf8").replace(/^export\s+/gm, "");
const appSource = fs.readFileSync(path.join(root, "app.js"), "utf8");
const app = appSource.replace(/^\uFEFF?import\s*\{[\s\S]*?\}\s*from\s*["']\.\/game-logic\.js["'];\s{0,}/m, "");
if (app === appSource) throw new Error("game-logic import was not found");
const bundle = `(() => {\n"use strict";\n${logic}\n${app}\n})();\n`;
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const launcher = index.replace('<script type="module" src="app.js"></script>', '<script defer src="app.bundle.js"></script>');
if (launcher === index) throw new Error("module script tag was not found");
fs.writeFileSync(path.join(root, "app.bundle.js"), bundle, "utf8");
fs.writeFileSync(path.join(root, "ゲームを起動.html"), launcher, "utf8");
console.log("standalone generated: ゲームを起動.html, app.bundle.js");
