/**
 * Интерфейс для выполнения процессов до старта миграции.
 */
export interface IBeforeStartMigrationConverter {
  beforeMigrationProcess(content: string): void;
}
