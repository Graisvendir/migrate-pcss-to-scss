import { FileReader } from './FileReader';
import { promises } from 'fs';

/**
 *
 */
export class FilesRenamer {
  public async run() {
    const callDirectory = process.cwd();
    const directoryWalker = new FileReader();
    const pcssFiles = directoryWalker.getFilePaths(callDirectory, ['.pcss']);

    for (let i = 0; i < pcssFiles.length; i += 10) {
      const chunk = pcssFiles.slice(i, i + 10);
      await Promise.all(chunk.map((filePath) => this.rename(filePath)));
    }
  }

  private rename = async (filePath: string) => {
    const newFilePath = filePath.replace(/\.pcss$/, '.scss');

    return promises.rename(filePath, newFilePath);
  };
}
