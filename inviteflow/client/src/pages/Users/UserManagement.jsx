import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { usersAPI, eventsAPI, orgsAPI } from '@/api';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'ADMIN', organizationId: '', eventId: '' });

  const fetchAll = async () => {
    try {
      const [uRes, eRes] = await Promise.all([usersAPI.getAll(), eventsAPI.getAll({ limit: 100 })]);
      setUsers(uRes.data.data);
      setEvents(eRes.data.data);
      if (me.role === 'SUPER_ADMIN') {
        const oRes = await orgsAPI.getAll({ limit: 100 });
        setOrgs(oRes.data.data);
      }
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await usersAPI.create(form);
      toast.success('User created');
      setModal(false);
      setForm({ name: '', email: '', password: '', role: 'ADMIN', organizationId: '', eventId: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    await usersAPI.delete(id);
    toast.success('Deleted');
    fetchAll();
  };

  const roleColors = { SUPER_ADMIN: 'danger', ADMIN: 'primary', SCANNER: 'success' };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <Button onClick={() => setModal(true)}><Plus className="w-4 h-4" />New User</Button>
      </div>

      <Card>
        <table className="w-full text-left">
          <thead><tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Organization</th><th className="px-4 py-3">Event Scope</th><th className="px-4 py-3">Created</th><th className="px-4 py-3">Actions</th></tr></thead>
          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{u.email}</td>
                <td className="px-4 py-3"><Badge variant={roleColors[u.role] || 'default'}>{u.role}</Badge></td>
                <td className="px-4 py-3 text-sm text-gray-500">{u.organization?.name || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{u.eventId ? events.find((e) => e.id === u.eventId)?.name || u.eventId : '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">{u.id !== me.id && <Button size="sm" variant="danger" onClick={() => handleDelete(u.id)}><Trash2 className="w-3.5 h-3.5" /></Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Create User">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Full Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Input label="Email *" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
          <Input label="Password *" type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required />
          <Select label="Role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
            {me.role === 'SUPER_ADMIN' && <option value="SUPER_ADMIN">Super Admin</option>}
            <option value="ADMIN">Admin</option>
            <option value="SCANNER">Scanner</option>
          </Select>
          {me.role === 'SUPER_ADMIN' && (
            <Select label="Organization" value={form.organizationId} onChange={(e) => setForm((f) => ({ ...f, organizationId: e.target.value }))}>
              <option value="">— Select Organization —</option>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
          )}
          {form.role === 'SCANNER' && (
            <Select label="Scoped Event (Scanner only)" value={form.eventId} onChange={(e) => setForm((f) => ({ ...f, eventId: e.target.value }))}>
              <option value="">— All Events —</option>
              {events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving}>Create User</Button>
            <Button type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
