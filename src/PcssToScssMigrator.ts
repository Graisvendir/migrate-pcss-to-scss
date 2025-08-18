import { CalculationsConverter } from 'converters/CalculationsConverter';
import type { IConverter } from 'converters/IConverter';
import { ImportsConverter } from 'converters/ImportsConverter';
import { InterpolationConverter } from 'converters/InterpolationConverter';
import { MediaQueriesConverter } from 'converters/MediaQueriesConverter';
import { MixinsConverter } from 'converters/MixinsConverter';
import { VariablesConverter } from 'converters/VariablesConverter';

export class PcssToScssMigrator {
  private converters: IConverter[];

  constructor() {
    this.converters = [
      new ImportsConverter(),
      new InterpolationConverter(),
      new CalculationsConverter(),
      new MediaQueriesConverter(),
      new MixinsConverter(),
      new VariablesConverter(),
    ];
  }
  /**
   * 1. Гуляем по папкам в переданной директории. Ищем pcss файлы, рекурсивно.
   * 2. Переименуем.
   * 3. заставляем коммитить изменение, чтоб git history был валидный, а не "удалил" и "добавил новый"
   * 4. миграция! Опций навалить надо
   * 5. ГОТОВО
   */
  walkDir() {}

  /**
   */
  migrateContent(content: string) {
    let convertedContent = content;

    this.converters.forEach((converter) => {
      convertedContent = converter.convert(convertedContent);
    });

    return content;
  }
}
