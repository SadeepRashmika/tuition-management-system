import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LayoutDashboard, Users, GraduationCap, UserCheck, BookOpen, CreditCard, BarChart3, Shield, Megaphone } from 'lucide-react';

const links = [
  { to: '/superadmin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/superadmin/students', icon: Users, label: 'Students' },
  { to: '/superadmin/teachers', icon: GraduationCap, label: 'Teachers' },
  { to: '/superadmin/cardmarkers', icon: UserCheck, label: 'Card Markers' },
  { to: '/superadmin/classes', icon: BookOpen, label: 'Classes' },
  { to: '/superadmin/payments', icon: CreditCard, label: 'Payments' },
  { to: '/superadmin/reports', icon: BarChart3, label: 'Reports' },
  { to: '/superadmin/users', icon: Shield, label: 'Users' },
  { to: '/superadmin/announcements', icon: Megaphone, label: 'Announcements' },
];

const titles = { '/superadmin': 'Dashboard', '/superadmin/students': 'Students', '/superadmin/teachers': 'Teachers', '/superadmin/cardmarkers': 'Card Markers', '/superadmin/classes': 'Classes', '/superadmin/payments': 'Payments', '/superadmin/reports': 'Reports', '/superadmin/users': 'Users', '/superadmin/announcements': 'Announcements' };

export default function SuperAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <Sidebar links={links} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Header title={titles[location.pathname] || 'Super Admin'} onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
