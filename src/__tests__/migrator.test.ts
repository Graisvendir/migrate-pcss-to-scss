import { promises } from 'fs';
import { describe, expect, it } from 'vitest';
import { PcssToScssMigrator } from '../PcssToScssMigrator';

describe('test', () => {
  it('test', async () => {
    const migrator = new PcssToScssMigrator();
    const rootDir = __dirname;
    const content = await promises.readFile(
      rootDir + '/test-files/simple.pcss',
      'utf8',
    );

    expect(migrator.migrateContent(content)).toMatchSnapshot();
  });
});
