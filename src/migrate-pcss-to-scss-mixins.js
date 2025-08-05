const fs = require('fs');
const path = require('path');

/**
 * Функция для преобразования PostCSS миксинов в SCSS
 * @param {string} content
 * @returns {*}
 */
function convertPostCssMixins(content) {
  return (
    content
      // Заменяем @mixin на @include (добавляем скобки, если их нет)
      .replace(
        /@mixin\s+([^\s;{]+)([^;{]*)(?=[;{])/g,
        /**
         *
         * @param match
         * @param name
         * @param {string|undefined} params
         * @returns {string}
         */
        (match, name, params) => {
          if (!params) {
            return `@include ${name}()`;
          }

          return `@include ${name}(${params.trim()})`;
        },
      )
      // Заменяем @define-mixin на @mixin (добавляем скобки, если их нет)
      .replace(
        /@define-mixin\s+([^\s]+)(?:\s+([^{]*))?/g,
        /**
         *
         * @param match
         * @param name
         * @param {string|undefined} params
         * @returns {string}
         */
        (match, name, params) => {
          if (!params) {
            return `@mixin ${name}() `;
          }

          let par = params.trim();

          if (par.includes(' =')) {
            par = par.replace(/ =/g, ':');
          }

          return `@mixin ${name}(${par}) `;
        },
      )
      .replace(/@mixin-content/g, '@content')
  );
}

// Рекурсивно находим все файлы с указанным расширением
function findFilesByExtension(dir, extension, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findFilesByExtension(filePath, extension, fileList);
    } else if (filePath.endsWith(extension)) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Обрабатываем все файлы в директории
function processAllFiles(rootDir, inputExtension = '.pcss', outputExtension = '.scss') {
  try {
    const files = findFilesByExtension(rootDir, inputExtension);

    if (files.length === 0) {
      console.log(`Файлы с расширением ${inputExtension} не найдены в ${rootDir}`);
      return;
    }

    files.forEach((inputFilePath) => {
      const outputFilePath = inputFilePath.replace(new RegExp(`${inputExtension}$`), outputExtension);

      const content = fs.readFileSync(inputFilePath, 'utf8');
      const convertedContent = convertPostCssMixins(content);

      fs.writeFileSync(outputFilePath, convertedContent, 'utf8');
      console.log(`Конвертирован: ${inputFilePath} -> ${outputFilePath}`);
    });

    console.log(`Готово! Конвертировано ${files.length} файлов.`);
  } catch (err) {
    console.error('Ошибка при обработке файлов:', err);
  }
}

// Пример использования
const projectRoot = path.join(__dirname, ''); // Укажите корневую папку вашего проекта
//processAllFiles(projectRoot, '.pcss', '.scss');

// Если нужно обработать существующие .scss файлы (без изменения расширения):
processAllFiles(projectRoot, '.scss', '.scss');

// Для теста одного файла
//const fileToTest =
//  'C:\\Users\\user\\work\\projects\\bongacams\\src\\apps\\bongamodels\\src\\scss\\bongamodels\\redesign\\core\\fonts\\_components\\mont.scss';
//
//const content = fs.readFileSync(fileToTest, 'utf8');
//const contentRes = convertPostCssMixins(content);
//
//fs.writeFileSync(fileToTest, contentRes, 'utf8');
