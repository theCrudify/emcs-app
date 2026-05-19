import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Database, Activity, LogOut, ShieldCheck,
  Package, FileBarChart2, Settings, ChevronDown, ChevronRight,
  Sun, Moon, Bell, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

interface NavItem {
  name: string;
  path?: string;
  icon: React.ReactNode;
  children?: { name: string; path: string }[];
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={16} /> },
  {
    name: 'Master Data', icon: <Database size={16} />,
    children: [
      { name: 'Inventory Master', path: '/master-data' },
    ]
  },
  {
    name: 'Inventory Management', icon: <Package size={16} />,
    children: [
      { name: 'Approval Workflow', path: '/approval' },
      { name: 'GRPO', path: '/inventory/grpo' },
      { name: 'Goods Receipt (GR)', path: '/inventory/gr' },
      { name: 'Goods Issue (GI)', path: '/inventory/gi' },
      { name: 'Inventory Transfer', path: '/inventory/transfer' },
      { name: 'Stock Adjustment (SAS)', path: '/inventory/sas' },
    ]
  },
  {
    name: 'MRP', icon: <Activity size={16} />,
    children: [
      { name: 'Reorder Point', path: '/mrp' },
      { name: 'Request Material', path: '/mrp?tab=request' },
      { name: 'Planned Order', path: '/mrp?tab=planned' },
    ]
  },
  {
    name: 'Reports', icon: <FileBarChart2 size={16} />,
    children: [
      { name: 'Inventory Report', path: '/reports/inventory' },
      { name: 'Procurement Report', path: '/reports/procurement' },
    ]
  },
  {
    name: 'Admin', icon: <Settings size={16} />,
    children: [
      { name: 'User & Access Control', path: '/admin' },
      { name: 'System Logs', path: '/admin?tab=logs' },
    ]
  },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState<string[]>([
    'Dashboard', 'Master Data', 'Inventory Management', 'MRP'
  ]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleMenu = (name: string) => {
    setOpenMenus(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const isChildActive = (item: NavItem) =>
    item.children?.some(c => {
      const [cPath, cQuery] = c.path.split('?');
      const currentSearch = location.search.replace('?', '');
      if (cQuery) return location.pathname === cPath && currentSearch === cQuery;
      return location.pathname === cPath && !location.search;
    });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    for (const item of navItems) {
      if (item.path && location.pathname === item.path && !location.search) return item.name;
      if (item.children) {
        const child = item.children.find(c => {
          const [cPath, cQuery] = c.path.split('?');
          const currentSearch = location.search.replace('?', '');
          if (cQuery) return location.pathname === cPath && currentSearch === cQuery;
          return location.pathname === cPath && !location.search;
        });
        if (child) return child.name;
      }
    }
    return 'EMCS';
  };

  const getParentName = () => {
    for (const item of navItems) {
      if (item.children) {
        const match = item.children.find(c => {
          const [cPath, cQuery] = c.path.split('?');
          const currentSearch = location.search.replace('?', '');
          if (cQuery) return location.pathname === cPath && currentSearch === cQuery;
          return location.pathname === cPath && !location.search;
        });
        if (match) return item.name;
      }
    }
    return null;
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 font-sans">

      {/* ── Sidebar ── */}
      <aside className={`
        ${sidebarOpen ? 'w-60' : 'w-0 overflow-hidden'}
        shrink-0 flex flex-col
        bg-white dark:bg-gray-900
        border-r border-gray-200 dark:border-gray-800
        transition-all duration-300 ease-in-out
        z-20
      `}>
        {/* Brand */}
        <div className="h-14 flex items-center px-4 border-b border-gray-100 dark:border-gray-800 shrink-0 gap-3">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
            <ShieldCheck size={15} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-gray-900 dark:text-white leading-none">EMCS</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-none mt-0.5 truncate">Enterprise Material Control</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(item => {
            if (item.path && !item.children) {
              const isActive = location.pathname === item.path && !location.search;
              return (
                <Link key={item.name} to={item.path}
                  className={`
                    flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors
                    ${isActive
                      ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                    }
                  `}>
                  <span className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}>
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            }

            const isOpen = openMenus.includes(item.name);
            const active = isChildActive(item);

            return (
              <div key={item.name}>
                <button onClick={() => toggleMenu(item.name)}
                  className={`
                    w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors
                    ${active
                      ? 'text-indigo-700 dark:text-indigo-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                    }
                  `}>
                  <span className="flex items-center gap-2.5">
                    <span className={active ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}>
                      {item.icon}
                    </span>
                    {item.name}
                  </span>
                  {isOpen
                    ? <ChevronDown size={13} className="text-gray-400 dark:text-gray-600" />
                    : <ChevronRight size={13} className="text-gray-400 dark:text-gray-600" />
                  }
                </button>

                {isOpen && item.children && (
                  <div className="mt-0.5 ml-[22px] pl-3 border-l border-gray-100 dark:border-gray-800 space-y-0.5">
                    {item.children.map(child => {
                      const [cPath, cQuery] = child.path.split('?');
                      const currentSearch = location.search.replace('?', '');
                      const childActive = cQuery
                        ? location.pathname === cPath && currentSearch === cQuery
                        : location.pathname === cPath && !location.search;
                      return (
                        <Link key={child.name} to={child.path}
                          className={`
                            block px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors
                            ${childActive
                              ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                              : 'text-gray-500 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-300'
                            }
                          `}>
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg mb-2">
            <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-xs shrink-0">
              {user?.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-gray-800 dark:text-gray-200 truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-1.5 text-[12px] font-medium text-gray-500 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="h-14 shrink-0 flex items-center justify-between px-5 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle sidebar">
              {sidebarOpen
                ? <PanelLeftClose size={17} />
                : <PanelLeftOpen size={17} />
              }
            </button>
            <div>
              {getParentName() && (
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider leading-none mb-0.5">
                  {getParentName()}
                </p>
              )}
              <h1 className="text-[14px] font-semibold text-gray-800 dark:text-gray-100 leading-none">
                {getPageTitle()}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button className="relative p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>
            <button
              onClick={() => setIsDark(v => !v)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme">
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-auto p-5 lg:p-6">
          <div className="max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
