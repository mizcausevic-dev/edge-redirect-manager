import { mkdirSync, writeFileSync } from "fs";
import { cpSync } from "fs";
import { join } from "path";

import {
  renderDocs,
  renderMigrationRisk,
  renderNotFound,
  renderOverview,
  renderRedirectLane,
  renderVerification
} from "../src/services/render";
import { cacheRules, migrationRisk, payload, redirectLane, summary, verification } from "../src/services/redirectService";

const siteDir = join(process.cwd(), "site");

mkdirSync(siteDir, { recursive: true });

const routes = [
  { path: "404.html", content: renderNotFound() },
  { path: "index.html", content: renderOverview() },
  { path: "redirect-lane/index.html", content: renderRedirectLane() },
  { path: "migration-risk/index.html", content: renderMigrationRisk() },
  { path: "verification/index.html", content: renderVerification() },
  { path: "docs/index.html", content: renderDocs() }
];

for (const route of routes) {
  const output = join(siteDir, route.path);
  mkdirSync(join(output, ".."), { recursive: true });
  writeFileSync(output, route.content, "utf8");
}

const apis: Record<string, unknown> = {
  "api/dashboard/summary.json": summary(),
  "api/redirect-lane.json": redirectLane(),
  "api/cache-rules.json": cacheRules(),
  "api/migration-risk.json": migrationRisk(),
  "api/verification.json": verification(),
  "api/sample.json": payload()
};

for (const [path, data] of Object.entries(apis)) {
  const output = join(siteDir, path);
  mkdirSync(join(output, ".."), { recursive: true });
  writeFileSync(output, JSON.stringify(data, null, 2), "utf8");
}

const workersSource = join(process.cwd(), "workers");
const workersTarget = join(siteDir, "workers");
cpSync(workersSource, workersTarget, { recursive: true });

const kvSource = join(process.cwd(), "kv");
const kvTarget = join(siteDir, "kv");
cpSync(kvSource, kvTarget, { recursive: true });

writeFileSync(
  join(siteDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: https://redirects.kineticgain.com/sitemap.xml\n`,
  "utf8"
);

writeFileSync(
  join(siteDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://redirects.kineticgain.com/</loc></url>\n  <url><loc>https://redirects.kineticgain.com/redirect-lane/</loc></url>\n  <url><loc>https://redirects.kineticgain.com/migration-risk/</loc></url>\n  <url><loc>https://redirects.kineticgain.com/verification/</loc></url>\n  <url><loc>https://redirects.kineticgain.com/docs/</loc></url>\n</urlset>\n`,
  "utf8"
);
