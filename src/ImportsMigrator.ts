import { ImportsConverter } from './converters/ImportsConverter';
import { FileReader } from './FileReader';
import { promises } from 'fs';

export class ImportsMigrator {
  private converter: ImportsConverter;

  constructor() {
    this.converter = new ImportsConverter();
  }

  public async run() {
    const callDirectory = process.cwd();
    const reader = new FileReader();
    const files = reader.getFilePaths(callDirectory, [
      '.ts',
      '.tsx',
      '.js',
      '.jsx',
    ]);

    for (const filePath of files) {
      const content = await promises.readFile(filePath, 'utf8');
      const newContent = this.converter.convert(content);

      if (newContent !== content) {
        await promises.writeFile(filePath, newContent, 'utf8');
      }
    }
  }
}
