#!/usr/bin/env node
/* Wrapper that executes built migrator in dist/ */
try {
  // Require the compiled migrator
  const { Migrator } = require('../dist/index.js');

  const migrator = new Migrator();
  await migrator.run();
} catch (err) {
  console.error('Failed to run migrator CLI:', err);
  process.exit(1);
}
