#!/usr/bin/env node
/* Wrapper that executes built migrator in dist/ */
try {
  // Require the compiled migrator
  const { ImportsMigrator } = require('../dist/index.js');

  const migrator = new ImportsMigrator();
  migrator.run();
} catch (err) {
  console.error('Failed to run migrator CLI:', err);
  process.exit(1);
}
