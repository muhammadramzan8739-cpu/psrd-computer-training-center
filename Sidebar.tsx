import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  FileBarChart2,
  Settings,
  Banknote,
  GraduationCap,
  X,
} from 'lucide-react';
import { CourseConfig, GroupId, NavSection, Student } from '../types';

interface SidebarProps {
  activeNav: NavSection;
  onNavigate: (nav: NavSection) => void;
  students: Student[];
  courses: Record<GroupId, CourseConfig>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isExpanded: boolean;
  onHoverChange: (expanded: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onNavigate,
  students,
  courses,
  mobileOpen,
  onCloseMobile,
  isExpanded,
  onHoverChange,
}) => {
  const counts = {
    A: students.filter((s) => s.groupId === 'A').length,
    B: students.filter((s) => s.groupId === 'B').length,
    C: students.filter((s) => s.groupId === 'C').length,
  };

  const navItems: Array<{
    id: NavSection;
    label: string;
    subLabel: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      subLabel: 'Markazi Safha',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      count: students.length,
    },
    {
      id: 'fee-structure',
      label: 'Fee Structure',
      subLabel: 'Courses & Fees',
      icon: <Banknote className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'group-A',
      label: 'Group A',
      subLabel: courses.A.name,
      icon: <Users className="w-4 h-4 shrink-0" />,
      count: counts.A,
    },
    {
      id: 'group-B',
      label: 'Group B',
      subLabel: courses.B.name,
      icon: <Users className="w-4 h-4 shrink-0" />,
      count: counts.B,
    },
    {
      id: 'group-C',
      label: 'Group C',
      subLabel: courses.C.name,
      icon: <Users className="w-4 h-4 shrink-0" />,
      count: counts.C,
    },
    {
      id: 'admission',
      label: 'New Admission',
      subLabel: 'Naya Dakhla',
      icon: <UserPlus className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'report',
      label: 'Monthly Report',
      subLabel: 'Mahana Report',
      icon: <FileBarChart2 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      subLabel: 'Course & Data',
      icon: <Settings className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop Floating Curved Glassmorphism Sidebar Rail */}
      <aside
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        data-expanded={isExpanded}
        aria-label="Primary Sidebar Navigation"
        className="hidden lg:flex fixed left-3.5 top-1/2 -translate-y-1/2 z-40 curved-sidebar-rail flex-col justify-between overflow-hidden py-5 px-3 select-none no-print"
      >
        {/* Thin vertical highlight rim on the curved right edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[1px] top-10 bottom-10 w-[1.5px] bg-gradient-to-b from-transparent via-white/35 to-transparent"
        />

        {/* Top Avatar + Admin Identity */}
        <div className="flex items-center gap-3 px-0.5 shrink-0">
          <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center shrink-0 text-white shadow-lg shadow-indigo-500/30 border border-white/25">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div
            className={`min-w-0 transition-opacity duration-200 ${
              isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-white whitespace-nowrap">
                PSRD Admin
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-xs">
                PRO
              </span>
            </div>
            <div className="font-mono-num text-[11px] text-white/60 whitespace-nowrap">
              PSRD-LHR · Offline
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col justify-center space-y-1 my-2 overflow-y-auto overflow-x-hidden pr-1">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={!isExpanded ? item.label : undefined}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'bg-[#4F46E5] text-white font-semibold shadow-md shadow-indigo-500/25'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={isActive ? 'text-white' : 'text-violet-300'}>
                    {item.icon}
                  </span>
                  <div
                    className={`min-w-0 transition-opacity duration-200 ${
                      isExpanded ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight whitespace-nowrap truncate">
                      {item.label}
                    </div>
                    <div
                      className={`text-[10px] leading-tight whitespace-nowrap truncate ${
                        isActive ? 'text-indigo-100' : 'text-white/50'
                      }`}
                    >
                      {item.subLabel}
                    </div>
                  </div>
                </div>
                {typeof item.count === 'number' && isExpanded && (
                  <span
                    className={`font-mono-num text-[11px] ml-2 shrink-0 ${
                      isActive ? 'text-white font-bold' : 'text-white/60'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Subtle Urdu Identity */}
        <div
          className={`px-1 pt-2 border-t border-white/15 transition-opacity duration-200 shrink-0 ${
            isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="font-urdu text-xs text-violet-200/90 text-right truncate" dir="rtl">
            پی ایس آر ڈی کمپیوٹر ٹریننگ سینٹر
          </div>
          <div className="text-[10px] text-white/50 truncate">
            Lahore · LocalStorage Sync
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Glass Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[278px] max-w-[85vw] h-full z-10 dark-glass-elevated rounded-none rounded-r-3xl flex flex-col justify-between p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] flex items-center justify-center text-white">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">PSRD Admin</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                      PRO
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] text-white/50">PSRD-LHR</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                      isActive
                        ? 'bg-[#4F46E5] text-white font-semibold shadow-md shadow-indigo-500/25'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={isActive ? 'text-white' : 'text-violet-300'}>
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm leading-tight truncate">{item.label}</div>
                        <div className="text-[11px] text-white/50 truncate">
                          {item.subLabel}
                        </div>
                      </div>
                    </div>
                    {typeof item.count === 'number' && (
                      <span className="font-mono-num text-xs text-white/75 ml-2">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-white/10 text-xs text-white/55">
              <div className="font-urdu text-sm text-violet-300 text-right" dir="rtl">
                پی ایس آر ڈی کمپیوٹر ٹریننگ سینٹر
              </div>
              <div className="text-[11px] text-white/45 mt-1">
                Lahore · Offline LocalStorage
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
