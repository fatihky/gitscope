#!/usr/bin/env node

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dist = join(__dirname, "..", "dist");

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`gitscope v0.1.0

Usage: gitscope [options]

Options:
  -h, --help     Show this help message
  -p, --port     Port to listen on (default: 3000, env: PORT)
      --hostname Hostname to bind to (default: 127.0.0.1, env: HOSTNAME)

Environment Variables:
  PORT           Port to listen on (default: 3000)
  HOSTNAME       Hostname to bind to (default: 127.0.0.1)

Examples:
  gitscope                    Start server on port 3000
  gitscope -p 8080            Start server on port 8080
  PORT=4000 gitscope          Start server on port 4000`);
  process.exit(0);
}

if (!existsSync(dist)) {
  console.error(
    "gitscope: production build not found.\n" +
      "Run `waku build` first or reinstall the package.",
  );
  process.exit(1);
}

let port = process.env.PORT || "3000";
let hostname = process.env.HOSTNAME || "127.0.0.1";

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if ((arg === "-p" || arg === "--port") && args[i + 1]) {
    port = args[++i];
  } else if (arg === "--hostname" && args[i + 1]) {
    hostname = args[++i];
  }
}

// Run the self-contained production server directly (what `waku start` does),
// so installing gitscope doesn't pull in waku/vite and their build-time deps.
process.env.NODE_ENV ??= "production";
process.env.HOST = hostname;
process.env.PORT = port;
process.chdir(join(__dirname, ".."));

await import(pathToFileURL(join(dist, "serve-node.js")).href);
console.log(`ready: Listening on http://${hostname}:${port}/`);
