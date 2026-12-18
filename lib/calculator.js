

function calculateBingeTime(input) {
  const totalMinutes = input.episodes * input.episodeLength;
  const minutesPerDay = input.hoursPerDay * 60;

  const daysNeeded = Math.ceil(totalMinutes / minutesPerDay);

  const finishDate = addDays(input.startDate, daysNeeded - 1);

  return {
    totalMinutes: totalMinutes,
    totalWatchTime: formatTime(totalMinutes),
    daysNeeded: daysNeeded,
    finishDate: finishDate,
    category: getCategory(daysNeeded),
  };
}

function getCategory(days) {
  if (days <= 2) return 'weekend';
  if (days <= 7) return 'week';
  return 'long run';
}

function formatTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours + ':' + String(minutes).padStart(2, '0');
}

function addDays(dateText, days) {
  const date = new Date(dateText + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

module.exports = { calculateBingeTime, getCategory, formatTime, addDays };
