import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MedicineCard from '../components/MedicineCard.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { format12, getLabel, localDateStr, timeUntil, toMinutes } from '../utils/reminder.js';

const FILTERS = ['All', 'Due Now', 'Upcoming', 'Missed', 'Taken'];

export default function Dashboard() {
  const { token, user } = useAuth();
  const toast = useToast();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());
  const [filter, setFilter] = useState('All');
  const today = localDateStr(now);

  // Load today's medicines (re-load if the date changes at midnight)
  useEffect(() => {
    setLoading(true);
    api(`/medicines?date=${today}`, { token })
      .then(setMeds)
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [today]);

  // Refresh reminder labels every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const list = useMemo(
    () => meds.map((m) => ({ ...m, label: getLabel(m, now) })).sort((a, b) => toMinutes(a.time) - toMinutes(b.time)),
    [meds, now]
  );

  const count = (l) => list.filter((m) => m.label === l).length;
  const total = list.length;
  const taken = count('Taken');
  const percent = total ? Math.round((taken / total) * 100) : 0;
  const dueNow = list.filter((m) => m.label === 'Due Now');
  const next = list.find((m) => m.label === 'Upcoming');
  const visible = filter === 'All' ? list : list.filter((m) => m.label === filter);

  // Show the number of due medicines in the browser tab title
  useEffect(() => {
    document.title = dueNow.length ? `(${dueNow.length}) Due Now - MediMinder` : 'MediMinder - Medicine Reminder';
    return () => { document.title = 'MediMinder - Medicine Reminder'; };
  }, [dueNow.length]);

  const toggle = async (med) => {
    const status = med.status === 'Taken' ? 'Pending' : 'Taken';
    try {
      const updated = await api(`/medicines/${med._id}/status`, { method: 'PATCH', token, body: { status } });
      setMeds((prev) => prev.map((m) => (m._id === updated._id ? updated : m)));
      toast(status === 'Taken' ? `${med.medicineName} marked as taken ✓` : 'Marked as pending');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const remove = async (med) => {
    if (!window.confirm(`Delete "${med.medicineName}"?`)) return;
    try {
      await api(`/medicines/${med._id}`, { method: 'DELETE', token });
      setMeds((prev) => prev.filter((m) => m._id !== med._id));
      toast('Medicine deleted');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="muted">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · {format12(`${String(hour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`)}
          </p>
        </div>
        <Link className="btn" to="/medicines/new">+ Add Medicine</Link>
      </div>

      {dueNow.length > 0 && (
        <div className="banner">
          🔔 <strong>Time to take:</strong> {dueNow.map((m) => `${m.medicineName} (${m.dosage})`).join(', ')}
        </div>
      )}

      <div className="stats">
        <div className="stat"><span>{total}</span><small>Today</small></div>
        <div className="stat due"><span>{count('Due Now')}</span><small>Due Now</small></div>
        <div className="stat upcoming"><span>{count('Upcoming')}</span><small>Upcoming</small></div>
        <div className="stat missed"><span>{count('Missed')}</span><small>Missed</small></div>
        <div className="stat taken"><span>{taken}</span><small>Taken</small></div>
      </div>

      <div className="card progress-card">
        <div className="progress-top">
          <strong>Today's progress</strong>
          <span>{taken}/{total} taken · {percent}%</span>
        </div>
        <div className="progress"><div style={{ width: `${percent}%` }} /></div>
        {next && <p className="muted">Next up: <strong>{next.medicineName}</strong> at {format12(next.time)} ({timeUntil(next, now)})</p>}
        {total > 0 && taken === total && <p className="success-text">🎉 All done for today. Great job!</p>}
      </div>

      <div className="chips filters">
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}{f !== 'All' && ` (${count(f)})`}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : visible.length === 0 ? (
        <div className="empty card">
          <p>{total === 0 ? 'No medicines scheduled for today.' : `Nothing under "${filter}".`}</p>
          {total === 0 && <Link className="btn" to="/medicines/new">Add your first medicine</Link>}
        </div>
      ) : (
        <div className="list">
          {visible.map((m) => (
            <MedicineCard key={m._id} med={m} label={m.label} onToggle={toggle} onDelete={remove} />
          ))}
        </div>
      )}
    </>
  );
}
