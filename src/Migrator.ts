import { TextConverter } from './TextConverter';
import { FileReader } from './FileReader';

const { readFile, writeFile } = require('fs');
const { promisify } = require('util');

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
    const pcssFiles = directoryWalker.getFiles(callDirectory);

    for (const filePath of pcssFiles) {
      const fileContent = await readFileAsync(filePath, 'utf8');
      const newFileContent = this.converter.convertText(fileContent);

      await writeFileAsync(newFileContent, filePath);
    }
  }
}
