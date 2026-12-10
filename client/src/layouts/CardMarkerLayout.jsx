import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { LayoutDashboard, CalendarCheck, BarChart3 } from 'lucide-react';

const links = [
  { to: '/cardmarker', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/cardmarker/attendance', icon: CalendarCheck, label: 'Mark Attendance' },
  { to: '/cardmarker/reports', icon: BarChart3, label: 'Reports' },
];

export default function CardMarkerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const current = links.find(l => l.to === location.pathname);
  return (
    <div className="min-h-screen">
      <Sidebar links={links} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Header title={current?.label || 'Card Marker'} onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
