import { ImportsConverter } from './converters/ImportsConverter';
import { CalculationsConverter } from './converters/CalculationsConverter';
import { InterpolationConverter } from './converters/InterpolationConverter';
import { MediaQueriesConverter } from './converters/MediaQueriesConverter';
import { MixinsConverter } from './converters/MixinsConverter';
import { VariablesConverter } from './converters/VariableConverter/VariablesConverter';
import type { IConverter } from './converters/IConverter';

/**
 * Конвертирует текст из PCSS в SCSS синтаксис.
 */
export class TextConverter {
  private converters: IConverter[];

  constructor() {
    this.converters = [
      new ImportsConverter(), // TODO: возможно, надо делать отдельно
      new InterpolationConverter(),
      new CalculationsConverter(), // TODO
      new MediaQueriesConverter(),
      new MixinsConverter(),
      new VariablesConverter(), // TODO
    ];
  }

  /**
   * Конвертирует текст с PCSS в SCSS синтаксис.
   * Последовательно прогоняет текст через каждый конвертер.
   */
  convertText(text: string) {
    let convertedText = text;

    this.converters.forEach((converter) => {
      convertedText = converter.convert(convertedText);
    });

    return convertedText;
  }
}
