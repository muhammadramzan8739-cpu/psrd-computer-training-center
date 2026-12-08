import React, { useMemo, useState } from 'react';
import { X, CheckCheck } from 'lucide-react';
import { GroupId, Student } from '../types';
import { formatPKR, formatYearMonthLabel, getTodayISO } from '../utils/storage';

interface BulkFeeModalProps {
  isOpen: boolean;
  initialGroup?: GroupId | 'ALL';
  students: Student[];
  onClose: () => void;
  onMarkBulkPaid: (
    targets: Array<{ studentId: string; monthNumber: number }>,
    paymentDate: string
  ) => void;
}

export const BulkFeeModal: React.FC<BulkFeeModalProps> = ({
  isOpen,
  initialGroup = 'ALL',
  students,
  onClose,
  onMarkBulkPaid,
}) => {
  const [groupFilter, setGroupFilter] = useState<GroupId | 'ALL'>(initialGroup);
  const [monthFilter, setMonthFilter] = useState<number | 'NEXT_PENDING'>('NEXT_PENDING');
  const [paymentDate, setPaymentDate] = useState<string>(getTodayISO());
  const [selectedKeys, setSelectedKeys] = useState<Record<string, boolean>>({});

  const pendingItems = useMemo(() => {
    const rows: Array<{
      key: string;
      student: Student;
      monthNumber: number;
      monthLabel: string;
      dueYearMonth: string;
      remaining: number;
    }> = [];

    for (const s of students) {
      if (s.status === 'Left') continue;
      if (groupFilter !== 'ALL' && s.groupId !== groupFilter) continue;

      if (monthFilter === 'NEXT_PENDING') {
        const nextPending = s.fees.find((f) => f.status !== 'Paid');
        if (nextPending) {
          rows.push({
            key: `${s.id}__${nextPending.monthNumber}`,
            student: s,
            monthNumber: nextPending.monthNumber,
            monthLabel: nextPending.label,
            dueYearMonth: nextPending.dueYearMonth,
            remaining: Math.max(0, nextPending.amountDue - nextPending.amountPaid),
          });
        }
      } else {
        const inst = s.fees.find((f) => f.monthNumber === monthFilter);
        if (inst && inst.status !== 'Paid') {
          rows.push({
            key: `${s.id}__${inst.monthNumber}`,
            student: s,
            monthNumber: inst.monthNumber,
            monthLabel: inst.label,
            dueYearMonth: inst.dueYearMonth,
            remaining: Math.max(0, inst.amountDue - inst.amountPaid),
          });
        }
      }
    }

    return rows;
  }, [students, groupFilter, monthFilter]);

  if (!isOpen) return null;

  const allChecked =
    pendingItems.length > 0 && pendingItems.every((item) => selectedKeys[item.key]);

  const toggleAll = () => {
    if (allChecked) {
      setSelectedKeys({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of pendingItems) next[item.key] = true;
      setSelectedKeys(next);
    }
  };

  const selectedTargets = pendingItems.filter((item) => selectedKeys[item.key]);
  const selectedTotal = selectedTargets.reduce((sum, i) => sum + i.remaining, 0);

  const handleMarkSelected = () => {
    if (selectedTargets.length === 0) return;
    onMarkBulkPaid(
      selectedTargets.map((t) => ({
        studentId: t.student.id,
        monthNumber: t.monthNumber,
      })),
      paymentDate || getTodayISO()
    );
    setSelectedKeys({});
    onClose();
  };

  const handleMarkAllImmediately = () => {
    if (pendingItems.length === 0) return;
    onMarkBulkPaid(
      pendingItems.map((t) => ({
        studentId: t.student.id,
        monthNumber: t.monthNumber,
      })),
      paymentDate || getTodayISO()
    );
    setSelectedKeys({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-fee-title"
    >
      <div className="dark-glass-elevated w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 id="bulk-fee-title" className="font-extrabold text-base text-white">
              Monthly Fee Collection · اجتماعی ماہانہ فیس وصولی
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              Select pending students or mark all due fees as Paid in one step
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk fee collection"
            className="p-1.5 rounded-xl text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="px-6 py-3 bg-white/[0.03] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by group"
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value as GroupId | 'ALL');
                setSelectedKeys({});
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="ALL">All Groups (A, B, C)</option>
              <option value="A">Group A · Diploma in Office Automation</option>
              <option value="B">Group B · Certificate Programme in Designing</option>
              <option value="C">Group C · WEB Development</option>
            </select>

            <select
              aria-label="Filter by month"
              value={String(monthFilter)}
              onChange={(e) => {
                const v = e.target.value;
                setMonthFilter(v === 'NEXT_PENDING' ? 'NEXT_PENDING' : Number(v));
                setSelectedKeys({});
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="NEXT_PENDING">Next Unpaid Month per Student</option>
              <option value="1">Month 1 Only</option>
              <option value="2">Month 2 Only</option>
              <option value="3">Month 3 Only</option>
              <option value="4">Month 4 Only</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="bulk-pay-date" className="text-xs font-semibold text-white/70">
              Payment Date:
            </label>
            <input
              id="bulk-pay-date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="px-2.5 py-1.5 text-xs tabular-nums font-mono-num bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {pendingItems.length === 0 ? (
            <div className="p-10 text-center text-sm text-emerald-400 font-semibold">
              No pending fee installments found for this selection.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#1e1e26] border-b border-white/10 text-xs font-semibold text-white/70">
                <tr>
                  <th className="py-3 px-5 w-10">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label="Select all pending students"
                      className="rounded border-white/30 bg-white/10"
                    />
                  </th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Group</th>
                  <th className="py-3 px-4">Installment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Due Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {pendingItems.map((item) => {
                  const checked = !!selectedKeys[item.key];
                  return (
                    <tr
                      key={item.key}
                      onClick={() =>
                        setSelectedKeys((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className={`cursor-pointer transition-colors ${
                        checked ? 'bg-indigo-500/15' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="py-3 px-5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedKeys((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          aria-label={`Select ${item.student.name}`}
                          className="rounded border-white/30 bg-white/10"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">
                          {item.student.name}
                        </div>
                        <div className="text-xs text-white/55">{item.student.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-white/75">
                        Group {item.student.groupId}
                      </td>
                      <td className="py-3 px-4 text-xs text-white/75">
                        {item.monthLabel} ({formatYearMonthLabel(item.dueYearMonth)})
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-rose-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]" />
                          <span>Pending</span>
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right tabular-nums font-mono-num font-bold text-white">
                        {formatPKR(item.remaining)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-white/[0.03] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-white/65">
            Selected: <span className="font-bold text-white">{selectedTargets.length}</span>{' '}
            · Total:{' '}
            <span className="tabular-nums font-mono-num font-bold text-emerald-400">
              {formatPKR(selectedTotal)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-white hover:bg-white/10"
            >
              Close
            </button>
            <button
              type="button"
              disabled={selectedTargets.length === 0}
              onClick={handleMarkSelected}
              className="px-3.5 py-2 rounded-xl bg-[#4F46E5] disabled:opacity-40 text-white text-xs font-semibold hover:bg-[#4338CA]"
            >
              Mark Selected Paid
            </button>
            <button
              type="button"
              disabled={pendingItems.length === 0}
              onClick={handleMarkAllImmediately}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] disabled:opacity-40 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All Paid ({pendingItems.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
