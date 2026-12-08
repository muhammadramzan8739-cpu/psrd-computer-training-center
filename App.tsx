import { useEffect, useState } from 'react';
import {
  AppDataBackup,
  CenterInfo,
  CourseConfig,
  FeeStatus,
  FilterMode,
  GroupId,
  NavSection,
  Student,
  StudentStatus,
} from './types';
import {
  buildSampleStudents,
  loadCenterInfo,
  loadCourses,
  loadStudents,
  saveCenterInfo,
  saveCourses,
  saveStudents,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { GroupStudentsView } from './components/GroupStudentsView';
import { AdmissionFormView } from './components/AdmissionFormView';
import { MonthlyReportView } from './components/MonthlyReportView';
import { SettingsView } from './components/SettingsView';
import { AddFeeModal } from './components/AddFeeModal';
import { BulkFeeModal } from './components/BulkFeeModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { FeeStructureView } from './components/FeeStructureView';

export default function App() {
  const [courses, setCourses] = useState<Record<GroupId, CourseConfig>>(() => loadCourses());
  const [centerInfo, setCenterInfo] = useState<CenterInfo>(() => loadCenterInfo());
  const [students, setStudents] = useState<Student[]>(() => loadStudents(loadCourses()));

  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [admissionPresetGroup, setAdmissionPresetGroup] = useState<GroupId>('A');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const [profileStudentId, setProfileStudentId] = useState<string | null>(null);
  const [feeStudentId, setFeeStudentId] = useState<string | null>(null);
  const [bulkFeeOpen, setBulkFeeOpen] = useState(false);
  const [bulkFeeGroup, setBulkFeeGroup] = useState<GroupId | 'ALL'>('ALL');

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  useEffect(() => {
    saveCenterInfo(centerInfo);
  }, [centerInfo]);

  const profileStudent =
    students.find((s) => s.id === profileStudentId) ?? null;
  const feeStudent =
    students.find((s) => s.id === feeStudentId) ?? null;

  const handleOpenAdmission = (presetGroup: GroupId = 'A') => {
    setAdmissionPresetGroup(presetGroup);
    setActiveNav('admission');
  };

  const handleCreateStudent = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
    setActiveNav(`group-${newStudent.groupId}` as NavSection);
    setSearchQuery('');
    setFilterMode('all');
  };

  const handleRemoveStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    if (profileStudentId === studentId) setProfileStudentId(null);
    if (feeStudentId === studentId) setFeeStudentId(null);
  };

  const handleUpdateStudentStatus = (studentId: string, status: StudentStatus) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    );
  };

  const handleSaveFee = (
    studentId: string,
    monthNumber: number,
    amountPaid: number,
    paymentDate: string,
    status: FeeStatus
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          fees: s.fees.map((f) =>
            f.monthNumber === monthNumber
              ? { ...f, amountPaid, paymentDate, status }
              : f
          ),
        };
      })
    );
  };

  const handleMarkBulkPaid = (
    targets: Array<{ studentId: string; monthNumber: number }>,
    paymentDate: string
  ) => {
    const targetSet = new Set(targets.map((t) => `${t.studentId}__${t.monthNumber}`));
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        fees: s.fees.map((f) => {
          if (!targetSet.has(`${s.id}__${f.monthNumber}`)) return f;
          return {
            ...f,
            amountPaid: f.amountDue,
            paymentDate,
            status: 'Paid',
          };
        }),
      }))
    );
  };

  const handleSaveCourses = (
    updated: Record<GroupId, CourseConfig>,
    updateUnpaidInstallments: boolean
  ) => {
    setCourses(updated);
    if (updateUnpaidInstallments) {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.status !== 'Active') return s;
          const newCourse = updated[s.groupId];
          return {
            ...s,
            courseName: newCourse.name,
            monthlyFee: newCourse.monthlyFee,
            fees: s.fees.map((f) =>
              f.status === 'Pending'
                ? { ...f, amountDue: newCourse.monthlyFee }
                : f
            ),
          };
        })
      );
    }
  };

  const handleImportBackup = (backup: AppDataBackup) => {
    if (backup.courses) setCourses(backup.courses);
    if (backup.centerInfo) setCenterInfo(backup.centerInfo);
    if (Array.isArray(backup.students)) setStudents(backup.students);
  };

  const handleResetSampleData = () => {
    setStudents(buildSampleStudents(courses));
  };

  const handleClearAllStudents = () => {
    setStudents([]);
  };

  const activeGroupId: GroupId | null =
    activeNav === 'group-A'
      ? 'A'
      : activeNav === 'group-B'
      ? 'B'
      : activeNav === 'group-C'
      ? 'C'
      : null;

  return (
    <div className="min-h-screen bg-insight-canvas text-white">
      {/* Main App Shell (hidden during modal slip print when profileStudent is open) */}
      <div className={`min-h-screen flex flex-col ${profileStudent ? 'no-print' : ''}`}>
        <Sidebar
          activeNav={activeNav}
          onNavigate={setActiveNav}
          students={students}
          courses={courses}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          isExpanded={sidebarExpanded}
          onHoverChange={setSidebarExpanded}
        />

        <div
          className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarExpanded ? 'lg:pl-[280px]' : 'lg:pl-[92px]'
          }`}
        >
          <TopBar
            activeNav={activeNav}
            onNavigate={setActiveNav}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterMode={filterMode}
            onFilterChange={setFilterMode}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNewAdmission={() => handleOpenAdmission(activeGroupId ?? 'A')}
          />

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1380px] w-full mx-auto">
            {activeNav === 'dashboard' && (
              <DashboardView
                students={students}
                courses={courses}
                searchQuery={searchQuery}
                filterMode={filterMode}
                onNavigate={setActiveNav}
                onViewProfile={(s) => setProfileStudentId(s.id)}
                onAddFee={(s) => setFeeStudentId(s.id)}
                onOpenBulkFee={() => {
                  setBulkFeeGroup('ALL');
                  setBulkFeeOpen(true);
                }}
              />
            )}

            {activeNav === 'fee-structure' && (
              <FeeStructureView
                courses={courses}
                centerInfo={centerInfo}
                onApplyNow={(groupId) => handleOpenAdmission(groupId ?? 'A')}
              />
            )}

            {activeGroupId && (
              <GroupStudentsView
                activeGroup={activeGroupId}
                onSelectGroup={(g) => setActiveNav(`group-${g}` as NavSection)}
                students={students}
                courses={courses}
                searchQuery={searchQuery}
                filterMode={filterMode}
                onViewProfile={(s) => setProfileStudentId(s.id)}
                onAddFee={(s) => setFeeStudentId(s.id)}
                onRemoveStudent={handleRemoveStudent}
                onNewAdmissionForGroup={(g) => handleOpenAdmission(g)}
                onOpenBulkFee={(g) => {
                  setBulkFeeGroup(g);
                  setBulkFeeOpen(true);
                }}
              />
            )}

            {activeNav === 'admission' && (
              <AdmissionFormView
                key={admissionPresetGroup}
                courses={courses}
                existingStudents={students}
                initialGroup={admissionPresetGroup}
                onSubmitStudent={handleCreateStudent}
                onCancel={() => setActiveNav('dashboard')}
              />
            )}

            {activeNav === 'report' && (
              <MonthlyReportView
                students={students}
                centerInfo={centerInfo}
                onViewProfile={(s) => setProfileStudentId(s.id)}
              />
            )}

            {activeNav === 'settings' && (
              <SettingsView
                courses={courses}
                centerInfo={centerInfo}
                students={students}
                onSaveCourses={handleSaveCourses}
                onSaveCenterInfo={setCenterInfo}
                onImportBackup={handleImportBackup}
                onResetSampleData={handleResetSampleData}
                onClearAllStudents={handleClearAllStudents}
              />
            )}
          </main>
        </div>
      </div>

      {/* Modals */}
      <AddFeeModal
        student={feeStudent}
        onClose={() => setFeeStudentId(null)}
        onSaveFee={handleSaveFee}
      />

      <BulkFeeModal
        key={bulkFeeOpen ? `bulk-${bulkFeeGroup}` : 'bulk-closed'}
        isOpen={bulkFeeOpen}
        initialGroup={bulkFeeGroup}
        students={students}
        onClose={() => setBulkFeeOpen(false)}
        onMarkBulkPaid={handleMarkBulkPaid}
      />

      <StudentProfileModal
        student={profileStudent}
        centerInfo={centerInfo}
        onClose={() => setProfileStudentId(null)}
        onUpdateStatus={handleUpdateStudentStatus}
        onOpenAddFee={(s) => setFeeStudentId(s.id)}
      />
    </div>
  );
}
