import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from './api';
import MedicineCard from './MedicineCard';
import { getLabel, today } from './reminder';

const tips = ['Keep a glass of water near your medicines.', 'Take doses at the same time each day.', 'Check the label before every dose.', 'Ask a pharmacist if you are unsure.'];
const filters = ['All', 'Due Now', 'Upcoming', 'Missed', 'Taken'];

export default function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [now, setNow] = useState(new Date());
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api('/medicines').then(setMedicines).catch((e) => setError(e.message)).finally(() => setLoading(false));
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  async function markTaken(id) {
    try {
      const updated = await api(`/medicines/${id}`, 'PUT', { status: 'Taken' });
      setMedicines((list) => list.map((m) => (m._id === id ? updated : m)));
    } catch (e) { setError(e.message); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      await api(`/medicines/${id}`, 'DELETE');
      setMedicines((list) => list.filter((m) => m._id !== id));
    } catch (e) { setError(e.message); }
  }

  function logout() {
    localStorage.clear();
    navigate('/login');
  }

  const isToday = (m) => m.date.slice(0, 10) === today(now);
  const todays = medicines.filter(isToday);
  const count = (label) => todays.filter((m) => getLabel(m, now) === label).length;
  const taken = count('Taken');
  const percent = todays.length ? Math.round((taken / todays.length) * 100) : 0;
  const next = todays.find((m) => getLabel(m, now) === 'Upcoming');
  const minutes = next ? Math.ceil((new Date(`${today(now)}T${next.time}`) - now) / 60000) : 0;
  const due = todays.filter((m) => getLabel(m, now) === 'Due Now');
  const shown = medicines.filter((m) =>
    (filter === 'All' || getLabel(m, now) === filter) && m.name.toLowerCase().includes(search.toLowerCase()));

  const list = (items) => (
    <ul className="grid">{items.map((m) => (
      <MedicineCard key={m._id} medicine={m} label={getLabel(m, now)} onTaken={markTaken} onDelete={remove} />
    ))}</ul>
  );
  const section = (title, items, emptyText) => (
    <section>
      <h2>{title}</h2>
      {items.length ? list(items) : <p className="empty">{emptyText}</p>}
    </section>
  );

  return (
    <>
      <nav>
        <b>💊 MediRemind</b>
        <div><Link className="button light" to="/add">+ Add medicine</Link> <button onClick={logout}>Log out</button></div>
      </nav>
      <main className="wide">
        <div className="hero">
          <h1>{now.getHours() < 12 ? '🌅 Good morning' : now.getHours() < 17 ? '☀️ Good afternoon' : '🌙 Good evening'}, {localStorage.getItem('name')}</h1>
          <p>{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="progress"><div style={{ width: `${percent}%` }} /></div>
          <p>{taken} of {todays.length} taken today ({percent}%)</p>
        </div>

        <div className="stats">
          {[['Today', todays.length, 'violet'], ['Taken', taken, 'green'], ['Due Now', due.length, 'orange'], ['Upcoming', count('Upcoming'), 'blue'], ['Missed', count('Missed'), 'pink']].map(([label, value, color]) => (
            <div key={label} className={`stat ${color}`}><strong>{value}</strong>{label}</div>
          ))}
        </div>

        {error && <p className="error">{error}</p>}
        {due.length > 0 && <p className="alert" role="alert">🔔 Time to take: {due.map((m) => m.name).join(', ')}</p>}
        {next && <p className="next">⏰ Next: <b>{next.name}</b> in {minutes >= 60 && `${Math.floor(minutes / 60)} h `}{minutes % 60} min</p>}

        <input className="search" placeholder="🔍 Search medicine" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="tabs">
          {filters.map((f) => <button key={f} className={f === filter ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}
        </div>

        {loading ? <p className="empty">Loading...</p> : <>
          {section("Today's medicines", shown.filter(isToday), 'No medicines to show for today.')}
          {section('Other days', shown.filter((m) => !isToday(m)), 'No medicines to show for other days.')}
        </>}
        <p className="tip">💡 {tips[now.getDate() % tips.length]}</p>
      </main>
    </>
  );
}
