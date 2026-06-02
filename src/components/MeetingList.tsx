import { useMemo, useState } from 'react';
import type { Meeting, User } from '../App';

function statusLabel(s: Meeting['status']) {
  switch (s) {
    case 'scheduled': return 'נקבעה';
    case 'waiting': return 'ממתינים';
    case 'started': return 'בתחילה';
    case 'delayed': return 'באיחור';
    case 'finished': return 'הסתיימה';
  }
}

export default function MeetingList({
  meetings,
  onSelect,
  onDelete,
  onUpdate,
  currentUser,
}: {
  meetings: Meeting[];
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Meeting>) => void;
  currentUser: User;
}) {
  const visible = currentUser?.role === 'admin'
    ? meetings
    : meetings.filter(m => m.owner === currentUser?.name || (!m.owner && m.client === currentUser?.name));

  const [sortBy, setSortBy] = useState<'date' | 'client' | 'topic'>('date');

  const sortOptions = useMemo(() => {
    if (currentUser?.role === 'admin') {
      return [
        { value: 'date', label: 'מיין לפי תאריך' },
        { value: 'client', label: 'מיין לפי לקוח' },
        { value: 'topic', label: 'מיין לפי סוג ייעוץ' },
      ];
    }

    return [
      { value: 'date', label: 'מיין לפי תאריך' },
      { value: 'topic', label: 'מיין לפי סוג ייעוץ' },
    ];
  }, [currentUser?.role]);

  const sorted = useMemo(() => {
    return [...visible].sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
      }
      if (sortBy === 'client') {
        return a.client.localeCompare(b.client, 'he');
      }
      return a.topic.localeCompare(b.topic, 'he');
    });
  }, [visible, sortBy]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ margin: '8px 0' }}>פגישות אחרונות</h3>
        <select value={sortBy} onChange={e => setSortBy(e.target.value as 'date' | 'client' | 'topic')} style={{ minWidth: 180, padding: '10px 12px', borderRadius: 14, border: '1px solid rgba(148,163,184,0.32)', background: '#fff' }}>
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sorted.map(m => (
          <div key={m.id} data-topic={m.topic} className="meeting-card" onClick={() => onSelect(m.id)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(255,255,255,0.6), rgba(250,250,255,0.4))', fontWeight: 800 }}>{m.client.charAt(0)}</div>
              <div className="meeting-meta">
                <div style={{ fontWeight: 800 }}>{m.client} · <span style={{ color: '#6b7280', fontWeight:600 }}>{m.topic}</span></div>
                <div style={{ fontSize: 13, color: '#6b7280' }}>{new Date(m.datetime).toLocaleString()}</div>
                <div style={{ fontSize: 12, color: '#475569' }}>עלות: ₪{m.price}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div className={`badge badge--topic--${m.topic.replace(/\s/g,'\ ')} badge--time`}>{statusLabel(m.status)}</div>
              {(currentUser?.role === 'admin' || m.owner === currentUser?.name || (!m.owner && m.client === currentUser?.name)) && (
                <button onClick={(e) => { e.stopPropagation(); onUpdate(m.id, { status: m.status === 'waiting' ? 'started' : 'waiting' }) }} style={{ background: 'transparent', border: 'none' }}>{m.status === 'waiting' ? 'התחל' : 'סמן ממתין'}</button>
              )}
              {(currentUser?.role === 'admin' || m.owner === currentUser?.name || (!m.owner && m.client === currentUser?.name)) && (
                <button onClick={(e) => { e.stopPropagation(); onDelete(m.id) }} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>🗑️</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
