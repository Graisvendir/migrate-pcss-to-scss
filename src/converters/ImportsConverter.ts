import { IConverter } from './IConverter';

/**
 * Заменяет импорты .pcss файлов на .scss.
 * Надо заменять и в scss файлах, .ts, .tsx.
 */
export class ImportsConverter implements IConverter {
  public convert(content: string): string {
    return content
      .replace(/(from\s+['"]|import\s+['"])(.*?)\.pcss(['"])/g, '$1$2.scss$3')
      .replace(/(['"])(.*?)\.pcss(['"])/g, '$1$2.scss$3');
  }
}
