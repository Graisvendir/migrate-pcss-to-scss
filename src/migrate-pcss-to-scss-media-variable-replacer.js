const fs = require('fs');
const path = require('path');

function convertPcssVarsToScss(content) {
  return content
    .replace(/@custom-media\s+([^\s;]+)\s*([^;]*);/g, (match, varName, conditions) => {
      return `$${varName.slice(2).replaceAll('-', '_')}: "${conditions.trim()}";`;
    })
    .replace(
      /@media\s*\((--[^)]*)\)/g,
      /**
       *
       * @param matchVar
       * @param {string} name
       * @returns {string}
       */
      (matchVar, name) => {
        return `@media #{$${name.slice(2).replaceAll('-', '_')}}`;
      },
    );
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

//processDirectory(process.cwd() + '/scss/bongamodels/redesign/core/variables/_components/media');
processDirectory(process.cwd() + '/scss');
processDirectory(process.cwd() + '/ts');
console.log('Conversion complete!');
