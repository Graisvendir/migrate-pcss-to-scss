import { readdirSync, statSync } from 'fs';
import { extname, join } from 'path';

export class FileReader {
  /**
   * Get file list.
   * Recursively walk by tree. BFS.
   */
  public getFilePaths(dir: string): string[] {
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
        return;
      }

      const fileExtension = extname(file);

      if (['.pcss', '.scss'].includes(fileExtension)) {
        collectedFilePaths.push(fullPath);
      }
    });

    return collectedFilePaths;
  }
}
