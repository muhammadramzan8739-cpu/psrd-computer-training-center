import React, { useMemo, useState } from 'react';
import {
  Printer,
  MessageCircle,
  Copy,
  Check,
  Download,
} from 'lucide-react';
import { CenterInfo, Student } from '../types';
import {
  MONTH_NAMES,
  formatDisplayDate,
  formatPKR,
} from '../utils/storage';

interface MonthlyReportViewProps {
  students: Student[];
  centerInfo: CenterInfo;
  onViewProfile: (student: Student) => void;
}

export const MonthlyReportView: React.FC<MonthlyReportViewProps> = ({
  students,
  centerInfo,
  onViewProfile,
}) => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [copied, setCopied] = useState(false);

  const selectedYM = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const selectedMonthLabel = `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`;

  const yearOptions = useMemo(() => {
    const years = new Set<number>([
      now.getFullYear() - 1,
      now.getFullYear(),
      now.getFullYear() + 1,
    ]);
    for (const s of students) {
      const y = Number(s.admissionDate.slice(0, 4));
      if (!Number.isNaN(y) && y > 2000) years.add(y);
    }
    return Array.from(years).sort((a, b) => a - b);
  }, [students]);

  const report = useMemo(() => {
    const newAdmissions = students.filter(
      (s) => s.admissionDate.slice(0, 7) === selectedYM
    );

    const groupACount = newAdmissions.filter((s) => s.groupId === 'A').length;
    const groupBCount = newAdmissions.filter((s) => s.groupId === 'B').length;
    const groupCCount = newAdmissions.filter((s) => s.groupId === 'C').length;

    let totalCollected = 0;
    for (const s of students) {
      if (s.admissionDate.slice(0, 7) === selectedYM) {
        totalCollected += s.admissionFee || 0;
      }
      for (const f of s.fees) {
        if (f.amountPaid > 0 && f.paymentDate.slice(0, 7) === selectedYM) {
          totalCollected += f.amountPaid;
        }
      }
    }

    const unpaidStudents: Array<{
      student: Student;
      monthLabel: string;
      dueAmount: number;
    }> = [];

    for (const s of students) {
      if (s.status === 'Left') continue;
      const dueInMonth = s.fees.filter(
        (f) => f.dueYearMonth === selectedYM && f.status !== 'Paid'
      );
      if (dueInMonth.length > 0) {
        const dueAmount = dueInMonth.reduce(
          (acc, f) => acc + Math.max(0, f.amountDue - f.amountPaid),
          0
        );
        unpaidStudents.push({
          student: s,
          monthLabel: dueInMonth.map((f) => f.label).join(', '),
          dueAmount,
        });
      }
    }

    return {
      newAdmissions,
      groupACount,
      groupBCount,
      groupCCount,
      totalCollected,
      unpaidStudents,
    };
  }, [students, selectedYM]);

  const whatsappText = useMemo(() => {
    const lines = [
      `*${centerInfo.centerName}*`,
      `Monthly Report: *${selectedMonthLabel}*`,
      ``,
      `1. Naye Admissions: *${report.newAdmissions.length}*`,
      `   - Group A (Office Automation): ${report.groupACount}`,
      `   - Group B (Designing): ${report.groupBCount}`,
      `   - Group C (WEB Development): ${report.groupCCount}`,
      `2. Total Fee Collected: *${formatPKR(report.totalCollected)}*`,
      `3. Fee Pending Students: *${report.unpaidStudents.length}*`,
    ];

    if (report.newAdmissions.length > 0) {
      lines.push('', '*New Admissions List:*');
      report.newAdmissions.forEach((s, idx) => {
        lines.push(
          `${idx + 1}. ${s.name} (Group ${s.groupId} - ${s.courseName}) - ${formatDisplayDate(s.admissionDate)}`
        );
      });
    }

    if (report.unpaidStudents.length > 0) {
      lines.push('', '*Unpaid / Pending Fee Students:*');
      report.unpaidStudents.forEach((u, idx) => {
        lines.push(
          `${idx + 1}. ${u.student.name} (${u.student.phone}) - ${formatPKR(u.dueAmount)}`
        );
      });
    }

    return lines.join('\n');
  }, [centerInfo.centerName, selectedMonthLabel, report]);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCSV = () => {
    const rows: string[][] = [
      ['PSRD Computer Training Center Lahore — Monthly Report', selectedMonthLabel],
      ['New Admissions Total', String(report.newAdmissions.length)],
      ['Group A Admissions', String(report.groupACount)],
      ['Group B Admissions', String(report.groupBCount)],
      ['Group C Admissions', String(report.groupCCount)],
      ['Total Fee Collected (PKR)', String(report.totalCollected)],
      ['Unpaid Students Count', String(report.unpaidStudents.length)],
      [],
      ['NEW ADMISSIONS LIST'],
      ['Roll No', 'Student Name', 'Father Name', 'Course', 'Phone', 'Admission Date'],
      ...report.newAdmissions.map((s) => [
        s.rollNo,
        s.name,
        s.fatherName,
        `Group ${s.groupId} - ${s.courseName}`,
        s.phone,
        s.admissionDate,
      ]),
      [],
      ['UNPAID FEE STUDENTS FOR MONTH'],
      ['Roll No', 'Student Name', 'Group', 'Phone', 'Installment', 'Pending Amount (PKR)'],
      ...report.unpaidStudents.map((u) => [
        u.student.rollNo,
        u.student.name,
        `Group ${u.student.groupId}`,
        u.student.phone,
        u.monthLabel,
        String(u.dueAmount),
      ]),
    ];

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PSRD-Monthly-Report-${selectedYM}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Controls & Action Bar */}
      <div className="hospital-card p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="report-month" className="block text-xs font-semibold text-white/70 mb-1">
              Select Month · مہینہ
            </label>
            <select
              id="report-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3.5 py-2 text-sm font-semibold bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#4F46E5]"
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-year" className="block text-xs font-semibold text-white/70 mb-1">
              Select Year · سال
            </label>
            <select
              id="report-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3.5 py-2 text-sm tabular-nums font-mono-num font-semibold bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#4F46E5]"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-white hover:bg-white/10"
          >
            <Download className="w-4 h-4 text-violet-300" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-md shadow-indigo-500/25"
          >
            <Printer className="w-4 h-4" />
            <span>Download / Print Report</span>
          </button>
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-white hover:bg-white/10"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4 text-white/70" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold shadow-md shadow-emerald-600/20"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Printable Report Body */}
      <div className="hospital-card p-6 sm:p-7 space-y-6 print-reset">
        {/* Report Title Header */}
        <div className="border-b border-white/15 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-indigo-300">{centerInfo.centerName}</p>
            <h2 className="font-extrabold text-xl text-white mt-0.5">
              Monthly Report — {selectedMonthLabel}
            </h2>
            <p className="font-urdu text-sm text-white/65" dir="rtl">
              ماہانہ کارکردگی، داخلوں اور فیس کی تفصیلی رپورٹ
            </p>
          </div>
          <div className="text-xs text-white/55 sm:text-right">
            <div>{centerInfo.address}</div>
            <div className="tabular-nums font-mono-num">{centerInfo.phone}</div>
            <div>
              {centerInfo.email} · {centerInfo.website}
            </div>
          </div>
        </div>

        {/* 4 Summary Questions in Urdu + English */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-white/12 bg-white/[0.03] rounded-xl p-4 print-surface-light">
            <p className="text-xs font-semibold text-white/60">
              Is mahine kitne naye students ne admission liya?
            </p>
            <p className="tabular-nums font-mono-num text-2xl font-extrabold text-white mt-1.5">
              {report.newAdmissions.length} Students
            </p>
          </div>

          <div className="border border-white/12 bg-white/[0.03] rounded-xl p-4 print-surface-light">
            <p className="text-xs font-semibold text-white/60">
              Kis course me kitne admission hue?
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-white/85">
              <span>
                Group A: <span className="tabular-nums font-mono-num text-indigo-300">{report.groupACount}</span>
              </span>
              <span>
                Group B: <span className="tabular-nums font-mono-num text-violet-300">{report.groupBCount}</span>
              </span>
              <span>
                Group C: <span className="tabular-nums font-mono-num text-emerald-400">{report.groupCCount}</span>
              </span>
            </div>
          </div>

          <div className="border border-white/12 bg-white/[0.03] rounded-xl p-4 print-surface-light">
            <p className="text-xs font-semibold text-white/60">
              Is mahine total kitni fee collect hui?
            </p>
            <p className="tabular-nums font-mono-num text-2xl font-extrabold text-emerald-400 mt-1.5">
              {formatPKR(report.totalCollected)}
            </p>
          </div>

          <div className="border border-white/12 bg-white/[0.03] rounded-xl p-4 print-surface-light">
            <p className="text-xs font-semibold text-white/60">
              Kitne students ne fee NAHI di? (Pending)
            </p>
            <p className="tabular-nums font-mono-num text-2xl font-extrabold text-rose-400 mt-1.5">
              {report.unpaidStudents.length} Students
            </p>
          </div>
        </div>

        {/* List of New Admissions */}
        <div>
          <h3 className="font-extrabold text-sm text-white mb-2">
            List of New Admissions ({selectedMonthLabel}) · نئے داخلوں کی فہرست
          </h3>
          {report.newAdmissions.length === 0 ? (
            <div className="border border-white/12 rounded-xl p-5 text-xs text-white/55 text-center">
              No new admissions recorded in {selectedMonthLabel}.
            </div>
          ) : (
            <div className="border border-white/12 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/[0.05] border-b border-white/10 text-xs font-semibold text-white/70 print-surface-light">
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-4">Course / Group</th>
                    <th className="py-2.5 px-4">Phone</th>
                    <th className="py-2.5 px-4">Admission Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {report.newAdmissions.map((s) => (
                    <tr key={s.id} className="hover:bg-white/[0.04]">
                      <td className="py-2.5 px-4 font-semibold text-white">
                        <button
                          type="button"
                          onClick={() => onViewProfile(s)}
                          className="hover:underline text-left"
                        >
                          {s.name}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-white/75">
                        Group {s.groupId} — {s.courseName}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums font-mono-num text-xs text-white/75">
                        {s.phone}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums font-mono-num text-xs text-white/75">
                        {formatDisplayDate(s.admissionDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* List of Unpaid Fee Students */}
        <div>
          <h3 className="font-extrabold text-sm text-rose-400 mb-2">
            Unpaid Fee Students ({selectedMonthLabel}) · جن طلبہ نے فیس ادا نہیں کی
          </h3>
          {report.unpaidStudents.length === 0 ? (
            <div className="border border-white/12 rounded-xl p-5 text-xs text-emerald-400 font-semibold text-center">
              All students with installments due in {selectedMonthLabel} have paid!
            </div>
          ) : (
            <div className="border border-white/12 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-rose-500/10 border-b border-rose-500/20 text-xs font-semibold text-rose-300 print-surface-light">
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-4">Group</th>
                    <th className="py-2.5 px-4">Phone</th>
                    <th className="py-2.5 px-4">Installment</th>
                    <th className="py-2.5 px-4 text-right">Due Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {report.unpaidStudents.map((u) => (
                    <tr key={u.student.id} className="hover:bg-white/[0.04]">
                      <td className="py-2.5 px-4 font-semibold text-white">
                        <button
                          type="button"
                          onClick={() => onViewProfile(u.student)}
                          className="hover:underline text-left"
                        >
                          {u.student.name}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-white/75">
                        Group {u.student.groupId} · {u.student.courseName}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums font-mono-num text-xs text-white/75">
                        {u.student.phone}
                      </td>
                      <td className="py-2.5 px-4 text-xs font-semibold text-rose-400">
                        {u.monthLabel} (Pending)
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums font-mono-num font-bold text-rose-400">
                        {formatPKR(u.dueAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
