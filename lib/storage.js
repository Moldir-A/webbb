
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const FILE = path.join(__dirname, '..', 'data', 'history.json');

async function readHistory() {
  try {
    const text = await fs.readFile(FILE, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return []; 
    throw err;
  }
}

async function saveHistory(records) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(records, null, 2));
}

let queue = Promise.resolve();

function addRecord(input, result) {
  const job = queue.then(async () => {
    const records = await readHistory();
    const record = {
      id: crypto.randomUUID(),
      input: input,
      result: result,
      createdAt: new Date().toISOString(),
    };
    records.push(record);
    await saveHistory(records);
    return record;
  });
  queue = job.catch(() => {}); 
  return job;
}

async function getHistory(limit) {
  const records = await readHistory();
  return records.reverse().slice(0, limit);
}

function clearHistory() {
  const job = queue.then(() => saveHistory([]));
  queue = job.catch(() => {});
  return job;
}

module.exports = { readHistory, addRecord, getHistory, clearHistory, FILE };
