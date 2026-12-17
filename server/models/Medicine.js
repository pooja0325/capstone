const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    medicineName: { type: String, required: [true, 'Medicine name is required'], trim: true, maxlength: [80, 'Name is too long'] },
    dosage: { type: String, required: [true, 'Dosage is required (e.g. "1 tablet" or "5 ml")'], trim: true, maxlength: [40, 'Dosage is too long'] },
    date: { type: Date, required: [true, 'Date is required'] },
    time: {
      type: String,
      required: [true, 'Time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:MM (24h) format'],
    },
    notes: { type: String, trim: true, default: '', maxlength: [200, 'Notes are too long'] },
    status: { type: String, enum: { values: ['Pending', 'Taken'], message: 'Status must be Pending or Taken' }, default: 'Pending' },
    takenAt: { type: Date, default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

medicineSchema.index({ user: 1, date: 1, time: 1 });

// Record when a medicine was marked as taken
medicineSchema.pre('save', function () {
  if (this.isModified('status')) {
    this.takenAt = this.status === 'Taken' ? new Date() : null;
  }
});

module.exports = mongoose.model('Medicine', medicineSchema);
