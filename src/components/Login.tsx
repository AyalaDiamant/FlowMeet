import React, { useState } from 'react';

export default function Login({ onLogin }: { onLogin: (name: string, password: string) => void }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!name.trim() || !password.trim()) return;
    onLogin(name.trim(), password);
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input placeholder="שם" value={name} onChange={e => setName(e.target.value)} />
      <input type="password" placeholder="סיסמה" value={password} onChange={e => setPassword(e.target.value)} />
      <div style={{ color: '#6b7280', fontSize: 13 }}>ADMIN / ADMIN נכנס למנהל, כל שילוב אחר נכנס כמשתמש.</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" className="btn-primary" style={{ flex: 1 }}>התחבר</button>
        <button type="button" className="btn-ghost" onClick={() => { setName(''); setPassword(''); }}>נקה</button>
      </div>
    </form>
  );
}
