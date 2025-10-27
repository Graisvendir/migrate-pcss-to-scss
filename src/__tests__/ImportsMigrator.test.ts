import { describe, it, expect, vi, afterEach } from 'vitest';

// Hoist mocks so they are in place before the module under test is imported
const mocks = vi.hoisted(() => {
  const fileContents: Record<string, string> = {
    '/project/src/fileA.ts':
      "import x from './styles/component.pcss';\nconsole.log(x);",
    '/project/src/fileB.ts': '// no pcss here\nconst a = 1;',
    '/project/src/fileC.ts':
      'import \'./other.pcss\';\nimport y from "./keep.scss";',
    '/project/src/fileD.ts':
      "const x = require('./legacy.pcss');\nexport default x;",
    '/project/src/fileE.tsx':
      "import styles from './widget.pcss';\nconst C = () => <div/>; export default C;",
    '/project/src/fileF.js':
      "import './bundles/main.pcss';\nmodule.exports = {};",
    '/project/src/fileG.jsx':
      '// jsx file with no pcss imports\nconst X = () => <span/>; export default X;',
  };

  return {
    getFilePathsMock: vi.fn(() => Object.keys(fileContents)),
    readFileMock: vi.fn(async (filePath: string, _enc: string) => {
      return new Promise<string>((resolve) => {
        resolve(fileContents[filePath] || '');
      });
    }),
    writeFileMock: vi.fn(
      (_filePath: string, _data: string, _enc: string) => {},
    ),
  };
});

// Mock fs with callback-style readFile/writeFile (ImportsMigrator uses util.promisify on them)
vi.mock('fs', () => {
  return {
    promises: {
      readFile: mocks.readFileMock,
      writeFile: mocks.writeFileMock,
    },
  } as any;
});

// Mock FileReader so ImportsMigrator doesn't touch the real filesystem
vi.mock('../FileReader', () => {
  return {
    FileReader: class {
      public getFilePaths(_dir: string, _extensions: string[]) {
        return mocks.getFilePathsMock();
      }
    },
  };
});

import { ImportsMigrator } from '../ImportsMigrator';

afterEach(() => {
  vi.clearAllMocks();
});

describe('ImportsMigrator', () => {
  it('reads files and writes only changed files (converts .pcss -> .scss in imports)', async () => {
    const migrator = new ImportsMigrator();

    await migrator.run();

    // We should read all files returned by FileReader
    expect(mocks.getFilePathsMock).toHaveBeenCalledOnce();
    expect(mocks.readFileMock).toHaveBeenCalledTimes(7);

    // Five files contain .pcss imports and should be written
    expect(mocks.writeFileMock).toHaveBeenCalledTimes(5);

    // Verify that written contents have .scss instead of .pcss and encoding used is 'utf8'
    const firstCallArgs = (mocks.writeFileMock as any).mock.calls[0];
    const secondCallArgs = (mocks.writeFileMock as any).mock.calls[1];
    const thirdCallArgs = (mocks.writeFileMock as any).mock.calls[2];
    const fourthCallArgs = (mocks.writeFileMock as any).mock.calls[3];
    const fifthCallArgs = (mocks.writeFileMock as any).mock.calls[4];

    expect(firstCallArgs[0]).toBe('/project/src/fileA.ts');
    expect(firstCallArgs[1]).toContain('component.scss');
    expect(firstCallArgs[2]).toBe('utf8');

    expect(secondCallArgs[0]).toBe('/project/src/fileC.ts');
    expect(secondCallArgs[1]).toContain('other.scss');
    expect(secondCallArgs[2]).toBe('utf8');

    expect(thirdCallArgs[0]).toBe('/project/src/fileD.ts');
    expect(thirdCallArgs[1]).toContain('legacy.scss');
    expect(thirdCallArgs[2]).toBe('utf8');

    expect(fourthCallArgs[0]).toBe('/project/src/fileE.tsx');
    expect(fourthCallArgs[1]).toContain('widget.scss');
    expect(fourthCallArgs[2]).toBe('utf8');

    expect(fifthCallArgs[0]).toBe('/project/src/fileF.js');
    expect(fifthCallArgs[1]).toContain('main.scss');
    expect(fifthCallArgs[2]).toBe('utf8');
  });
});
