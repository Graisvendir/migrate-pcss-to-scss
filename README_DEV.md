# migrate-pcss-to-scss

## Инструменты разработчика

Скрипты в `package.json`:

- `npm run build` — сборка проекта (TypeScript type ckeck + Vite build). Запускается автоматически перед публикацией (`prepare`).
- `npm test` — запускает тесты Vitest с генерацией coverage. Проверит процент покрытия тестами. Должен быть не ниже 90%.

Пример локальной сборки и тестов:

```bash
npm ci
npm run build
npm test
```

## Публикация

Пакет глобально публикуется в npm. Перед публикацией убедитесь, что:

- в CI все jobs завершились успешно (зеленые).
- версия в `package.json` обновлена.
- вы вошли в npm: `npm login`.

Опубликовать:

```bash
npm publish --access public
```

## Вклад и развитие

PR принимаются в репозиторий на GitHub: https://github.com/Graisvendir/migrate-pcss-to-scss

Пожалуйста, добавляйте тесты и держите API совместимым.

## Лицензия

MIT
