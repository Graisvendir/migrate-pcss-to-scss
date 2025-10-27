#!/usr/bin/env node
/* Wrapper that executes built migrator in dist/ */
try {
  // Require the compiled migrator
  const { FilesRenamer } = require('../dist/index.js');

  const filesRenamer = new FilesRenamer();
  await filesRenamer.run();
} catch (err) {
  console.error('Failed to run files renamer CLI:', err);
  process.exit(1);
}
