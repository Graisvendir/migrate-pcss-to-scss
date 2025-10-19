import { TextConverter } from './TextConverter';
import { FileReader } from './FileReader';

import { readFile, writeFile } from 'fs';
import { promisify } from 'util';

const readFileAsync = promisify(readFile);
const writeFileAsync = promisify(writeFile);

export class Migrator {
  private converter: TextConverter;

  constructor() {
    this.converter = new TextConverter();
  }

  /**
   * 1. Гуляем по папкам в переданной директории. Ищем pcss файлы, рекурсивно.
   * 2. Переименуем.
   * 3. заставляем коммитить изменение, чтоб git history был валидный, а не "удалил" и "добавил новый"
   * 4. миграция! Опций навалить надо
   * 5. ГОТОВО
   */
  async run() {
    const callDirectory = process.cwd();
    const directoryWalker = new FileReader();
    const pcssFiles = directoryWalker.getFilePaths(callDirectory);

    // TODO: как себя поведет на 10000 обработок файлов? Надо бы разбить на чанки
    const beforeStartPromises = pcssFiles.map((filePath) => {
      return this.beforeStartProcess(filePath);
    });

    await Promise.all(beforeStartPromises);

    // TODO: Promise.all, но аккуратно, с чанками. И непонятно, как тесты править
    for (const filePath of pcssFiles) {
      await this.migrate(filePath);
    }
  }

  private async beforeStartProcess(filePath: string) {
    const fileContent = await readFileAsync(filePath, 'utf8');
    this.converter.beforeStartMigrationProcess(fileContent);
  }

  private async migrate(filePath: string) {
    const fileContent = await readFileAsync(filePath, 'utf8');
    const newFileContent = this.converter.convertText(fileContent);

    await writeFileAsync(filePath, newFileContent);
  }
}
