import type { User } from '../App';

export default function Header({ currentUser, onLogout }: { currentUser?: User; onLogout?: () => void }) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg,#fef3c7,#ffd7e2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🤖</div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.02em' }}>עוזר פגישות חכם</div>
          <div style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>נהל פגישות, עדכונים וסיכומים ממקום אחד</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {currentUser && onLogout ? (
          <>
            <div style={{ color: '#475569', fontSize: 13 }}>שלום, {currentUser.name}</div>
            <button onClick={onLogout} style={{ background: 'transparent', border: '1px solid rgba(15,23,42,0.12)', color: '#0f172a', cursor: 'pointer', borderRadius: 10, padding: '8px 12px' }}>התנתק</button>
          </>
        ) : (
          <button style={{ background: 'transparent', border: 'none', color: '#374151', cursor: 'pointer' }}>הגדרות</button>
        )}
      </div>
    </header>
  );
}
