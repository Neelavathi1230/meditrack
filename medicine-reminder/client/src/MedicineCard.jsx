import { Link } from 'react-router-dom';

const icons = { 'Due Now': '🔔', Upcoming: '🕒', Missed: '⚠️', Taken: '✅' };
const time12 = (t) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function MedicineCard({ medicine, label, onTaken, onDelete }) {
  const { _id, name, dosage, date, time, notes, status } = medicine;
  return (
    <li className={`card ${label.replace(' ', '-').toLowerCase()}`}>
      <span className="badge">{icons[label]} {label}</span>
      <h3>{name}</h3>
      <p className="time">{time12(time)}</p>
      <p>💊 {dosage}</p>
      <p>📅 {date.slice(0, 10).split('-').reverse().join('-')}</p>
      {notes && <p>📝 {notes}</p>}
      <div className="actions">
        {status === 'Pending' && <button onClick={() => onTaken(_id)}>Mark as taken</button>}
        <Link to={`/edit/${_id}`}>Edit</Link>
        <button className="plain" onClick={() => onDelete(_id)}>Delete</button>
      </div>
    </li>
  );
}
