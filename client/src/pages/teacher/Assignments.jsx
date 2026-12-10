import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge, Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Eye, CheckCircle } from 'lucide-react';

export default function TeacherAssignments() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', instructions: '', maxMarks: 100, deadline: '' });

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) setSelectedClass(cls[0].id);
    });
  }, []);

  const fetchAssignments = async () => {
    if (!selectedClass) return;
    try {
      const res = await api.get(`/assignments/class/${selectedClass}`);
      setAssignments(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load assignments');
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [selectedClass]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments', { ...formData, classId: selectedClass });
      toast.success('Assignment created!');
      setShowModal(false);
      fetchAssignments();
    } catch (err) {
      toast.error('Creation failed');
    }
  };

  const viewSubmissions = async (assign) => {
    setSelectedAssign(assign);
    try {
      const res = await api.get(`/assignments/${assign.id}/submissions`);
      setSubmissions(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load submissions');
    }
  };

  const handleGrade = async (subId, marks, feedback) => {
    try {
      await api.put(`/assignments/submissions/${subId}/grade`, { marksObtained: marks, feedback });
      toast.success('Graded successfully!');
      viewSubmissions(selectedAssign);
    } catch (err) {
      toast.error('Grading failed');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'max_marks', label: 'Max Marks' },
    { key: 'deadline', label: 'Deadline', render: (r) => r.deadline ? new Date(r.deadline).toLocaleString() : 'No limit' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button onClick={() => viewSubmissions(r)} className="btn-secondary text-xs flex items-center gap-1">
          <Eye className="w-3 h-3" /> Submissions
        </button>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Online Assignments</h2>
        <div className="flex gap-3">
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input max-w-xs">
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1">
            <Plus className="w-4 h-4" /> New Assignment
          </button>
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={assignments} />
      </div>

      {/* Submissions Modal */}
      <Modal isOpen={!!selectedAssign} onClose={() => setSelectedAssign(null)} title={`Submissions: ${selectedAssign?.title}`} size="lg">
        {submissions.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No student submissions yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {submissions.map(sub => (
              <div key={sub.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{sub.full_name} ({sub.reg_no})</p>
                  <p className="text-xs text-gray-400">Status: {sub.status} • Marks: {sub.marks_obtained ?? 'Ungraded'}</p>
                </div>
                <button
                  onClick={() => {
                    const m = prompt('Enter marks obtained:');
                    if (m !== null) handleGrade(sub.id, Number(m), 'Good effort');
                  }}
                  className="btn-primary text-xs"
                >
                  Grade
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Assignment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Assignment Title *</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Max Marks</label>
              <input type="number" value={formData.maxMarks} onChange={(e) => setFormData({...formData, maxMarks: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="datetime-local" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Instructions / Questions</label>
            <textarea rows="4" value={formData.instructions} onChange={(e) => setFormData({...formData, instructions: e.target.value})} className="input"></textarea>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
