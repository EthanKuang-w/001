import fs from "node:fs";
import path from "node:path";

const [inputPath, outputPath = "src/data/vocab-db.json"] = process.argv.slice(2);

if (!inputPath) {
  throw new Error("Usage: node scripts/import-vocab.mjs <input.csv> [output.json]");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function cleanText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function primaryAnswer(value) {
  return cleanText(value.split(/\s*\/\s*/)[0]);
}

const source = fs.readFileSync(inputPath);
const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(source);
const raw = (utf8.includes("\uFFFD")
  ? new TextDecoder("gb18030").decode(source)
  : utf8
).replace(/^\uFEFF/, "");
const [headers, ...dataRows] = parseCsv(raw);
const column = Object.fromEntries(headers.map((header, index) => [cleanText(header), index]));

for (const required of ["word", "cn_gloss", "tier", "topics"]) {
  if (column[required] === undefined) throw new Error(`Missing required column: ${required}`);
}

const seen = new Set();
const vocabulary = [];

for (const row of dataRows) {
  const sourceWord = cleanText(row[column.word] ?? "");
  const word = primaryAnswer(sourceWord);
  const gloss = cleanText(row[column.cn_gloss] ?? "");
  const topics = cleanText(row[column.topics] ?? "");
  const tier = Number.parseInt(cleanText(row[column.tier] ?? "1"), 10) === 2 ? 2 : 1;
  const key = word.toLocaleLowerCase("en-US");

  if (!word || !gloss || seen.has(key)) continue;
  if (!/^[A-Za-z][A-Za-z' -]*$/.test(word)) continue;
  if (word.length > 40 || word.split(" ").length > 4) continue;

  seen.add(key);
  vocabulary.push({
    id: `v${vocabulary.length + 1}`,
    word,
    gloss,
    tier,
    topics: topics.split(/\s*;\s*/).filter(Boolean),
  });
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(vocabulary, null, 2)}\n`, "utf8");
console.log(`Imported ${vocabulary.length} vocabulary entries to ${outputPath}`);
