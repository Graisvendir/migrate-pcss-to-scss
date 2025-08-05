import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();

function extractRootContent(css) {
  const result = [];
  let start = 0;
  let end = 0;
  let pos = 0;

  while (pos < css.length) {
    const rootStart = css.indexOf(':root', pos);
    if (rootStart === -1) break;

    start = rootStart;

    let braceOpen = css.indexOf('{', rootStart);
    if (braceOpen === -1) break;

    let depth = 1;
    let contentStart = braceOpen + 1;
    let contentEnd = contentStart;

    // search } with concrete depth
    while (depth > 0 && contentEnd < css.length) {
      const char = css[contentEnd];
      if (char === '{') depth++;
      else if (char === '}') depth--;
      contentEnd++;
    }

    if (depth === 0) {
      const content = css.slice(contentStart, contentEnd - 1);
      result.push(content);
      end = contentEnd;
      pos = contentEnd;
    } else {
      pos = braceOpen + 1;
    }
  }

  return [start, result, end];
}

async function walkDir(dir, callback) {
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkDir(fullPath, callback);
    } else if (entry.isFile() && fullPath.endsWith('.scss')) {
      await callback(fullPath);
    }
  }
}

async function extractVarsFromFile(filePath) {
  const content = await fs.promises.readFile(filePath, 'utf8');
  const vars = {};

  const match = extractRootContent(content);

  for (const match1 of match[1]) {
    const varRegex = /^\s*--([\w-]+)\s*:\s*(.+);/gm;
    let varMatch;
    while ((varMatch = varRegex.exec(match1)) !== null) {
      vars[varMatch[1]] = varMatch[2].trim();
    }
  }

  return vars;
}

function transformVarName(varName) {
  return varName.replaceAll('-', '_');
}

function transformRootBlock(content, allVars) {
  const match = extractRootContent(content);

  if (!match[1].length) return { transformedContent: content, vars: {} };

  const blockContent = match[1].join('');

  const start = match[0];
  const end = match[2];

  const lines = blockContent.split(/\r?\n/);

  const localVars = {};
  for (const line of lines) {
    const varMatch = line.match(/^\s*--([\w-]+)\s*:\s*(.+?);/);
    if (varMatch) {
      localVars[varMatch[1]] = varMatch[2].trim();
    }
  }

  function replaceLocalVarUsage(value) {
    return value.replace(/var\(--([\w-]+)\)/g, (match, name) => {
      return allVars.has(name) ? `$${transformVarName(name)}` : match;
    });
  }

  const transformedLines = lines.map((line) => {
    if (/^\s*\/\*/.test(line)) return line.trimStart();
    const varMatch = line.match(/^\s*--([\w-]+)\s*:\s*(.+?);/);
    if (varMatch) {
      const [varFullMatch, varName, rawValue] = varMatch;
      const value = replaceLocalVarUsage(rawValue);

      /**
       * Maybe some comments in end of line. Add them
       */
      const notFoundText = line.replace(varFullMatch, '');
      return `$${transformVarName(varName)}: ${value};${notFoundText}`;
    }
    return line.trimStart();
  });

  const transformedBlock = transformedLines.join('\n').replace(/\s+$/g, '') + '\n\n';

  const newContent = content.slice(0, start) + transformedBlock + content.slice(end);

  return { transformedContent: newContent, vars: localVars };
}

function replaceVarUsages(content, allVars) {
  return content.replace(/var\(--([\w-]+)\)/g, (match, name) => {
    return allVars.has(name) ? `$${transformVarName(name)}` : match;
  });
}

function normalizeEmptyLines(text) {
  text = text.replace(/\n{3,}/g, '\n\n');
  text = text.trimEnd();
  return text + '\n';
}

function trimLeadingEmptyLines(text) {
  return text.replace(/^(\s*\n)+/, '');
}

async function main() {
  const allVars = new Map();

  await walkDir(rootDir, async (filePath) => {
    const vars = await extractVarsFromFile(filePath);
    for (const [name, value] of Object.entries(vars)) {
      allVars.set(name, value);
    }
  });

  await walkDir(rootDir, async (filePath) => {
    let content = await fs.promises.readFile(filePath, 'utf8');

    const { transformedContent } = transformRootBlock(content, allVars);

    let newContent = replaceVarUsages(transformedContent, allVars);

    newContent = normalizeEmptyLines(newContent);
    newContent = trimLeadingEmptyLines(newContent);

    if (newContent !== content) {
      await fs.promises.writeFile(filePath, newContent, 'utf8');
      console.log(`Processed: ${filePath}`);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
