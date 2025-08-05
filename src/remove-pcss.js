const fs = require('fs');
const path = require('path');

function deletePcssFiles(directory) {
  // Читаем содержимое директории
  fs.readdir(directory, { withFileTypes: true }, (err, files) => {
    if (err) {
      console.error(`Ошибка при чтении директории ${directory}:`, err);
      return;
    }

    files.forEach((file) => {
      const fullPath = path.join(directory, file.name);

      if (file.isDirectory()) {
        // Если это директория, рекурсивно обрабатываем её
        deletePcssFiles(fullPath);
      } else if (file.isFile() && path.extname(file.name) === '.pcss') {
        // Если это файл с расширением .pcss, удаляем его
        fs.unlink(fullPath, (err) => {
          if (err) {
            console.error(`Ошибка при удалении файла ${fullPath}:`, err);
          } else {
            console.log(`Удалён файл: ${fullPath}`);
          }
        });
      }
    });
  });
}

// Начинаем с текущей директории
const startDirectory = process.cwd();
console.log(`Начинаем удаление .pcss файлов в директории: ${startDirectory}`);
deletePcssFiles(startDirectory);
