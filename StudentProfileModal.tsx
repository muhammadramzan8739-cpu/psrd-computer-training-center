import React from 'react';
import { X, Printer, PlusCircle, Award } from 'lucide-react';
import { CenterInfo, Student, StudentStatus } from '../types';
import {
  formatDisplayDate,
  formatPKR,
  formatYearMonthLabel,
  getStudentFinancials,
} from '../utils/storage';

interface StudentProfileModalProps {
  student: Student | null;
  centerInfo: CenterInfo;
  onClose: () => void;
  onUpdateStatus: (studentId: string, status: StudentStatus) => void;
  onOpenAddFee: (student: Student) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  centerInfo,
  onClose,
  onUpdateStatus,
  onOpenAddFee,
}) => {
  if (!student) return null;

  const fin = getStudentFinancials(student);

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs print-reset"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="dark-glass-elevated w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden print-reset">
        {/* Top Screen Action Bar (hidden when printing) */}
        <div className="border-b border-white/10 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 no-print">
          <div>
            <h2 id="profile-modal-title" className="font-extrabold text-base text-white">
              Student Profile & Final Khulasa · طالب علم کا مکمل خلاصہ
            </h2>
            <p className="text-xs text-white/60">
              {student.rollNo} · Group {student.groupId} ({student.courseName})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAddFee(student)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-md shadow-indigo-500/25"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add / Edit Fee</span>
            </button>
            <button
              type="button"
              onClick={handlePrintSlip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.06] text-white hover:bg-white/10 text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5 text-violet-300" />
              <span>Print Certificate / Khulasa Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close student profile"
              className="p-1.5 rounded-xl text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable + Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 print-reset">
          {/* Formal Center Header (Visible on Print & Screen) */}
          <div className="border-b border-white/15 pb-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {student.photoDataUrl ? (
                <img
                  src={student.photoDataUrl}
                  alt={student.name}
                  className="w-20 h-20 rounded-xl object-cover border border-white/20 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 font-extrabold text-xl flex items-center justify-center shrink-0">
                  {student.name
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-indigo-300">
                  {centerInfo.centerName}
                </p>
                <p className="font-urdu text-sm text-white/75" dir="rtl">
                  {centerInfo.urduTitle}
                </p>
                <h3 className="font-extrabold text-xl text-white mt-1">
                  {student.name}
                </h3>
                <p className="text-xs text-white/65">
                  S/O {student.fatherName} · Roll No:{' '}
                  <span className="tabular-nums font-mono-num font-semibold text-white">
                    {student.rollNo}
                  </span>
                  {student.isDifferentlyAbled ? (
                    <span className="ml-2 font-semibold text-emerald-400">
                      · Special Offer: Free (Differently Abled)
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Award className="w-4 h-4 text-amber-300" />
                <span>Final Khulasa / Slip</span>
              </div>
              <p className="text-xs text-white/55 mt-1">{centerInfo.address}</p>
              <p className="text-xs tabular-nums font-mono-num text-white/55">
                {centerInfo.phone}
              </p>
              <p className="text-[11px] text-white/50">
                {centerInfo.email} · {centerInfo.website}
              </p>
            </div>
          </div>

          {/* Student Course Status Control (screen only) */}
          <div className="bg-white/[0.04] border border-white/12 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="text-xs">
              <span className="font-semibold text-white/85">Enrollment Status:</span>{' '}
              <span className="text-white/55">
                Mark course as Completed once {student.durationMonths} months finish
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['Active', 'Completed', 'Left'] as StudentStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateStatus(student.id, st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    student.status === st
                      ? st === 'Completed'
                        ? 'bg-[#16A34A] text-white'
                        : st === 'Left'
                        ? 'bg-white/25 text-white'
                        : 'bg-[#4F46E5] text-white'
                      : 'bg-white/[0.05] border border-white/15 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Core Khulasa Dates & Course Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border border-white/12 bg-white/[0.03] rounded-xl p-4 print-surface-light">
            <div>
              <div className="text-xs text-white/55">
                Kab Admission Liya (Admission Date)
              </div>
              <div className="tabular-nums font-mono-num font-bold text-white mt-0.5">
                {formatDisplayDate(student.admissionDate)}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">
                Kab Course Khatam Hua (Course End Date)
              </div>
              <div className="tabular-nums font-mono-num font-bold text-white mt-0.5">
                {formatDisplayDate(student.endDate)}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">Course Name</div>
              <div className="font-semibold text-white mt-0.5">
                Group {student.groupId} — {student.courseName} ({student.durationMonths}{' '}
                Months)
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">Phone & CNIC</div>
              <div className="tabular-nums font-mono-num text-white/85 mt-0.5">
                {student.phone}
                {student.cnic ? ` · CNIC: ${student.cnic}` : ''}
              </div>
            </div>
          </div>

          {/* Month 1 to Month N Fee Breakdown */}
          <div>
            <h4 className="font-extrabold text-sm text-white mb-2">
              Monthly Fee Breakdown · ماہانہ فیس کا مکمل ریکارڈ
            </h4>
            <div className="border border-white/12 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/[0.05] border-b border-white/10 text-xs font-semibold text-white/70 print-surface-light">
                    <th className="py-2.5 px-3.5">Installment</th>
                    <th className="py-2.5 px-3.5">Due Month</th>
                    <th className="py-2.5 px-3.5">Status</th>
                    <th className="py-2.5 px-3.5">Payment Date</th>
                    <th className="py-2.5 px-3.5 text-right">Fee Due</th>
                    <th className="py-2.5 px-3.5 text-right">Amount Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {student.admissionFee > 0 && (
                    <tr className="bg-white/[0.02]">
                      <td className="py-2.5 px-3.5 font-semibold text-white">
                        Admission Fee
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-white/55">At Joining</td>
                      <td className="py-2.5 px-3.5 text-xs font-bold text-emerald-400">
                        Paid
                      </td>
                      <td className="py-2.5 px-3.5 tabular-nums font-mono-num text-xs text-white/75">
                        {formatDisplayDate(student.admissionDate)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums font-mono-num text-white/75">
                        {formatPKR(student.admissionFee)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums font-mono-num font-semibold text-emerald-400">
                        {formatPKR(student.admissionFee)}
                      </td>
                    </tr>
                  )}
                  {student.fees.map((f) => (
                    <tr key={f.monthNumber}>
                      <td className="py-2.5 px-3.5 font-semibold text-white">
                        {f.label} Fee
                      </td>
                      <td className="py-2.5 px-3.5 tabular-nums font-mono-num text-xs text-white/60">
                        {formatYearMonthLabel(f.dueYearMonth)}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs font-bold">
                        {f.status === 'Paid' ? (
                          <span className="text-emerald-400">Paid</span>
                        ) : f.status === 'Partial' ? (
                          <span className="text-amber-300">Partial</span>
                        ) : (
                          <span className="text-rose-400">Not Paid (Pending)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 tabular-nums font-mono-num text-xs text-white/75">
                        {f.paymentDate ? formatDisplayDate(f.paymentDate) : '—'}
                      </td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums font-mono-num text-white/75">
                        {formatPKR(f.amountDue)}
                      </td>
                      <td
                        className={`py-2.5 px-3.5 text-right tabular-nums font-mono-num font-semibold ${
                          f.status === 'Paid'
                            ? 'text-emerald-400'
                            : f.status === 'Partial'
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {formatPKR(f.amountPaid)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Final Financial Totals & Khulasa Status */}
          <div className="bg-white/[0.04] border border-white/12 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-surface-light">
            <div>
              <div className="text-xs text-white/55">Total Fee Banti Thi</div>
              <div className="tabular-nums font-mono-num font-bold text-base text-white mt-0.5">
                {formatPKR(fin.totalBanti)}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">Total Fee Di (Paid)</div>
              <div className="tabular-nums font-mono-num font-bold text-base text-emerald-400 mt-0.5">
                {formatPKR(fin.totalPaid)}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">Baqaya Fee (Remaining)</div>
              <div
                className={`tabular-nums font-mono-num font-bold text-base mt-0.5 ${
                  fin.totalRemaining > 0 ? 'text-rose-400' : 'text-white/75'
                }`}
              >
                {formatPKR(fin.totalRemaining)}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/55">Final Khulasa Status</div>
              <div
                className={`font-extrabold text-sm mt-0.5 ${
                  fin.khulasaStatus === 'Completed'
                    ? 'text-emerald-400'
                    : fin.khulasaStatus === 'Incomplete due to Fee'
                    ? 'text-rose-400'
                    : 'text-indigo-300'
                }`}
              >
                {fin.khulasaStatus}
              </div>
            </div>
          </div>

          {/* Print Signature Footer */}
          <div className="pt-8 flex items-end justify-between text-xs text-white/55">
            <div>
              <div className="w-44 border-t border-white/25 pt-1.5 font-semibold text-white/75">
                Student Signature
              </div>
            </div>
            <div className="text-center">
              <p className="font-urdu text-xs text-white/60" dir="rtl">
                پی ایس آر ڈی کمپیوٹر ٹریننگ سینٹر لاہور
              </p>
            </div>
            <div className="text-right">
              <div className="w-48 border-t border-white/25 pt-1.5 font-semibold text-white/75">
                Principal / Admin Signature
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
