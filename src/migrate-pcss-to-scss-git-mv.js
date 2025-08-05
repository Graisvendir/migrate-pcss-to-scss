const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const SOURCE_DIRS = ["src"];

function processDirectory(currentDir, baseDir) {
  const files = fs.readdirSync(currentDir);

  files.forEach((file) => {
    const fullPath = path.join(currentDir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath, baseDir);
    } else if (path.extname(file) === ".pcss") {
      // Для ts - просто переименовываем на месте
      const oldFile = fullPath;
      const newFile = path.join(
        path.dirname(fullPath),
        path.basename(file, ".pcss") + ".scss"
      );
      console.log(
        "File: ",
        path.join(
          path.dirname(fullPath),
          path.basename(file, ".pcss") + ".pcss"
        )
      ); // TODO: console.log remove

      executeGitMv(oldFile, newFile);
    }
  });
}

function executeGitMv(oldFile, newFile) {
  try {
    execSync(`git mv "${oldFile}" "${newFile}"`, { stdio: "inherit" });
    console.log(`Moved: ${oldFile} -> ${newFile}`);
  } catch (error) {
    console.error(`Error moving ${oldFile}:`, error.message);
  }
}
// Проверяем существование исходных директорий и обрабатываем их
SOURCE_DIRS.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    console.warn(
      `Warning: Source directory '${dir}' does not exist. Skipping.`
    );
    return;
  }

  console.log(`Processing directory: ${dir}`);
  processDirectory(dir, dir);
});

console.log("File renaming completed.");
