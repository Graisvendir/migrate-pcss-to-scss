import { FileReader } from './FileReader';
import { readFile, writeFile } from 'fs';
import { promisify } from 'util';

const readFileAsync = promisify(readFile);
const writeFileAsync = promisify(writeFile);

/**
 *
 */
export class FilesRenamer {
  public async run() {
    const callDirectory = process.cwd();
    const directoryWalker = new FileReader();
    const pcssFiles = directoryWalker.getFilePaths(callDirectory);

    for (const filePath of pcssFiles) {
      // TODO: через Promise.all можно ускорить
      const content = await readFileAsync(filePath, 'utf8');
      const newFilePath = filePath.replace(/\.pcss$/, '.scss');

      await writeFileAsync(newFilePath, content, 'utf8');
    }
  }
}
