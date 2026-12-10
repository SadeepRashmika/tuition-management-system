import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LayoutDashboard, Users, GraduationCap, UserCheck, BookOpen, CreditCard, BarChart3, Megaphone, Sparkles, Star } from 'lucide-react';

const links = [
  { to: '/owner', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/owner/advertisements', icon: Sparkles, label: 'Ads & Banners' },
  { to: '/owner/reviews', icon: Star, label: 'Student Reviews' },
  { to: '/owner/students', icon: Users, label: 'Students' },
  { to: '/owner/teachers', icon: GraduationCap, label: 'Teachers' },
  { to: '/owner/cardmarkers', icon: UserCheck, label: 'Card Markers' },
  { to: '/owner/classes', icon: BookOpen, label: 'Classes' },
  { to: '/owner/payments', icon: CreditCard, label: 'Payments' },
  { to: '/owner/reports', icon: BarChart3, label: 'Reports' },
  { to: '/owner/announcements', icon: Megaphone, label: 'Announcements' },
];

const titles = { 
  '/owner': 'Dashboard', 
  '/owner/advertisements': 'Homepage Advertisements',
  '/owner/reviews': 'Student Reviews & Testimonials',
  '/owner/students': 'Students', 
  '/owner/teachers': 'Teachers', 
  '/owner/cardmarkers': 'Card Markers', 
  '/owner/classes': 'Classes', 
  '/owner/payments': 'Payments', 
  '/owner/reports': 'Reports', 
  '/owner/announcements': 'Announcements' 
};

export default function OwnerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <Sidebar links={links} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Header title={titles[location.pathname] || 'Owner'} onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
