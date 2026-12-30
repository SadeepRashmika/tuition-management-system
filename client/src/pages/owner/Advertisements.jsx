import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Modal, ConfirmDialog } from '../../components/UI';
import toast from 'react-hot-toast';
import {
  Plus, Edit3, Trash2, Eye, EyeOff, Megaphone, ArrowRight,
  GripVertical, ExternalLink, Image, Type, FileText, Link2
} from 'lucide-react';

export default function OwnerAdvertisements() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [previewAd, setPreviewAd] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    badge: '',
    cta_text: '',
    cta_link: '/register',
    bg_color: 'indigo',
    is_active: true
  });

  const bgOptions = [
    { value: 'indigo', label: 'Indigo → Violet', from: '#4f46e5', to: '#7c3aed' },
    { value: 'emerald', label: 'Emerald → Teal', from: '#059669', to: '#0d9488' },
    { value: 'rose', label: 'Rose → Pink', from: '#e11d48', to: '#ec4899' },
    { value: 'amber', label: 'Amber → Orange', from: '#d97706', to: '#ea580c' },
    { value: 'sky', label: 'Sky → Blue', from: '#0284c7', to: '#2563eb' },
    { value: 'slate', label: 'Dark Slate', from: '#1e293b', to: '#0f172a' }
  ];

  const fetchAds = async () => {
    setLoading(true);
    try {
      const res = await api.get('/homepage-ads/all');
      setAds(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load advertisements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleOpenCreate = () => {
    setEditingAd(null);
    setForm({
      title: '',
      description: '',
      badge: '',
      cta_text: '',
      cta_link: '/register',
      bg_color: 'indigo',
      is_active: true
    });
    setShowModal(true);
  };

  const handleOpenEdit = (ad) => {
    setEditingAd(ad);
    setForm({
      title: ad.title || '',
      description: ad.description || '',
      badge: ad.badge || '',
      cta_text: ad.cta_text || '',
      cta_link: ad.cta_link || '/register',
      bg_color: ad.bg_color || 'indigo',
      is_active: ad.is_active !== false
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingAd) {
        await api.put(`/homepage-ads/${editingAd.id}`, form);
        toast.success('Advertisement updated!');
      } else {
        await api.post('/homepage-ads', form);
        toast.success('Advertisement published to homepage! 🎉');
      }
      setShowModal(false);
      setEditingAd(null);
      fetchAds();
    } catch (err) {
      toast.error('Failed to save advertisement');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/homepage-ads/${deleteId}`);
      toast.success('Advertisement removed');
      setDeleteId(null);
      fetchAds();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleToggleActive = async (ad) => {
    try {
      await api.put(`/homepage-ads/${ad.id}`, { ...ad, is_active: !ad.is_active });
      toast.success(ad.is_active ? 'Ad hidden from homepage' : 'Ad is now live!');
      fetchAds();
    } catch (err) {
      toast.error('Failed to toggle');
    }
  };

  const getGradientClass = (color) => {
    const map = {
      indigo: 'from-indigo-600 via-violet-600 to-purple-700',
      emerald: 'from-emerald-600 via-teal-600 to-cyan-700',
      rose: 'from-rose-600 via-pink-600 to-fuchsia-700',
      amber: 'from-amber-500 via-orange-500 to-red-600',
      sky: 'from-sky-500 via-blue-600 to-indigo-700',
      slate: 'from-slate-800 via-slate-900 to-slate-950'
    };
    return map[color] || map.indigo;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-600" /> Homepage Advertisements
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Create and manage promotional banners displayed on the public landing page carousel
          </p>
        </div>
        <button onClick={handleOpenCreate} className="btn-primary text-xs flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Ad
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card flex items-center gap-3 p-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center">
            <Megaphone className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{ads.length}</p>
            <p className="text-[11px] text-slate-500">Total Ads</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
            <Eye className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{ads.filter(a => a.is_active).length}</p>
            <p className="text-[11px] text-slate-500">Active / Live</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <EyeOff className="w-5 h-5 text-slate-500" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900 dark:text-white">{ads.filter(a => !a.is_active).length}</p>
            <p className="text-[11px] text-slate-500">Hidden</p>
          </div>
        </div>
      </div>

      {/* Ads Grid / List */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto" />
          <p className="text-xs text-slate-500 mt-3">Loading advertisements...</p>
        </div>
      ) : ads.length === 0 ? (
        <div className="card text-center py-16">
          <Megaphone className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 mb-1">No Advertisements Yet</h3>
          <p className="text-xs text-slate-500 mb-4">Create your first promotional banner for the public homepage.</p>
          <button onClick={handleOpenCreate} className="btn-primary text-xs">
            <Plus className="w-3.5 h-3.5" /> Create First Ad
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {ads.map((ad, idx) => (
            <div
              key={ad.id}
              className={`card p-0 overflow-hidden border-l-4 ${ad.is_active ? 'border-l-emerald-500' : 'border-l-slate-300 dark:border-l-slate-700 opacity-70'}`}
            >
              <div className="flex flex-col lg:flex-row">
                {/* Mini Preview */}
                <div className={`w-full lg:w-72 h-32 lg:h-auto bg-gradient-to-br ${getGradientClass(ad.bg_color)} p-5 flex flex-col justify-center relative overflow-hidden shrink-0`}>
                  <div className="absolute top-2 right-3 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none" />
                  {ad.badge && (
                    <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider mb-1">{ad.badge}</span>
                  )}
                  <h4 className="text-sm font-bold text-white leading-snug line-clamp-2">{ad.title}</h4>
                  {ad.cta_text && (
                    <span className="mt-2 text-[10px] font-bold text-white/80 inline-flex items-center gap-1">
                      {ad.cta_text} <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>

                {/* Info & Actions */}
                <div className="flex-1 p-5 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{ad.title}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ad.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500'}`}>
                        {ad.is_active ? '● Live' : '○ Hidden'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{ad.description || 'No description'}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                      {ad.badge && <span className="flex items-center gap-1"><Type className="w-3 h-3" /> {ad.badge}</span>}
                      {ad.cta_text && <span className="flex items-center gap-1"><Link2 className="w-3 h-3" /> {ad.cta_text} → {ad.cta_link}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleActive(ad)}
                      title={ad.is_active ? 'Hide from homepage' : 'Show on homepage'}
                      className={`p-2 rounded-lg transition-colors ${ad.is_active ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                      {ad.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleOpenEdit(ad)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(ad.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingAd(null); }}
        title={editingAd ? 'Edit Advertisement' : 'Create New Advertisement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Live Preview */}
          <div className={`p-5 rounded-2xl bg-gradient-to-br ${getGradientClass(form.bg_color)} min-h-[120px] flex flex-col justify-center relative overflow-hidden`}>
            <div className="absolute top-2 right-4 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            {form.badge && (
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider mb-1">{form.badge}</span>
            )}
            <h3 className="text-lg font-bold text-white leading-snug">
              {form.title || 'Your Ad Title Here...'}
            </h3>
            <p className="text-xs text-white/70 mt-1 max-w-sm">
              {form.description || 'Your description will appear here...'}
            </p>
            {form.cta_text && (
              <span className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 bg-white text-indigo-700 text-xs font-bold rounded-lg w-fit">
                {form.cta_text} <ArrowRight className="w-3 h-3" />
              </span>
            )}
          </div>

          <div>
            <label className="label">Headline / Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="e.g. A/L 2026 Revision Classes Now Open!"
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              rows="2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input"
              placeholder="Short promotional description for the banner..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Badge Text</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="input"
                placeholder="e.g. 🔥 New Batch"
              />
            </div>
            <div>
              <label className="label">Button Text</label>
              <input
                type="text"
                value={form.cta_text}
                onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
                className="input"
                placeholder="e.g. Enroll Now"
              />
            </div>
            <div>
              <label className="label">Button Link</label>
              <input
                type="text"
                value={form.cta_link}
                onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
                className="input"
                placeholder="/register"
              />
            </div>
            <div>
              <label className="label">Background Color</label>
              <select
                value={form.bg_color}
                onChange={(e) => setForm({ ...form, bg_color: e.target.value })}
                className="input"
              >
                {bgOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Show on Homepage (Active)
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => { setShowModal(false); setEditingAd(null); }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingAd ? 'Update Ad' : 'Publish Ad'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Advertisement"
        message="Are you sure you want to remove this advertisement from the homepage carousel?"
      />
    </div>
  );
}