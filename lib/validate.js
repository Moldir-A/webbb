

function isWholeNumber(text) {
  return /^\d+$/.test(text); 
}

function isNumber(text) {
  return /^\d+(\.\d+)?$/.test(text); 
}

function validateInput(raw) {
  const errors = {};
  const values = {};

  const episodes = String(raw.episodes || '').trim();
  const episodeLength = String(raw.episodeLength || '').trim();
  const hoursPerDay = String(raw.hoursPerDay || '').trim();
  const startDate = String(raw.startDate || '').trim();

  if (episodes === '') {
    errors.episodes = 'Episodes is required';
  } else if (!isWholeNumber(episodes) || Number(episodes) < 1 || Number(episodes) > 5000) {
    errors.episodes = 'Episodes must be a whole number between 1 and 5000';
  } else {
    values.episodes = Number(episodes);
  }

  if (episodeLength === '') {
    errors.episodeLength = 'Episode length is required';
  } else if (!isWholeNumber(episodeLength) || Number(episodeLength) < 1 || Number(episodeLength) > 600) {
    errors.episodeLength = 'Episode length must be a whole number between 1 and 600 min';
  } else {
    values.episodeLength = Number(episodeLength);
  }

  if (hoursPerDay === '') {
    errors.hoursPerDay = 'Hours per day is required';
  } else if (!isNumber(hoursPerDay) || Number(hoursPerDay) < 0.5 || Number(hoursPerDay) > 24) {
    errors.hoursPerDay = 'Hours per day must be between 0.5 and 24';
  } else if ((Number(hoursPerDay) * 2) % 1 !== 0) {
    errors.hoursPerDay = 'Hours per day must be a multiple of 0.5 (for example 1.5 or 2)';
  } else {
    values.hoursPerDay = Number(hoursPerDay);
  }

  if (startDate === '') {
    errors.startDate = 'Start date is required';
  } else if (!isRealDate(startDate)) {
    errors.startDate = 'Start date must be a real date in the format YYYY-MM-DD';
  } else if (startDate < '2000-01-01' || startDate > '2100-12-31') {
    errors.startDate = 'Start date must be between 2000-01-01 and 2100-12-31';
  } else {
    values.startDate = startDate;
  }

  const ok = Object.keys(errors).length === 0;
  return { ok, values, errors };
}

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text + 'T00:00:00Z');
  return !isNaN(date) && date.toISOString().slice(0, 10) === text;
}

module.exports = { validateInput };
