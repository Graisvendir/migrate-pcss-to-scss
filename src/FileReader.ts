const { readdirSync, statSync } = require('fs');
const { extname, join } = require('path');

export class FileReader {
  /**
   * Get file list.
   * Recursively walk by tree. BFS.
   */
  public getFiles(dir: string): string[] {
    return this.processDirectory(dir, dir);
  }

  private processDirectory(currentDir: string, baseDir: string): string[] {
    const files = readdirSync(currentDir);
    const collectedFilePaths: string[] = [];

    // TODO: где бы типизацию взять?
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
