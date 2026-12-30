import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Download, FileText, BookOpen, CheckCircle, Lock, Eye, Sparkles, FolderDown, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal, LoadingSpinner } from '../../components/UI';
import { formatFileSize, hasDownloadableAttachment, downloadMaterialFile, openMaterialFile } from '../../utils/fileHelper';

export default function StudentMaterials() {
  const [allClasses, setAllClasses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [search, setSearch] = useState('');
  const [materials, setMaterials] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/enrollments/my')
    ]).then(([resC, resE]) => {
      setAllClasses(resC.data.data || []);
      setMyEnrollments(resE.data.data || []);
    });
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = selectedClass === 'all'
        ? await api.get('/materials')
        : await api.get(`/materials/class/${selectedClass}`);
      setMaterials(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedClass]);

  const enrolledClassIds = myEnrollments
    .filter(e => e.status === 'approved')
    .map(e => String(e.class_id));

  const filteredMaterials = search.trim()
    ? materials.filter(m =>
      (m.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.class_name || '').toLowerCase().includes(search.toLowerCase())
    )
    : materials;

  const handleDownload = (m) => {
    if (m.file_url) {
      window.open(m.file_url, '_blank', 'noopener,noreferrer');
    } else {
      toast.success(`Preparing ${m.file_name || 'handout.pdf'}...`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Search + Class Pills */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-violet-600/25 shrink-0">
              <FolderDown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Study Notes &amp; Handouts
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Download lesson PDFs, theory packs, and revision sheets uploaded by your teachers
              </p>
            </div>
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800 text-xs font-bold self-start sm:self-auto">
            {filteredMaterials.length} Files
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search handouts by topic or class..."
              className="input pl-10 text-xs py-2.5 rounded-2xl"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedClass('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${selectedClass === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              All Classes
            </button>
            {allClasses.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedClass(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${String(selectedClass) === String(c.id)
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
              >
                {c.class_name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <LoadingSpinner text="Loading lecture notes..." />
      ) : filteredMaterials.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-14 text-center">
          <FileText className="w-12 h-12 mx-auto mb-2.5 text-indigo-400/50" />
          <p className="text-sm font-bold text-slate-800 dark:text-white">No study handouts found</p>
          <p className="text-xs text-slate-400 mt-1">Select another class or check back after your next lecture.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMaterials.map(m => {
            const isEnrolled = enrolledClassIds.includes(String(m.class_id));
            return (
              <div
                key={m.id}
                className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg truncate">
                        {m.class_name || 'Tuition Class'}
                      </span>
                      {isEnrolled ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full shrink-0">
                          <CheckCircle className="w-3 h-3" /> Enrolled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full shrink-0">
                          <Sparkles className="w-3 h-3" /> Syllabus
                        </span>
                      )}
                    </div>

                    <h4 className="font-black text-slate-900 dark:text-white text-base line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {m.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {m.description || 'Theory notes, worked examples, and tutorial problems.'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2.5 font-medium flex items-center justify-between gap-2">
                      <span>Lecturer: <strong className="text-slate-700 dark:text-slate-300">{m.teacher_name || 'Tuition Lecturer'}</strong></span>
                      {m.file_size ? (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold">
                          {formatFileSize(m.file_size)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <button 
                      onClick={() => setPreviewItem(m)} 
                      className="btn-secondary flex-1 text-xs py-2 flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button 
                      onClick={() => downloadMaterialFile(m)} 
                      className="btn-primary flex-1 text-xs py-2 flex items-center justify-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Material Preview Modal */}
      <Modal
        isOpen={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title="Study Material Handout"
        subtitle={previewItem?.class_name}
        icon={FileText}
        size="md"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/50 dark:from-slate-850 dark:to-slate-800 border border-indigo-100 dark:border-slate-700">
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                {previewItem.class_name || 'Class Handout'}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{previewItem.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">Lecturer: {previewItem.teacher_name || 'Class Teacher'}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Topics Covered</span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                {previewItem.description || 'Comprehensive study pack designed for revision and theory mastery.'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-800 dark:text-white block truncate">{previewItem.file_name || 'lecture_handout.pdf'}</span>
                  {previewItem.file_size ? (
                    <span className="text-[10px] text-slate-400">{formatFileSize(previewItem.file_size)}</span>
                  ) : null}
                </div>
              </div>
              {hasDownloadableAttachment(previewItem) ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openMaterialFile(previewItem)}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open
                  </button>
                  <button
                    onClick={() => downloadMaterialFile(previewItem)}
                    className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">No file attached</span>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
