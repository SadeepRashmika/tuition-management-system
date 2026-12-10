import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { ConfirmDialog } from '../../components/UI';
import toast from 'react-hot-toast';
import {
  Star, Check, X, Trash2, Clock, CheckCircle2, XCircle,
  MessageSquare, User, AlertCircle, ArrowUpRight, RotateCcw
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OwnerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [deleteId, setDeleteId] = useState(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reviews/all');
      setReviews(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/reviews/${id}/approve`);
      toast.success('Review approved! Now live on the public homepage! 🎉');
      fetchReviews();
    } catch (err) {
      toast.error('Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/reviews/${id}/reject`);
      toast.success('Review rejected');
      fetchReviews();
    } catch (err) {
      toast.error('Rejection failed');
    }
  };

  const handleUnpublish = async (id) => {
    try {
      await api.put(`/reviews/${id}/unpublish`);
      toast.success('Review moved back to pending');
      fetchReviews();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/reviews/${deleteId}`);
      toast.success('Review deleted');
      setDeleteId(null);
      fetchReviews();
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const pendingCount = reviews.filter(r => r.status === 'pending').length;
  const approvedCount = reviews.filter(r => r.status === 'approved').length;
  const rejectedCount = reviews.filter(r => r.status === 'rejected').length;

  const filteredReviews = filter === 'all' 
    ? reviews 
    : reviews.filter(r => r.status === filter);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" /> Student Reviews & Testimonials
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Review and approve student feedback before it appears on the public homepage
          </p>
        </div>
        <Link 
          to="/"
          target="_blank"
          className="btn-secondary text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          View Homepage <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Alert banner if there are pending reviews */}
      {pendingCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300 font-semibold">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              You have <b>{pendingCount} new student review{pendingCount > 1 ? 's' : ''}</b> waiting for your approval. Approved reviews will immediately show on the homepage.
            </span>
          </div>
          <button
            onClick={() => setFilter('pending')}
            className="text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
          >
            Review Now →
          </button>
        </div>
      )}

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-500">Total Reviews</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{reviews.length}</p>
        </div>
        <div className="card p-4 border-amber-200/80 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">Pending Approval</p>
            {pendingCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            )}
          </div>
          <p className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">{pendingCount}</p>
        </div>
        <div className="card p-4 border-emerald-200/80 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Live on Homepage</p>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1">{approvedCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-500">Rejected</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{rejectedCount}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { key: 'all', label: `All (${reviews.length})` },
          { key: 'pending', label: `Pending Approval (${pendingCount})`, badge: pendingCount > 0 },
          { key: 'approved', label: `Live / Approved (${approvedCount})` },
          { key: 'rejected', label: `Rejected (${rejectedCount})` }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filter === tab.key
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-indigo-600 mx-auto" />
          <p className="text-xs text-slate-500 mt-3">Loading reviews...</p>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="card text-center py-16">
          <MessageSquare className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2 opacity-50" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            {filter === 'pending' ? 'No pending reviews to approve!' : 'No reviews in this category.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map(r => (
            <div
              key={r.id}
              className={`card p-5 border-l-4 transition-all ${
                r.status === 'approved'
                  ? 'border-l-emerald-500'
                  : r.status === 'pending'
                  ? 'border-l-amber-500 bg-amber-50/15 dark:bg-amber-950/10'
                  : 'border-l-slate-400 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
                    {r.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {r.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {r.grade || 'Student'} • <span className="text-[11px] text-slate-400">{r.created_at || 'Recent'}</span>
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {r.status === 'approved' && (
                    <span className="badge-green text-[10px]">
                      ● Live on Homepage
                    </span>
                  )}
                  {r.status === 'pending' && (
                    <span className="badge-yellow text-[10px] animate-pulse">
                      ● Pending Approval
                    </span>
                  )}
                  {r.status === 'rejected' && (
                    <span className="badge-red text-[10px]">
                      ✕ Rejected
                    </span>
                  )}
                </div>
              </div>

              {/* Stars */}
              <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < r.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'
                    }`}
                  />
                ))}
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1.5">
                  {r.stars}.0
                </span>
              </div>

              {/* Review Text */}
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                "{r.text}"
              </p>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {r.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(r.id)}
                        className="btn-success py-1.5 px-3 text-xs flex items-center gap-1"
                        title="Approve and show on homepage"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve & Publish
                      </button>
                      <button
                        onClick={() => handleReject(r.id)}
                        className="btn-secondary py-1.5 px-2.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-1"
                        title="Reject review"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}

                  {r.status === 'approved' && (
                    <button
                      onClick={() => handleUnpublish(r.id)}
                      className="btn-secondary py-1.5 px-2.5 text-xs text-amber-600 hover:bg-amber-50 flex items-center gap-1"
                      title="Hide from homepage and move back to pending"
                    >
                      <RotateCcw className="w-3 h-3" /> Unpublish
                    </button>
                  )}

                  {r.status === 'rejected' && (
                    <button
                      onClick={() => handleApprove(r.id)}
                      className="btn-success py-1.5 px-3 text-xs flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve Now
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setDeleteId(r.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                  title="Delete review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Review"
        message="Are you sure you want to permanently delete this student review?"
      />
    </div>
  );
}