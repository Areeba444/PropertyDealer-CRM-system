'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, User, LayoutDashboard, BarChart2 } from 'lucide-react';

export default function Nav({ role }) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <nav className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
      <div className="text-2xl font-bold text-gray-800">
        <Link href={`/dashboard/${role}`}>CRM</Link>
      </div>
      <div className="flex items-center gap-6">
        {role === 'admin' && (
          <>
            <Link href="/dashboard/admin" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
            <Link href="/dashboard/admin/analytics" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
              <BarChart2 size={20} />
              <span>Analytics</span>
            </Link>
          </>
        )}
        {role === 'agent' && (
          <Link href="/dashboard/agent" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
            <LayoutDashboard size={20} />
            <span>My Leads</span>
          </Link>
        )}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-gray-700">
            <User size={20} />
            <span className="font-medium">{user?.name}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}