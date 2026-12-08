import React from 'react';
import { Menu, Search, UserPlus, X, FileBarChart2 } from 'lucide-react';
import { FilterMode, NavSection } from '../types';

interface TopBarProps {
  activeNav: NavSection;
  onNavigate: (nav: NavSection) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  filterMode: FilterMode;
  onFilterChange: (mode: FilterMode) => void;
  onOpenMobileMenu: () => void;
  onNewAdmission: () => void;
}

const NAV_TITLES: Record<NavSection, { title: string; urdu: string }> = {
  dashboard: { title: 'PSRD Training Center', urdu: 'مرکزی ڈیش بورڈ' },
  'fee-structure': { title: 'Course Fee Structure', urdu: 'کورسز اور فیس کی تفصیل' },
  'group-A': { title: 'Group A · Office Automation', urdu: 'گروپ اے — ڈپلومہ ان آفس آٹومیشن' },
  'group-B': { title: 'Group B · Designing', urdu: 'گروپ بی — سرٹیفکیٹ پروگرام ان ڈیزائننگ' },
  'group-C': { title: 'Group C · WEB Development', urdu: 'گروپ سی — ویب ڈویلپمنٹ' },
  admission: { title: 'New Admission Form', urdu: 'نیا داخلہ فارم' },
  report: { title: 'Monthly Report', urdu: 'ماہانہ رپورٹ' },
  settings: { title: 'Center Settings', urdu: 'کورس فیس اور سیٹنگز' },
};

const QUICK_NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'fee-structure', label: 'Fee Structure' },
  { id: 'group-A', label: 'Groups' },
  { id: 'report', label: 'Reports' },
];

const FILTER_OPTIONS: Array<{ id: FilterMode; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'paid', label: 'Paid' },
  { id: 'unpaid', label: 'Unpaid' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeNav,
  onNavigate,
  searchQuery,
  onSearchChange,
  filterMode,
  onFilterChange,
  onOpenMobileMenu,
  onNewAdmission,
}) => {
  const pageInfo = NAV_TITLES[activeNav];
  const showSearchAndFilter =
    activeNav === 'dashboard' ||
    activeNav === 'group-A' ||
    activeNav === 'group-B' ||
    activeNav === 'group-C';

  const isGroupActive =
    activeNav === 'group-A' || activeNav === 'group-B' || activeNav === 'group-C';

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#1a1a1a]/75 backdrop-blur-xl no-print">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Bold Site Title + PRO Pill + Subtitle */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="lg:hidden p-2 -ml-1 rounded-xl text-white/80 hover:text-white hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold tracking-tight text-base sm:text-lg text-white truncate">
                {pageInfo.title}
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full border border-indigo-400/35 bg-indigo-500/20 text-indigo-200 shrink-0">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-white/55 font-urdu hidden sm:block truncate">
              Lahore Campus · {pageInfo.urdu}
            </p>
          </div>
        </div>

        {/* Center: Compact Segmented Glass Navigation Bar */}
        <nav
          aria-label="Quick Top Navigation"
          className="hidden xl:flex items-center gap-1 rounded-2xl border border-white/12 bg-white/[0.04] p-1"
        >
          {QUICK_NAV_ITEMS.map((item) => {
            const active =
              item.id === 'group-A' ? isGroupActive : activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <FileBarChart2 className="w-3.5 h-3.5 text-violet-300" />
            <span>Monthly Report</span>
          </button>

          <button
            type="button"
            onClick={onNewAdmission}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-lg shadow-indigo-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>New Admission</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Glass Toolbar */}
      {showSearchAndFilter && (
        <div className="border-t border-white/10 bg-white/[0.02]">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            {/* Dark Translucent Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by Student Name or Phone (Naam ya Phone)..."
                aria-label="Search student by name or phone"
                className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm bg-white/[0.05] border border-white/15 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Segmented Filter Control */}
            <div
              className="flex items-center gap-1 p-0.5 rounded-xl border border-white/15 bg-white/[0.06] overflow-x-auto"
              role="group"
              aria-label="Filter students by status"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filterMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onFilterChange(opt.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                        : 'text-white/65 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
