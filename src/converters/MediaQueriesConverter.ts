import { IConverter } from './IConverter';

/**
 * кастомные медиа запросы в pcss
 */
export class MediaQueriesConverter implements IConverter {
  public convert(content: string): string {
    return content;
  }
}
