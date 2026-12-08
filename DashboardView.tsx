import React, { useMemo } from 'react';
import {
  CheckSquare,
  Eye,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Users,
  Monitor,
  Palette,
  Code2,
} from 'lucide-react';
import {
  CourseConfig,
  FilterMode,
  GroupId,
  NavSection,
  Student,
} from '../types';
import {
  addMonthsISO,
  filterStudents,
  formatDisplayDate,
  formatPKR,
  formatYearMonthLabel,
  getStudentFinancials,
  getTodayISO,
  getYearMonthFromISO,
} from '../utils/storage';

interface DashboardViewProps {
  students: Student[];
  courses: Record<GroupId, CourseConfig>;
  searchQuery: string;
  filterMode: FilterMode;
  onNavigate: (nav: NavSection) => void;
  onViewProfile: (student: Student) => void;
  onAddFee: (student: Student) => void;
  onOpenBulkFee: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  courses,
  searchQuery,
  filterMode,
  onNavigate,
  onViewProfile,
  onAddFee,
  onOpenBulkFee,
}) => {
  const todayISO = getTodayISO();
  const todayYM = getYearMonthFromISO(todayISO);

  const groupACount = students.filter((s) => s.groupId === 'A').length;
  const groupBCount = students.filter((s) => s.groupId === 'B').length;
  const groupCCount = students.filter((s) => s.groupId === 'C').length;
  const activeCount = students.filter((s) => s.status === 'Active').length;
  const completedCount = students.filter((s) => s.status === 'Completed').length;

  // Total Fee Collected This Month
  let collectedThisMonth = 0;
  for (const s of students) {
    if (getYearMonthFromISO(s.admissionDate) === todayYM) {
      collectedThisMonth += s.admissionFee || 0;
    }
    for (const f of s.fees) {
      if (f.amountPaid > 0 && getYearMonthFromISO(f.paymentDate) === todayYM) {
        collectedThisMonth += f.amountPaid;
      }
    }
  }

  // Pending Fee Students
  const pendingStudents = students.filter((s) => getStudentFinancials(s).hasPendingFee);

  // Overall Tuition Collection Ratio for Radial Donut Gauge
  const collectionSummary = useMemo(() => {
    let totalDue = 0;
    let totalPaid = 0;
    for (const s of students) {
      const fin = getStudentFinancials(s);
      totalDue += fin.totalBanti;
      totalPaid += fin.totalPaid;
    }
    const pct = totalDue > 0 ? Math.min(100, Math.round((totalPaid / totalDue) * 100)) : 100;
    return { totalDue, totalPaid, pct };
  }, [students]);

  // 6-Month Collection Trend derived from real LocalStorage records
  const monthlySeries = useMemo(() => {
    const pts: Array<{ ym: string; label: string; amount: number }> = [];
    for (let offset = -5; offset <= 0; offset++) {
      const iso = addMonthsISO(todayISO, offset);
      const ym = getYearMonthFromISO(iso);
      let amt = 0;
      for (const s of students) {
        if (getYearMonthFromISO(s.admissionDate) === ym) {
          amt += s.admissionFee || 0;
        }
        for (const f of s.fees) {
          if (f.amountPaid > 0 && getYearMonthFromISO(f.paymentDate) === ym) {
            amt += f.amountPaid;
          }
        }
      }
      pts.push({
        ym,
        label: formatYearMonthLabel(ym).split(' ')[0] || ym,
        amount: amt,
      });
    }
    const maxVal = Math.max(1000, ...pts.map((p) => p.amount));
    return { pts, maxVal };
  }, [students, todayISO]);

  // Build SVG polyline points for trend chart
  const chartGeom = useMemo(() => {
    const w = 520;
    const h = 150;
    const padX = 24;
    const padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const { pts, maxVal } = monthlySeries;

    const coords = pts.map((p, idx) => {
      const x = padX + (pts.length > 1 ? (idx / (pts.length - 1)) * innerW : innerW / 2);
      const y = padY + innerH - (p.amount / maxVal) * innerH;
      return { ...p, x, y };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
        : '';

    return { w, h, coords, linePath, areaPath };
  }, [monthlySeries]);

  const filteredStudents = filterStudents(students, searchQuery, filterMode);
  const isSearchingOrFiltering = searchQuery.trim().length > 0 || filterMode !== 'all';

  const radialRadius = 50;
  const radialCircumference = 2 * Math.PI * radialRadius;
  const radialOffset =
    radialCircumference - (collectionSummary.pct / 100) * radialCircumference;

  return (
    <div className="space-y-6">
      {/* Hero Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            PSRD Student & Fee Command
          </h2>
          <p className="text-xs sm:text-sm text-white/65 mt-1">
            Admissions Open · Special Offer: FREE For Differently Abled Persons · +92-42-37427130
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('fee-structure')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-[#4F46E5] hover:opacity-95 text-white text-xs sm:text-sm font-extrabold transition-opacity shadow-lg shadow-indigo-500/25 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>Fee Structure Poster</span>
          </button>

          <button
            type="button"
            onClick={onOpenBulkFee}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition-colors shadow-lg shadow-emerald-600/20 whitespace-nowrap"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Monthly Fee Collection</span>
          </button>
        </div>
      </div>

      {/* Row 1: 3-Column KPI Strip with Mini Sparklines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* KPI 1: Total Students */}
        <div className="hospital-card p-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-white/60">
              Total Students · کل طلبہ
            </p>
            <p className="tabular-nums font-mono-num text-3xl font-extrabold text-white mt-2">
              {students.length}
            </p>
            <p className="text-xs font-semibold text-emerald-400 mt-2">
              {activeCount} Active · {completedCount} Completed
            </p>
          </div>
          <svg
            viewBox="0 0 96 42"
            className="w-24 h-11 shrink-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kpi-indigo-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M2 34 L18 28 L34 31 L50 18 L68 22 L94 8 L94 40 L2 40 Z"
              fill="url(#kpi-indigo-fill)"
            />
            <path
              d="M2 34 L18 28 L34 31 L50 18 L68 22 L94 8"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* KPI 2: Total Fee Collected This Month */}
        <div className="hospital-card p-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-white/60">
              Fee Collected ({formatYearMonthLabel(todayYM)})
            </p>
            <p className="tabular-nums font-mono-num text-3xl font-extrabold text-white mt-2">
              {formatPKR(collectedThisMonth)}
            </p>
            <p className="text-xs font-semibold text-emerald-400 mt-2">
              اس ماہ کی وصول شدہ فیس
            </p>
          </div>
          <svg
            viewBox="0 0 92 42"
            className="w-24 h-11 shrink-0"
            aria-hidden="true"
          >
            {[14, 22, 18, 28, 24, 36].map((barH, idx) => (
              <rect
                key={idx}
                x={idx * 15 + 3}
                y={40 - barH}
                width="9"
                height={barH}
                rx="3"
                fill={idx === 5 ? '#16A34A' : 'rgba(74, 222, 128, 0.35)'}
              />
            ))}
          </svg>
        </div>

        {/* KPI 3: Pending Fee Students */}
        <div className="hospital-card p-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-white/60">
              Pending Fee Students · بقایا فیس
            </p>
            <p className="tabular-nums font-mono-num text-3xl font-extrabold text-white mt-2">
              {pendingStudents.length}
            </p>
            <div className="flex items-center gap-2 mt-2">
              {pendingStudents.length > 0 ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)] shrink-0" />
                  <span className="text-xs font-semibold text-rose-400">
                    Action required · Dues pending
                  </span>
                </>
              ) : (
                <span className="text-xs font-semibold text-emerald-400">
                  All active dues cleared
                </span>
              )}
            </div>
          </div>
          <svg
            viewBox="0 0 96 42"
            className="w-24 h-11 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M2 14 L20 19 L38 12 L56 26 L74 20 L94 31"
              fill="none"
              stroke={pendingStudents.length > 0 ? '#FB7185' : '#34D399'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Row 2: 12-Column Analytics Split (Trend & Group Cards + Radial Gauge) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Monthly Collection Trend + 3 Group Cards */}
        <div className="lg:col-span-8 hospital-card p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-white">
                Monthly Fee Trend & Course Groups
              </h3>
              <p className="text-xs text-white/55 mt-0.5">
                6-month fee collection curve and enrolled student distribution across Group A, B & C
              </p>
            </div>
            <span className="font-mono-num text-xs text-violet-300 font-semibold">
              Peak: {formatPKR(monthlySeries.maxVal)}
            </span>
          </div>

          {/* Smooth SVG Area Trend Chart */}
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`}
              className="w-full h-40 overflow-visible"
              role="img"
              aria-label="6-month fee collection trend"
            >
              <defs>
                <linearGradient id="trend-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {/* Horizontal subtle guide lines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 18 + (150 - 36) * ratio;
                return (
                  <line
                    key={ratio}
                    x1="24"
                    y1={y}
                    x2={chartGeom.w - 24}
                    y2={y}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {chartGeom.areaPath && (
                <path d={chartGeom.areaPath} fill="url(#trend-area-grad)" />
              )}
              {chartGeom.linePath && (
                <path
                  d={chartGeom.linePath}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {chartGeom.coords.map((pt) => (
                <g key={pt.ym}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#4F46E5"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y={chartGeom.h - 2}
                    textAnchor="middle"
                    className="fill-white/55 text-[10px] font-mono"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* 3 Clickable Group Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
            {(
              [
                {
                  id: 'A' as GroupId,
                  nav: 'group-A' as NavSection,
                  count: groupACount,
                  icon: <Monitor className="w-4 h-4 text-indigo-300" />,
                },
                {
                  id: 'B' as GroupId,
                  nav: 'group-B' as NavSection,
                  count: groupBCount,
                  icon: <Palette className="w-4 h-4 text-violet-300" />,
                },
                {
                  id: 'C' as GroupId,
                  nav: 'group-C' as NavSection,
                  count: groupCCount,
                  icon: <Code2 className="w-4 h-4 text-emerald-300" />,
                },
              ] as const
            ).map((grp) => {
              const cfg = courses[grp.id];
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => onNavigate(grp.nav)}
                  className="rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-indigo-400/50 p-3.5 text-left transition-all group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-white/60">
                      Group {grp.id}
                    </span>
                    {grp.icon}
                  </div>
                  <div className="text-xs font-bold text-white mt-1 truncate">
                    {cfg.name}
                  </div>
                  <div className="flex items-baseline justify-between mt-2">
                    <span className="tabular-nums font-mono-num text-xl font-extrabold text-white">
                      {grp.count}
                    </span>
                    <span className="font-mono-num text-[11px] text-indigo-300 group-hover:text-white">
                      {cfg.durationMonths} Mo · {formatPKR(cfg.monthlyFee)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Radial Gauge & Collection Summary */}
        <div className="lg:col-span-4 hospital-card p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-white">
              Fee Collection Health
            </h3>
            <p className="text-xs text-white/55 mt-0.5">
              Overall collected vs total expected fees
            </p>
          </div>

          {/* Radial Gauge */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={radialRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radialRadius}
                  fill="none"
                  stroke="url(#radial-gauge-grad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={radialCircumference}
                  strokeDashoffset={radialOffset}
                />
                <defs>
                  <linearGradient id="radial-gauge-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="tabular-nums font-mono-num text-2xl font-extrabold text-white">
                  {collectionSummary.pct}%
                </span>
                <span className="text-[11px] text-white/55">Collected</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Total Fee Expected</span>
              <span className="tabular-nums font-mono-num font-bold text-white">
                {formatPKR(collectionSummary.totalDue)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Total Collected</span>
              <span className="tabular-nums font-mono-num font-bold text-emerald-400">
                {formatPKR(collectionSummary.totalPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Total Outstanding</span>
              <span className="tabular-nums font-mono-num font-bold text-rose-400">
                {formatPKR(
                  Math.max(0, collectionSummary.totalDue - collectionSummary.totalPaid)
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Search / Filter Results Section */}
      {isSearchingOrFiltering && (
        <section className="hospital-card overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-white">
                Search & Filter Results ({filteredStudents.length})
              </h3>
              <p className="text-xs text-white/55">
                Showing matching students across all groups
              </p>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-sm text-white/60">
              No students match your search or selected filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.04] border-b border-white/10 text-xs font-semibold text-white/65">
                    <th className="py-3 px-5">Student</th>
                    <th className="py-3 px-5">Group</th>
                    <th className="py-3 px-5">Phone</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Paid</th>
                    <th className="py-3 px-5 text-right">Remaining</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {filteredStudents.map((s) => {
                    const fin = getStudentFinancials(s);
                    return (
                      <tr key={s.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-white">{s.name}</div>
                          <div className="text-xs text-white/55">
                            S/O {s.fatherName} · {s.rollNo}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-white/75">
                          Group {s.groupId} · {s.courseName}
                        </td>
                        <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75">
                          {s.phone}
                        </td>
                        <td className="py-3.5 px-5 text-xs font-semibold">
                          <span
                            className={
                              s.status === 'Completed'
                                ? 'text-emerald-400'
                                : s.status === 'Left'
                                ? 'text-white/45'
                                : 'text-indigo-300'
                            }
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right tabular-nums font-mono-num text-emerald-400 font-semibold">
                          {formatPKR(fin.totalPaid)}
                        </td>
                        <td
                          className={`py-3.5 px-5 text-right tabular-nums font-mono-num font-bold ${
                            fin.totalRemaining > 0 ? 'text-rose-400' : 'text-white/55'
                          }`}
                        >
                          {formatPKR(fin.totalRemaining)}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewProfile(s)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
                            >
                              View Profile
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddFee(s)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                            >
                              Add Fee
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Pending Fee Students Table */}
      <section className="hospital-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white">
              Pending Fee Alert List · بقایا فیس کی فہرست
            </h3>
            <p className="text-xs text-white/55 mt-0.5">
              Students with unpaid or partial monthly installments up to{' '}
              {formatYearMonthLabel(todayYM)}
            </p>
          </div>
          {pendingStudents.length > 0 && (
            <button
              type="button"
              onClick={onOpenBulkFee}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-md shadow-indigo-500/25 whitespace-nowrap"
            >
              Collect Monthly Fees
            </button>
          )}
        </div>

        {pendingStudents.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-emerald-400">
              No Pending Fees — Sab Talaba ki Mahana Fee Ada Hai!
            </p>
            <p className="text-xs text-white/55 mt-1">
              All active students are up to date for {formatYearMonthLabel(todayYM)}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/10 text-xs font-semibold text-white/65">
                  <th className="py-3 px-5">Student Name</th>
                  <th className="py-3 px-5">Course / Group</th>
                  <th className="py-3 px-5">Phone</th>
                  <th className="py-3 px-5">Pending Months</th>
                  <th className="py-3 px-5">Fee Status</th>
                  <th className="py-3 px-5 text-right">Due Balance</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {pendingStudents.map((s) => {
                  const fin = getStudentFinancials(s);
                  const pendingDueSum = fin.dueOrPastPending.reduce(
                    (acc, f) => acc + Math.max(0, f.amountDue - f.amountPaid),
                    0
                  );
                  const pendingMonthText =
                    fin.dueOrPastPending.length > 0
                      ? fin.dueOrPastPending
                          .map((f) => `${f.label} (${formatYearMonthLabel(f.dueYearMonth)})`)
                          .join(', ')
                      : 'Course Balance Due';

                  return (
                    <tr key={s.id} className="hover:bg-rose-500/[0.06] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-xs text-white/55">S/O {s.fatherName}</div>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-white/75">
                        Group {s.groupId} · {s.courseName}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75">
                        {s.phone}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-white/70 max-w-[220px]">
                        {pendingMonthText}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400">
                          <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]" />
                          <span>Pending</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right tabular-nums font-mono-num font-bold text-rose-400">
                        {formatPKR(pendingDueSum || fin.totalRemaining)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewProfile(s)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddFee(s)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Add Fee</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Admissions */}
      <section className="hospital-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white">
              Recent Admissions · حالیہ داخلے
            </h3>
            <p className="text-xs text-white/55 mt-0.5">
              Latest enrolled students across Group A, B, and C
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('admission')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-white"
          >
            <span>Add New Student</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {students.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="w-8 h-8 text-white/30 mx-auto mb-2" />
            <p className="text-sm text-white/65">No students enrolled yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('admission')}
              className="mt-3 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA]"
            >
              Admit First Student
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/10 text-xs font-semibold text-white/65">
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-5">Group / Course</th>
                  <th className="py-3 px-5">Admission Date</th>
                  <th className="py-3 px-5">Course End Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {[...students]
                  .sort((a, b) => b.admissionDate.localeCompare(a.admissionDate))
                  .slice(0, 6)
                  .map((s) => (
                    <tr key={s.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-xs text-white/55">
                          {s.phone} · {s.rollNo}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-white/75">
                        Group {s.groupId} · {s.courseName}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75">
                        {formatDisplayDate(s.admissionDate)}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75">
                        {formatDisplayDate(s.endDate)}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold">
                        <span
                          className={
                            s.status === 'Completed'
                              ? 'text-emerald-400'
                              : s.status === 'Left'
                              ? 'text-white/45'
                              : 'text-indigo-300'
                          }
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewProfile(s)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
