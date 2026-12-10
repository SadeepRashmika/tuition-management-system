import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  FileText, 
  Download, 
  BellRing, 
  BookOpen, 
  FolderDown, 
  Filter 
} from 'lucide-react';

export default function TeacherMaterials() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const [formData, setFormData] = useState({
    classId: '',
    title: '',
    description: '',
    fileName: ''
  });

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) {
        setFormData(prev => ({ ...prev, classId: cls[0].id }));
      }
    });
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      let res;
      if (selectedClass === 'all') {
        res = await api.get('/materials');
      } else {
        res = await api.get(`/materials/class/${selectedClass}`);
      }
      setMaterials(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedClass]);

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormData({
      classId: classes[0]?.id || '',
      title: '',
      description: '',
      fileName: 'lecture_handout.pdf'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setFormData({
      classId: item.class_id || classes[0]?.id || '',
      title: item.title,
      description: item.description || '',
      fileName: item.file_name || 'document.pdf'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/materials/${editItem.id}`, formData);
        toast.success('Learning material updated successfully!');
      } else {
        await api.post('/materials', formData);
        toast.success('Material uploaded! Students notified 🔔');
      }
      setShowModal(false);
      fetchMaterials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/materials/${deleteId}`);
      toast.success('Material deleted');
      setDeleteId(null);
      fetchMaterials();
    } catch (err) {
      toast.error('Failed to delete material');
    }
  };

  const columns = [
    { 
      key: 'title', 
      label: 'Material Title & Class',
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900 dark:text-white block">{r.title}</p>
          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1 mt-0.5">
            <BookOpen className="w-3 h-3 text-indigo-500" />
            {r.class_name || 'Tuition Class'}
          </span>
        </div>
      )
    },
    { 
      key: 'description', 
      label: 'Summary / Syllabus',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-400 text-xs line-clamp-1 max-w-xs block">
          {r.description || 'Theory notes and lesson worksheet'}
        </span>
      )
    },
    { 
      key: 'file_name', 
      label: 'Digital Handout', 
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <FileText className="w-3.5 h-3.5 text-indigo-500" />
          {r.file_name || 'handout.pdf'}
        </span>
      ) 
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setViewItem(r)} 
            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition" 
            title="Preview Material"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleOpenEdit(r)} 
            className="p-1.5 text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg transition" 
            title="Edit Material"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setDeleteId(r.id)} 
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition" 
            title="Delete Material"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="Learning Handouts & Notes"
        subtitle="Publish theory notes, revision sheets, past paper tutorials, and student resources."
        icon={FolderDown}
        badge={`${materials.length} Documents Uploaded`}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative">
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value)} 
                className="input text-xs py-2 pr-7 rounded-xl"
              >
                <option value="all">All My Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
              </select>
            </div>
            <button 
              onClick={handleOpenCreate} 
              className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3.5"
            >
              <Plus className="w-4 h-4" /> Upload Material
            </button>
          </div>
        }
      />

      <div className="card">
        <DataTable 
          columns={columns} 
          data={materials} 
          loading={loading}
          searchPlaceholder="Search materials by title, class, topic, or file..."
          emptyMessage="No study handouts uploaded yet. Click 'Upload Material' to distribute files to your students."
        />
      </div>

      {/* Upload & Edit Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editItem ? "Edit Learning Resource" : "Upload Handout Document"}
        subtitle="Provide student access to lesson slides, tutorials, or theory summaries"
        icon={FolderDown}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Target Tuition Class *</label>
            <select 
              required 
              value={formData.classId} 
              onChange={(e) => setFormData({...formData, classId: e.target.value})} 
              className="input text-xs"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.class_name} ({c.class_no})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Handout Title *</label>
            <input 
              type="text" 
              required 
              value={formData.title} 
              onChange={(e) => setFormData({...formData, title: e.target.value})} 
              className="input" 
              placeholder="e.g. Unit 4: Differential Equations Theory & Problem Pack" 
            />
          </div>

          <div>
            <label className="label">Lesson Description / Formula Outline</label>
            <textarea 
              rows="3" 
              value={formData.description} 
              onChange={(e) => setFormData({...formData, description: e.target.value})} 
              className="input" 
              placeholder="Key concepts covered, page references, or homework exercises..."
            />
          </div>

          <div>
            <label className="label">PDF / Cloud Link File Name</label>
            <input 
              type="text" 
              value={formData.fileName} 
              onChange={(e) => setFormData({...formData, fileName: e.target.value})} 
              className="input" 
              placeholder="e.g. unit4_theory_notes.pdf or Google Drive link" 
            />
          </div>

          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
            <BellRing className="w-4 h-4 shrink-0" />
            <span>Enrolled students automatically receive an alert notification on their portal!</span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => setShowModal(false)} 
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs">
              {editItem ? "Save Changes" : "Publish & Notify Students"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Preview Modal */}
      <Modal 
        isOpen={!!viewItem} 
        onClose={() => setViewItem(null)} 
        title="Material Handout Details"
        subtitle={viewItem?.class_name}
        icon={FileText}
        size="md"
      >
        {viewItem && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/50 dark:from-slate-850 dark:to-slate-800 border border-indigo-100 dark:border-slate-700">
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                {viewItem.class_name || 'Tuition Class'}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{viewItem.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">Author: {viewItem.teacher_name || 'Class Teacher'}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Lesson Syllabus Summary</span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                {viewItem.description || 'Full theory syllabus and problem sets included.'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">{viewItem.file_name || 'lesson_document.pdf'}</p>
                  <span className="text-[10px] text-slate-400">PDF Document • Ready for offline study</span>
                </div>
              </div>
              <button 
                onClick={() => toast.success('Downloading material handout...')} 
                className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setViewItem(null)} className="btn-secondary text-xs">Close</button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete} 
        title="Delete Learning Material" 
        message="Are you sure you want to permanently delete this material? Students will no longer be able to download this file." 
      />
    </div>
  );
}
