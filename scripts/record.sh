#!/bin/sh
# Optional local utility to record the build and test environment with the run.
set -eu
cd "$(dirname "$0")/.."
echo "Summit | React dashboard | Assignment 01"
date -u "+Run time (UTC) %Y-%m-%d %H:%M:%S"
node --version
npm --version
node -e '
const path = require("node:path")
const fs = require("node:fs")
for (const name of ["react", "react-dom", "vite", "@vitejs/plugin-react", "min-document"]) {
  let dir = path.dirname(require.resolve(name))
  while (dir !== path.dirname(dir)) {
    const file = path.join(dir, "package.json")
    if (fs.existsSync(file)) {
      const meta = JSON.parse(fs.readFileSync(file, "utf8"))
      if (meta.name === name) { console.log(name, meta.version); break }
    }
    dir = path.dirname(dir)
  }
}'
npm test
