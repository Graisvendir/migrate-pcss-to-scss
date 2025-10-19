const mocks = vi.hoisted(() => {
  return {
    readFileMock: vi.fn(async (filePath: string, _enc: string) => {
      return `content of ${filePath}`;
    }),
    writeFileMock: vi.fn(
      async (_filePath: string, _data: string, _enc: string) => {
        return undefined;
      },
    ),
    getFilePathsMock: vi.fn(() => [] as string[]),
  };
});

vi.mock('fs', async () => {
  const actual = await vi.importActual('fs');
  return {
    ...actual,
    promises: {
      ...(actual.promises as object),
      // readFile: mocks.readFileMock,
      writeFile: mocks.writeFileMock,
    } as any,
  } as any;
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { FilesRenamer } from '../FilesRenamer';
import { writeFilesSnapshotNormalizer } from './writeFilesSnapshotNormalizer';

afterEach(() => {
  vi.clearAllMocks();
});

describe('FilesRenamer', () => {
  it('All files in directory', async () => {
    const renamer = new FilesRenamer();
    await renamer.run();

    expect(mocks.writeFileMock).toHaveBeenCalledTimes(4);
    expect(
      writeFilesSnapshotNormalizer(mocks.writeFileMock.mock),
    ).toMatchSnapshot();
  });
});
