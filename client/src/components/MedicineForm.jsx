import { useState } from 'react';
import { Link } from 'react-router-dom';
import { localDateStr } from '../utils/reminder.js';

const DOSAGE_CHIPS = ['1 tablet', '2 tablets', '5 ml', '10 ml', '1 capsule'];
const NOTE_CHIPS = ['after food', 'before food', 'with water', 'at bedtime'];

export default function MedicineForm({ initial, onSubmit, isEdit, submitting }) {
  const [form, setForm] = useState({
    medicineName: initial?.medicineName || '',
    dosage: initial?.dosage || '',
    date: initial?.date ? initial.date.slice(0, 10) : localDateStr(),
    time: initial?.time || '',
    notes: initial?.notes || '',
    status: initial?.status || 'Pending',
    repeatDays: 1,
  });
  const [errors, setErrors] = useState({});

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  // Form validation
  const validate = () => {
    const e = {};
    if (!form.medicineName.trim()) e.medicineName = 'Medicine name is required';
    if (!form.dosage.trim()) e.dosage = 'Dosage is required (e.g. "1 tablet" or "5 ml")';
    if (!form.date) e.date = 'Date is required';
    if (!form.time) e.time = 'Time is required';
    if (form.notes.length > 200) e.notes = 'Notes can be at most 200 characters';
    if (!isEdit && (form.repeatDays < 1 || form.repeatDays > 30)) e.repeatDays = 'Choose between 1 and 30 days';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (validate()) onSubmit({ ...form, medicineName: form.medicineName.trim(), dosage: form.dosage.trim(), notes: form.notes.trim() });
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <label>Medicine name *
        <input value={form.medicineName} onChange={(e) => set('medicineName', e.target.value)} placeholder="e.g. Sample Tablet A" />
        {errors.medicineName && <span className="error">{errors.medicineName}</span>}
      </label>

      <label>Dosage *
        <input value={form.dosage} onChange={(e) => set('dosage', e.target.value)} placeholder='e.g. "1 tablet" or "5 ml"' />
        <div className="chips">
          {DOSAGE_CHIPS.map((c) => <button type="button" key={c} className="chip" onClick={() => set('dosage', c)}>{c}</button>)}
        </div>
        {errors.dosage && <span className="error">{errors.dosage}</span>}
      </label>

      <div className="grid2">
        <label>Date *
          <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
          {errors.date && <span className="error">{errors.date}</span>}
        </label>
        <label>Time *
          <input type="time" value={form.time} onChange={(e) => set('time', e.target.value)} />
          {errors.time && <span className="error">{errors.time}</span>}
        </label>
      </div>

      <label>Notes (optional)
        <input value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder='e.g. "after food"' />
        <div className="chips">
          {NOTE_CHIPS.map((c) => <button type="button" key={c} className="chip" onClick={() => set('notes', c)}>{c}</button>)}
        </div>
        {errors.notes && <span className="error">{errors.notes}</span>}
      </label>

      {isEdit ? (
        <label>Status
          <select value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option>Pending</option>
            <option>Taken</option>
          </select>
        </label>
      ) : (
        <label>Repeat daily for (days)
          <input type="number" min="1" max="30" value={form.repeatDays} onChange={(e) => set('repeatDays', Number(e.target.value))} />
          <small className="muted">1 = only this date. Use more to create a daily schedule in one go.</small>
          {errors.repeatDays && <span className="error">{errors.repeatDays}</span>}
        </label>
      )}

      <div className="btn-row">
        <button className="btn" disabled={submitting}>{submitting ? 'Saving...' : isEdit ? 'Update Medicine' : 'Add Medicine'}</button>
        <Link className="btn ghost" to="/">Cancel</Link>
      </div>
    </form>
  );
}
