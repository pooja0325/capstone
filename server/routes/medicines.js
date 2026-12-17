const express = require('express');
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // every medicine route requires login

// "YYYY-MM-DD" -> Date at UTC midnight (date is used only as a calendar label)
const parseDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? new Date(`${s}T00:00:00.000Z`) : null);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/medicines?date=YYYY-MM-DD&status=Pending|Taken&search=para
router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.user._id }; // each user sees only their own medicines
    if (req.query.date) {
      const start = parseDate(req.query.date);
      if (!start) return res.status(400).json({ message: 'Invalid date filter' });
      filter.date = { $gte: start, $lt: new Date(start.getTime() + 86400000) };
    }
    if (['Pending', 'Taken'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.search) filter.medicineName = new RegExp(escapeRegex(req.query.search.trim()), 'i');

    const medicines = await Medicine.find(filter).sort({ date: 1, time: 1 });
    res.json(medicines);
  } catch (err) {
    next(err);
  }
});

// GET /api/medicines/stats  -> overall counts
router.get('/stats', async (req, res, next) => {
  try {
    const rows = await Medicine.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const taken = rows.find((r) => r._id === 'Taken')?.count || 0;
    const pending = rows.find((r) => r._id === 'Pending')?.count || 0;
    res.json({ total: taken + pending, taken, pending });
  } catch (err) {
    next(err);
  }
});

// GET /api/medicines/:id
router.get('/:id', async (req, res, next) => {
  try {
    const med = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
    if (!med) return res.status(404).json({ message: 'Medicine not found' });
    res.json(med);
  } catch (err) {
    next(err);
  }
});

// POST /api/medicines   (optional repeatDays: 1-30 creates one entry per day)
router.post('/', async (req, res, next) => {
  try {
    const { medicineName, dosage, date, time, notes } = req.body;
    const start = parseDate(date);
    if (!start) return res.status(400).json({ message: 'Date is required (YYYY-MM-DD)' });

    let repeat = parseInt(req.body.repeatDays, 10);
    if (!repeat || repeat < 1) repeat = 1;
    if (repeat > 30) return res.status(400).json({ message: 'Repeat can be at most 30 days' });

    const docs = Array.from({ length: repeat }, (_, i) => ({
      medicineName, dosage, time, notes,
      date: new Date(start.getTime() + i * 86400000),
      user: req.user._id,
    }));
    const created = await Medicine.insertMany(docs); // runs schema validation
    res.status(201).json(repeat === 1 ? created[0] : created);
  } catch (err) {
    next(err);
  }
});

// PUT /api/medicines/:id
router.put('/:id', async (req, res, next) => {
  try {
    const med = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
    if (!med) return res.status(404).json({ message: 'Medicine not found' });

    const { medicineName, dosage, date, time, notes, status } = req.body;
    if (medicineName !== undefined) med.medicineName = medicineName;
    if (dosage !== undefined) med.dosage = dosage;
    if (time !== undefined) med.time = time;
    if (notes !== undefined) med.notes = notes;
    if (status !== undefined) med.status = status;
    if (date !== undefined) {
      const d = parseDate(date);
      if (!d) return res.status(400).json({ message: 'Invalid date (YYYY-MM-DD)' });
      med.date = d;
    }
    await med.save();
    res.json(med);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/medicines/:id/status   { status: "Taken" | "Pending" }
router.patch('/:id/status', async (req, res, next) => {
  try {
    const med = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
    if (!med) return res.status(404).json({ message: 'Medicine not found' });
    med.status = req.body.status;
    await med.save();
    res.json(med);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/medicines/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const med = await Medicine.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!med) return res.status(404).json({ message: 'Medicine not found' });
    res.json({ message: 'Medicine deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
