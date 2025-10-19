import { FileReader } from './FileReader';
import { promises } from 'fs';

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
      const content = await promises.readFile(filePath, 'utf8');
      const newFilePath = filePath.replace(/\.pcss$/, '.scss');

      await promises.writeFile(newFilePath, content, 'utf8');
    }
  }
}
