const fs = require('fs');
const path = require('path');

// Функция для замены всех $(...) внутри var() на #{...}
function convertPcssVarsToScss(content) {
  return content.replace(/resolve\("([^"]*)"\)/g, (matchVar, path) => {
    return `url("#{$image_path}${path}")`;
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
//const pathTo =
//  'C:\\Users\\user\\work\\projects\\bongacams\\src\\apps\\bongamodels\\src\\scss\\bongamodels\\redesign\\components\\modal\\_types\\exit\\_types\\two_girls';
//
//processDirectory(pathTo);
processDirectory(process.cwd() + '/scss');
processDirectory(process.cwd() + '/ts');
console.log('Conversion complete!');
