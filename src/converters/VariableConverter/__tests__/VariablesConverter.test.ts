import { describe, expect, it } from 'vitest';
import { VariablesConverter } from '../VariablesConverter';

describe('replaceVarDefinition', () => {
  it('Несколько переменных в одной строке', () => {
    const str =
      'padding: calc(var(--spacing-unit) * var(--padding-multiplier)) calc(var(--spacing-unit) * var(--padding-multiplier)); // Эти коменты тоже нельзя терять';

    const converter = new VariablesConverter();

    converter.variableDefinitions.set('padding-multiplier', '5px');

    expect(converter.replaceVariableNames(str)).toMatchSnapshot();
  });
});
