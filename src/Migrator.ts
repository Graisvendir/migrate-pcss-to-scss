import { TextConverter } from './TextConverter';
// import { readdirSync, statSync, readFile, writeFile } from 'fs';

// import { extname, join } from 'path';
// import { promisify } from 'util';

const { readdirSync, statSync, readFile, writeFile } = require('fs');
const { extname, join } = require('path');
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
    const directoryWalker = new Migrator();
    const pcssFiles = directoryWalker.getFiles(callDirectory);

    for (const filePath of pcssFiles) {
      const fileContent = await readFileAsync(filePath, 'utf8');
      const newFileContent = this.converter.convertText(fileContent);

      await writeFileAsync(newFileContent, filePath);
    }
  }

  /**
   * Get file list.
   * Recursively walk by tree. BFS.
   */
  private getFiles(dir: string): string[] {
    return this.processDirectory(dir, dir);
  }

  private processDirectory(currentDir: string, baseDir: string): string[] {
    const files = readdirSync(currentDir);
    const collectedFilePaths: string[] = [];

    files.forEach((file) => {
      const fullPath = join(currentDir, file);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        collectedFilePaths.push(...this.processDirectory(fullPath, baseDir));
      } else if (extname(file) === '.pcss') {
        collectedFilePaths.push(fullPath);
      }
    });

    return collectedFilePaths;
  }
}
