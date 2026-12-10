import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Trash2, Calendar } from 'lucide-react';

export default function TeacherWorkPlans() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [plans, setPlans] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', weekStart: '', weekEnd: '' });

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) setSelectedClass(cls[0].id);
    });
  }, []);

  const fetchPlans = async () => {
    if (!selectedClass) return;
    try {
      const res = await api.get(`/work-plans/class/${selectedClass}`);
      setPlans(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load study plans');
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [selectedClass]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/work-plans', { ...formData, classId: selectedClass });
      toast.success('Study plan created!');
      setShowModal(false);
      setFormData({ title: '', description: '', weekStart: '', weekEnd: '' });
      fetchPlans();
    } catch (err) {
      toast.error('Failed to create plan');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/work-plans/${id}`);
      toast.success('Plan removed');
      fetchPlans();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Weekly Work & Study Plans</h2>
        <div className="flex gap-3">
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input max-w-xs">
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1">
            <Plus className="w-4 h-4" /> Add Plan
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {plans.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">No work plans created for this class yet.</div>
        ) : (
          plans.map(p => (
            <div key={p.id} className="card flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-primary-600" />
                  <span className="text-xs text-gray-400 font-medium">
                    {p.week_start?.split('T')[0]} to {p.week_end?.split('T')[0]}
                  </span>
                </div>
                <h4 className="font-semibold text-gray-800 dark:text-white">{p.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{p.description}</p>
              </div>
              <button onClick={() => handleDelete(p.id)} className="p-1 text-red-500 hover:text-red-700">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Weekly Work Plan">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Plan Title *</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input" placeholder="e.g. Week 1: Thermodynamics theory + questions" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Week Start</label>
              <input type="date" required value={formData.weekStart} onChange={(e) => setFormData({...formData, weekStart: e.target.value})} className="input" />
            </div>
            <div>
              <label className="label">Week End</label>
              <input type="date" required value={formData.weekEnd} onChange={(e) => setFormData({...formData, weekEnd: e.target.value})} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Plan Details / Homework</label>
            <textarea rows="4" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="input"></textarea>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Plan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
