import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, ListPlus, Eye } from 'lucide-react';

export default function TeacherExams() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [exams, setExams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [questionModal, setQuestionModal] = useState(null);
  const [resultsModal, setResultsModal] = useState(null);
  const [results, setResults] = useState([]);
  
  const [examForm, setExamForm] = useState({ title: '', durationMinutes: 60, totalMarks: 100 });
  const [qForm, setQForm] = useState({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'a', marks: 1 });

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) setSelectedClass(cls[0].id);
    });
  }, []);

  const fetchExams = async () => {
    if (!selectedClass) return;
    try {
      const res = await api.get(`/exams/class/${selectedClass}`);
      setExams(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load exams');
    }
  };

  useEffect(() => {
    fetchExams();
  }, [selectedClass]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', { ...examForm, classId: selectedClass });
      toast.success('Exam created!');
      setShowModal(false);
      fetchExams();
    } catch (err) {
      toast.error('Failed to create exam');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/exams/${questionModal.id}/questions`, { questions: [qForm] });
      toast.success('Question added!');
      setQForm({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'a', marks: 1 });
      setQuestionModal(null);
    } catch (err) {
      toast.error('Failed to add question');
    }
  };

  const viewResults = async (exam) => {
    setResultsModal(exam);
    try {
      const res = await api.get(`/exams/${exam.id}/results`);
      setResults(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load exam results');
    }
  };

  const columns = [
    { key: 'title', label: 'Exam Title' },
    { key: 'duration_minutes', label: 'Duration', render: (r) => `${r.duration_minutes} mins` },
    { key: 'total_marks', label: 'Total Marks' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => setQuestionModal(r)} className="btn-secondary text-xs flex items-center gap-1">
            <ListPlus className="w-3 h-3" /> Add Questions
          </button>
          <button onClick={() => viewResults(r)} className="btn-secondary text-xs flex items-center gap-1">
            <Eye className="w-3 h-3" /> Results
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Online Examinations</h2>
        <div className="flex gap-3">
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input max-w-xs">
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1">
            <Plus className="w-4 h-4" /> Create Exam
          </button>
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={exams} />
      </div>

      {/* Add Question Modal */}
      <Modal isOpen={!!questionModal} onClose={() => setQuestionModal(null)} title={`Add MCQ Question to: ${questionModal?.title}`}>
        <form onSubmit={handleAddQuestion} className="space-y-3">
          <div>
            <label className="label">Question *</label>
            <textarea required rows="2" value={qForm.question} onChange={(e) => setQForm({...qForm, question: e.target.value})} className="input"></textarea>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Option A</label>
              <input type="text" required value={qForm.optionA} onChange={(e) => setQForm({...qForm, optionA: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Option B</label>
              <input type="text" required value={qForm.optionB} onChange={(e) => setQForm({...qForm, optionB: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Option C</label>
              <input type="text" required value={qForm.optionC} onChange={(e) => setQForm({...qForm, optionC: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Option D</label>
              <input type="text" required value={qForm.optionD} onChange={(e) => setQForm({...qForm, optionD: e.target.value})} className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Correct Option</label>
              <select value={qForm.correctAnswer} onChange={(e) => setQForm({...qForm, correctAnswer: e.target.value})} className="input">
                <option value="a">Option A</option>
                <option value="b">Option B</option>
                <option value="c">Option C</option>
                <option value="d">Option D</option>
              </select>
            </div>
            <div>
              <label className="label">Marks</label>
              <input type="number" value={qForm.marks} onChange={(e) => setQForm({...qForm, marks: e.target.value})} className="input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setQuestionModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Add Question</button>
          </div>
        </form>
      </Modal>

      {/* Results Modal */}
      <Modal isOpen={!!resultsModal} onClose={() => setResultsModal(null)} title={`Results: ${resultsModal?.title}`}>
        {results.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No students have taken this exam yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {results.map(r => (
              <div key={r.id} className="py-2 flex items-center justify-between text-sm">
                <span>{r.full_name} ({r.reg_no})</span>
                <span className="font-semibold text-primary-600">{r.obtained_marks} / {r.total_marks} ({r.percentage}%) Grade: {r.grade}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Exam">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div>
            <label className="label">Exam Title *</label>
            <input type="text" required value={examForm.title} onChange={(e) => setExamForm({...examForm, title: e.target.value})} className="input" placeholder="e.g. Monthly Evaluation 1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (Minutes)</label>
              <input type="number" value={examForm.durationMinutes} onChange={(e) => setExamForm({...examForm, durationMinutes: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Total Marks</label>
              <input type="number" value={examForm.totalMarks} onChange={(e) => setExamForm({...examForm, totalMarks: e.target.value})} className="input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Exam</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
