import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from './api';

const empty = { name: '', dosage: '', date: '', time: '', notes: '', status: 'Pending' };

export default function MedicineForm() {
  const { id } = useParams();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    if (!id) return setForm(empty);
    api(`/medicines/${id}`).then((m) => setForm({ ...m, date: m.date.slice(0, 10) })).catch((e) => setError(e.message));
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.dosage.trim() || !form.date || !form.time)
      return setError('Fill in name, dosage, date and time');
    try {
      await api(id ? `/medicines/${id}` : '/medicines', id ? 'PUT' : 'POST', form);
      navigate('/');
    } catch (err) { setError(err.message); }
  }

  const field = (label, name, type = 'text', required = true) => (
    <label>{label}<input type={type} name={name} value={form[name]} onChange={change} required={required} /></label>
  );

  return (
    <main>
      <h1>{id ? 'Edit medicine' : 'Add medicine'}</h1>
      <form onSubmit={submit}>
        {field('Medicine name', 'name')}
        {field('Dosage (for example, 1 tablet)', 'dosage')}
        <div className="tabs">
          {['1 tablet', '2 tablets', '5 ml', '10 ml'].map((d) => <button type="button" key={d} onClick={() => setForm({ ...form, dosage: d })}>{d}</button>)}
        </div>
        {field('Date', 'date', 'date')}
        {field('Time', 'time', 'time')}
        {field('Notes (optional)', 'notes', 'text', false)}
        <div className="tabs">
          {['Before food', 'After food', 'At bedtime'].map((n) => <button type="button" key={n} onClick={() => setForm({ ...form, notes: n })}>{n}</button>)}
        </div>
        {id && <label>Status<select name="status" value={form.status} onChange={change}><option>Pending</option><option>Taken</option></select></label>}
        {error && <p className="error">{error}</p>}
        <button>Save medicine</button>
        <Link to="/">Cancel</Link>
      </form>
    </main>
  );
}
