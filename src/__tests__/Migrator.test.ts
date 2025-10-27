const mocks = vi.hoisted(() => {
  return {
    writeFileMock: vi.fn((_file, _data) => {}),
    unlink: vi.fn((_file) => {}),
  };
});

vi.mock('fs', async () => {
  const origin = await vi.importActual('fs');

  return {
    ...origin,
    promises: {
      ...origin.promises,
      writeFile: mocks.writeFileMock,
      unlink: mocks.writeFileMock,
    },
  };
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { Migrator } from '../Migrator';
import { writeFilesSnapshotNormalizer } from './writeFilesSnapshotNormalizer';

afterEach(() => {
  vi.clearAllMocks();
});

describe('test', () => {
  it('All files in directory', async () => {
    const migrator = new Migrator();

    await migrator.run();

    const normalized = writeFilesSnapshotNormalizer(mocks.writeFileMock.mock);

    expect(normalized).toMatchSnapshot();
  });
});
