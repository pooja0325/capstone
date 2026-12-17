import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MedicineCard from '../components/MedicineCard.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, getLabel } from '../utils/reminder.js';

export default function AllMedicines() {
  const { token } = useAuth();
  const toast = useToast();
  const [meds, setMeds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [label, setLabel] = useState('All');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  // Debounced search: fetch from the API after the user stops typing
  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (date) params.set('date', date);
      setLoading(true);
      Promise.all([api(`/medicines?${params}`, { token }), api('/medicines/stats', { token })])
        .then(([list, s]) => { setMeds(list); setStats(s); })
        .catch((err) => toast(err.message, 'error'))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [search, date]);

  const withLabel = useMemo(() => meds.map((m) => ({ ...m, label: getLabel(m, now) })), [meds, now]);
  const visible = label === 'All' ? withLabel : withLabel.filter((m) => m.label === label);

  const grouped = useMemo(() => {
    const g = {};
    visible.forEach((m) => { (g[m.date.slice(0, 10)] ||= []).push(m); });
    return Object.entries(g).sort(([a], [b]) => (a < b ? 1 : -1)); // newest date first
  }, [visible]);

  const toggle = async (med) => {
    const status = med.status === 'Taken' ? 'Pending' : 'Taken';
    try {
      const updated = await api(`/medicines/${med._id}/status`, { method: 'PATCH', token, body: { status } });
      setMeds((prev) => prev.map((m) => (m._id === updated._id ? updated : m)));
      setStats(await api('/medicines/stats', { token }));
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const remove = async (med) => {
    if (!window.confirm(`Delete "${med.medicineName}"?`)) return;
    try {
      await api(`/medicines/${med._id}`, { method: 'DELETE', token });
      setMeds((prev) => prev.filter((m) => m._id !== med._id));
      setStats(await api('/medicines/stats', { token }));
      toast('Medicine deleted');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>All Medicines</h1>
          {stats && <p className="muted">{stats.total} total · {stats.taken} taken · {stats.pending} pending</p>}
        </div>
        <Link className="btn" to="/medicines/new">+ Add Medicine</Link>
      </div>

      <div className="card filters-bar">
        <input placeholder="🔍 Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={label} onChange={(e) => setLabel(e.target.value)}>
          {['All', 'Due Now', 'Upcoming', 'Missed', 'Taken'].map((l) => <option key={l}>{l}</option>)}
        </select>
        {(search || date || label !== 'All') && (
          <button className="btn ghost small" onClick={() => { setSearch(''); setDate(''); setLabel('All'); }}>Clear</button>
        )}
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : grouped.length === 0 ? (
        <div className="empty card"><p>No medicines found.</p></div>
      ) : (
        grouped.map(([day, items]) => (
          <section key={day}>
            <h3 className="day-title">{formatDate(day)}</h3>
            <div className="list">
              {items.map((m) => <MedicineCard key={m._id} med={m} label={m.label} onToggle={toggle} onDelete={remove} />)}
            </div>
          </section>
        ))
      )}
    </>
  );
}
