import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Download, FileText, BookOpen, CheckCircle, Lock, Eye, Sparkles, FolderDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal, PageHeader, LoadingSpinner } from '../../components/UI';

export default function StudentMaterials() {
  const [allClasses, setAllClasses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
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
      let res;
      if (selectedClass === 'all') {
        res = await api.get('/materials');
      } else {
        res = await api.get(`/materials/class/${selectedClass}`);
      }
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
    .map(e => Number(e.class_id));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Lecture Notes & Handouts"
        subtitle="Download official lesson materials, theory summaries, and exam problem worksheets."
        icon={FolderDown}
        badge={`${materials.length} Documents Available`}
        actions={
          <div className="flex items-center gap-2">
            <select 
              value={selectedClass} 
              onChange={(e) => setSelectedClass(e.target.value)} 
              className="input text-xs py-2 w-full sm:w-64 font-medium rounded-xl"
            >
              <option value="all">All Tuition Classes (Overview)</option>
              {allClasses.map(c => {
                const isEnrolled = enrolledClassIds.includes(Number(c.id));
                return (
                  <option key={c.id} value={c.id}>
                    {isEnrolled ? '✅ Enrolled: ' : '👁️ Preview: '} {c.class_name}
                  </option>
                );
              })}
            </select>
          </div>
        }
      />

      {/* Materials Grid */}
      {loading ? (
        <LoadingSpinner text="Fetching lecture notes and PDF downloads..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {materials.length === 0 ? (
            <div className="card text-center py-14 text-slate-400 col-span-full">
              <FileText className="w-12 h-12 mx-auto mb-2.5 opacity-30 text-indigo-400" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No notes found under this selection.</p>
              <p className="text-xs text-slate-400 mt-1">Select another class or check back after the next scheduled lecture.</p>
            </div>
          ) : (
            materials.map(m => {
              const isEnrolled = enrolledClassIds.includes(Number(m.class_id));
              return (
                <div 
                  key={m.id} 
                  className="card card-hover flex flex-col justify-between border border-slate-200/90 dark:border-slate-800 relative overflow-hidden group"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-violet-500 absolute top-0 left-0" />
                  
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg border border-indigo-200/60 dark:border-indigo-900/50">
                        {m.class_name || 'Tuition Class'}
                      </span>
                      {isEnrolled ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle className="w-3 h-3 text-emerald-500" /> Enrolled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                          <Sparkles className="w-3 h-3 text-amber-500" /> Syllabus
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-base mt-1 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {m.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {m.description || 'Full theory syllabus, worked examples, and tutorial exercises.'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-2.5 font-medium flex items-center gap-1">
                      <span>Instructor:</span> <strong className="text-slate-700 dark:text-slate-300">{m.teacher_name || 'Tuition Lecturer'}</strong>
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <button 
                      onClick={() => setPreviewItem(m)} 
                      className="btn-secondary flex-1 text-xs py-2 flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button 
                      onClick={() => toast.success(`Downloading ${m.file_name || 'handout.pdf'}...`)} 
                      className="btn-primary flex-1 text-xs py-2 flex items-center justify-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              );
            })
          )}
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
              <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Topics & Syllabus Covered</span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                {previewItem.description || 'Comprehensive study pack designed for examination revision and theory mastery.'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-white">{previewItem.file_name || 'lecture_handout.pdf'}</span>
              </div>
              <button 
                onClick={() => toast.success(`Downloading ${previewItem.file_name || 'handout.pdf'}...`)} 
                className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setPreviewItem(null)} className="btn-secondary text-xs">Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
