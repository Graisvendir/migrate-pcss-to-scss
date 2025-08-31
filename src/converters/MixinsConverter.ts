import { IConverter } from './IConverter';

/**
 * Мигрировать синтаксис миксинов pcss -> scss.
 *
 * @mixin -> @include
 * @define-mixin -> @mixin
 *
 * порядок конвертации функций важен!
 */
export class MixinsConverter implements IConverter {
  public convert(content: string): string {
    return (
      content
        // Заменяем @mixin на @include (добавляем скобки, если их нет)
        .replace(
          /@mixin\s+([^\s;{]+)([^;{]*)(?=[;{])/g,
          (_: string, name: string, params: string) => {
            if (!params) {
              return `@include ${name}()`;
            }

            return `@include ${name}(${params.trim()})`;
          },
        )
        // Заменяем @define-mixin на @mixin (добавляем скобки, если их нет)
        .replace(
          /@define-mixin\s+([^\s]+)(?:\s+([^{]*))?/g,
          (_: string, name: string, params: string) => {
            if (!params) {
              return `@mixin ${name}() `;
            }

            let par = params.trim();

            if (par.includes(' =')) {
              par = par.replace(/ =/g, ':');
            }

            return `@mixin ${name}(${par}) `;
          },
        )
        .replace(/@mixin-content/g, '@content')
    );
  }
}
