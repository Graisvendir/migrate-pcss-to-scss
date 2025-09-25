import { promises } from 'fs';
import { describe, expect, it } from 'vitest';
import { TextConverter } from '../TextConverter';

describe('test', () => {
  it('Convert simple.pcss', async () => {
    const migrator = new TextConverter();
    const rootDir = __dirname;

    const variablesContent = await promises.readFile(
      rootDir + '/test-files/variables.pcss',
      'utf8',
    );
    const simpleContent = await promises.readFile(
      rootDir + '/test-files/simple.pcss',
      'utf8',
    );

    expect(migrator.convertText(variablesContent)).toMatchSnapshot(
      'variablesContent',
    );
    expect(migrator.convertText(simpleContent)).toMatchSnapshot(
      'simpleContent',
    );
  });
});
