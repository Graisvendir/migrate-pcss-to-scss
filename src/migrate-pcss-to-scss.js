const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);

async function migratePcssToScss(options = {}) {
  const { pcssDir = 'pcss', tsDir = 'Source', targetDir = 'scss', deleteOriginal = false } = options;

  console.log(
    `Начинаем комплексную миграцию:\n- Замена импортов в .ts/.tsx файлах\n- Клонирование .pcss в .scss в ${tsDir}\n- Перенос из ${pcssDir} в ${targetDir}`,
  );

  let totalPcssFiles = 0;
  let totalTsFiles = 0;
  let migratedFiles = 0;
  let updatedTsFiles = 0;

  // Функция для замены расширений в содержимом
  function replacePcssExtensions(content) {
    return content
      .replace(/(from\s+['"]|import\s+['"])(.*?)\.pcss(['"])/g, '$1$2.scss$3')
      .replace(/(['"])(.*?)\.pcss(['"])/g, '$1$2.scss$3');
  }

  // Обработка .ts и .tsx файлов
  async function processTsFiles(currentDir) {
    const items = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(currentDir, item.name);

      if (item.isDirectory()) {
        await processTsFiles(fullPath);
      } else if (item.isFile() && (item.name.endsWith('.ts') || item.name.endsWith('.tsx'))) {
        totalTsFiles++;

        let content = await readFile(fullPath, 'utf8');
        const newContent = replacePcssExtensions(content);

        if (newContent !== content) {
          await writeFile(fullPath, newContent, 'utf8');
          updatedTsFiles++;
          console.log(`Обновлены импорты в: ${fullPath}`);
        }
      }
    }
  }

  // Клонирование .pcss файлов в .scss (для папки ts)
  async function clonePcssFiles(currentDir) {
    const items = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(currentDir, item.name);

      if (item.isDirectory()) {
        await clonePcssFiles(fullPath);
      } else if (item.isFile() && (item.name.endsWith('.scss') || item.name.endsWith('.postcss'))) {
        totalPcssFiles++;

        //        const newFilename = item.name.replace(/\.pcss$/, '.scss').replace(/\.postcss$/, '.scss');
        const newFilename = item.name;

        const targetPath = path.join(currentDir, newFilename);

        let content = await readFile(fullPath, 'utf8');
        content = replacePcssExtensions(content);

        await writeFile(targetPath, content, 'utf8');
        migratedFiles++;
        console.log(`Создан клон: ${fullPath} -> ${targetPath}`);
      }
    }
  }

  // Перенос .pcss файлов в папку scss (для папки pcss)
  async function movePcssFiles(currentDir, relativePath = '') {
    const items = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.join(currentDir, item.name);
      const relativeItemPath = path.join(relativePath, item.name);

      if (item.isDirectory()) {
        await movePcssFiles(fullPath, relativeItemPath);
      } else if (item.isFile() && (item.name.endsWith('.pcss') || item.name.endsWith('.postcss'))) {
        totalPcssFiles++;

        const newFilename = item.name.replace(/\.pcss$/, '.scss').replace(/\.postcss$/, '.scss');

        const targetPath = path.join(targetDir, relativePath, newFilename);

        // Создаем целевую директорию если нужно
        const targetDirPath = path.dirname(targetPath);
        if (!fs.existsSync(targetDirPath)) {
          fs.mkdirSync(targetDirPath, { recursive: true });
        }

        let content = await readFile(fullPath, 'utf8');
        content = replacePcssExtensions(content);

        await writeFile(targetPath, content, 'utf8');
        migratedFiles++;
        console.log(`Перенесен: ${fullPath} -> ${targetPath}`);

        if (deleteOriginal) {
          fs.unlinkSync(fullPath);
        }
      }
    }
  }

  // Обработка папки ts (клонирование + замена импортов)
  if (fs.existsSync(tsDir)) {
    console.log('\nОбработка папки ts:');
    await processTsFiles(tsDir);
    await clonePcssFiles(tsDir);
  } else {
    console.warn(`Предупреждение: папка ${tsDir} не существует и будет пропущена`);
  }

  // Обработка папки pcss (перенос в scss)
  //  if (fs.existsSync(pcssDir)) {
  //    console.log('\nОбработка папки pcss:');
  //    if (!fs.existsSync(targetDir)) {
  //      fs.mkdirSync(targetDir, { recursive: true });
  //    }
  //    await movePcssFiles(pcssDir);
  //  } else {
  //    console.warn(`Предупреждение: папка ${pcssDir} не существует и будет пропущена`);
  //  }

  console.log('\nМиграция завершена!');
  console.log(`Обработано .pcss файлов: ${totalPcssFiles}`);
  console.log(`Проверено .ts/.tsx файлов: ${totalTsFiles}`);
  console.log(`Создано/перенесено .scss файлов: ${migratedFiles}`);
  console.log(`Обновлено .ts/.tsx файлов с импортами: ${updatedTsFiles}`);
}

// Запускаем миграцию
migratePcssToScss({
  // deleteOriginal: true,
}).catch(console.error);
