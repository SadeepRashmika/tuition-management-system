import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { MessageCircle, CheckCircle, Send } from 'lucide-react';

export default function TeacherQnA() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [questions, setQuestions] = useState([]);
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) setSelectedClass(cls[0].id);
    });
  }, []);

  const fetchQnA = async () => {
    if (!selectedClass) return;
    try {
      const res = await api.get(`/qna/class/${selectedClass}`);
      setQuestions(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load discussions');
    }
  };

  useEffect(() => {
    fetchQnA();
  }, [selectedClass]);

  const handleAnswer = async (questionId) => {
    const text = replyText[questionId];
    if (!text) return;
    try {
      await api.post(`/qna/${questionId}/answers`, { answer: text });
      toast.success('Answer posted!');
      setReplyText({ ...replyText, [questionId]: '' });
      fetchQnA();
    } catch (err) {
      toast.error('Failed to post reply');
    }
  };

  const markBest = async (answerId) => {
    try {
      await api.put(`/qna/answers/${answerId}/best`);
      toast.success('Marked as verified answer!');
      fetchQnA();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const formatRoleLabel = (role) => {
    if (!role) return 'student';
    return role.replace('_', ' ');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Class Discussions & Q&A</h2>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input w-auto min-w-[200px]">
          {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {questions.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">No questions asked yet for this class.</div>
        ) : (
          questions.map(q => {
            const qRole = formatRoleLabel(q.author_role);
            return (
            <div key={q.id} className="card space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">{q.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{q.body}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                  qRole === 'teacher'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700'
                }`}>
                  Asked by {q.author_name} ({qRole})
                </span>
              </div>

              {/* Answers */}
              <div className="pl-4 border-l-2 border-primary-100 dark:border-gray-700 space-y-2">
                {q.answers?.map(a => (
                  <div key={a.id} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-primary-600">{a.author_name} ({formatRoleLabel(a.author_role)})</p>
                      <p className="text-sm text-gray-700 dark:text-gray-200 mt-0.5">{a.answer}</p>
                    </div>
                    {a.is_best_answer ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> Best Answer
                      </span>
                    ) : (
                      <button onClick={() => markBest(a.id)} className="text-xs text-gray-400 hover:text-green-600">
                        Mark Best
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Reply form */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Type your answer as teacher..."
                  value={replyText[q.id] || ''}
                  onChange={(e) => setReplyText({ ...replyText, [q.id]: e.target.value })}
                  className="input text-xs"
                />
                <button onClick={() => handleAnswer(q.id)} className="btn-primary text-xs flex items-center gap-1 px-3 whitespace-nowrap shrink-0">
                  <Send className="w-3 h-3" /> Reply
                </button>
              </div>
            </div>
          );
          })
        )}
      </div>
    </div>
  );
}
