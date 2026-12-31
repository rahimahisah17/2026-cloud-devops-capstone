const path = require('node:path');
const express = require('express');

// Illustrative rates in USD, not live provider prices
const RATES = {
  vmHours: 0.05,    // per VM hour
  storageGb: 0.02,  // per GB per month
  transferGb: 0.08, // per GB of outbound transfer
};

const toCents = (amount) => Math.round(amount * 100) / 100;

function estimate(input = {}) {
  const breakdown = {};
  let total = 0;
  for (const [field, rate] of Object.entries(RATES)) {
    const value = input[field];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new RangeError(`${field} must be a number of 0 or more`);
    }
    breakdown[field] = toCents(value * rate);
    total += breakdown[field];
  }
  return { currency: 'USD', breakdown, monthlyTotal: toCents(total) };
}

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/version', (req, res) => {
  res.type('text').send(process.env.APP_VERSION || 'local');
});

app.post('/api/estimate', (req, res) => {
  try {
    res.json(estimate(req.body));
  } catch (err) {
    if (!(err instanceof RangeError)) throw err;
    res.status(400).json({ error: err.message });
  }
});

// Start listening only when run directly, so tests can import the app
if (require.main === module) {
  const port = process.env.PORT || 3000;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Cloud Cost Estimator listening on port ${port}`);
  });
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

module.exports = { app, estimate };
