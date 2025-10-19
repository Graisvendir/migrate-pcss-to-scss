import { describe, expect, it } from 'vitest';
import { VariablesConverter } from '../VariablesConverter';
import { promises } from 'fs';

describe('replaceVarDefinition', () => {
  it('Несколько переменных в одной строке', () => {
    const str =
      'padding: calc(var(--spacing-unit) * var(--padding-multiplier)) calc(var(--spacing-unit) * var(--padding-multiplier)); // Эти коменты тоже нельзя терять';

    const converter = new VariablesConverter();

    converter.variableDefinitions.set('padding-multiplier', '5px');

    expect(converter.replaceVariableNames(str)).toMatchSnapshot();
  });
});

describe('convert', () => {
  it('Конвертация переменной из другого файла', async () => {
    const converter = new VariablesConverter();
    const rootDir = __dirname + '/../../../';

    const variablesContent = await promises.readFile(
      rootDir + '__tests__/test-files/variables.pcss',
      'utf8',
    );
    converter.beforeMigrationProcess(variablesContent);

    const widgetCommonContent = await promises.readFile(
      rootDir + '__tests__/test-files/widget/_common.pcss',
      'utf8',
    );

    const result = converter.convert(widgetCommonContent);

    expect(result).toMatchSnapshot();
  });
});
