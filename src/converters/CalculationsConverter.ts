import { IConverter } from './IConverter';

/**
 * Был мрачный кейс с calc() и font с scss переменными, когда значение вычислялось,
 * вместо того, чтобы оставался просто оператор.
 *
 * Например
 * font: 16px/$var
 * и это превращалось в
 * font: 9.5234728px;
 * с calc такая же беда.
 */
export class CalculationsConverter implements IConverter {
  public convert(content: string): string {
    return content;
  }
}
