import { IConverter } from './IConverter';

/**
 * Кастомные медиа запросы в pcss.
 * По сути своей являются отдельными переменными.
 * Например
 *
 * @custom-media --mobile (width <= 767px);
 * @media (--mobile) {
 *  .container {
 *    padding: 10px;
 *    background: #ffe0e0;
 *  }
 * }
 *
 * достаточно заменить надо
 *
 * $mobile: "(width <= 767px)";
 *
 * @media #{$mobile} {
 *  .container {
 *    padding: 10px;
 *    background: #ffe0e0;
 *  }
 * }
 */
export class MediaQueriesConverter implements IConverter {
  public convert(content: string): string {
    return content
      .replace(
        /@custom-media\s+([^\s;]+)\s*([^;]*);/g,
        (_, varName, conditions) => {
          return `$${varName
            .slice(2)
            .replaceAll('-', '_')}: "${conditions.trim()}";`;
        },
      )
      .replace(
        /@media\s*\((--[^)]*)\)/g,
        /**
         *
         * @param matchVar
         * @param {string} name
         * @returns {string}
         */
        (_, name) => {
          return `@media #{$${name.slice(2).replaceAll('-', '_')}}`;
        },
      );
  }
}
