import { IConverter } from './IConverter';

/**
 * Вытаскиват pcss переменные из :root конструкции,
 * заменяет их синтаксис на scss переменные.
 * Заменяет использования на scss переменные.
 */
export class VariablesConverter implements IConverter {
  public convert(content: string): string {
    return content;
  }
}
