import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Modal } from '../../components/UI';
import toast from 'react-hot-toast';
import {
  GraduationCap, BookOpen, Users, Award, Star, ArrowRight, Play,
  ChevronLeft, ChevronRight, Calendar, MapPin, Clock, Sparkles,
  Shield, Zap, BarChart3, Heart, CheckCircle2, ExternalLink,
  Phone, Mail, Facebook, Youtube, MessageCircle, MessageSquare, Plus, Send, AlertCircle,
  Sun, Moon, Monitor
} from 'lucide-react';

// Animated counter hook
function useCounter(end, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const step = end / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return [count, ref];
}

// Fade-in on scroll component
function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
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
  const [currentAd, setCurrentAd] = useState(0);
  const [activePreviewTab, setActivePreviewTab] = useState('student'); // 'student' | 'teacher' | 'owner'
  const [teachers, setTeachers] = useState([]);
  const [scrolled, setScrolled] = useState(false);

  // Theme Dropdown State
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const themeDropdownRef = useRef(null);

  // Student Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    grade: '',
    stars: 5,
    text: ''
  });

  const [studentsCount, studentsRef] = useCounter(500, 2200);
  const [classesCount, classesRef] = useCounter(45, 1800);
  const [teachersCount, teachersRef] = useCounter(28, 1600);
  const [passRate, passRateRef] = useCounter(96, 2500);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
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

  const fetchPublicData = () => {
    api.get('/classes').then(res => setClasses((res.data.data || []).slice(0, 6))).catch(() => { });
    api.get('/teachers').then(res => setTeachers(res.data.data || [])).catch(() => { });
    api.get('/homepage-ads').then(res => setAds(res.data.data || [])).catch(() => { });
    // Only approved reviews show on homepage!
    api.get('/reviews').then(res => setReviews(res.data.data || [])).catch(() => { });
  };

  useEffect(() => {
    fetchPublicData();
  }, []);

  const handleOpenReviewModal = () => {
    setReviewForm({
      name: user?.full_name || '',
      grade: user?.grade || '2025 A/L',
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
        grade: reviewForm.grade.trim() || 'A/L Student',
        stars: reviewForm.stars,
        text: reviewForm.text.trim()
      });
      toast.success(
        'Review submitted successfully! It will appear on the homepage once approved by the institute owner. 🎉',
        { duration: 5500 }
      );
      setShowReviewModal(false);
      setReviewForm({ name: '', grade: '', stars: 5, text: '' });
    } catch (err) {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Auto-rotate ads carousel
  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentAd(prev => (prev + 1) % ads.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [ads.length]);

  const features = [
    { icon: BookOpen, title: 'Smart Classes', desc: 'Manage all tuition classes with live enrollment, schedules, and fee tracking.', color: 'indigo' },
    { icon: Shield, title: 'Attendance System', desc: 'Real-time card marking attendance system with daily/monthly reports.', color: 'emerald' },
    { icon: Zap, title: 'Instant Materials', desc: 'Teachers upload notes & tutes; students get instant notifications & downloads.', color: 'amber' },
    { icon: BarChart3, title: 'Analytics & Reports', desc: 'Comprehensive analytics dashboard for income, attendance, and performance.', color: 'violet' },
    { icon: Users, title: 'Multi-Role Access', desc: '5 role-based portals: Super Admin, Owner, Teacher, Card Marker, Student.', color: 'rose' },
    { icon: Heart, title: 'Free & Modern', desc: '100% free-tier Firebase hosting, SaaS UI with dark/light themes.', color: 'sky' }
  ];

  const colorMap = {
    indigo: 'from-indigo-500 to-indigo-700 shadow-indigo-500/20',
    emerald: 'from-emerald-500 to-emerald-700 shadow-emerald-500/20',
    amber: 'from-amber-500 to-amber-700 shadow-amber-500/20',
    violet: 'from-violet-500 to-violet-700 shadow-violet-500/20',
    rose: 'from-rose-500 to-rose-700 shadow-rose-500/20',
    sky: 'from-sky-500 to-sky-700 shadow-sky-500/20'
  };

  const bgColorMap = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/30',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/30',
    amber: 'bg-amber-50 dark:bg-amber-950/30',
    violet: 'bg-violet-50 dark:bg-violet-950/30',
    rose: 'bg-rose-50 dark:bg-rose-950/30',
    sky: 'bg-sky-50 dark:bg-sky-950/30'
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-x-hidden transition-colors duration-300">
      {/* ───── STICKY NAVBAR ───── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl shadow-lg shadow-indigo-500/5 dark:shadow-slate-900/60 border-b border-slate-200/80 dark:border-slate-800' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">TuitionPro</span>
              <span className="ml-1 px-1.5 py-0.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[10px] font-black rounded-md align-top shadow-sm">LMS</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Features</a>
            <a href="#classes" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Classes</a>
            <a href="#stats" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">About</a>
            <a href="#contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Contact</a>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Theme Switcher Button */}
            <div className="relative" ref={themeDropdownRef}>
              <button
                onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                className="p-2 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition shadow-sm"
                title={`Current Theme: ${theme.toUpperCase()} - Click to switch`}
              >
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-indigo-400" />
                ) : theme === 'light' ? (
                  <Sun className="w-4 h-4 text-amber-500" />
                ) : (
                  <Monitor className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showThemeDropdown && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  {[
                    ['light', Sun, 'Light'],
                    ['dark', Moon, 'Dark'],
                    ['system', Monitor, 'System']
                  ].map(([val, Icon, label]) => (
                    <button
                      key={val}
                      onClick={() => {
                        updateTheme(val);
                        setShowThemeDropdown(false);
                      }}
                      className={`flex items-center gap-2 w-full px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 ${theme === val
                        ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/30'
                        : 'text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <button onClick={() => {
                const map = { super_admin: '/superadmin', owner: '/owner', teacher: '/teacher', student: '/student', card_marker: '/cardmarker' };
                navigate(map[user.role] || '/');
              }} className="btn-primary text-xs py-2 px-4 shadow-md shadow-indigo-600/25">
                Go to Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-xs py-2 px-3.5 hidden sm:inline-flex">Sign In</Link>
                <Link to="/register" className="btn-primary text-xs py-2 px-4 shadow-md shadow-indigo-600/25">
                  <Sparkles className="w-3.5 h-3.5" /> Register Free
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ───── HERO SECTION (DYNAMIC DIGITAL) ───── */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 overflow-hidden bg-digital-grid">
        {/* Animated Glowing Aurora Orbs - Enhanced for Light Mode Luminous Feel */}
        <div className="absolute top-10 -left-20 w-[550px] h-[550px] bg-gradient-to-r from-indigo-400/25 via-violet-300/25 to-pink-300/20 dark:from-indigo-500/25 dark:to-violet-500/20 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
        <div className="absolute bottom-10 -right-20 w-[500px] h-[500px] bg-gradient-to-l from-cyan-400/25 via-sky-300/25 to-indigo-300/25 dark:from-cyan-500/20 dark:to-indigo-500/20 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '1.8s' }} />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-br from-violet-400/15 via-fuchsia-300/15 to-indigo-300/15 dark:from-violet-500/10 dark:to-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <FadeIn>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/95 dark:bg-slate-900/80 backdrop-blur-md border border-indigo-200/90 dark:border-indigo-800/60 rounded-full text-xs font-black text-indigo-700 dark:text-indigo-300 mb-6 shadow-md shadow-indigo-500/10">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>NEXT-GEN DIGITAL TUITION LMS • SRI LANKA</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-slate-950 dark:text-white leading-[1.1] tracking-tight max-w-4xl mx-auto">
              The Future of{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-cyan-600 dark:from-indigo-400 dark:via-fuchsia-400 dark:to-cyan-400 bg-clip-text text-transparent animate-gradient">
                Digital Tuition
              </span>
              {' '}Starts Here
            </h1>
          </FadeIn>

          <FadeIn delay={200}>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
              A hyper-modern cloud platform to power your tuition institute —
              live attendance, instant study materials, digital payments, and real-time analytics in one sleek interface.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="mt-8 flex items-center justify-center gap-3.5 flex-wrap">
              <Link to="/register" className="btn-primary py-3.5 px-8 text-sm shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/40">
                <Sparkles className="w-4 h-4" /> Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary py-3.5 px-8 text-sm bg-white hover:bg-slate-50 text-slate-800 dark:text-slate-200 border-slate-300/80 dark:border-slate-700 shadow-md shadow-slate-200/50 dark:shadow-none group">
                <Play className="w-4 h-4 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform" /> Launch Live Demo
              </Link>
            </div>
          </FadeIn>

          {/* Trust badges */}
          <FadeIn delay={400}>
            <div className="mt-8 flex items-center justify-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-400 flex-wrap">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100% Cloud Powered</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant Notifications</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 5 Role Portals</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Dark & Light Modes</span>
            </div>
          </FadeIn>

          {/* Floating Interactive Digital Console Preview with Live Role Tabs */}
          <FadeIn delay={500}>
            <div className="mt-14 max-w-5xl mx-auto relative">
              {/* Floating 3D-style Glassmorphic Badges */}
              <div className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-emerald-200 dark:border-emerald-800/60 shadow-xl shadow-emerald-500/15 absolute -left-8 top-12 z-20 animate-float">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-black text-slate-900 dark:text-white">+128 Enrolled</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">This Week</p>
                </div>
              </div>

              <div className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-amber-200 dark:border-amber-800/60 shadow-xl shadow-amber-500/15 absolute -right-8 bottom-14 z-20 animate-float-delayed">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/30">
                  <Star className="w-4 h-4 fill-white" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-black text-slate-900 dark:text-white">4.9 / 5.0 Rating</p>
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Verified Students</p>
                </div>
              </div>

              <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500/30 via-violet-500/25 to-cyan-500/30 rounded-[32px] blur-xl opacity-60 dark:opacity-40 animate-gradient pointer-events-none" />
              <div className="relative rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-[0_25px_70px_-15px_rgba(79,70,229,0.18)] dark:shadow-2xl p-4 sm:p-6 overflow-hidden">
                {/* Mock Console Top Bar + Interactive Role Tabs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">tuitionpro.cloud/live-portal</span>
                  </div>

                  {/* Interactive Tab Switcher */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 self-center sm:self-auto">
                    {[
                      { id: 'student', label: '🎓 Student View' },
                      { id: 'teacher', label: '👨‍🏫 Teacher Studio' },
                      { id: 'owner', label: '🏛️ Owner Analytics' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${activePreviewTab === tab.id
                          ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/50 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    CLOUD SYNCED
                  </div>
                </div>

                {/* Dynamic Preview Content Based on Active Tab */}
                {activePreviewTab === 'student' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-in fade-in duration-300">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-800/50 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">My Attendance</span>
                        <Shield className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white">98.4%</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">24/25 Classes Attended</p>
                      <div className="mt-3 h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full w-[96%] bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50/90 to-white dark:from-violet-950/40 dark:to-slate-900 border border-violet-100 dark:border-violet-800/50 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Latest Tute & PDF</span>
                        <Zap className="w-4 h-4 text-violet-500" />
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white truncate">Integration Part 01.pdf</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Uploaded by Nimal Perera • 2m ago</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[10px] font-bold shadow-sm">Download PDF</span>
                        <span className="px-2 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">New!</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-100 dark:border-emerald-800/50 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Exam Performance</span>
                        <Award className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div className="text-2xl font-black text-slate-900 dark:text-white">92 / 100</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Rank #3 in Combined Maths</p>
                      <div className="mt-3 flex items-end gap-1.5 h-6">
                        {[55, 68, 74, 82, 79, 90, 96].map((h, i) => (
                          <div key={i} className="flex-1 bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-sm" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'teacher' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-in fade-in duration-300">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50/90 to-white dark:from-sky-950/40 dark:to-slate-900 border border-sky-100 dark:border-sky-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">Enrollment Queue</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">3 Pending</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">1-Click Approve or Reject</p>
                      <div className="mt-3 flex gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold">✓ Approve All</span>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">Review</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Active Classes</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">4 Batches</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">2025/2026 A/L Theory & Revision</p>
                      <div className="mt-3 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">Edit Schedule & Fees →</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 to-white dark:from-amber-950/40 dark:to-slate-900 border border-amber-100 dark:border-amber-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Q&A Discussions</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">12 Answered</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Direct Student Doubt Solving</p>
                      <div className="mt-3 text-[11px] font-bold text-amber-600 dark:text-amber-400">Open Discussion Board →</div>
                    </div>
                  </div>
                )}

                {activePreviewTab === 'owner' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left animate-in fade-in duration-300">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-100 dark:border-emerald-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Monthly Revenue</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">Rs. 485,000</div>
                      <p className="text-[11px] text-emerald-600 font-bold mt-0.5">↑ +24.8% vs Last Month</p>
                      <div className="mt-3 flex items-end gap-1 h-5">
                        {[35, 50, 48, 70, 82, 90, 100].map((h, i) => (
                          <div key={i} className="flex-1 bg-emerald-500 rounded-t-sm" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50/90 to-white dark:from-rose-950/40 dark:to-slate-900 border border-rose-100 dark:border-rose-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Homepage Ads</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">3 Live Banners</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Auto-rotating Hero Carousel</p>
                      <div className="mt-3 text-[11px] font-bold text-rose-600 dark:text-rose-400">Manage Promotions →</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50/90 to-white dark:from-violet-950/40 dark:to-slate-900 border border-violet-100 dark:border-violet-800/50 shadow-sm">
                      <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Review Moderation</span>
                      <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">100% Verified</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Approve student comments</p>
                      <div className="mt-3 text-[11px] font-bold text-violet-600 dark:text-violet-400">Check Pending Reviews →</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ───── INFINITE DIGITAL MARQUEE STRIP ───── */}
      <div className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-6">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-6 shrink-0">
              {[
                '⚡ Combined Maths', '🔬 A/L Physics', '🧪 Chemistry', '🧬 Biology',
                '💻 ICT & Coding', '📘 O/L Mathematics', '🇬🇧 English Medium',
                '📱 Smart Attendance', '📄 Instant PDF Tutes', '🎟️ Instant QR Cards'
              ].map((item, i) => (
                <span
                  key={`${loopIdx}-${i}`}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap shadow-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───── ADVERTISEMENT / PROMOTION BANNER CAROUSEL ───── */}
      {ads.length > 0 && (
        <section className="py-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <FadeIn>
              <div className="relative overflow-hidden rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800/60 min-h-[240px] sm:min-h-[290px]">
                {/* Slides */}
                {ads.map((ad, idx) => {
                  const adGradients = {
                    indigo: 'from-indigo-600 via-violet-600 to-purple-700',
                    emerald: 'from-emerald-600 via-teal-600 to-cyan-700',
                    rose: 'from-rose-600 via-pink-600 to-fuchsia-700',
                    amber: 'from-amber-500 via-orange-500 to-red-600',
                    sky: 'from-sky-500 via-blue-600 to-indigo-700',
                    slate: 'from-slate-800 via-slate-900 to-slate-950'
                  };
                  const grad = adGradients[ad.bg_color] || adGradients.indigo;
                  return (
                    <div
                      key={ad.id}
                      className={`absolute inset-0 bg-gradient-to-br ${grad} p-8 sm:p-12 flex flex-col justify-center transition-all duration-700 ease-in-out ${idx === currentAd ? 'opacity-100 translate-x-0 z-10' : idx < currentAd ? 'opacity-0 -translate-x-full z-0' : 'opacity-0 translate-x-full z-0'}`}
                    >
                      <div className="max-w-2xl relative z-10">
                        {ad.badge && (
                          <span className="inline-block px-3.5 py-1 bg-white/20 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold rounded-full mb-3 uppercase tracking-wider shadow-sm">
                            {ad.badge}
                          </span>
                        )}
                        <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-sm">
                          {ad.title}
                        </h3>
                        <p className="mt-2.5 text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                          {ad.description}
                        </p>
                        {ad.cta_text && (
                          <Link
                            to={ad.cta_link || '/register'}
                            className="inline-flex items-center gap-2 mt-5 px-6 py-2.5 bg-white text-slate-900 font-bold text-sm rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                          >
                            {ad.cta_text} <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>

                      {/* Decorative glowing digital orbs */}
                      <div className="absolute top-4 right-8 w-44 h-44 bg-white/10 rounded-full blur-2xl animate-pulse-glow pointer-events-none" />
                      <div className="absolute bottom-2 right-24 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    </div>
                  );
                })}

                {/* Carousel Navigation */}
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

                    {/* Dots */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                      {ads.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentAd(idx)}
                          className={`h-2 rounded-full transition-all duration-300 ${idx === currentAd ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </FadeIn>
          </div>
        </section>
      )}

      {/* ───── FEATURES GRID ───── */}
      <section id="features" className="py-20 bg-gradient-to-b from-slate-50/80 via-indigo-50/30 to-white dark:from-slate-900/50 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FadeIn>
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-100/90 dark:bg-indigo-950/60 px-3.5 py-1 rounded-full border border-indigo-200/80 dark:border-indigo-800/60 shadow-sm">
                Platform Features
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
                Everything You Need to Run a Modern Tuition Center
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto font-medium">
                Built for Sri Lankan tuition institutes with love — covering every workflow from registration to reporting.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, idx) => (
              <FadeIn key={idx} delay={idx * 80}>
                <div className={`group p-7 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 transition-all duration-300 cursor-default relative overflow-hidden shadow-sm`}>
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colorMap[f.color]} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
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
        <section id="classes" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <FadeIn>
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/50 px-3 py-1 rounded-full">
                  Available Classes
                </span>
                <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                  Browse Our Tuition Classes
                </h2>
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
                  Explore our expert-led courses designed to help students excel in their A/L and O/L examinations.
                </p>
              </div>
            </FadeIn>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {classes.map((c, idx) => {
                const topGradients = [
                  'from-indigo-500 to-violet-600',
                  'from-emerald-500 to-teal-600',
                  'from-sky-500 to-blue-600',
                  'from-rose-500 to-pink-600',
                  'from-amber-500 to-orange-600',
                  'from-violet-500 to-fuchsia-600'
                ];
                const barGrad = topGradients[idx % topGradients.length];
                return (
                  <FadeIn key={c.id} delay={idx * 80}>
                    <div className="group relative overflow-hidden rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full">
                      {/* Top Gradient Accent Strip */}
                      <div className={`h-2 w-full bg-gradient-to-r ${barGrad}`} />
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          {/* Top badge */}
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                              {c.class_no}
                            </span>
                            <span className="badge-green text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Enrolling Live
                            </span>
                          </div>

                          <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {c.class_name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5 font-medium">
                            <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> {c.subject || 'Tuition'} • <span className="text-slate-700 dark:text-slate-300 font-semibold">{c.grade || 'All Grades'}</span>
                          </p>

                          {c.teacher_name && (
                            <div className="mt-3 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100/80 dark:bg-slate-800/80 text-xs text-slate-600 dark:text-slate-300 font-medium">
                              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white text-[10px] font-bold flex items-center justify-center">
                                {c.teacher_name.charAt(0)}
                              </span>
                              {c.teacher_name}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div>
                              <span className="text-xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                                Rs. {Number(c.fee || 0).toLocaleString()}
                              </span>
                              <span className="text-[10px] text-slate-400 ml-1 font-semibold">/ {c.fee_type === 'per_class' ? 'Class' : 'Month'}</span>
                            </div>
                            <div className="text-right text-[11px] text-slate-500 font-medium">
                              {c.schedule_days && <span className="flex items-center gap-1 justify-end"><Calendar className="w-3 h-3 text-indigo-500" /> {c.schedule_days}</span>}
                              {c.schedule_time && <span className="flex items-center gap-1 justify-end mt-0.5"><Clock className="w-3 h-3 text-violet-500" /> {c.schedule_time}</span>}
                            </div>
                          </div>

                          <div>
                            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                              <div>
                                <span className="text-xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                                  Rs. {Number(c.fee || 0).toLocaleString()}
                                </span>
                                <span className="text-[10px] text-slate-400 ml-1 font-semibold">{c.fee_type === 'per_class' ? 'per Day' : '/ Month'}</span>
                              </div>
                              <div className="text-right text-[11px] text-slate-500 font-medium">
                                {c.schedule_days && <span className="flex items-center gap-1 justify-end"><Calendar className="w-3 h-3 text-indigo-500" /> {c.schedule_days}</span>}
                                {c.schedule_time && <span className="flex items-center gap-1 justify-end mt-0.5"><Clock className="w-3 h-3 text-violet-500" /> {c.schedule_time}</span>}
                              </div>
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

            {/* ───── STATS COUNTER SECTION ───── */}
            <section id="stats" className="py-20 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl" />
                <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-white rounded-full blur-3xl" />
              </div>

              <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
                <FadeIn>
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
                    Trusted by Hundreds of Students & Teachers
                  </h2>
                  <p className="text-sm text-white/70 max-w-lg mx-auto mb-12">
                    Join our growing community of learners achieving their dreams through quality tuition education.
                  </p>
                </FadeIn>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Active Students', value: studentsCount, suffix: '+', ref: studentsRef, icon: Users },
                    { label: 'Tuition Classes', value: classesCount, suffix: '+', ref: classesRef, icon: BookOpen },
                    { label: 'Expert Teachers', value: teachersCount, suffix: '+', ref: teachersRef, icon: Award },
                    { label: 'Pass Rate', value: passRate, suffix: '%', ref: passRateRef, icon: Star }
                  ].map((s, idx) => (
                    <FadeIn key={idx} delay={idx * 100}>
                      <div ref={s.ref} className="p-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl hover:bg-white/15 transition-colors">
                        <s.icon className="w-7 h-7 text-white/80 mx-auto mb-3" />
                        <div className="text-3xl sm:text-4xl font-black text-white">
                          {s.value.toLocaleString()}{s.suffix}
                        </div>
                        <div className="text-xs text-white/70 font-medium mt-1">{s.label}</div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </div>
            </section>

            {/* ───── TESTIMONIALS / STUDENT REVIEWS ───── */}
            <section className="py-24 bg-gradient-to-b from-white via-indigo-50/40 to-slate-50/80 dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950 relative overflow-hidden">
              {/* Soft atmospheric ambient mesh orbs in light mode */}
              <div className="absolute top-1/2 left-10 -translate-y-1/2 w-96 h-96 bg-indigo-400/15 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute top-1/2 right-10 -translate-y-1/2 w-96 h-96 bg-violet-400/15 dark:bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
                <FadeIn>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-14 gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-3.5 py-1 rounded-full border border-emerald-300/80 dark:border-emerald-800/60 shadow-sm">
                        Student Reviews
                      </span>
                      <h2 className="mt-4 text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
                        What Our Students Say
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                        Real feedback and exam success stories from our tuition students
                      </p>
                    </div>

                    {/* Write a Review Button */}
                    <button
                      onClick={handleOpenReviewModal}
                      className="btn-primary text-xs py-2.5 px-5 inline-flex items-center gap-2 self-start sm:self-auto shadow-lg shadow-indigo-600/25 hover:scale-105 transition-all"
                    >
                      <Plus className="w-4 h-4" /> Write a Review
                    </button>
                  </div>
                </FadeIn>

                {reviews.length === 0 ? (
                  <div className="text-center py-14 card border-dashed">
                    <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-2.5 opacity-60" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No published reviews yet.</p>
                    <p className="text-xs text-slate-500 mt-1">Be the first student to share your feedback about our tuition classes!</p>
                    <button onClick={handleOpenReviewModal} className="btn-primary mt-4 text-xs">
                      <Plus className="w-3.5 h-3.5" /> Submit First Review
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {reviews.map((t, idx) => (
                      <FadeIn key={t.id || idx} delay={idx * 100}>
                        <div className="card card-hover relative overflow-hidden p-7 bg-white dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-[0_12px_40px_-15px_rgba(79,70,229,0.1)] hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-400 dark:hover:border-indigo-600 flex flex-col justify-between h-full group hover:-translate-y-1.5 transition-all duration-300">
                          {/* Top corner gradient aura */}
                          <div className="absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

                          <div>
                            {/* Header: Stars & Verified Badge */}
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-xl border border-amber-200/60 dark:border-amber-800/40">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${i < t.stars
                                      ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
                                      : 'text-slate-200 dark:text-slate-800'
                                      }`}
                                  />
                                ))}
                              </div>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-300/80 dark:border-emerald-800/60 shadow-sm">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Verified Student
                              </span>
                            </div>

                            {/* Review Text */}
                            <div className="relative my-2">
                              <span className="text-2xl font-serif text-indigo-400 dark:text-indigo-500 mr-1 select-none">“</span>
                              <p className="inline text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-semibold italic">
                                {t.text}
                              </p>
                              <span className="text-2xl font-serif text-indigo-400 dark:text-indigo-500 ml-1 select-none">”</span>
                            </div>
                          </div>

                          {/* Author details */}
                          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-600/30 ring-2 ring-white dark:ring-slate-800 flex-shrink-0">
                              {(t.name || 'S').split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-black text-slate-950 dark:text-white truncate">{t.name}</p>
                              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate">{t.grade || 'Tuition Student'}</p>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* ───── CTA SECTION ───── */}
            <section className="py-24 relative overflow-hidden">
              <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <FadeIn>
                  <div className="relative p-10 sm:p-14 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 dark:from-slate-900 dark:to-slate-950 rounded-3xl shadow-2xl text-center overflow-hidden border border-indigo-800/40">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-white/10 text-indigo-200 border border-white/15 mb-4 backdrop-blur-sm">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Start Elevating Your Scores
                      </span>
                      <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                        Ready to Start Your Learning Journey?
                      </h2>
                      <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
                        Join thousands of Sri Lankan students who are excelling in their A/L & O/L exams with expert faculty and instant digital study materials.
                      </p>
                      <div className="mt-8 flex items-center justify-center gap-3.5 flex-wrap">
                        <Link to="/register" className="btn-primary py-3.5 px-8 text-sm shadow-xl shadow-indigo-500/40 hover:shadow-indigo-500/60 font-bold">
                          <Sparkles className="w-4 h-4" /> Register Free Today
                        </Link>
                        <Link to="/login" className="btn-secondary py-3.5 px-8 text-sm bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm">
                          Already Enrolled? Sign In <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              </div>
            </section>

            {/* ───── FOOTER ───── */}
            <footer id="contact" className="bg-slate-900 dark:bg-slate-950 border-t border-slate-800 py-14">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                  {/* Brand */}
                  <div>
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-lg font-extrabold text-white">TuitionPro</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Sri Lanka's premier online tuition management platform. Connecting students with the best teachers for A/L & O/L success.
                    </p>
                  </div>

                  {/* Quick Links */}
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3">Quick Links</h4>
                    <ul className="space-y-2 text-xs text-slate-400">
                      <li><a href="#features" className="hover:text-white transition">Features</a></li>
                      <li><a href="#classes" className="hover:text-white transition">Browse Classes</a></li>
                      <li><Link to="/register" className="hover:text-white transition">Student Registration</Link></li>
                      <li><Link to="/login" className="hover:text-white transition">Portal Login</Link></li>
                    </ul>
                  </div>

                  {/* Contact Info */}
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3">Contact Us</h4>
                    <ul className="space-y-2.5 text-xs text-slate-400">
                      <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-indigo-400" /> 071 123 4567</li>
                      <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-indigo-400" /> info@tuitionpro.lk</li>
                      <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-indigo-400" /> Colombo, Sri Lanka</li>
                    </ul>
                  </div>

                  {/* Social */}
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3">Follow Us</h4>
                    <div className="flex items-center gap-3">
                      {[Facebook, Youtube, MessageCircle].map((Icon, i) => (
                        <a key={i} href="#" className="w-9 h-9 bg-slate-800 hover:bg-indigo-600 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
                          <Icon className="w-4 h-4" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span>© {new Date().getFullYear()} TuitionPro LMS. All rights reserved.</span>
                  <span>Built with ❤️ for Sri Lankan Education</span>
                </div>
              </div>
            </footer>

            {/* ───── WRITE A REVIEW MODAL ───── */}
            <Modal
              isOpen={showReviewModal}
              onClose={() => setShowReviewModal(false)}
              title="Share Your Class Experience"
            >
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Star Rating Picker */}
                <div>
                  <label className="label">Your Rating *</label>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setReviewForm({ ...reviewForm, stars: star })}
                          className="p-1 hover:scale-125 transition-transform"
                          title={`${star} Star${star > 1 ? 's' : ''}`}
                        >
                          <Star
                            className={`w-6 h-6 ${star <= reviewForm.stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                              }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      {reviewForm.stars === 5 && '⭐⭐⭐⭐⭐ Excellent!'}
                      {reviewForm.stars === 4 && '⭐⭐⭐⭐ Very Good!'}
                      {reviewForm.stars === 3 && '⭐⭐⭐ Good'}
                      {reviewForm.stars === 2 && '⭐⭐ Fair'}
                      {reviewForm.stars === 1 && '⭐ Poor'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                      className="input"
                      placeholder="e.g. Kasun Fernando"
                    />
                  </div>
                  <div>
                    <label className="label">Grade / Batch *</label>
                    <input
                      type="text"
                      required
                      value={reviewForm.grade}
                      onChange={(e) => setReviewForm({ ...reviewForm, grade: e.target.value })}
                      className="input"
                      placeholder="e.g. 2026 A/L or Grade 11"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Your Review / Feedback *</label>
                  <textarea
                    required
                    rows="4"
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                    className="input leading-relaxed"
                    placeholder="Tell other students about your experience with our classes, teachers, and study materials..."
                  />
                </div>

                {/* Owner Moderation Notice */}
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    <b>Note:</b> Your review will be submitted to the institute owner for verification. Once accepted, it will be proudly displayed on the public homepage.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn-primary"
                  >
                    {submittingReview ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Submitting...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5" /> Submit Review
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </Modal>
          </div>
          );
}
