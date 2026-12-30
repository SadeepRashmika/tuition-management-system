import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { MessageCircle, CheckCircle, Send, Plus } from 'lucide-react';
import { Modal } from '../../components/UI';

export default function StudentQnA() {
  const [enrollments, setEnrollments] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    api.get('/enrollments/my').then(res => {
      const approved = (res.data.data || []).filter(e => e.status === 'approved');
      setEnrollments(approved);
      if (approved.length > 0) setSelectedClass(approved[0].class_id);
    });
  }, []);

  const fetchQnA = async () => {
    if (!selectedClass) return;
    try {
      const res = await api.get(`/qna/class/${selectedClass}`);
      setQuestions(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load class discussion');
    }
  };

  useEffect(() => {
    fetchQnA();
  }, [selectedClass]);

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!selectedClass) {
      toast.error('Join an approved class first to ask questions');
      return;
    }
    try {
      await api.post('/qna', { classId: selectedClass, title: newTitle, body: newBody });
      toast.success('Question posted!');
      setShowModal(false);
      setNewTitle('');
      setNewBody('');
      fetchQnA();
    } catch (err) {
      toast.error('Failed to post question');
    }
  };

  const handleAnswer = async (questionId) => {
    const text = replyText[questionId];
    if (!text?.trim()) return;
    try {
      await api.post(`/qna/${questionId}/answers`, { answer: text });
      toast.success('Reply submitted!');
      setReplyText({ ...replyText, [questionId]: '' });
      fetchQnA();
    } catch (err) {
      toast.error('Failed to submit reply');
    }
  };

  const formatRoleLabel = (role) => {
    if (!role) return 'student';
    return role.replace('_', ' ');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Questions & Discussion</h2>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input w-auto min-w-[200px]">
            {enrollments.map(e => <option key={e.class_id} value={e.class_id}>{e.class_name}</option>)}
          </select>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <Plus className="w-4 h-4" /> Ask Question
          </button>
        </div>

        {enrollments.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {enrollments.map(e => (
              <button
                key={e.class_id}
                type="button"
                onClick={() => setSelectedClass(e.class_id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${String(selectedClass) === String(e.class_id)
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
              >
                {e.class_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Discussions Feed */}
      <div className="space-y-4">
        {enrollments.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center">
            <MessageCircle className="w-11 h-11 text-indigo-400/50 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-slate-800 dark:text-white">Enroll in a class to join discussions</p>
            <p className="text-xs text-slate-400 mt-1">Once your enrollment is approved, you can ask questions directly to your teacher.</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center">
            <MessageCircle className="w-11 h-11 text-indigo-400/50 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-slate-800 dark:text-white">No questions asked yet</p>
            <p className="text-xs text-slate-400 mt-1">Be the first student to start a discussion in this class!</p>
          </div>
        ) : (
          questions.map(q => {
            const qRole = formatRoleLabel(q.author_role);
            return (
            <div key={q.id} className="card space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-base">{q.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{q.body}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                  qRole === 'teacher'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700'
                }`}>
                  By {q.author_name} ({qRole})
                </span>
              </div>

              <div className="pl-4 border-l-2 border-primary-100 dark:border-gray-700 space-y-2">
                {q.answers?.map(a => (
                  <div key={a.id} className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-primary-600">{a.author_name} ({formatRoleLabel(a.author_role)})</p>
                      <p className="text-sm text-gray-700 dark:text-gray-200 mt-0.5">{a.answer}</p>
                    </div>
                    {a.is_best_answer ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-medium shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" /> Best Answer
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Write a helpful reply..."
                  value={replyText[q.id] || ''}
                  onChange={(e) => setReplyText({ ...replyText, [q.id]: e.target.value })}
                  className="input text-xs rounded-2xl"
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Ask a New Question" icon={MessageCircle}>
        <form onSubmit={handleAskQuestion} className="space-y-4">
          <div>
            <label className="label">Question Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input"
              placeholder="e.g. Need clarification on Integration by Parts"
            />
          </div>
          <div>
            <label className="label">Details *</label>
            <textarea
              required
              rows="4"
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className="input"
              placeholder="Explain your doubt or paste the question here..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn-primary text-xs">Post Question</button>
          </div>
        </form>
      </Modal>
    </div>
      );
}
