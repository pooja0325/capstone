// Creates a test login + SAMPLE medicines (no real health data).  Run: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Medicine = require('./models/Medicine');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteOne({ email: 'demo@example.com' });
  const user = await User.create({ name: 'Demo User', email: 'demo@example.com', password: 'demo123' });
  await Medicine.deleteMany({ user: user._id });

  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const hhmm = (offsetMin) => {
    const d = new Date(now.getTime() + offsetMin * 60000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const samples = [
    ['Vitamin C', '1 tablet', -240, 'after food', 'Taken'],
    ['Sample Syrup', '5 ml', -90, 'after food', 'Pending'],   // Missed
    ['Sample Tablet A', '1 tablet', 0, 'with water', 'Pending'], // Due Now
    ['Sample Tablet B', '2 tablets', 120, 'before food', 'Pending'],
    ['Sample Drops', '2 drops', 240, '', 'Pending'],
  ];
  // keep times inside the same calendar day
  const docs = samples.filter(([, , off]) => new Date(now.getTime() + off * 60000).getDate() === now.getDate())
    .map(([medicineName, dosage, off, notes, status]) => ({
      medicineName, dosage, notes, status, time: hhmm(off), date: today, user: user._id,
    }));
  await Medicine.insertMany(docs);
  console.log(`Seeded ${docs.length} sample medicines. Test login: demo@example.com / demo123`);
  await mongoose.disconnect();
})();
