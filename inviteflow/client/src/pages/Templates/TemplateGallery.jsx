import { useState, useEffect } from 'react';
import { Plus, Eye, Trash2, FileImage } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { templatesAPI } from '@/api';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

function TemplateCard({ template, onDelete, onPreview }) {
  const categoryColors = { WEDDING: 'bg-pink-100 text-pink-700', PARTY: 'bg-purple-100 text-purple-700', SEMINAR: 'bg-blue-100 text-blue-700', GENERAL: 'bg-gray-100 text-gray-700' };
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center cursor-pointer" onClick={() => onPreview(template)}>
        {template.previewImage ? (
          <img src={template.previewImage} alt={template.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center">
            <FileImage className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-xs text-gray-400">Click to preview</p>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-900">{template.name}</h3>
          {template.isDefault && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">Default</span>}
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[template.category] || categoryColors.GENERAL}`}>{template.category}</span>
        <div className="flex gap-2 mt-3">
          <Button size="sm" variant="secondary" className="flex-1" onClick={() => onPreview(template)}><Eye className="w-3.5 h-3.5" />Preview</Button>
          {!template.isDefault && <Button size="sm" variant="danger" onClick={() => onDelete(template.id)}><Trash2 className="w-3.5 h-3.5" /></Button>}
        </div>
      </div>
    </div>
  );
}

export default function TemplateGallery() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'GENERAL', htmlContent: '' });
  const { user } = useAuth();

  const fetchTemplates = () => {
    templatesAPI.getAll()
      .then((res) => setTemplates(res.data.data))
      .catch(() => toast.error('Failed to load templates'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTemplates(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await templatesAPI.create(form);
      toast.success('Template created');
      setCreateModal(false);
      setForm({ name: '', category: 'GENERAL', htmlContent: '' });
      fetchTemplates();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this template?')) return;
    await templatesAPI.delete(id);
    toast.success('Deleted');
    fetchTemplates();
  };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Invitation Templates</h1>
        {user?.role === 'SUPER_ADMIN' && <Button onClick={() => setCreateModal(true)}><Plus className="w-4 h-4" />New Template</Button>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((t) => <TemplateCard key={t.id} template={t} onDelete={handleDelete} onPreview={setPreviewModal} />)}
      </div>

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Template" className="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Template Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Select label="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
            <option value="GENERAL">General</option>
            <option value="WEDDING">Wedding</option>
            <option value="PARTY">Party</option>
            <option value="SEMINAR">Seminar</option>
          </Select>
          <Textarea label="HTML Content *" value={form.htmlContent} onChange={(e) => setForm((f) => ({ ...f, htmlContent: e.target.value }))} rows={10} placeholder="Paste your HTML template here. Use {{ GUEST_NAME }}, {{ EVENT_NAME }}, {{ EVENT_DATE }}, {{ EVENT_TIME }}, {{ VENUE }}, {{ QR_CODE }}, {{ UNIQUE_CODE }}" required />
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={saving}>Create Template</Button>
            <Button type="button" variant="secondary" onClick={() => setCreateModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {previewModal && (
        <Modal open={!!previewModal} onClose={() => setPreviewModal(null)} title={previewModal.name} className="max-w-4xl">
          <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '600px' }}>
            <iframe
              srcDoc={previewModal.htmlContent.replace(/{{.*?}}/g, (m) => {
                const map = { '{{ GUEST_NAME }}': 'John Doe', '{{ EVENT_NAME }}': 'Sample Event', '{{ EVENT_DATE }}': 'Saturday, December 15, 2024', '{{ EVENT_TIME }}': '7:00 PM', '{{ VENUE }}': 'Grand Ballroom, Hilton Hotel', '{{ QR_CODE }}': '<div style="width:80px;height:80px;background:#000;display:inline-block;border-radius:4px"></div>', '{{ UNIQUE_CODE }}': 'AB12CD34' };
                return map[m] || m;
              })}
              className="w-full h-full border-0"
              title="Template Preview"
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
