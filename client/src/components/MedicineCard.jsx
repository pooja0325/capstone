import { Link } from 'react-router-dom';
import { LABEL_CLASS, format12 } from '../utils/reminder.js';

export default function MedicineCard({ med, label, onToggle, onDelete, showDate }) {
  const taken = med.status === 'Taken';
  return (
    <div className={`med-card ${LABEL_CLASS[label]}`}>
      <div className="med-time">
        <strong>{format12(med.time)}</strong>
        {showDate && <small>{med.date.slice(0, 10)}</small>}
      </div>
      <div className="med-info">
        <h3 className={taken ? 'strike' : ''}>{med.medicineName}</h3>
        <p>
          <span className="pill">{med.dosage}</span>
          {med.notes && <span className="note">📝 {med.notes}</span>}
        </p>
      </div>
      <div className="med-actions">
        <span className={`badge ${LABEL_CLASS[label]}`}>{label}</span>
        <div className="btn-row">
          <button className={`btn small ${taken ? 'ghost' : ''}`} onClick={() => onToggle(med)}>
            {taken ? 'Undo' : '✓ Taken'}
          </button>
          <Link className="btn small ghost" to={`/medicines/${med._id}/edit`}>Edit</Link>
          <button className="btn small danger" onClick={() => onDelete(med)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
