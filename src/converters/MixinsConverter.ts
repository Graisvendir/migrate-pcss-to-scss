import { IConverter } from './IConverter';

/**
 * Мигрировать синтаксис миксинов pcss -> scss.
 *
 * @mixin -> @include
 * @define-mixin -> @mixin
 *
 * порядок важен!
 */
export class MixinsConverter implements IConverter {
  public convert(content: string): string {
    return content;
  }
}
