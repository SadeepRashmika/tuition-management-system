import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import {
  GraduationCap,
  BookOpen,
  Users,
  Award,
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  QrCode,
  Zap,
  BarChart3,
  CheckCircle2,
  Phone,
  Mail,
  Facebook,
  Youtube,
  MessageCircle,
  MessageSquare,
  Plus,
  Send,
  AlertCircle,
  Sun,
  Moon,
  Monitor,
  ShieldCheck
} from 'lucide-react';

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.12 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const { user, theme, updateTheme } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [ads, setAds] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [currentAd, setCurrentAd] = useState(0);
  const [activePreviewTab, setActivePreviewTab] = useState('student');
  const [scrolled, setScrolled] = useState(false);

  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const themeDropdownRef = useRef(null);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    grade: '',
    stars: 5,
    text: ''
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target)) {
        setShowThemeDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    api.get('/classes').then(res => setClasses((res.data.data || []).slice(0, 6))).catch(() => {});
    api.get('/teachers').then(res => setTeachers(res.data.data || [])).catch(() => {});
    api.get('/homepage-ads').then(res => setAds(res.data.data || [])).catch(() => {});
    api.get('/reviews').then(res => setReviews(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentAd(prev => (prev + 1) % ads.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [ads.length]);

  const handleOpenReviewModal = () => {
    setReviewForm({
      name: user?.full_name || '',
      grade: user?.grade || '2026 A/L',
      stars: 5,
      text: ''
    });
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.text.trim()) {
      toast.error('Please enter your review or feedback');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        name: reviewForm.name.trim() || (user?.full_name || 'Student'),
        grade: reviewForm.grade.trim() || 'Tuition Student',
        stars: reviewForm.stars,
        text: reviewForm.text.trim()
      });
      toast.success('Review submitted! It will appear on the homepage once approved by the owner.');
      setShowReviewModal(false);
      setReviewForm({ name: '', grade: '', stars: 5, text: '' });
    } catch {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const features = [
    { icon: QrCode, title: 'Instant QR Entry Cards', desc: 'Students get a unique QR card on registration for 1-second class check-ins.', color: 'emerald' },
    { icon: BookOpen, title: 'Smart Class Batches', desc: 'Manage schedules, hall venues, enrollments, and monthly fees effortlessly.', color: 'teal' },
    { icon: Zap, title: 'Digital Study Handouts', desc: 'Lecturers publish PDF notes & tutes; students download anytime from any device.', color: 'amber' },
    { icon: BarChart3, title: 'Live Revenue & Reports', desc: 'Real-time fee collection ledgers, attendance counts, and printable summaries.', color: 'sky' },
    { icon: Users, title: '5 Role-Based Portals', desc: 'Dedicated interfaces for Super Admin, Owner, Teacher, Card Marker, and Student.', color: 'orange' },
    { icon: ShieldCheck, title: 'Cloud Synced on Firebase', desc: 'Real-time cloud database with secure authentication and dark/light themes.', color: 'rose' }
  ];

  const featureGradients = {
    emerald: 'from-emerald-600 to-teal-600 shadow-emerald-500/20',
    teal: 'from-teal-600 to-cyan-600 shadow-teal-500/20',
    amber: 'from-amber-500 to-orange-600 shadow-amber-500/20',
    sky: 'from-sky-600 to-cyan-600 shadow-sky-500/20',
    orange: 'from-orange-500 to-amber-600 shadow-orange-500/20',
    rose: 'from-rose-600 to-pink-600 shadow-rose-500/20'
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] dark:bg-[#060b0a] text-slate-800 dark:text-slate-100 overflow-x-hidden transition-colors duration-300">
      {/* ───── STICKY GLASS NAVBAR ───── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-lg shadow-emerald-950/5 border-b border-slate-200/80 dark:border-slate-800'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">TuitionPro</span>
              <span className="ml-1.5 px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold rounded-md border border-emerald-200/70 dark:border-emerald-800/60">
                LMS
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">Features</a>
            <a href="#classes" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">Classes</a>
            <a href="#reviews" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">Reviews</a>
            <a href="#contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">Contact</a>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Switcher */}
            <div className="relative" ref={themeDropdownRef}>
              <button
                onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                className="p-2 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition shadow-sm"
                title="Switch Theme"
              >
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-emerald-400" />
                ) : theme === 'light' ? (
                  <Sun className="w-4 h-4 text-amber-500" />
                ) : (
                  <Monitor className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showThemeDropdown && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50">
                  {[
                    ['light', Sun, 'Light'],
                    ['dark', Moon, 'Dark'],
                    ['system', Monitor, 'System']
                  ].map(([val, Icon, label]) => (
                    <button
                      key={val}
                      onClick={() => { updateTheme(val); setShowThemeDropdown(false); }}
                      className={`flex items-center gap-2 w-full px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 ${
                        theme === val ? 'text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/30' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <button
                onClick={() => {
                  const map = { super_admin: '/superadmin', owner: '/owner', teacher: '/teacher', student: '/student', card_marker: '/cardmarker' };
                  navigate(map[user.role] || '/');
                }}
                className="btn-primary text-xs py-2 px-4"
              >
                Open Portal <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-xs py-2 px-3.5 hidden sm:inline-flex">
                  Portal Login
                </Link>
                <Link to="/register" className="btn-primary text-xs py-2 px-4">
                  <Sparkles className="w-3.5 h-3.5" /> Register Free
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ───── HERO SECTION ───── */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 overflow-hidden bg-digital-grid">
        <div className="absolute -top-16 -left-24 w-[480px] h-[480px] bg-emerald-400/20 dark:bg-emerald-500/20 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
        <div className="absolute top-24 -right-24 w-[440px] h-[440px] bg-teal-400/20 dark:bg-teal-500/15 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '1.8s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <FadeIn>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-6 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Smart QR Tuition Management • Sri Lanka
            </div>
          </FadeIn>

          <FadeIn delay={80}>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-slate-950 dark:text-white leading-[1.08] tracking-tight max-w-4xl mx-auto">
              Modern Classes,{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-amber-500 dark:from-emerald-400 dark:via-teal-300 dark:to-amber-400 bg-clip-text text-transparent animate-gradient">
                Effortless Attendance
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={160}>
            <p className="mt-5 text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
              A complete cloud platform built for tuition institutes — auto QR student ID cards, instant class fee tracking, lecture handouts, and dedicated portals for every role.
            </p>
          </FadeIn>

          <FadeIn delay={240}>
            <div className="mt-8 flex items-center justify-center gap-3.5 flex-wrap">
              <Link to="/register" className="btn-primary py-3.5 px-7 text-sm shadow-xl shadow-emerald-600/25">
                <QrCode className="w-4 h-4" /> Register &amp; Get QR Card
              </Link>
              <Link to="/login" className="btn-secondary py-3.5 px-7 text-sm">
                Portal Login <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={320}>
            <div className="mt-8 flex items-center justify-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-400 flex-wrap">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Auto QR Pass</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Firebase Cloud Sync</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 5 Role Portals</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Mobile Friendly</span>
            </div>
          </FadeIn>

          {/* Interactive Role Showcase Card */}
          <FadeIn delay={400}>
            <div className="mt-12 max-w-5xl mx-auto relative">
              <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/25 via-teal-500/20 to-amber-500/20 rounded-[32px] blur-xl opacity-60 pointer-events-none" />
              <div className="relative rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] font-mono font-bold text-slate-400 hidden sm:inline">tuitionpro.cloud</span>
                  </div>

                  <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 self-center sm:self-auto">
                    {[
                      { id: 'student', label: 'Student Portal' },
                      { id: 'teacher', label: 'Teacher Studio' },
                      { id: 'cardmarker', label: 'QR Card Desk' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                          activePreviewTab === tab.id
                            ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/50 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE FIREBASE
                  </div>
                </div>

                {activePreviewTab === 'student' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Digital QR Pass</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Instant ID Card</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Auto-created on registration. Download PNG or print anytime.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/50">
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Lecture Handouts</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">PDF Study Notes</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Download theory notes &amp; past paper tutes for every batch.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Fee &amp; Attendance</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Verified History</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Track every QR check-in and monthly receipt clearly.</p>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'teacher' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/50">
                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">Direct Class Enrollment</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Add Without Request</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Teachers can enroll students directly or scan their QR card.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Class Schedules</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Batch Control</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Update hall venues, fees, weekly plans, and Q&amp;A replies.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">QR Roll Call</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Scan &amp; Mark Present</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Mark attendance and collect monthly fees from one screen.</p>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'cardmarker' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Live Camera &amp; USB</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">1-Second QR Scan</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Works with phone cameras, laptop webcams, or handheld scanners.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Fee Verification</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Paid / Unpaid Alert</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Instantly shows monthly payment status and collects fees on scan.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/50">
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">Audio Feedback</span>
                      <div className="text-lg font-black text-slate-900 dark:text-white mt-2">Gate Ready</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Clear beep confirmation with duplicate-scan protection.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ───── MARQUEE STRIP ───── */}
      <div className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-6">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-6 shrink-0">
              {[
                'Combined Maths', 'A/L Physics', 'Chemistry', 'Biology',
                'ICT & Coding', 'O/L Mathematics', 'English Medium',
                'QR Card Entry', 'Instant PDF Tutes', 'Cloud Synced'
              ].map((item, i) => (
                <span
                  key={`${loopIdx}-${i}`}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 text-xs font-bold text-emerald-800 dark:text-emerald-200 whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───── ADVERTISEMENT CAROUSEL ───── */}
      {ads.length > 0 && (
        <section className="py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <FadeIn>
              <div className="relative overflow-hidden rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 min-h-[240px] sm:min-h-[280px]">
                {ads.map((ad, idx) => {
                  const adGradients = {
                    indigo: 'from-emerald-700 via-teal-700 to-slate-900',
                    emerald: 'from-emerald-600 via-teal-600 to-cyan-700',
                    rose: 'from-rose-600 via-pink-600 to-amber-600',
                    amber: 'from-amber-500 via-orange-500 to-rose-600',
                    sky: 'from-sky-600 via-teal-600 to-emerald-700',
                    slate: 'from-slate-800 via-slate-900 to-emerald-950'
                  };
                  const grad = adGradients[ad.bg_color] || adGradients.emerald;
                  return (
                    <div
                      key={ad.id}
                      className={`absolute inset-0 bg-gradient-to-br ${grad} p-8 sm:p-12 flex flex-col justify-center transition-all duration-700 ease-in-out ${
                        idx === currentAd ? 'opacity-100 translate-x-0 z-10' : idx < currentAd ? 'opacity-0 -translate-x-full z-0' : 'opacity-0 translate-x-full z-0'
                      }`}
                    >
                      <div className="max-w-2xl relative z-10">
                        {ad.badge && (
                          <span className="inline-block px-3.5 py-1 bg-white/20 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold rounded-full mb-3 uppercase tracking-wider">
                            {ad.badge}
                          </span>
                        )}
                        <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight">{ad.title}</h3>
                        <p className="mt-2.5 text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">{ad.description}</p>
                        {ad.cta_text && (
                          <Link
                            to={ad.cta_link || '/register'}
                            className="inline-flex items-center gap-2 mt-5 px-6 py-2.5 bg-white text-slate-900 font-bold text-sm rounded-xl shadow-lg hover:scale-105 transition-all"
                          >
                            {ad.cta_text} <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}

                {ads.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentAd(prev => (prev - 1 + ads.length) % ads.length)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentAd(prev => (prev + 1) % ads.length)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </FadeIn>
          </div>
        </section>
      )}

      {/* ───── FEATURES GRID ───── */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FadeIn>
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 px-3.5 py-1 rounded-full border border-emerald-200/80 dark:border-emerald-800/60">
                Platform Capabilities
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
                Designed for Fast, Paperless Tuition Institutes
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, idx) => (
              <FadeIn key={idx} delay={idx * 60}>
                <div className="group p-7 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 bg-white dark:bg-slate-900/90 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 shadow-sm h-full">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${featureGradients[f.color]} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="mt-4 text-base font-black text-slate-950 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CLASSES SHOWCASE ───── */}
      {classes.length > 0 && (
        <section id="classes" className="py-20 bg-white/60 dark:bg-slate-900/40 border-y border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <FadeIn>
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-3.5 py-1 rounded-full border border-teal-200/80 dark:border-teal-800">
                  Live Course Catalog
                </span>
                <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                  Browse Active Tuition Classes
                </h2>
              </div>
            </FadeIn>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.map((c, idx) => {
                const topGradients = [
                  'from-emerald-500 to-teal-600',
                  'from-teal-500 to-cyan-600',
                  'from-amber-500 to-orange-600',
                  'from-sky-500 to-teal-600'
                ];
                return (
                  <FadeIn key={c.id} delay={idx * 60}>
                    <div className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between h-full">
                      <div className={`h-2 w-full bg-gradient-to-r ${topGradients[idx % topGradients.length]}`} />
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200/60 dark:border-emerald-800/50">
                              {c.class_no}
                            </span>
                            <span className="badge-green text-[10px]">Active</span>
                          </div>

                          <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {c.class_name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5 font-medium">
                            <BookOpen className="w-3.5 h-3.5 text-emerald-500" /> {c.subject || 'Tuition'} • {c.grade || 'All Grades'}
                          </p>

                          {c.teacher_name && (
                            <div className="mt-3 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 font-semibold">
                              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 text-white text-[10px] font-bold flex items-center justify-center">
                                {c.teacher_name.charAt(0)}
                              </span>
                              {c.teacher_name}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div>
                              <span className="text-xl font-black text-slate-900 dark:text-white">
                                Rs. {Number(c.fee || 0).toLocaleString()}
                              </span>
                              <span className="text-[10px] text-slate-400 ml-1 font-semibold">
                                / {c.fee_type === 'per_class' ? 'Class' : 'Month'}
                              </span>
                            </div>
                            <div className="text-right text-[11px] text-slate-500 font-medium">
                              {c.schedule_days && <span className="flex items-center gap-1 justify-end"><Calendar className="w-3 h-3 text-emerald-500" /> {c.schedule_days}</span>}
                              {c.schedule_time && <span className="flex items-center gap-1 justify-end mt-0.5"><Clock className="w-3 h-3 text-teal-500" /> {c.schedule_time}</span>}
                            </div>
                          </div>

                          <Link to="/register" className="mt-4 w-full btn-primary text-xs py-2.5">
                            Enroll Now <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ───── TEACHERS STRIP (LIVE FROM FIRESTORE) ───── */}
      {teachers.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-3.5 py-1 rounded-full border border-amber-200/80 dark:border-amber-800">
                Our Lecturers
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Meet Our Subject Faculty
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {teachers.slice(0, 4).map(t => (
                <div key={t.id} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-lg flex items-center justify-center shrink-0">
                    {t.full_name?.charAt(0) || 'T'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-black text-sm text-slate-900 dark:text-white truncate">{t.full_name}</h4>
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate">{t.subject}</p>
                    {t.qualification && <p className="text-[11px] text-slate-400 truncate">{t.qualification}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───── STUDENT REVIEWS ───── */}
      <section id="reviews" className="py-20 bg-white/60 dark:bg-slate-900/40 border-t border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-3.5 py-1 rounded-full border border-emerald-300/80 dark:border-emerald-800/60">
                  Student Reviews
                </span>
                <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
                  What Our Students Say
                </h2>
              </div>

              <button onClick={handleOpenReviewModal} className="btn-primary text-xs py-2.5 px-5 self-start sm:self-auto">
                <Plus className="w-4 h-4" /> Write a Review
              </button>
            </div>
          </FadeIn>

          {reviews.length === 0 ? (
            <div className="text-center py-12 rounded-3xl bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800">
              <MessageSquare className="w-11 h-11 text-emerald-500/40 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No published reviews yet.</p>
              <button onClick={handleOpenReviewModal} className="btn-primary mt-4 text-xs">
                <Plus className="w-3.5 h-3.5" /> Submit First Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((t, idx) => (
                <FadeIn key={t.id || idx} delay={idx * 80}>
                  <div className="p-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-400 transition-all flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-xl border border-amber-200/60 dark:border-amber-800/40">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < t.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />
                          ))}
                        </div>
                        <span className="badge-green text-[10px]">Verified</span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium italic">
                        &ldquo;{t.text}&rdquo;
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-black text-xs shrink-0">
                        {(t.name || 'S').split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-slate-950 dark:text-white truncate">{t.name}</p>
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate">{t.grade || 'Student'}</p>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───── CTA BANNER ───── */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative p-10 sm:p-14 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-950 rounded-3xl shadow-2xl text-center overflow-hidden border border-emerald-700/40">
            <div className="absolute -top-16 right-0 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 left-0 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Ready to Join With Your Digital QR Card?
              </h2>
              <p className="mt-3 text-sm text-emerald-100/80 max-w-xl mx-auto">
                Register online in seconds, get your QR pass automatically, and access all your tuition classes.
              </p>
              <div className="mt-7 flex items-center justify-center gap-3.5 flex-wrap">
                <Link to="/register" className="btn-primary py-3.5 px-7 text-sm">
                  <Sparkles className="w-4 h-4" /> Register Free Today
                </Link>
                <Link to="/login" className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-bold transition">
                  Sign In to Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer id="contact" className="bg-slate-950 border-t border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-extrabold text-white">TuitionPro</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Modern QR-powered tuition institute management platform for Sri Lankan students and teachers.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#classes" className="hover:text-white transition">Browse Classes</a></li>
                <li><Link to="/register" className="hover:text-white transition">Student Registration</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Portal Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Contact Us</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-emerald-400" /> 071 123 4567</li>
                <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-emerald-400" /> info@tuitionpro.lk</li>
                <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-emerald-400" /> Colombo, Sri Lanka</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Follow Us</h4>
              <div className="flex items-center gap-3">
                {[Facebook, Youtube, MessageCircle].map((Icon, i) => (
                  <a key={i} href="#" className="w-9 h-9 bg-slate-900 hover:bg-emerald-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all border border-slate-800">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} TuitionPro LMS. All rights reserved.</span>
            <span>Built for Sri Lankan Education</span>
          </div>
        </div>
      </footer>

      {/* ───── REVIEW MODAL ───── */}
      <Modal isOpen={showReviewModal} onClose={() => setShowReviewModal(false)} title="Share Your Class Experience">
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="label">Your Rating *</label>
            <div className="flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-max">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setReviewForm({ ...reviewForm, stars: star })}
                  className="p-1 hover:scale-125 transition-transform"
                >
                  <Star className={`w-6 h-6 ${star <= reviewForm.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Your Name *</label>
              <input type="text" required value={reviewForm.name} onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })} className="input" placeholder="e.g. Kasun Fernando" />
            </div>
            <div>
              <label className="label">Grade / Batch *</label>
              <input type="text" required value={reviewForm.grade} onChange={(e) => setReviewForm({ ...reviewForm, grade: e.target.value })} className="input" placeholder="e.g. 2026 A/L" />
            </div>
          </div>
          <div>
            <label className="label">Your Review / Feedback *</label>
            <textarea required rows="4" value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} className="input" placeholder="Share your experience with our classes..." />
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>Your review will appear on the homepage after owner verification.</span>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setShowReviewModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submittingReview} className="btn-primary">
              <Send className="w-3.5 h-3.5" /> {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
