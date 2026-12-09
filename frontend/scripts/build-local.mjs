// A test build on your own computer. The normal `npm run build` stops when NEXT_PUBLIC_SITE_URL is missing or is a test
// address (that rule protects the live site). This runs the same build with the rule switched off, and works on Windows.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const result = spawnSync(process.execPath, [nextBin, "build"], { stdio: "inherit", env: { ...process.env, SEO_STRICT: "0" } });
process.exit(result.status ?? 1);
