import { useState, useEffect } from 'react';
import { Plus, Building2, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { orgsAPI } from '@/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function OrganizationList() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });

  const fetch = () => {
    orgsAPI.getAll({ limit: 100 })
      .then((res) => setOrgs(res.data.data))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await orgsAPI.create(form);
      toast.success('Organization created');
      setModal(false);
      setForm({ name: '', email: '', phone: '' });
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this organization? This will delete all associated events and data.')) return;
    await orgsAPI.delete(id);
    toast.success('Deleted');
    fetch();
  };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Organizations</h1>
        <Button onClick={() => setModal(true)}><Plus className="w-4 h-4" />New Organization</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orgs.map((org) => (
          <Card key={org.id} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(org.id)}><Trash2 className="w-4 h-4 text-red-400" /></Button>
            </div>
            <h3 className="font-semibold text-gray-900">{org.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{org.email || '—'}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{org._count?.users || 0} users</span>
              <span>{org._count?.events || 0} events</span>
              <span className="ml-auto">{org.plan}</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Create Organization">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Organization Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving}>Create</Button>
            <Button type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
