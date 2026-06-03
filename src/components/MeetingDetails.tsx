import React, { useState } from 'react';
import type { Meeting, User } from '../App';

export default function MeetingDetails({ meeting, onAddNote, onUpdate, currentUser }: { meeting: Meeting; onAddNote: (id: string, text: string) => Promise<void>; onUpdate: (id: string, patch: Partial<Meeting>) => Promise<void>; currentUser: User }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!note.trim() || loading) return;
    if (!currentUser || (currentUser.role !== 'admin' && meeting.owner !== currentUser.name)) { alert('אין הרשאה להוסיף נקודה זו'); return; }
    setLoading(true);
    try {
      await onAddNote(meeting.id, note.trim());
      setNote('');
    } catch (error) {
      console.error('Failed to add note:', error);
    } finally {
      setLoading(false);
    }
  }

  async function markDelayed() {
    if (!currentUser || currentUser.role !== 'admin') {
      alert('רק מנהל יכול לעדכן עיכוב');
      return;
    }
    const minutes = prompt('כמה דקות יש האיחור?');
    if (!minutes || !minutes.trim()) return;
    const note = `תזכורת: היועץ מתעכב ב-${minutes.trim()} דקות`;
    setLoading(true);
    try {
      await onUpdate(meeting.id, {
        status: 'delayed',
        delayReason: `${minutes.trim()} דקות`,
        notes: [note, ...meeting.notes],
      });
    } catch (error) {
      console.error('Failed to mark delayed:', error);
    } finally {
      setLoading(false);
    }
  }

  async function generateSummary() {
    if (!currentUser) return;
    if (currentUser.role !== 'admin') { alert('רק מנהל יכול ליצור סיכום אוטומטי'); return; }
    const summary = meeting.notes.length ? `נקודות עיקריות:\n- ${meeting.notes.join('\n- ')}` : 'לא נרשמו נקודות.';
    setLoading(true);
    try {
      await onUpdate(meeting.id, { summary, status: 'finished' });
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 22 }}>{meeting.client}</div>
          <div style={{ color: '#6b7280', marginTop:4 }}>{meeting.topic} · {meeting.duration} דקות · <strong style={{ color: '#2d3748' }}>₪{meeting.price}</strong></div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, color: '#6b7280' }}>{new Date(meeting.datetime).toLocaleString()}</div>
          <div style={{ marginTop: 8 }}>
            {currentUser?.role === 'admin' && <button onClick={markDelayed} className="btn-ghost" style={{ marginRight: 8 }} disabled={loading}>עדכון עיכוב</button>}
            {currentUser?.role === 'admin' && meeting.status !== 'finished' && <button onClick={generateSummary} className="btn-primary" disabled={loading}>{loading ? 'טוען...' : 'צור סיכום'}</button>}
          </div>
        </div>
      </div>

      <hr style={{ margin: '14px 0', border: 'none', borderTop: '1px solid #eef2ff' }} />

      <div>
        <h4 style={{ margin: '8px 0' }}>הערות היועץ</h4>
        {currentUser?.role === 'admin' ? (
          <form onSubmit={submit} style={{ display: 'flex', gap: 8 }}>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="הוספת נקודה בזמן הפגישה" disabled={loading} />
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'טוען...' : 'הוסף'}</button>
          </form>
        ) : (
          <div style={{ color: '#9ca3af', fontSize: 13 }}>רק מנהל יכול להוסיף נקודות בזמן הפגישה.</div>
        )}

        <ul style={{ marginTop: 12 }}>
          {meeting.notes.map((n, i) => (
            <li key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>{n}</li>
          ))}
        </ul>
      </div>

      {meeting.delayReason && (
        <div style={{ marginTop: 14, padding: 14, borderRadius: 14, background: 'rgba(245,158,11,0.08)', color: '#92400e' }}>
          <strong>עדכון עיכוב:</strong> {meeting.delayReason}
        </div>
      )}

      <div style={{ marginTop: 14 }}>
        <h4 style={{ margin: '8px 0' }}>סיכום מערכת</h4>
        <div className="summary" style={{ whiteSpace: 'pre-wrap', color: meeting.summary ? '#071032' : '#6b7280' }}>{meeting.summary ?? 'טרם נוצר סיכום. לחץ "צור סיכום" לסיכום אוטומטי.'}</div>
      </div>
    </div>
  );
}
