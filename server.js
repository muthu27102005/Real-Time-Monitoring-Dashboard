const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory storage of measurements
const measurements = [];

// Helper: keep only last N hours of data
const HISTORY_HOURS = 6;

function pruneOldData() {
  const cutoff = Date.now() - HISTORY_HOURS * 60 * 60 * 1000;
  while (measurements.length && measurements[0].timestampMs < cutoff) {
    measurements.shift();
  }
}

// API: ESP32 posts data here
app.post('/api/data', (req, res) => {
  const payload = req.body || {};
  const now = Date.now();

  const record = {
    timestampMs: now,
    plant_id: payload.plant_id || 'plant1',
    machine_id: payload.machine_id || 'machine1',
    water: payload.water || {},
    energy: payload.energy || {}
  };

  measurements.push(record);
  pruneOldData();

  res.json({ status: 'ok' });
});

// API: summary for dashboard tiles
app.get('/api/summary', (req, res) => {
  pruneOldData();

  if (!measurements.length) {
    return res.json({
      latest: null,
      totals: {
        water_volume_l: 0,
        energy_kwh: 0
      },
      machines: []
    });
  }

  const latest = measurements[measurements.length - 1];

  const perMachine = new Map();
  let totalWater = 0;
  let totalEnergy = 0;

  measurements.forEach(m => {
    const id = m.machine_id;
    if (!perMachine.has(id)) {
      perMachine.set(id, {
        machine_id: id,
        lastWaterFlow: null,
        lastPowerKw: null,
        lastPressure: null,
        lastOutletTemp: null,
        lastTimestampMs: m.timestampMs
      });
    }
    const entry = perMachine.get(id);
    entry.lastTimestampMs = m.timestampMs;
    if (m.water) {
      if (typeof m.water.flow_lpm === 'number') entry.lastWaterFlow = m.water.flow_lpm;
      if (typeof m.water.pressure_bar === 'number') entry.lastPressure = m.water.pressure_bar;
      if (typeof m.water.outlet_temp_c === 'number') entry.lastOutletTemp = m.water.outlet_temp_c;
      if (typeof m.water.volume_l === 'number') totalWater = Math.max(totalWater, m.water.volume_l);
    }
    if (m.energy) {
      if (typeof m.energy.power_kw === 'number') entry.lastPowerKw = m.energy.power_kw;
      if (typeof m.energy.energy_kwh === 'number') totalEnergy = Math.max(totalEnergy, m.energy.energy_kwh);
    }
  });

  res.json({
    latest,
    totals: {
      water_volume_l: totalWater,
      energy_kwh: totalEnergy
    },
    machines: Array.from(perMachine.values())
  });
});

// API: history for charts
app.get('/api/history', (req, res) => {
  pruneOldData();

  const windowMinutes = parseInt(req.query.minutes || '60', 10);
  const cutoff = Date.now() - windowMinutes * 60 * 1000;

  const series = measurements
    .filter(m => m.timestampMs >= cutoff)
    .map(m => ({
      timestampMs: m.timestampMs,
      machine_id: m.machine_id,
      flow_lpm: m.water && typeof m.water.flow_lpm === 'number' ? m.water.flow_lpm : null,
      power_kw: m.energy && typeof m.energy.power_kw === 'number' ? m.energy.power_kw : null
    }));

  res.json({ series });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

