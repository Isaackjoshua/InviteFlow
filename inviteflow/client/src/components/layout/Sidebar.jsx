import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, FileImage, Settings, LogOut, QrCode, Radio, Building2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/events', icon: Calendar, label: 'Events', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/templates', icon: FileImage, label: 'Templates', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/users', icon: Users, label: 'Users', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/organizations', icon: Building2, label: 'Organizations', roles: ['SUPER_ADMIN'] },
  { to: '/scan', icon: QrCode, label: 'Scanner', roles: ['SUPER_ADMIN', 'ADMIN', 'SCANNER'] },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  const visible = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-screen fixed left-0 top-0">
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Radio className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold">InviteFlow</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {visible.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              )
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-xs font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
