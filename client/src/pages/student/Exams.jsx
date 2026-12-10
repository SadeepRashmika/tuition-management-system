import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { PenTool, CheckCircle } from 'lucide-react';

export default function StudentExams() {
  const [enrollments, setEnrollments] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [exams, setExams] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get('/enrollments/my').then(res => {
      const approved = (res.data.data || []).filter(e => e.status === 'approved');
      setEnrollments(approved);
      if (approved.length > 0) setSelectedClass(approved[0].class_id);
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

  const handleStartExam = async (exam) => {
    setActiveExam(exam);
    setResult(null);
    try {
      const res = await api.get(`/exams/${exam.id}/questions`);
      setQuestions(res.data.data || []);
      setAnswers({});
    } catch (err) {
      toast.error('Failed to load exam questions');
    }
  };

  const handleSelectOption = (qid, opt) => {
    setAnswers({ ...answers, [qid]: opt });
  };

  const handleSubmitExam = async () => {
    try {
      const res = await api.post(`/exams/${activeExam.id}/submit`, { answers });
      toast.success('Exam submitted!');
      setResult(res.data.result);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Online Examinations</h2>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input max-w-xs">
          {enrollments.map(e => <option key={e.class_id} value={e.class_id}>{e.class_name}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {exams.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">No active examinations available for this class.</div>
        ) : (
          exams.map(e => (
            <div key={e.id} className="card flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-800 dark:text-white">{e.title}</h4>
                <p className="text-xs text-gray-500 mt-1">Duration: {e.duration_minutes} Minutes • Total Marks: {e.total_marks}</p>
              </div>
              <button onClick={() => handleStartExam(e)} className="btn-primary text-xs flex items-center gap-1">
                <PenTool className="w-3.5 h-3.5" /> Take Exam
              </button>
            </div>
          ))
        )}
      </div>

      {/* Exam Modal */}
      <Modal isOpen={!!activeExam} onClose={() => setActiveExam(null)} title={activeExam?.title} size="lg">
        {result ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Exam Completed!</h3>
            <div className="bg-primary-50 dark:bg-gray-700 p-4 rounded-xl inline-block text-left text-sm space-y-1">
              <p>Score: <b className="text-primary-600 font-bold">{result.obtained} / {result.total}</b></p>
              <p>Percentage: <b>{result.percentage}%</b></p>
              <p>Grade: <b className="text-green-600 font-bold">{result.grade}</b></p>
            </div>
            <div>
              <button onClick={() => setActiveExam(null)} className="btn-primary mt-4">Close</button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                <p className="font-semibold text-sm mb-3">{idx + 1}. {q.question}</p>
                <div className="space-y-2">
                  {['a', 'b', 'c', 'd'].map(opt => {
                    const optText = q[`option_${opt}`];
                    if (!optText) return null;
                    const isSelected = answers[q.id] === opt;
                    return (
                      <label
                        key={opt}
                        onClick={() => handleSelectOption(q.id, opt)}
                        className={`flex items-center gap-3 p-2.5 rounded-lg border text-sm cursor-pointer transition ${isSelected ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 font-medium' : 'border-gray-200 dark:border-gray-600'}`}
                      >
                        <span className="w-5 h-5 rounded-full border flex items-center justify-center text-xs uppercase font-bold">{opt}</span>
                        <span>{optText}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setActiveExam(null)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={handleSubmitExam} className="btn-primary">Submit Answers</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
