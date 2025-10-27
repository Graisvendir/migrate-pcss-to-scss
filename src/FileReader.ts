import { readdirSync, statSync } from 'fs';
import { extname, join } from 'path';

export class FileReader {
  /**
   * Get file list.
   * Recursively walk by tree. BFS.
   *
   * @param dir - directory to walk
   * @param extensions - array of extensions to include (with leading dot). Example: ['.pcss', '.scss']
   */
  public getFilePaths(dir: string, extensions: string[]): string[] {
    return this.processDirectory(dir, extensions);
  }

  private processDirectory(currentDir: string, extensions: string[]): string[] {
    const files = readdirSync(currentDir);
    const collectedFilePaths: string[] = [];

    files.forEach((file) => {
      const fullPath = join(currentDir, file);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        collectedFilePaths.push(...this.processDirectory(fullPath, extensions));
        return;
      }

      const fileExtension = extname(file);

      if (extensions.includes(fileExtension)) {
        collectedFilePaths.push(fullPath);
      }
    });

    return collectedFilePaths;
  }
}
