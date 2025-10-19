const mocks = vi.hoisted(() => {
  return {
    writeFileMock: vi.fn((file, data, callback) => {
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

afterEach(() => {
  vi.clearAllMocks();
});

describe('test', () => {
  it('All files in directory', async () => {
    const migrator = new Migrator();

    await migrator.run();

    // expect(mocks.writeFileMock.mock.calls.length).toBe(6);
    expect(mocks.writeFileMock.mock.calls).toMatchSnapshot();
  });
});
