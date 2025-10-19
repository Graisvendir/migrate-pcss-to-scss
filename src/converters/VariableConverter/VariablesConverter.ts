import { IConverter } from '../IConverter';
import { IBeforeStartMigrationConverter } from '../Interface/IBeforeStartMigrationConverter';
import { TRootContentParseResult } from './types';

const ROOT_BLOCK_VARIABLE_REGEX = /^\s*--([\w-]+)\s*:\s*(.+);/gm;

/**
 * Вытаскиват pcss переменные из :root конструкции,
 * заменяет синтаксис определения переменных на scss.
 * Заменяет синтаксис использования на scss.
 *
 * Нюансы
 * 1. синтаксис pcss переменных такой же, как и у css. Соответственно, не все переменные надо заменять, а только те, которые есть в блоках :root.
 * 2. Объявление pcss переменных может лежать в отдельных файлах от их использований. Соответственно, контекст надо сохранять между файлами.
 * 3. В одном файле может быть несколько :root блоков
 */
export class VariablesConverter
  implements IConverter, IBeforeStartMigrationConverter
{
  private variableDefinitions: Map<string, string> = new Map();

  /**
   * До старта миграции выполняем парсинг переменных в root блоках.
   * @param content
   * @returns
   */
  beforeMigrationProcess(content: string): void {
    const extractionResult = this.extractRootContent(content);

    if (!extractionResult.rootBlocksContent.length) {
      return;
    }

    this.parseRootBlocksVariableDefinitions(extractionResult);
  }

  public convert(content: string): string {
    const extractionResult = this.extractRootContent(content);

    if (!extractionResult.rootBlocksContent.length) {
      return this.replaceVariableNames(content);
    }

    const transformedBlock = this.transformRootBlock(
      extractionResult.rootBlocksContent,
    );
    const newContent =
      content.slice(0, extractionResult.rootBlockStartPosition) +
      transformedBlock +
      content.slice(extractionResult.rootBlockEndPosition);

    return this.replaceVariableNames(newContent);
  }

  /**
   * Парсит контент, достает содержимое блоков :root.
   * Вернет конструкцию:
   * - Позицию начала первого :root блока
   * - Позицию конца последнего :root блока
   * - Список контента :root блоков
   *
   * @param content
   * @returns
   */
  private extractRootContent(content: string): TRootContentParseResult {
    const rootBlocksContent = [];
    let rootBlockStartPosition = null;
    let rootBlockEndPosition = 0;
    let pos = 0;

    while (pos < content.length) {
      const rootStart = content.indexOf(':root', pos);
      if (rootStart === -1) {
        break;
      }

      if (rootBlockStartPosition === null) {
        rootBlockStartPosition = rootStart;
      }

      let braceOpen = content.indexOf('{', rootStart);
      if (braceOpen === -1) {
        break;
      }

      let depth = 1;
      let contentStart = braceOpen + 1;
      let contentEnd = contentStart;

      // search } with concrete depth
      while (depth > 0 && contentEnd < content.length) {
        const char = content[contentEnd];

        if (char === '{') {
          depth++;
        } else if (char === '}') {
          depth--;
        }

        contentEnd++;
      }

      if (depth === 0) {
        rootBlocksContent.push(content.slice(contentStart, contentEnd - 1));
        rootBlockEndPosition = contentEnd;
        pos = contentEnd;
      } else {
        pos = braceOpen + 1;
      }
    }

    return {
      rootBlockStartPosition: rootBlockStartPosition || 0,
      rootBlocksContent,
      rootBlockEndPosition,
    };
  }

  /**
   * Собирает все переменные и их значения в Map.
   * @param content
   */
  private parseRootBlocksVariableDefinitions(
    extractionResult: TRootContentParseResult,
  ) {
    for (const rootBlockContent of extractionResult.rootBlocksContent) {
      let varMatch = ROOT_BLOCK_VARIABLE_REGEX.exec(rootBlockContent);

      while (varMatch !== null) {
        const varName = varMatch[1];
        const varValue = varMatch[2];

        this.variableDefinitions.set(varName, varValue);

        varMatch = ROOT_BLOCK_VARIABLE_REGEX.exec(rootBlockContent);
      }
    }
  }

  /**
   * В каждом блоке:
   * 1. удаляет начальные пробелы
   * 2. заменяет pcss переменные на scss
   *
   * @param rootBlocksContent
   * @returns
   */
  private transformRootBlock(rootBlocksContent: string[]): string {
    const blockContent = rootBlocksContent.join('');
    const lines = blockContent.split(/\r?\n/);

    const transformedLines = lines.map((line) => {
      if (/^\s*\/\*/.test(line)) {
        return line.trimStart();
      }

      const varMatch = line.match(/^\s*--([\w-]+)\s*:\s*(.+?);/);

      if (!varMatch) {
        return this.replaceVariableNames(line).trimStart();
      }

      const [varFullMatch, varName, rawValue] = varMatch;
      const value = this.replaceVariableNames(rawValue);

      /**
       * Могли обрезать коменты, которые были в конце строки. Вернем их
       */
      const notMatchedText = line.replace(varFullMatch, '');

      return `$${this.transformVarName(varName)}: ${value};${notMatchedText}`;
    });

    const transformedBlock =
      transformedLines.join('\n').replace(/\s+$/g, '') + '\n\n';

    return transformedBlock;
  }

  private replaceVariableNames(value: string): string {
    return value.replaceAll(/var\(--([\w-]+)\)/g, (match, name: string) => {
      return this.variableDefinitions.has(name)
        ? `$${this.transformVarName(name)}`
        : match;
    });
  }

  private transformVarName(varName: string): string {
    return varName.replaceAll('-', '_');
  }
}
