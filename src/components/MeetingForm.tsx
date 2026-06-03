import React, { useEffect, useMemo, useState } from 'react';
import type { Meeting, User } from '../App';
import { TOPICS } from '../topics';

export default function MeetingForm({ onCreate, currentUser }: { onCreate: (m: Omit<Meeting, 'id' | 'notes' | 'summary' | 'owner' | 'ownerRole' | 'price'>) => Promise<void>; currentUser: User }) {
  const [client, setClient] = useState(currentUser?.role === 'client' ? (currentUser.name ?? '') : '');
  const [topic, setTopic] = useState(Object.keys(TOPICS)[0]);
  const [duration, setDuration] = useState<number>(30);
  const [datetime, setDatetime] = useState('');
  const [loading, setLoading] = useState(false);

  const meta = useMemo(() => TOPICS[topic] ?? { price: 0, recommended: 1 }, [topic]);

  useEffect(() => {
    if (currentUser?.role === 'client') {
      setClient(currentUser.name);
    }
  }, [currentUser]);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!client.trim() || !datetime || loading) return;
    setLoading(true);
    try {
      await onCreate({ client: client.trim(), topic, duration, datetime, status: 'scheduled' });
      if (currentUser?.role === 'client') {
        setDatetime('');
      } else {
        setClient('');
        setDatetime('');
      }
    } catch (error) {
      console.error('Failed to create meeting:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {currentUser?.role !== 'client' ? (
        <input className="" placeholder="שם הלקוח" value={client} onChange={e => setClient(e.target.value)} disabled={loading} />
      ) : (
        <div style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid #e5e7eb', background: '#f8fafc', color: '#334155' }}>הפגישה תיוחס אוטומטית לשם: <strong>{currentUser.name}</strong></div>
      )}

      <select value={topic} onChange={e => setTopic(e.target.value)} disabled={loading}>
        {Object.keys(TOPICS).map(t => <option key={t} value={t}>{t}</option>)}
      </select>

      <div style={{ display: 'flex', gap: 10 }}>
        <select value={duration} onChange={e => setDuration(Number(e.target.value))} style={{ width: 140 }} disabled={loading}>
          <option value={30}>30 דקות</option>
          <option value={60}>60 דקות</option>
        </select>
        <input type="datetime-local" value={datetime} onChange={e => setDatetime(e.target.value)} style={{ flex: 1 }} disabled={loading} />
      </div>

      <div style={{ fontSize: 13, color: '#6b7280' }}>מחיר משוער: <strong>{meta.price}₪</strong> · מפגשים מומלצים: <strong>{meta.recommended}</strong></div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={loading}>{loading ? 'טוען...' : 'קבע פגישה'}</button>
        <button type="button" className="btn-ghost" onClick={() => { setClient(''); setDatetime(''); }} disabled={loading}>נקה</button>
      </div>
    </form>
  );
}
