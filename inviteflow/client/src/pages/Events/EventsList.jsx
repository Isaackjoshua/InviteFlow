import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Calendar, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { StatusBadge } from '@/components/ui/Badge';
import { eventsAPI } from '@/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const fetchEvents = () => {
    setLoading(true);
    eventsAPI.getAll({ search, status, limit: 50 })
      .then((res) => setEvents(res.data.data))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, [search, status]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <Button onClick={() => navigate('/events/new')}><Plus className="w-4 h-4" /> New Event</Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events..." className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No events found</p>
          <Button className="mt-4" onClick={() => navigate('/events/new')}><Plus className="w-4 h-4" /> Create your first event</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.id} onClick={() => navigate(`/events/${event.id}`)} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 cursor-pointer hover:shadow-md hover:border-blue-200 transition-all">
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-600 rounded-full">{event.type}</span>
                <StatusBadge status={event.status} />
              </div>
              <h3 className="font-semibold text-gray-900 text-lg mb-3">{event.name}</h3>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{formatDate(event.date)} at {event.time}</div>
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4" />{event.venue}</div>
                <div className="flex items-center gap-2"><Users className="w-4 h-4" />{event._count.invitees} invitees</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
