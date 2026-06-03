import { useEffect, useState } from 'react';
import Header from './components/Header';
import MeetingForm from './components/MeetingForm';
import MeetingList from './components/MeetingList';
import MeetingDetails from './components/MeetingDetails';
import Login from './components/Login';
import { getTopicPrice } from './topics';
import { meetingService, userService } from './services/api';

import './index.css';

export type Meeting = {
  id: string;
  client: string;
  topic: string;
  duration: number;
  datetime: string;
  status: 'scheduled' | 'waiting' | 'started' | 'delayed' | 'finished';
  notes: string[];
  summary?: string;
  delayReason?: string;
  owner: string;
  ownerRole?: 'admin' | 'client';
  price: number;
};

export type User = { id?: string; name: string; role: 'admin' | 'client' } | null;

const STORAGE = 'smart_meetings_v1';

function App() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  // Load meetings from API
  useEffect(() => {
    const loadMeetings = async () => {
      try {
        const data = await meetingService.getAll();
        setMeetings(data.map(m => ({
          ...m,
          owner: m.owner ?? m.client,
          price: m.price ?? getTopicPrice(m.topic),
        })));
      } catch (error) {
        console.error('Failed to load meetings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMeetings();
  }, []);

  // Load current user from localStorage (login state)
  useEffect(() => {
    const userRaw = localStorage.getItem('smart_user_v1');
    if (userRaw) {
      try { setCurrentUser(JSON.parse(userRaw)); } catch (error) {}
    }
  }, []);

  function handleLogin(name: string, password: string) {
    const adminName = name.toUpperCase() === 'ADMIN' && password.toUpperCase() === 'ADMIN';
    const user = { name, role: adminName ? 'admin' : 'client' } as const;
    setCurrentUser(user);
    localStorage.setItem('smart_user_v1', JSON.stringify(user));
  }

  function handleLogout() {
    setCurrentUser(null);
    localStorage.removeItem('smart_user_v1');
    setSelectedId(null);
  }

  type CreateMeetingData = Omit<Meeting, 'id' | 'notes' | 'summary' | 'owner' | 'ownerRole' | 'price'>;

  async function createMeeting(m: CreateMeetingData) {
    if (!currentUser) return;
    const price = getTopicPrice(m.topic);
    const meeting: Meeting = {
      ...m,
      id: '',
      notes: [],
      summary: undefined,
      owner: currentUser.name,
      ownerRole: currentUser.role,
      price,
    };

    const created = await meetingService.create(meeting);
    if (created) {
      setMeetings(prev => [created, ...prev]);
      setSelectedId(created.id);
    }
  }

  async function updateMeeting(id: string, patch: Partial<Meeting>) {
    const current = meetings.find(m => m.id === id);
    if (!current) return;
    
    const updated = { ...current, ...patch };
    const success = await meetingService.update(id, updated);
    
    if (success) {
      setMeetings(prev => prev.map(m => m.id === id ? updated : m));
    }
  }

  async function addNote(id: string, text: string) {
    const current = meetings.find(m => m.id === id);
    if (!current) return;
    
    const updated = { ...current, notes: [text, ...current.notes] };
    const success = await meetingService.update(id, updated);
    
    if (success) {
      setMeetings(prev => prev.map(m => m.id === id ? updated : m));
    }
  }

  async function deleteMeeting(id: string) {
    const target = meetings.find(m => m.id === id);
    if (!target || !currentUser) return;
    const isOwner = target.owner === currentUser.name || (!target.owner && target.client === currentUser.name);
    if (currentUser.role !== 'admin' && !isOwner) return;
    
    const success = await meetingService.delete(id);
    if (success) {
      setMeetings(prev => prev.filter(m => m.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
  }

  const selected = meetings.find(m => m.id === selectedId) ?? null;

  if (!currentUser) {
    return (
      <div dir="rtl" className="app-container">
        <Header />
        <div className="card" style={{ maxWidth: 520 }}>
          <h2 style={{ marginTop: 0 }}>התחבר</h2>
          <div style={{ color: '#6b7280' }}>אנא הכנס שם וסיסמה כדי להתחבר.</div>
          <div style={{ height: 12 }} />
          <Login onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  const adminRevenue = currentUser?.role === 'admin'
    ? meetings.reduce((sum, meeting) => sum + meeting.price, 0)
    : 0;

  return (
    <div dir="rtl" className="app-container">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      {currentUser?.role === 'admin' && (
        <div className="card" style={{ marginBottom: 16, borderLeft: '8px solid #d946ef', padding: 18, background: 'linear-gradient(135deg, rgba(249,115,22,0.08), rgba(126,34,206,0.08))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, color: '#6d28d9', fontWeight: 700 }}>הכנסות מערכת</div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#111827' }}>₪{adminRevenue}</div>
            </div>
            <div style={{ fontSize: 12, color: '#4b5563' }}>סכום כולל מכל הפגישות שנרשמו במערכת.</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ width: 420 }}>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>קבע פגישה</h2>
            <div style={{ color: '#6b7280', marginBottom: 8 }}>מנוהל על ידי: {currentUser.name} ({currentUser.role})</div>
            <MeetingForm onCreate={createMeeting} currentUser={currentUser} />
          </div>

          <div style={{ height: 20 }} />

          <MeetingList meetings={meetings} onSelect={setSelectedId} onDelete={deleteMeeting} onUpdate={updateMeeting} currentUser={currentUser} />
        </div>

        <div style={{ flex: 1 }}>
          {selected ? (
            <MeetingDetails meeting={selected} onAddNote={addNote} onUpdate={updateMeeting} currentUser={currentUser} />
          ) : (
            <div className="card" style={{ padding: 28, color: '#6b7280' }}>בחר פגישה כדי לראות פרטים וסיכום.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
