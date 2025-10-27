const mocks = vi.hoisted(() => {
  return {
    renameMock: vi.fn(async (oldPath, newPath) => {
      return undefined;
    }),
    getFilePathsMock: vi.fn(() => [] as string[]),
  };
});

vi.mock('fs', async () => {
  const actual = await vi.importActual('fs');
  return {
    ...actual,
    promises: {
      ...(actual.promises as object),
      rename: mocks.renameMock,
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

    expect(mocks.renameMock).toHaveBeenCalledTimes(4);
    expect(
      writeFilesSnapshotNormalizer(mocks.renameMock.mock),
    ).toMatchSnapshot();
  });
});
