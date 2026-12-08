export type GroupId = 'A' | 'B' | 'C';

export type StudentStatus = 'Active' | 'Completed' | 'Left';

export type FeeStatus = 'Paid' | 'Pending' | 'Partial';

export type NavSection =
  | 'dashboard'
  | 'fee-structure'
  | 'group-A'
  | 'group-B'
  | 'group-C'
  | 'admission'
  | 'report'
  | 'settings';

export type FilterMode = 'all' | 'paid' | 'unpaid' | 'active' | 'completed';

export interface CourseConfig {
  id: GroupId;
  code: string;
  name: string;
  urduName: string;
  modules: string;
  durationMonths: number;
  admissionFee: number;
  monthlyFee: number;
}

export interface FeeInstallment {
  monthNumber: number;
  label: string;
  dueYearMonth: string; // YYYY-MM
  amountDue: number;
  amountPaid: number;
  paymentDate: string; // YYYY-MM-DD or ''
  status: FeeStatus;
}

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  fatherName: string;
  phone: string;
  cnic: string;
  groupId: GroupId;
  courseName: string;
  durationMonths: number;
  monthlyFee: number;
  admissionDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  admissionFee: number;
  isDifferentlyAbled?: boolean;
  photoDataUrl: string;
  status: StudentStatus;
  fees: FeeInstallment[];
  createdAt: string;
}

export interface CenterInfo {
  centerName: string;
  urduTitle: string;
  address: string;
  phone: string;
  email: string;
  website: string;
}

export interface AppDataBackup {
  version: number;
  exportedAt: string;
  centerInfo: CenterInfo;
  courses: Record<GroupId, CourseConfig>;
  students: Student[];
}
