import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { eventsAPI, verifyAPI } from '@/api';
import { formatDateTime } from '@/lib/utils';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export default function LiveView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [allInvitees, setAllInvitees] = useState([]);
  const socketRef = useRef(null);

  const fetchData = async () => {
    try {
      const [evRes, statsRes, checkRes] = await Promise.all([
        eventsAPI.getOne(id),
        eventsAPI.getStats(id),
        verifyAPI.getCheckIns(id, { limit: 100 }),
      ]);
      setEvent(evRes.data.data);
      setStats(statsRes.data.data);
      setCheckIns(checkRes.data.data);
    } catch { toast.error('Failed to load live view'); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join-event', id);
    socketRef.current.on('checkin', fetchData);
    return () => { clearInterval(interval); socketRef.current?.disconnect(); };
  }, [id]);

  const pct = stats ? Math.round((stats.checkedIn / (stats.total || 1)) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Live Arrivals — {event?.name}</h1>
          <p className="text-sm text-gray-500">Auto-refreshes every 10 seconds</p>
        </div>
        <span className="ml-auto flex items-center gap-2 text-xs text-green-600 font-medium"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />LIVE</span>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Invited" value={stats.total} icon={Users} color="blue" />
          <StatCard label="Checked In" value={stats.checkedIn} icon={CheckCircle} color="green" />
          <StatCard label="Not Arrived" value={stats.pending} icon={Clock} color="yellow" />
          <StatCard label="Total People" value={stats.checkedInPeople} icon={TrendingUp} color="purple" sub={`of ${stats.totalPeople}`} />
        </div>
      )}

      {stats && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">Check-in Progress</span>
            <span className="text-2xl font-bold text-blue-600">{pct}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div className="h-4 bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-sm text-gray-500 mt-2">{stats.checkedIn} of {stats.total} invitees checked in</p>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-3 p-4 border-b">
          <h2 className="font-semibold text-gray-900">Guests</h2>
          <div className="flex gap-2 ml-auto">
            {['ALL', 'CHECKED_IN', 'PENDING'].map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === f ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}>
                {f === 'ALL' ? 'All' : f === 'CHECKED_IN' ? 'Checked In' : 'Not Arrived'}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase"><th className="px-4 py-3">Guest</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Check-in Time</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y">
              {checkIns.filter((inv) => filter === 'ALL' || (filter === 'CHECKED_IN' && inv.checkedIn) || (filter === 'PENDING' && !inv.checkedIn)).map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{inv.name}{inv.guestName && <span className="text-gray-400"> & {inv.guestName}</span>}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{inv.inviteType}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{inv.checkedInAt ? formatDateTime(inv.checkedInAt) : '—'}</td>
                  <td className="px-4 py-3">{inv.checkedIn ? <span className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle className="w-3.5 h-3.5" />Checked In</span> : <span className="text-gray-400 text-xs">Awaiting</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
