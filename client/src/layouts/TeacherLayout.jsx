import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LayoutDashboard, BookOpen, Users, CalendarCheck, FileText, ClipboardList, PenTool, MessageCircle, Megaphone, Calendar, User } from 'lucide-react';

const links = [
  { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teacher/classes', icon: BookOpen, label: 'My Classes' },
  { to: '/teacher/students', icon: Users, label: 'Students' },
  { to: '/teacher/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/teacher/materials', icon: FileText, label: 'Materials' },
  { to: '/teacher/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/teacher/exams', icon: PenTool, label: 'Exams' },
  { to: '/teacher/qna', icon: MessageCircle, label: 'Q&A' },
  { to: '/teacher/workplans', icon: Calendar, label: 'Work Plans' },
  { to: '/teacher/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/teacher/profile', icon: User, label: 'Profile' },
];

export default function TeacherLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const current = links.find(l => l.to === location.pathname);
  return (
    <div className="min-h-screen">
      <Sidebar links={links} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Header title={current?.label || 'Teacher'} onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
