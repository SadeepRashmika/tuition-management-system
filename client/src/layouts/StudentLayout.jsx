import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LayoutDashboard, BookOpen, CalendarCheck, FileText, ClipboardList, PenTool, MessageCircle, CreditCard, User, Megaphone } from 'lucide-react';

const links = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/classes', icon: BookOpen, label: 'My Classes' },
  { to: '/student/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/student/materials', icon: FileText, label: 'Materials' },
  { to: '/student/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/student/exams', icon: PenTool, label: 'Exams' },
  { to: '/student/qna', icon: MessageCircle, label: 'Q&A' },
  { to: '/student/payments', icon: CreditCard, label: 'Payments' },
  { to: '/student/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/student/profile', icon: User, label: 'Profile' },
];

export default function StudentLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const current = links.find(l => l.to === location.pathname);
  return (
    <div className="min-h-screen">
      <Sidebar links={links} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Header title={current?.label || 'Student'} onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
