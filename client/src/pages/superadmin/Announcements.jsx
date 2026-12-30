import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Modal, ConfirmDialog, Badge, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Trash2, Megaphone, Calendar, Clock, User, BookOpen, Globe } from 'lucide-react';

function formatAnnouncementDateTime(raw) {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return {
    date: d.toLocaleDateString([], { year: 'numeric', month: 'short', day: '2-digit' }),
    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

export default function SAAnnouncements() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const canManage = ['super_admin', 'owner', 'teacher'].includes(user?.role);

  const [announcements, setAnnouncements] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classFilter, setClassFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    targetRole: 'all',
    classId: ''
  });

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    if (canManage) {
      const classEndpoint = isTeacher ? '/classes/my' : '/classes';
      api.get(classEndpoint)
        .then(res => {
          const list = res.data.data || [];
          setClasses(list);
          if (isTeacher && list.length > 0) {
            setFormData(prev => ({
              ...prev,
              classId: prev.classId || String(list[0].id),
              targetRole: 'student'
            }));
          }
        })
        .catch(() => {});
    } else if (isStudent) {
      api.get('/enrollments/my')
        .then(res => {
          const approved = (res.data.data || []).filter(e => e.status === 'approved');
          setClasses(
            approved.map(e => ({
              id: e.class_id,
              class_name: e.class_name,
              class_no: e.class_no
            }))
          );
        })
        .catch(() => {});
    }
  }, [user?.role]);

  const handleOpenCreate = () => {
    setFormData({
      title: '',
      content: '',
      targetRole: isTeacher ? 'student' : 'all',
      classId: isTeacher && classes.length > 0 ? String(classes[0].id) : ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    if (isTeacher && classes.length === 0) {
      toast.error('Please create a class first before sending an announcement');
      return;
    }
    try {
      await api.post('/announcements', {
        ...formData,
        targetRole: isTeacher || formData.classId ? 'student' : formData.targetRole
      });
      toast.success(
        formData.classId
          ? 'Announcement sent to enrolled students of the selected class!'
          : isTeacher
            ? 'Announcement sent to students enrolled in all your classes!'
            : 'Announcement published!'
      );
      setShowModal(false);
      setFormData({
        title: '',
        content: '',
        targetRole: isTeacher ? 'student' : 'all',
        classId: isTeacher && classes.length > 0 ? String(classes[0].id) : ''
      });
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Failed to create announcement');
    }
  };

  const handleDelete = async () => {
    if (!canManage) return;
    try {
      await api.delete(`/announcements/${deleteId}`);
      toast.success('Announcement deleted');
      setDeleteId(null);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const displayedAnnouncements =
    classFilter === 'all'
      ? announcements
      : classFilter === 'general'
        ? announcements.filter(a => !a.class_id && a.scope !== 'teacher_all_classes')
        : announcements.filter(
            a => String(a.class_id) === String(classFilter) ||
                 (Array.isArray(a.target_class_ids) && a.target_class_ids.some(cid => String(cid) === String(classFilter)))
          );

  const columns = [
    {
      key: 'title',
      label: 'Title',
      className: 'min-w-[150px]',
      render: (r) => (
        <span className="font-bold text-slate-900 dark:text-white">{r.title}</span>
      )
    },
    {
      key: 'content',
      label: 'Message',
      className: 'min-w-[220px]',
      render: (r) => (
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap max-w-md leading-relaxed">
          {r.content}
        </p>
      )
    },
    {
      key: 'class_name',
      label: 'Class',
      className: 'min-w-[180px]',
      render: (r) => {
        if (r.class_id && r.class_name) {
          return (
            <div className="inline-flex flex-col gap-0.5 px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <BookOpen className="w-3 h-3 shrink-0" />
                {r.class_name}
              </span>
              {r.class_no && (
                <span className="font-mono text-[10px] text-indigo-500 dark:text-indigo-400">
                  {r.class_no} • Enrolled Students
                </span>
              )}
            </div>
          );
        }
        if (r.scope === 'teacher_all_classes' || (Array.isArray(r.target_class_ids) && r.target_class_ids.length > 0)) {
          return (
            <div className="inline-flex flex-col gap-0.5 px-2.5 py-1 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200/70 dark:border-violet-800/60">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 dark:text-violet-300">
                <BookOpen className="w-3 h-3 shrink-0" />
                All Classes ({r.author_name || 'Teacher'})
              </span>
              <span className="text-[10px] text-violet-500 dark:text-violet-400">
                {r.target_class_ids?.length || ''} Teacher Classes • Enrolled Only
              </span>
            </div>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold">
            <Globe className="w-3 h-3 text-slate-400" /> Institute-wide
          </span>
        );
      }
    },
    {
      key: 'target_role',
      label: 'Audience',
      className: 'whitespace-nowrap',
      render: (r) => (
        <Badge status={(r.class_id || r.scope === 'teacher_all_classes') ? 'enrolled' : (r.target_role || 'all')} />
      )
    },
    {
      key: 'author_name',
      label: 'Posted By',
      className: 'whitespace-nowrap',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
          <User className="w-3.5 h-3.5 text-indigo-500" />
          {r.author_name || 'Admin'}
        </span>
      )
    },
    {
      key: 'created_at',
      label: 'Date & Time',
      className: 'whitespace-nowrap',
      render: (r) => {
        const dt = formatAnnouncementDateTime(r.created_at || r.posted_at);
        if (!dt) return <span className="text-slate-400">—</span>;
        return (
          <div className="space-y-0.5 text-[11px]">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
              <Calendar className="w-3 h-3 text-indigo-500" />
              <span>{dt.date}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{dt.time}</span>
            </div>
          </div>
        );
      }
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            label: 'Actions',
            className: 'text-right whitespace-nowrap',
            render: (r) => (
              <button
                onClick={() => setDeleteId(r.id)}
                className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                title="Delete Announcement"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )
          }
        ]
      : [])
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Announcements & Notices"
        subtitle={
          isStudent
            ? 'View notices for your enrolled classes and general institute updates.'
            : isTeacher
              ? 'Send class-specific announcements directly to students enrolled in each class.'
              : 'Publish and manage institute-wide or class-specific notices.'
        }
        icon={Megaphone}
        badge={`${displayedAnnouncements.length} ${displayedAnnouncements.length === 1 ? 'Notice' : 'Notices'}`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {classes.length > 0 && (
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="input text-xs py-2 w-auto min-w-[170px] rounded-xl font-semibold"
              >
                <option value="all">All Notices</option>
                <option value="general">Institute-wide Only</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.class_name}
                  </option>
                ))}
              </select>
            )}
            {canManage && (
              <button onClick={handleOpenCreate} className="btn-primary flex items-center gap-2 text-xs py-2 px-3.5">
                <Plus className="w-4 h-4" /> New Announcement
              </button>
            )}
          </div>
        }
      />

      <div className="card">
        <DataTable
          columns={columns}
          data={displayedAnnouncements}
          loading={loading}
          searchPlaceholder="Search by title, message, class, or author..."
          emptyMessage="No announcements published yet."
        />
      </div>

      {canManage && (
        <>
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Create Announcement"
            subtitle={isTeacher ? 'Select the target class — only enrolled students will receive it' : 'Publish a notice to everyone or a specific class'}
            icon={Megaphone}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">
                  {isTeacher ? 'Select Target Class *' : 'Target Class (Optional)'}
                </label>
                <select
                  value={formData.classId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData({
                      ...formData,
                      classId: val,
                      targetRole: (val || isTeacher) ? 'student' : 'all'
                    });
                  }}
                  className="input text-xs"
                >
                  {!isTeacher && <option value="">All Classes (Institute-wide)</option>}
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.class_no ? `${c.class_no} — ` : ''}{c.class_name}
                    </option>
                  ))}
                  {isTeacher && (
                    <option value="">
                      All My Classes ({classes.length}) — My Enrolled Students Only
                    </option>
                  )}
                </select>
                {formData.classId ? (
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
                    Only students with approved enrollment in this class will see this announcement.
                  </p>
                ) : isTeacher ? (
                  <p className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold mt-1">
                    Only students enrolled in YOUR classes will see this (not other teachers&apos; students).
                  </p>
                ) : null}
              </div>

              {!formData.classId && !isTeacher && (
                <div>
                  <label className="label">Audience</label>
                  <select
                    value={formData.targetRole}
                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                    className="input text-xs"
                  >
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                  </select>
                </div>
              )}

              <div>
                <label className="label">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input text-xs"
                  placeholder="e.g. Tomorrow Class Cancelled / Extra Revision"
                />
              </div>

              <div>
                <label className="label">Message Content *</label>
                <textarea
                  required
                  rows="4"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="input text-xs"
                  placeholder="Write notice details..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Publish Announcement
                </button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleDelete}
            title="Delete Announcement"
            message="Are you sure you want to remove this notice?"
          />
        </>
      )}
    </div>
  );
}
