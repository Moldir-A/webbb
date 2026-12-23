// Calculator inputs
const calculatorSchema = {
  episodes: { type: 'integer', required: true, min: 1, max: 5000, label: 'Episodes' },
  episodeLength: { type: 'integer', required: true, min: 1, max: 600, label: 'Episode length' },
  hoursPerDay: { type: 'number', required: true, min: 0.5, max: 24, step: 0.5, label: 'Hours per day' },
  startDate: { type: 'date', required: true, min: '2000-01-01', max: '2100-12-31', label: 'Start date' },
};

module.exports = calculatorSchema;
