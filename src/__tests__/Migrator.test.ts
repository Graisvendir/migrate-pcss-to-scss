const mocks = vi.hoisted(() => {
  return {
    writeFileMock: vi.fn((_file, _data, callback) => {
      callback(null);
    }),
  };
});

vi.mock('fs', async () => {
  const origin = await vi.importActual('fs');

  return {
    ...origin,
    writeFile: mocks.writeFileMock,
  };
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { Migrator } from '../Migrator';
import { relative } from 'path';

afterEach(() => {
  vi.clearAllMocks();
});

describe('test', () => {
  it('All files in directory', async () => {
    const migrator = new Migrator();

    await migrator.run();

    // Normalize paths in snapshot so it does not depend on absolute paths in CI or local env
    const normalized = mocks.writeFileMock.mock.calls.map((call: any[]) => {
      const copy = [...call];
      if (typeof copy[0] === 'string') {
        copy[0] = relative(process.cwd(), copy[0]);
      }
      return copy;
    });

    expect(normalized).toMatchSnapshot();
  });
});
