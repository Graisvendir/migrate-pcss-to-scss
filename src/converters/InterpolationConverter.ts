import { IConverter } from './IConverter';

/**
 * Интерполяция.
 * Заменяет использование переменных pcss в строках на использование scss переменных.
 * Например в селекторах
 *
 * .bm_btn.__btn_$(name)
 *
 * должно заменяться на
 *
 * .bm_btn.__btn_#{$name}
 */
export class InterpolationConverter implements IConverter {
  public convert(content: string): string {
    return content.replace(/\$\(([a-zA-Z0-9_-]+)\)/g, (_, name) => {
      return `#{$${name}}`;
    });
  }
}
