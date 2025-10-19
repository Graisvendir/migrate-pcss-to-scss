import { relative } from 'path';
import type { MockContext } from 'vitest';

/**
 * Normalize paths in snapshot so it does not depend on absolute paths in CI or local env
 *
 * @param mock
 * @returns
 */
export function writeFilesSnapshotNormalizer(mock: MockContext<any>) {
  return mock.calls.map((call: any[]) => {
    const copy = [...call];
    if (typeof copy[0] === 'string') {
      copy[0] = relative(process.cwd(), copy[0]);
    }
    return copy;
  });
}
