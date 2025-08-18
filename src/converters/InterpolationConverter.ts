import { IConverter } from './IConverter';

export class InterpolationConverter implements IConverter {
  public convert(content: string): string {
    return content;
  }
}
