const fs = require('fs');
const path = require('path');

// Функция для замены всех $(...) внутри var() на #{...}
function convertPcssVarsToScss(content) {
  return content.replace(/\$\(([a-zA-Z0-9_-]+)\)/g, (matchVar, name) => {
    return `#{$${name}}`;
  });
}

// Рекурсивная обработка всех файлов в директории
function processDirectory(directory, extensions = ['.scss']) {
  fs.readdirSync(directory).forEach((file) => {
    const fullPath = path.join(directory, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath, extensions);
    } else if (extensions.includes(path.extname(fullPath).toLowerCase())) {
      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        const convertedContent = convertPcssVarsToScss(content);

        fs.writeFileSync(fullPath, convertedContent);

        console.log(`Processed: ${fullPath}`);
      } catch (err) {
        console.error(`Error processing ${fullPath}:`, err);
      }
    }
  });
}

// Начальная директория (можно передать как аргумент)
console.log(`Starting conversion from ${process.cwd()}`);
processDirectory(process.cwd() + '/Source');
console.log('Conversion complete!');
