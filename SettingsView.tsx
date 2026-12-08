import React, { useState } from 'react';
import {
  Save,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  AppDataBackup,
  CenterInfo,
  CourseConfig,
  GroupId,
  Student,
} from '../types';
import { formatPKR } from '../utils/storage';

interface SettingsViewProps {
  courses: Record<GroupId, CourseConfig>;
  centerInfo: CenterInfo;
  students: Student[];
  onSaveCourses: (updated: Record<GroupId, CourseConfig>, updateUnpaidInstallments: boolean) => void;
  onSaveCenterInfo: (updated: CenterInfo) => void;
  onImportBackup: (backup: AppDataBackup) => void;
  onResetSampleData: () => void;
  onClearAllStudents: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  courses,
  centerInfo,
  students,
  onSaveCourses,
  onSaveCenterInfo,
  onImportBackup,
  onResetSampleData,
  onClearAllStudents,
}) => {
  const [draftCourses, setDraftCourses] = useState<Record<GroupId, CourseConfig>>(courses);
  const [applyToUnpaid, setApplyToUnpaid] = useState(false);
  const [draftCenter, setDraftCenter] = useState<CenterInfo>(centerInfo);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [confirmAction, setConfirmAction] = useState<'sample' | 'clear' | null>(null);

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleCourseChange = (
    gid: GroupId,
    field: 'name' | 'urduName' | 'modules' | 'durationMonths' | 'admissionFee' | 'monthlyFee',
    value: string
  ) => {
    setDraftCourses((prev) => ({
      ...prev,
      [gid]: {
        ...prev[gid],
        [field]:
          field === 'durationMonths' || field === 'monthlyFee' || field === 'admissionFee'
            ? Math.max(field === 'durationMonths' ? 1 : 0, Number(value) || 0)
            : value,
      },
    }));
  };

  const handleSubmitCourses = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCourses(draftCourses, applyToUnpaid);
    showSuccess('Course fees and durations saved to LocalStorage.');
  };

  const handleSubmitCenter = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCenterInfo(draftCenter);
    showSuccess('Center profile details updated.');
  };

  const handleExportBackup = () => {
    const backup: AppDataBackup = {
      version: 2,
      exportedAt: new Date().toISOString(),
      centerInfo,
      courses,
      students,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PSRD-Lahore-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess('JSON backup downloaded.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppDataBackup;
        if (!parsed || !Array.isArray(parsed.students) || !parsed.courses) {
          showSuccess('Invalid backup file format.');
          return;
        }
        onImportBackup(parsed);
        setDraftCourses(parsed.courses);
        if (parsed.centerInfo) setDraftCenter(parsed.centerInfo);
        showSuccess(`Imported ${parsed.students.length} students successfully.`);
      } catch {
        showSuccess('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white/[0.05] border border-white/15 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-[#4F46E5]';

  return (
    <div className="space-y-6 max-w-5xl">
      {statusMessage && (
        <div className="bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Course Fee & Duration Settings */}
      <form onSubmit={handleSubmitCourses} className="hospital-card p-6 space-y-5">
        <div className="border-b border-white/10 pb-3">
          <h2 className="font-extrabold text-lg text-white">
            Course Fee & Duration Settings · کورس فیس اور مدت
          </h2>
          <p className="text-xs text-white/55 mt-0.5">
            Edit Group A, Group B, and Group C admission fees, monthly fees, modules, and durations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['A', 'B', 'C'] as GroupId[]).map((gid) => {
            const c = draftCourses[gid];
            return (
              <div
                key={gid}
                className="border border-white/12 rounded-2xl p-4 bg-white/[0.03] space-y-3"
              >
                <div className="font-extrabold text-sm text-indigo-300">
                  Group {gid}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => handleCourseChange(gid, 'name', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">
                    Course Modules
                  </label>
                  <input
                    type="text"
                    value={c.modules}
                    onChange={(e) => handleCourseChange(gid, 'modules', e.target.value)}
                    className={`${inputClass} text-xs`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-white/70 mb-1">
                      Duration (Mo)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={c.durationMonths}
                      onChange={(e) =>
                        handleCourseChange(gid, 'durationMonths', e.target.value)
                      }
                      className={`${inputClass} tabular-nums font-mono-num`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/70 mb-1">
                      Adm. Fee (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={c.admissionFee}
                      onChange={(e) =>
                        handleCourseChange(gid, 'admissionFee', e.target.value)
                      }
                      className={`${inputClass} tabular-nums font-mono-num`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">
                    Monthly Fee (Rs.)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={c.monthlyFee}
                    onChange={(e) =>
                      handleCourseChange(gid, 'monthlyFee', e.target.value)
                    }
                    className={`${inputClass} tabular-nums font-mono-num`}
                  />
                </div>

                <div className="text-xs text-white/55 pt-1">
                  Total (Adm + Tuition):{' '}
                  <span className="tabular-nums font-mono-num font-bold text-emerald-400">
                    {formatPKR(c.admissionFee + c.monthlyFee * c.durationMonths)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs text-white/75 cursor-pointer">
          <input
            type="checkbox"
            checked={applyToUnpaid}
            onChange={(e) => setApplyToUnpaid(e.target.checked)}
            className="rounded border-white/25 bg-white/10"
          />
          <span>
            Also update unpaid pending installments of existing Active students to new monthly fee
          </span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-md shadow-indigo-500/25"
          >
            <Save className="w-4 h-4" />
            <span>Save Course Settings</span>
          </button>
        </div>
      </form>

      {/* Center Info for Printed Slips */}
      <form onSubmit={handleSubmitCenter} className="hospital-card p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h2 className="font-extrabold text-lg text-white">
            Institute Details (For Certificates & Reports)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Center Name
            </label>
            <input
              type="text"
              value={draftCenter.centerName}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, centerName: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Urdu Title
            </label>
            <input
              type="text"
              dir="rtl"
              value={draftCenter.urduTitle}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, urduTitle: e.target.value })
              }
              className={`${inputClass} font-urdu`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Address
            </label>
            <input
              type="text"
              value={draftCenter.address}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, address: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={draftCenter.phone}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, phone: e.target.value })
              }
              className={`${inputClass} tabular-nums font-mono-num`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={draftCenter.email}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, email: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Website
            </label>
            <input
              type="text"
              value={draftCenter.website}
              onChange={(e) =>
                setDraftCenter({ ...draftCenter, website: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-md shadow-indigo-500/25"
          >
            <Save className="w-4 h-4" />
            <span>Save Center Details</span>
          </button>
        </div>
      </form>

      {/* Offline LocalStorage Data Management */}
      <div className="hospital-card p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h2 className="font-extrabold text-lg text-white">
            Offline Data & Backup · بیک اپ اور ڈیٹا مینجمنٹ
          </h2>
          <p className="text-xs text-white/55 mt-0.5">
            All {students.length} student records are stored offline in your browser LocalStorage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] shadow-md shadow-indigo-500/25"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] text-white text-xs font-semibold hover:bg-white/10 cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Import JSON Backup</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>

          {confirmAction === 'sample' ? (
            <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/15 px-3 py-1.5 rounded-xl">
              <span className="text-xs font-semibold text-white">
                Load sample students?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  setConfirmAction(null);
                  showSuccess('Sample PSRD Lahore students loaded.');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#4F46E5] text-white text-xs font-semibold"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-2.5 py-1 rounded-lg border border-white/15 text-xs font-semibold text-white/80"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmAction('sample')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] text-white text-xs font-semibold hover:bg-white/10"
            >
              <RotateCcw className="w-4 h-4 text-violet-300" />
              <span>Reload Sample Data</span>
            </button>
          )}

          {confirmAction === 'clear' ? (
            <div className="inline-flex items-center gap-2 bg-rose-500/15 px-3 py-1.5 rounded-xl border border-rose-500/35">
              <span className="text-xs font-semibold text-rose-300">
                Delete ALL {students.length} students?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAllStudents();
                  setConfirmAction(null);
                  showSuccess('All student records cleared.');
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Delete All
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/[0.06] text-xs font-semibold text-white"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmAction('clear')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-300 text-xs font-semibold hover:bg-rose-500/20"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Records</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
