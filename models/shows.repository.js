// Reads/writes data/shows.json
const fs = require('node:fs/promises');
const path = require('node:path');

const FILE = path.join(__dirname, '..', 'data', 'shows.json');

async function readAll() {
  const text = await fs.readFile(FILE, 'utf8');
  return JSON.parse(text);
}

async function writeAll(shows) {
  await fs.writeFile(FILE, JSON.stringify(shows, null, 2) + '\n');
}

async function findAll() {
  return readAll();
}

async function findById(id) {
  const shows = await readAll();
  return shows.find((show) => show.id === id) || null;
}

async function insert(show) {
  const shows = await readAll();
  shows.push(show);
  await writeAll(shows);
  return show;
}

async function update(id, newShow) {
  const shows = await readAll();
  const index = shows.findIndex((show) => show.id === id);
  if (index === -1) return null;
  shows[index] = newShow;
  await writeAll(shows);
  return newShow;
}

async function remove(id) {
  const shows = await readAll();
  const rest = shows.filter((show) => show.id !== id);
  await writeAll(rest);
  return rest.length < shows.length; // true if deleted
}

module.exports = { findAll, findById, insert, update, remove };
