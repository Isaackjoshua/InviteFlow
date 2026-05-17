import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, CheckCircle, Send, Plus, Upload, ArrowRight } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { usersAPI } from '@/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    usersAPI.getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('/events/new')}><Plus className="w-4 h-4" /> Create Event</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Events" value={stats?.totalEvents} icon={Calendar} color="blue" />
        <StatCard label="Active Events" value={stats?.activeEvents} icon={Calendar} color="green" />
        <StatCard label="Total Invitees" value={stats?.totalInvitees} icon={Users} color="purple" />
        <StatCard label="Checked In Today" value={stats?.checkedInToday} icon={CheckCircle} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="font-semibold text-gray-900">Recent Events</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/events')}>View all <ArrowRight className="w-4 h-4" /></Button>
          </div>
          <div className="divide-y">
            {stats?.recentEvents?.length === 0 && (
              <p className="p-6 text-sm text-gray-400 text-center">No events yet. Create your first event!</p>
            )}
            {stats?.recentEvents?.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/events/${event.id}`)}>
                <div>
                  <p className="font-medium text-gray-900">{event.name}</p>
                  <p className="text-sm text-gray-500">{formatDate(event.date)} · {event._count.invitees} invitees</p>
                </div>
                <StatusBadge status={event.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button onClick={() => navigate('/events/new')} className="flex items-center gap-3 w-full p-3 rounded-lg border border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 transition-colors text-left">
              <Plus className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Create New Event</span>
            </button>
            <button onClick={() => navigate('/templates')} className="flex items-center gap-3 w-full p-3 rounded-lg border border-dashed border-gray-300 hover:border-purple-400 hover:bg-purple-50 transition-colors text-left">
              <Upload className="w-5 h-5 text-purple-500" />
              <span className="text-sm font-medium text-gray-700">Browse Templates</span>
            </button>
            <button onClick={() => navigate('/scan')} className="flex items-center gap-3 w-full p-3 rounded-lg border border-dashed border-gray-300 hover:border-green-400 hover:bg-green-50 transition-colors text-left">
              <Send className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-gray-700">Open Scanner</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
