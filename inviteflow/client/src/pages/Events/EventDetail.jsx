import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Users, Send, QrCode, FileDown, Plus, Upload, Radio } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { eventsAPI, inviteesAPI, sendAPI } from '@/api';
import { formatDate, formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';
import { CheckCircle, Clock } from 'lucide-react';

function InviteeRow({ inv, onDelete, onResend }) {
  const statusColors = { PENDING: 'text-yellow-600', SENT: 'text-blue-600', DELIVERED: 'text-green-600', FAILED: 'text-red-600' };
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 text-sm font-medium text-gray-900">{inv.name}{inv.guestName && <span className="text-gray-400"> & {inv.guestName}</span>}</td>
      <td className="px-4 py-3 text-sm text-gray-500">{inv.phone}</td>
      <td className="px-4 py-3"><span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${inv.inviteType === 'DOUBLE' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{inv.inviteType}</span></td>
      <td className="px-4 py-3 text-sm">{inv.whatsappEnabled ? <span className="text-green-600">WhatsApp</span> : <span className="text-gray-400">SMS</span>}</td>
      <td className="px-4 py-3 text-sm"><span className={statusColors[inv.status]}>{inv.status}</span></td>
      <td className="px-4 py-3">{inv.checkedIn ? <span className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle className="w-3.5 h-3.5" />Checked In</span> : <span className="text-gray-400 text-xs">Pending</span>}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button onClick={() => onResend(inv.id)} className="text-xs text-blue-600 hover:underline">Resend</button>
          <button onClick={() => onDelete(inv.id)} className="text-xs text-red-500 hover:underline">Delete</button>
        </div>
      </td>
    </tr>
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [invitees, setInvitees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [sendModal, setSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendChannel, setSendChannel] = useState('AUTO');
  const [newInvitee, setNewInvitee] = useState({ name: '', phone: '', email: '', inviteType: 'SINGLE', whatsappEnabled: true, guestName: '' });
  const [addLoading, setAddLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [evRes, statsRes, invRes] = await Promise.all([
        eventsAPI.getOne(id),
        eventsAPI.getStats(id),
        inviteesAPI.getAll(id, { limit: 200, search }),
      ]);
      setEvent(evRes.data.data);
      setStats(statsRes.data.data);
      setInvitees(invRes.data.data);
    } catch { toast.error('Failed to load event'); }
    finally { setLoading(false); }
  }, [id, search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleAddInvitee = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      await inviteesAPI.create(id, newInvitee);
      toast.success('Invitee added');
      setAddModal(false);
      setNewInvitee({ name: '', phone: '', email: '', inviteType: 'SINGLE', whatsappEnabled: true, guestName: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add'); }
    finally { setAddLoading(false); }
  };

  const handleDelete = async (invId) => {
    if (!confirm('Delete this invitee?')) return;
    await inviteesAPI.delete(invId);
    toast.success('Deleted');
    fetchAll();
  };

  const handleResend = async (invId) => {
    await sendAPI.resend(invId);
    toast.success('Resent');
    fetchAll();
  };

  const handleSend = async () => {
    setSending(true);
    try {
      const res = await sendAPI.send(id, { channel: sendChannel });
      toast.success(res.data.message);
      setSendModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Send failed'); }
    finally { setSending(false); }
  };

  const handleGenerateCodes = async () => {
    toast.loading('Generating QR codes...', { id: 'qr' });
    try {
      const res = await inviteesAPI.generateCodes(id);
      toast.success(res.data.message, { id: 'qr' });
      fetchAll();
    } catch { toast.error('Failed', { id: 'qr' }); }
  };

  const handleGenerateCards = async () => {
    toast.loading('Generating cards (this may take a few minutes)...', { id: 'cards' });
    try {
      const res = await inviteesAPI.generateCards(id);
      toast.success(res.data.message, { id: 'cards' });
      fetchAll();
    } catch { toast.error('Failed', { id: 'cards' }); }
  };

  const handleExport = async (format) => {
    const res = await inviteesAPI.export(id, format);
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a'); a.href = url; a.download = `invitees.${format}`; a.click();
  };

  const handleCSVImport = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    toast.loading('Importing...', { id: 'import' });
    try {
      const res = await inviteesAPI.bulkImport(id, file);
      toast.success(`Imported ${res.data.data.created} invitees`, { id: 'import' });
      fetchAll();
    } catch { toast.error('Import failed', { id: 'import' }); }
    e.target.value = '';
  };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;
  if (!event) return <div className="text-center py-16 text-gray-400">Event not found</div>;

  const filteredInvitees = invitees.filter((inv) => !search || inv.name.toLowerCase().includes(search.toLowerCase()) || inv.phone.includes(search) || inv.uniqueCode?.includes(search.toUpperCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/events')}><ArrowLeft className="w-4 h-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{event.name}</h1>
            <p className="text-gray-500 text-sm">{formatDate(event.date)} at {event.time} · {event.venue}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={event.status} />
          <Button variant="secondary" size="sm" onClick={() => navigate(`/events/${id}/edit`)}><Edit className="w-4 h-4" />Edit</Button>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/events/${id}/live`)}><Radio className="w-4 h-4" />Live View</Button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Invitees" value={stats.total} icon={Users} color="blue" />
          <StatCard label="Checked In" value={stats.checkedIn} icon={CheckCircle} color="green" sub={`${stats.total ? Math.round((stats.checkedIn / stats.total) * 100) : 0}%`} />
          <StatCard label="Singles" value={stats.singles} icon={Users} color="purple" />
          <StatCard label="Doubles" value={stats.doubles} icon={Users} color="yellow" sub={`${stats.doubles * 2} people`} />
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b">
          <div className="relative">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invitees..." className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setAddModal(true)}><Plus className="w-4 h-4" />Add Invitee</Button>
            <label className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 shadow-sm">
              <Upload className="w-4 h-4" />CSV Import
              <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
            </label>
            <Button size="sm" variant="secondary" onClick={handleGenerateCodes}><QrCode className="w-4 h-4" />Gen QR</Button>
            <Button size="sm" variant="secondary" onClick={handleGenerateCards}><FileDown className="w-4 h-4" />Gen Cards</Button>
            <Button size="sm" onClick={() => setSendModal(true)}><Send className="w-4 h-4" />Send Invites</Button>
            <Button size="sm" variant="ghost" onClick={() => handleExport('csv')}><FileDown className="w-4 h-4" />CSV</Button>
            <Button size="sm" variant="ghost" onClick={() => handleExport('xlsx')}><FileDown className="w-4 h-4" />XLSX</Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Name</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Channel</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Arrival</th><th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInvitees.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">No invitees yet. Add or import some!</td></tr>
              ) : filteredInvitees.map((inv) => (
                <InviteeRow key={inv.id} inv={inv} onDelete={handleDelete} onResend={handleResend} />
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add Invitee">
        <form onSubmit={handleAddInvitee} className="space-y-4">
          <Input label="Full Name *" value={newInvitee.name} onChange={(e) => setNewInvitee((f) => ({ ...f, name: e.target.value }))} required />
          <Input label="Phone *" value={newInvitee.phone} onChange={(e) => setNewInvitee((f) => ({ ...f, phone: e.target.value }))} placeholder="+254700000000" required />
          <Input label="Email" value={newInvitee.email} onChange={(e) => setNewInvitee((f) => ({ ...f, email: e.target.value }))} type="email" />
          <Select label="Invite Type" value={newInvitee.inviteType} onChange={(e) => setNewInvitee((f) => ({ ...f, inviteType: e.target.value }))}>
            <option value="SINGLE">Single</option>
            <option value="DOUBLE">Double (+ Guest)</option>
          </Select>
          {newInvitee.inviteType === 'DOUBLE' && <Input label="Guest Name (optional)" value={newInvitee.guestName} onChange={(e) => setNewInvitee((f) => ({ ...f, guestName: e.target.value }))} />}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={newInvitee.whatsappEnabled} onChange={(e) => setNewInvitee((f) => ({ ...f, whatsappEnabled: e.target.checked }))} className="rounded" />
            Send via WhatsApp
          </label>
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={addLoading}>Add Invitee</Button>
            <Button type="button" variant="secondary" onClick={() => setAddModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={sendModal} onClose={() => setSendModal(false)} title="Send Invitations">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Send invitations to all pending/failed invitees for this event.</p>
          <Select label="Channel" value={sendChannel} onChange={(e) => setSendChannel(e.target.value)}>
            <option value="AUTO">Auto (WhatsApp if enabled, else SMS)</option>
            <option value="WHATSAPP">WhatsApp only</option>
            <option value="SMS">SMS only</option>
          </Select>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSend} loading={sending}>Send Invitations</Button>
            <Button variant="secondary" onClick={() => setSendModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
