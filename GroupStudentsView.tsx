import React, { useState } from 'react';
import {
  Eye,
  PlusCircle,
  Trash2,
  UserPlus,
  CheckSquare,
} from 'lucide-react';
import {
  CourseConfig,
  FilterMode,
  GroupId,
  Student,
} from '../types';
import {
  filterStudents,
  formatDisplayDate,
  formatPKR,
  getStudentFinancials,
} from '../utils/storage';

interface GroupStudentsViewProps {
  activeGroup: GroupId;
  onSelectGroup: (group: GroupId) => void;
  students: Student[];
  courses: Record<GroupId, CourseConfig>;
  searchQuery: string;
  filterMode: FilterMode;
  onViewProfile: (student: Student) => void;
  onAddFee: (student: Student) => void;
  onRemoveStudent: (studentId: string) => void;
  onNewAdmissionForGroup: (group: GroupId) => void;
  onOpenBulkFee: (group: GroupId) => void;
}

export const GroupStudentsView: React.FC<GroupStudentsViewProps> = ({
  activeGroup,
  onSelectGroup,
  students,
  courses,
  searchQuery,
  filterMode,
  onViewProfile,
  onAddFee,
  onRemoveStudent,
  onNewAdmissionForGroup,
  onOpenBulkFee,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const course = courses[activeGroup];
  const groupStudents = students.filter((s) => s.groupId === activeGroup);
  const visibleStudents = filterStudents(groupStudents, searchQuery, filterMode);

  const groupTabs: GroupId[] = ['A', 'B', 'C'];

  return (
    <div className="space-y-5">
      {/* 3 Group Tabs */}
      <div className="hospital-card p-2.5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 flex-wrap rounded-2xl border border-white/10 bg-white/[0.03] p-1"
          role="tablist"
          aria-label="Course Groups"
        >
          {groupTabs.map((gid) => {
            const c = courses[gid];
            const count = students.filter((s) => s.groupId === gid).length;
            const isActive = activeGroup === gid;
            return (
              <button
                key={gid}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setConfirmDeleteId(null);
                  onSelectGroup(gid);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span>Group {gid}</span>
                <span className="hidden sm:inline font-normal opacity-80">· {c.name}</span>
                <span
                  className={`tabular-nums font-mono-num text-xs ${
                    isActive ? 'text-indigo-200' : 'text-white/50'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenBulkFee(activeGroup)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10 whitespace-nowrap"
          >
            <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Monthly Fee Collection</span>
          </button>
          <button
            type="button"
            onClick={() => onNewAdmissionForGroup(activeGroup)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-md shadow-indigo-500/25 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Admit to Group {activeGroup}</span>
          </button>
        </div>
      </div>

      {/* Course Meta Header */}
      <div className="hospital-card px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-extrabold text-lg text-white">
              Group {activeGroup}: {course.name}
            </h2>
            <span className="font-urdu text-sm text-violet-300" dir="rtl">
              {course.urduName}
            </span>
          </div>
          <p className="text-xs text-white/65 mt-1">
            Modules: <span className="font-medium text-white/90">{course.modules}</span>
          </p>
          <p className="text-xs text-white/55 mt-1">
            Duration:{' '}
            <span className="font-semibold text-white/85">{course.durationMonths} Months</span>
            <span className="mx-2" aria-hidden="true">·</span>
            Admission Fee:{' '}
            <span className="tabular-nums font-mono-num font-semibold text-white/85">
              {formatPKR(course.admissionFee)}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            Monthly Fee:{' '}
            <span className="tabular-nums font-mono-num font-semibold text-indigo-300">
              {formatPKR(course.monthlyFee)}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="text-emerald-400">Free for Differently Abled Persons</span>
          </p>
        </div>
        <div className="text-xs text-white/55 tabular-nums font-mono-num shrink-0">
          Showing {visibleStudents.length} of {groupStudents.length} students
        </div>
      </div>

      {/* Students Table */}
      <div className="hospital-card overflow-hidden">
        {visibleStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-white/85">
              {groupStudents.length === 0
                ? `No students enrolled in Group ${activeGroup} (${course.name}) yet.`
                : 'No students match your current search or filter.'}
            </p>
            <p className="text-xs text-white/55 mt-1">
              {groupStudents.length === 0
                ? 'Click "Admit to Group" above to register a new student and auto-create their monthly fee record.'
                : 'Try clearing the search box or switching the filter back to All.'}
            </p>
            {groupStudents.length === 0 && (
              <button
                type="button"
                onClick={() => onNewAdmissionForGroup(activeGroup)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA]"
              >
                <UserPlus className="w-4 h-4" />
                <span>New Admission</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.05] border-b border-white/10 text-white/70 text-xs font-semibold">
                  <th className="py-3.5 px-5">Student Name</th>
                  <th className="py-3.5 px-5">Phone</th>
                  <th className="py-3.5 px-5">Admission Date</th>
                  <th className="py-3.5 px-5">Course End Date</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Total Paid</th>
                  <th className="py-3.5 px-5 text-right">Total Remaining</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {visibleStudents.map((s) => {
                  const fin = getStudentFinancials(s);
                  const isConfirmingDelete = confirmDeleteId === s.id;

                  return (
                    <tr key={s.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          {s.photoDataUrl ? (
                            <img
                              src={s.photoDataUrl}
                              alt={s.name}
                              className="w-9 h-9 rounded-xl object-cover border border-white/20 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-200 font-bold text-xs flex items-center justify-center shrink-0 border border-indigo-400/30">
                              {s.name
                                .split(' ')
                                .map((p) => p[0])
                                .slice(0, 2)
                                .join('')
                                .toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">
                              {s.name}
                            </div>
                            <div className="text-xs text-white/55 truncate">
                              S/O {s.fatherName} · {s.rollNo}
                              {s.isDifferentlyAbled ? ' · Free (Differently Abled)' : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75 whitespace-nowrap">
                        {s.phone}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75 whitespace-nowrap">
                        {formatDisplayDate(s.admissionDate)}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums font-mono-num text-xs text-white/75 whitespace-nowrap">
                        {formatDisplayDate(s.endDate)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="text-xs font-semibold">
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
                        </div>
                        {fin.hasPendingFee && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-400 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]" />
                            <span>Pending Fee</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right tabular-nums font-mono-num font-semibold text-emerald-400 whitespace-nowrap">
                        {formatPKR(fin.totalPaid)}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right tabular-nums font-mono-num font-bold whitespace-nowrap ${
                          fin.totalRemaining > 0 ? 'text-rose-400' : 'text-white/50'
                        }`}
                      >
                        {formatPKR(fin.totalRemaining)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-xs text-rose-400 font-semibold mr-1">
                              Remove?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveStudent(s.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onViewProfile(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Profile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddFee(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>Add Fee</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(s.id)}
                              aria-label={`Remove ${s.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
