import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

export default function StudentAssignments() {
  const [enrollments, setEnrollments] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [submitModal, setSubmitModal] = useState(null);
  const [textAnswer, setTextAnswer] = useState('');

  useEffect(() => {
    api.get('/enrollments/my').then(res => {
      const approved = (res.data.data || []).filter(e => e.status === 'approved');
      setEnrollments(approved);
      if (approved.length > 0) setSelectedClass(approved[0].class_id);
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
      await api.post(`/assignments/${submitModal.id}/submit`, { textAnswer });
      toast.success('Assignment submitted successfully!');
      setSubmitModal(null);
      setTextAnswer('');
      fetchAssignments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Online Assignments</h2>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input max-w-xs">
          {enrollments.map(e => <option key={e.class_id} value={e.class_id}>{e.class_name}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {assignments.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">No active assignments for this class.</div>
        ) : (
          assignments.map(a => (
            <div key={a.id} className="card flex items-start justify-between">
              <div>
                <h4 className="font-semibold text-gray-800 dark:text-white">{a.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{a.instructions}</p>
                <div className="text-xs text-gray-400 mt-2">
                  <span>Max Marks: {a.max_marks}</span> • <span>Deadline: {a.deadline ? new Date(a.deadline).toLocaleDateString() : 'Open'}</span>
                </div>
              </div>
              <button onClick={() => setSubmitModal(a)} className="btn-primary text-xs flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" /> Submit Work
              </button>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={!!submitModal} onClose={() => setSubmitModal(null)} title={`Submit: ${submitModal?.title}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Your Answer / Link to Work</label>
            <textarea required rows="4" value={textAnswer} onChange={(e) => setTextAnswer(e.target.value)} className="input" placeholder="Enter answers or paste file/Google Drive URL"></textarea>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSubmitModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Submit</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
