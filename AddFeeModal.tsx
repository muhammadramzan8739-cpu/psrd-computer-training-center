import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { FeeStatus, Student } from '../types';
import { formatPKR, formatYearMonthLabel, getTodayISO } from '../utils/storage';

interface AddFeeModalProps {
  student: Student | null;
  onClose: () => void;
  onSaveFee: (
    studentId: string,
    monthNumber: number,
    amountPaid: number,
    paymentDate: string,
    status: FeeStatus
  ) => void;
}

export const AddFeeModal: React.FC<AddFeeModalProps> = ({
  student,
  onClose,
  onSaveFee,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [amountPaid, setAmountPaid] = useState<string>('0');
  const [paymentDate, setPaymentDate] = useState<string>(getTodayISO());
  const [statusChoice, setStatusChoice] = useState<'Paid' | 'Not Paid' | 'Partial'>('Paid');

  useEffect(() => {
    if (!student) return;
    const firstUnpaid = student.fees.find((f) => f.status !== 'Paid') ?? student.fees[0];
    if (firstUnpaid) {
      setSelectedMonth(firstUnpaid.monthNumber);
      setAmountPaid(String(firstUnpaid.amountDue));
      setPaymentDate(firstUnpaid.paymentDate || getTodayISO());
      setStatusChoice('Paid');
    }
  }, [student]);

  if (!student) return null;

  const currentInstallment =
    student.fees.find((f) => f.monthNumber === selectedMonth) ?? student.fees[0];

  const handleMonthChange = (monthNum: number) => {
    setSelectedMonth(monthNum);
    const inst = student.fees.find((f) => f.monthNumber === monthNum);
    if (!inst) return;

    if (inst.status === 'Paid') {
      setStatusChoice('Paid');
      setAmountPaid(String(inst.amountPaid));
      setPaymentDate(inst.paymentDate || getTodayISO());
    } else if (inst.status === 'Partial') {
      setStatusChoice('Paid');
      setAmountPaid(String(inst.amountDue));
      setPaymentDate(inst.paymentDate || getTodayISO());
    } else {
      setStatusChoice('Paid');
      setAmountPaid(String(inst.amountDue));
      setPaymentDate(getTodayISO());
    }
  };

  const handleStatusChange = (choice: 'Paid' | 'Not Paid' | 'Partial') => {
    setStatusChoice(choice);
    if (!currentInstallment) return;
    if (choice === 'Paid') {
      setAmountPaid(String(currentInstallment.amountDue));
      if (!paymentDate) setPaymentDate(getTodayISO());
    } else if (choice === 'Not Paid') {
      setAmountPaid('0');
      setPaymentDate('');
    } else {
      const half = Math.round(currentInstallment.amountDue / 2);
      if (Number(amountPaid) <= 0 || Number(amountPaid) >= currentInstallment.amountDue) {
        setAmountPaid(String(half));
      }
      if (!paymentDate) setPaymentDate(getTodayISO());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInstallment) return;

    const mappedStatus: FeeStatus =
      statusChoice === 'Not Paid' ? 'Pending' : statusChoice;

    let finalAmount = Math.max(0, Number(amountPaid) || 0);
    if (mappedStatus === 'Pending') {
      finalAmount = 0;
    } else if (mappedStatus === 'Paid' && finalAmount === 0) {
      finalAmount = currentInstallment.amountDue;
    }

    onSaveFee(
      student.id,
      currentInstallment.monthNumber,
      finalAmount,
      mappedStatus === 'Pending' ? '' : paymentDate || getTodayISO(),
      mappedStatus
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-fee-title"
    >
      <div className="dark-glass-elevated w-full max-w-lg overflow-hidden">
        {/* Modal Header */}
        <div className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="add-fee-title" className="font-extrabold text-base text-white">
              Monthly Fee Payment · ماہانہ فیس اندراج
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              {student.name} · Group {student.groupId} ({student.courseName})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fee popup"
            className="p-1.5 rounded-xl text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Student Summary Strip */}
          <div className="bg-white/[0.04] border border-white/12 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div>
              <span className="text-white/55">Student Name:</span>{' '}
              <span className="font-bold text-white">{student.name}</span>
            </div>
            <div>
              <span className="text-white/55">Monthly Fee:</span>{' '}
              <span className="tabular-nums font-mono-num font-bold text-indigo-300">
                {formatPKR(currentInstallment?.amountDue ?? student.monthlyFee)}
              </span>
            </div>
          </div>

          {/* Month Selector */}
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-2">
              Select Month · مہینہ منتخب کریں
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {student.fees.map((inst) => {
                const isSelected = inst.monthNumber === selectedMonth;
                return (
                  <button
                    key={inst.monthNumber}
                    type="button"
                    onClick={() => handleMonthChange(inst.monthNumber)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#4F46E5] border-indigo-400 text-white shadow-md shadow-indigo-500/25'
                        : 'bg-white/[0.04] border-white/12 hover:border-indigo-400/50 text-white/80'
                    }`}
                  >
                    <div className="text-xs font-bold">{inst.label}</div>
                    <div
                      className={`text-[11px] tabular-nums font-mono-num ${
                        isSelected ? 'text-indigo-100' : 'text-white/50'
                      }`}
                    >
                      {formatYearMonthLabel(inst.dueYearMonth)}
                    </div>
                    <div
                      className={`text-[11px] font-bold mt-1 ${
                        inst.status === 'Paid'
                          ? isSelected
                            ? 'text-emerald-200'
                            : 'text-emerald-400'
                          : inst.status === 'Partial'
                          ? isSelected
                            ? 'text-amber-200'
                            : 'text-amber-300'
                          : isSelected
                          ? 'text-rose-200'
                          : 'text-rose-400'
                      }`}
                    >
                      {inst.status === 'Pending' ? 'Pending' : inst.status}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Selector */}
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-2">
              Fee Status · فیس کی حیثیت
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Paid', 'Not Paid', 'Partial'] as const).map((st) => {
                const active = statusChoice === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(st)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? st === 'Not Paid'
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : st === 'Partial'
                          ? 'bg-amber-600 border-amber-500 text-white'
                          : 'bg-[#16A34A] border-emerald-500 text-white'
                        : 'bg-white/[0.04] border-white/15 text-white/75 hover:bg-white/[0.08]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount Paid & Date of Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="fee-amount"
                className="block text-xs font-semibold text-white/75 mb-1.5"
              >
                Amount Paid (Rs.) · ادا شدہ رقم
              </label>
              <input
                id="fee-amount"
                type="number"
                min="0"
                disabled={statusChoice === 'Not Paid'}
                value={amountPaid}
                onChange={(e) => {
                  const val = e.target.value;
                  setAmountPaid(val);
                  const num = Number(val) || 0;
                  if (currentInstallment) {
                    if (num === 0) setStatusChoice('Not Paid');
                    else if (num < currentInstallment.amountDue) setStatusChoice('Partial');
                    else setStatusChoice('Paid');
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums font-mono-num bg-white/[0.05] border border-white/15 rounded-xl text-white disabled:opacity-40 focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label
                htmlFor="fee-date"
                className="block text-xs font-semibold text-white/75 mb-1.5"
              >
                Date of Payment · ادائیگی کی تاریخ
              </label>
              <input
                id="fee-date"
                type="date"
                disabled={statusChoice === 'Not Paid'}
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums font-mono-num bg-white/[0.05] border border-white/15 rounded-xl text-white disabled:opacity-40 focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-white hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-md shadow-indigo-500/25"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Fee Record</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
