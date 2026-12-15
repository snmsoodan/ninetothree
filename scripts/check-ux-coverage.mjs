#!/usr/bin/env node
/**
 * UX coverage matrix gate.
 *
 * Discovers every route file in the web and phone apps, then proves that
 * docs/UX_COVERAGE.md has a row for each one and that every cell either names
 * a legend entry whose test file exists or says `n/a — why`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const MATRIX = join(ROOT, "docs/UX_COVERAGE.md");
const STATES = [
  "First run",
  "Returning",
  "Empty",
  "Loading",
  "Error",
  "Offline",
  "Emergency",
  "Folded",
];
const LAYERS = ["unit", "playwright", "visual", "maestro"];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      walk(full, out);
    } else out.push(full);
  }
  return out;
}

function webRoutes() {
  const app = join(ROOT, "apps/web/src/app");
  const routes = new Set();
  for (const file of walk(app)) {
    const rel = relative(app, file).replaceAll("\\", "/");
    if (!/^(?:.*\/)?(page|route)\.tsx?$/.test(rel)) continue;
    const dir = rel.replace(/\/?(page|route)\.tsx?$/, "");
    const url =
      "/" +
      dir
        .split("/")
        .filter((part) => !/^\(.+\)$/.test(part))
        .join("/");
    routes.add(url === "/" ? "/" : url.replace(/\/$/, ""));
  }
  return routes;
}

function mobileRoutes() {
  const app = join(ROOT, "apps/mobile/app");
  const routes = new Set();
  for (const file of walk(app)) {
    if (!file.endsWith(".tsx")) continue;
    const rel = relative(app, file)
      .replaceAll("\\", "/")
      .replace(/\.tsx$/, "");
    // Layout shells keep their group so the two layouts cannot collide.
    if (rel.endsWith("_layout")) {
      routes.add("/" + rel);
      continue;
    }
    const parts = rel.split("/").filter((part) => !/^\(.+\)$/.test(part));
    if (parts.at(-1) === "index") parts.pop();
    routes.add(parts.length ? "/" + parts.join("/") : "/");
  }
  return routes;
}

const errors = [];
if (!existsSync(MATRIX)) {
  console.error("docs/UX_COVERAGE.md is missing");
  process.exit(1);
}
const source = readFileSync(MATRIX, "utf8");
const lines = source.split(/\r?\n/);

// Legend: - `ID` — [Label](relative/path.ts) — what it proves.
const legend = new Map();
for (const line of lines) {
  const match =
    /^- `([A-Z][A-Z0-9-]*(?:-(?:unit|playwright|visual|maestro))|[A-Z][A-Z0-9-]*-[a-z]+)`\s+—\s+\[[^\]]+\]\(([^)]+)\)/i.exec(
      line,
    );
  if (!match) continue;
  const [, id, path] = match;
  const layer = LAYERS.find((name) => id.endsWith(`-${name}`));
  if (!layer) errors.push(`legend entry ${id} must end in one of -${LAYERS.join(", -")}`);
  if (!existsSync(join(ROOT, path)))
    errors.push(`legend entry ${id} points at missing file ${path}`);
  if (legend.has(id)) errors.push(`duplicate legend entry ${id}`);
  legend.set(id, { path, layer });
}
if (legend.size === 0) errors.push("no legend entries were found");

function parseSection(heading, expectedRoutes) {
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start === -1) {
    errors.push(`missing section ## ${heading}`);
    return { seen: new Set(), cells: 0 };
  }
  let index = start + 1;
  while (index < lines.length && !lines[index].trim().startsWith("|")) index++;
  const header = (lines[index] ?? "").trim();
  const columns = header
    .split("|")
    .map((cell) => cell.trim())
    .filter(Boolean);
  const expectedHeader = ["Route", ...STATES];
  if (columns.join("|") !== expectedHeader.join("|")) {
    errors.push(`${heading} header must be | ${expectedHeader.join(" | ")} | (got: ${header})`);
    return { seen: new Set(), cells: 0 };
  }
  index += 2; // header + separator
  const seen = new Set();
  let cells = 0;
  while (index < lines.length && lines[index].trim().startsWith("|")) {
    const raw = lines[index].trim();
    index++;
    const parts = raw.split("|").map((cell) => cell.trim());
    parts.shift();
    parts.pop();
    if (parts.length !== expectedHeader.length) {
      errors.push(
        `${heading}: row has ${parts.length} columns, expected ${expectedHeader.length}: ${raw}`,
      );
      continue;
    }
    const routeMatch = /^`([^`]+)`$/.exec(parts[0]);
    if (!routeMatch) {
      errors.push(`${heading}: first cell must be a backticked route: ${parts[0]}`);
      continue;
    }
    const route = routeMatch[1];
    if (seen.has(route)) errors.push(`${heading}: duplicate route ${route}`);
    seen.add(route);
    if (!expectedRoutes.has(route))
      errors.push(`${heading}: route ${route} does not exist in the app`);
    for (let i = 0; i < STATES.length; i++) {
      const cell = parts[i + 1];
      cells++;
      if (!cell) {
        errors.push(`${heading}: ${route} has an empty ${STATES[i]} cell`);
        continue;
      }
      if (/^n\/a\s+—\s+\S/.test(cell)) continue;
      if (/n\/a/i.test(cell)) {
        errors.push(
          `${heading}: ${route} ${STATES[i]} must say "n/a — reason" when not applicable`,
        );
        continue;
      }
      const refs = cell.match(/[A-Z][A-Z0-9-]*-[a-z]+/g) ?? [];
      if (refs.length === 0) {
        errors.push(
          `${heading}: ${route} ${STATES[i]} cites no legend reference and is not n/a: ${cell}`,
        );
        continue;
      }
      for (const ref of refs) {
        if (!legend.has(ref))
          errors.push(`${heading}: ${route} ${STATES[i]} cites unknown legend entry ${ref}`);
      }
    }
  }
  for (const route of expectedRoutes) {
    if (!seen.has(route)) errors.push(`${heading}: route ${route} is missing from the matrix`);
  }
  return { seen, cells };
}

const web = webRoutes();
const mobile = mobileRoutes();
const webSection = parseSection("Web routes", web);
const mobileSection = parseSection("Mobile routes", mobile);

if (errors.length) {
  console.error(`UX coverage matrix failed with ${errors.length} problem(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `UX coverage matrix OK: ${webSection.seen.size} web routes, ${mobileSection.seen.size} mobile screens, ` +
    `${webSection.cells + mobileSection.cells} state cells, ${legend.size} legend entries.`,
);
