import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ArrowLeft } from 'lucide-react';
import { eventsAPI, templatesAPI } from '@/api';
import toast from 'react-hot-toast';

export default function EventForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'PARTY', date: '', time: '', venue: '', description: '', templateId: '', status: 'DRAFT' });

  useEffect(() => {
    templatesAPI.getAll().then((res) => setTemplates(res.data.data));
    if (isEdit) {
      eventsAPI.getOne(id).then((res) => {
        const e = res.data.data;
        setForm({ name: e.name, type: e.type, date: e.date?.slice(0, 10), time: e.time, venue: e.venue, description: e.description || '', templateId: e.templateId || '', status: e.status });
      });
    }
  }, [id]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await eventsAPI.update(id, form);
        toast.success('Event updated');
      } else {
        const res = await eventsAPI.create(form);
        toast.success('Event created');
        navigate(`/events/${res.data.data.id}`);
        return;
      }
      navigate(`/events/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Event' : 'Create Event'}</h1>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Event Name *" value={form.name} onChange={set('name')} placeholder="e.g. Sarah & John's Wedding" required />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Event Type" value={form.type} onChange={set('type')}>
              <option value="WEDDING">Wedding</option>
              <option value="SENDOFF">Sendoff</option>
              <option value="PARTY">Party</option>
              <option value="SEMINAR">Seminar</option>
              <option value="OTHER">Other</option>
            </Select>
            <Select label="Status" value={form.status} onChange={set('status')}>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date *" type="date" value={form.date} onChange={set('date')} required />
            <Input label="Time *" type="time" value={form.time} onChange={set('time')} required />
          </div>
          <Input label="Venue *" value={form.venue} onChange={set('venue')} placeholder="e.g. Grand Ballroom, Hilton Hotel" required />
          <Textarea label="Description" value={form.description} onChange={set('description')} placeholder="Optional description..." rows={3} />
          <Select label="Invitation Template" value={form.templateId} onChange={set('templateId')}>
            <option value="">— Select a template —</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Event'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
