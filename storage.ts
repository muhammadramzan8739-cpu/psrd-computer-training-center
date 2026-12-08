import {
  CenterInfo,
  CourseConfig,
  FeeInstallment,
  FilterMode,
  GroupId,
  Student,
} from '../types';

export const STORAGE_KEYS = {
  STUDENTS: 'psrd_lahore_students_v2',
  COURSES: 'psrd_lahore_courses_v2',
  CENTER: 'psrd_lahore_center_v2',
  INITIALIZED: 'psrd_lahore_initialized_v2',
} as const;

export const DEFAULT_CENTER_INFO: CenterInfo = {
  centerName: 'PSRD Computer Training Centre Lahore',
  urduTitle: 'پی ایس آر ڈی کمپیوٹر ٹریننگ سینٹر لاہور',
  address: '111-Ferozepur Road, Ichhra, Lahore',
  phone: '+92-42-37427130',
  email: 'psrdctc@gmail.com',
  website: 'www.psrd.org.pk',
};

export const DEFAULT_COURSES: Record<GroupId, CourseConfig> = {
  A: {
    id: 'A',
    code: 'Group A',
    name: 'Diploma in Office Automation',
    urduName: 'ڈپلومہ ان آفس آٹومیشن',
    modules: 'Ms-Word, Ms-Excel, Ms-PowerPoint, Ms-Publisher, Email Handling',
    durationMonths: 4,
    admissionFee: 1500,
    monthlyFee: 2500,
  },
  B: {
    id: 'B',
    code: 'Group B',
    name: 'Certificate Programme in Designing',
    urduName: 'سرٹیفکیٹ پروگرام ان ڈیزائننگ',
    modules: 'Adobe Photoshop, Adobe Illustrator, Canva',
    durationMonths: 3,
    admissionFee: 1500,
    monthlyFee: 3000,
  },
  C: {
    id: 'C',
    code: 'Group C',
    name: 'WEB Development',
    urduName: 'ویب ڈویلپمنٹ',
    modules: 'WordPress, Shopify',
    durationMonths: 3,
    admissionFee: 1500,
    monthlyFee: 3000,
  },
};

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addMonthsISO(isoDate: string, months: number): string {
  if (!isoDate) return '';
  const [yStr, mStr, dStr] = isoDate.split('-');
  const year = Number(yStr);
  const month = Number(mStr) - 1;
  const day = Number(dStr);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return isoDate;

  const targetMonthIndex = month + months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

export function getYearMonthFromISO(isoDate: string): string {
  if (!isoDate || isoDate.length < 7) return '';
  return isoDate.slice(0, 7);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-');
  const monthIdx = Number(m) - 1;
  if (!y || Number.isNaN(monthIdx) || !MONTH_NAMES[monthIdx]) return isoDate;
  return `${d} ${MONTH_NAMES[monthIdx].slice(0, 3)} ${y}`;
}

export function formatYearMonthLabel(yearMonth: string): string {
  if (!yearMonth || yearMonth.length < 7) return yearMonth;
  const [y, m] = yearMonth.split('-');
  const idx = Number(m) - 1;
  if (Number.isNaN(idx) || !MONTH_NAMES[idx]) return yearMonth;
  return `${MONTH_NAMES[idx].slice(0, 3)} ${y}`;
}

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function createFeeSchedule(
  admissionDate: string,
  durationMonths: number,
  monthlyFee: number,
  isDifferentlyAbled = false
): FeeInstallment[] {
  const count = Math.max(1, Math.min(24, durationMonths));
  const fees: FeeInstallment[] = [];
  for (let i = 0; i < count; i++) {
    const dueDate = addMonthsISO(admissionDate, i);
    const dueYearMonth = getYearMonthFromISO(dueDate);
    fees.push({
      monthNumber: i + 1,
      label: `Month ${i + 1}`,
      dueYearMonth,
      amountDue: isDifferentlyAbled ? 0 : monthlyFee,
      amountPaid: 0,
      paymentDate: isDifferentlyAbled ? admissionDate : '',
      status: isDifferentlyAbled ? 'Paid' : 'Pending',
    });
  }
  return fees;
}

export function getStudentFinancials(student: Student) {
  const totalTuitionBanti = student.fees.reduce((sum, f) => sum + f.amountDue, 0);
  const totalTuitionPaid = student.fees.reduce((sum, f) => sum + f.amountPaid, 0);
  const totalBanti = totalTuitionBanti + (student.admissionFee || 0);
  const totalPaid = totalTuitionPaid + (student.admissionFee || 0);
  const totalRemaining = Math.max(0, totalTuitionBanti - totalTuitionPaid);

  const todayYM = getYearMonthFromISO(getTodayISO());
  const dueOrPastPending = student.fees.filter(
    (f) => f.status !== 'Paid' && f.dueYearMonth <= todayYM
  );
  const anyUnpaid = student.fees.some((f) => f.status !== 'Paid');
  const hasPendingFee =
    student.status === 'Left' || student.isDifferentlyAbled
      ? false
      : dueOrPastPending.length > 0 || (student.status === 'Completed' && totalRemaining > 0);

  const isCourseTimeFinished = student.endDate <= getTodayISO();
  let khulasaStatus: 'Completed' | 'Incomplete due to Fee' | 'Active (In Progress)' | 'Left';

  if (student.status === 'Left') {
    khulasaStatus = 'Left';
  } else if (student.status === 'Completed' || isCourseTimeFinished) {
    khulasaStatus = totalRemaining > 0 ? 'Incomplete due to Fee' : 'Completed';
  } else {
    khulasaStatus = 'Active (In Progress)';
  }

  return {
    totalTuitionBanti,
    totalTuitionPaid,
    totalBanti,
    totalPaid,
    totalRemaining,
    dueOrPastPending,
    anyUnpaid,
    hasPendingFee,
    isCourseTimeFinished,
    khulasaStatus,
  };
}

export function filterStudents(
  students: Student[],
  query: string,
  filterMode: FilterMode
): Student[] {
  const q = query.trim().toLowerCase();

  return students.filter((student) => {
    if (q) {
      const nameMatch = student.name.toLowerCase().includes(q);
      const fatherMatch = student.fatherName.toLowerCase().includes(q);
      const phoneMatch = student.phone.replace(/[-\s]/g, '').includes(q.replace(/[-\s]/g, ''));
      const rollMatch = student.rollNo.toLowerCase().includes(q);
      if (!nameMatch && !fatherMatch && !phoneMatch && !rollMatch) {
        return false;
      }
    }

    const fin = getStudentFinancials(student);

    switch (filterMode) {
      case 'paid':
        return fin.totalRemaining === 0;
      case 'unpaid':
        return fin.totalRemaining > 0 && student.status !== 'Left';
      case 'active':
        return student.status === 'Active';
      case 'completed':
        return student.status === 'Completed';
      case 'all':
      default:
        return true;
    }
  });
}

export function generateRollNo(groupId: GroupId, existingStudents: Student[]): string {
  const groupPrefix = `PSRD-${groupId}-`;
  let maxNum = 100;
  for (const s of existingStudents) {
    if (s.rollNo.startsWith(groupPrefix)) {
      const numPart = Number(s.rollNo.slice(groupPrefix.length));
      if (!Number.isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  }
  return `${groupPrefix}${maxNum + 1}`;
}

export function buildSampleStudents(courses: Record<GroupId, CourseConfig>): Student[] {
  const today = getTodayISO();
  const currentYM = getYearMonthFromISO(today);
  const oneMonthAgo = addMonthsISO(today, -1);
  const twoMonthsAgo = addMonthsISO(today, -2);
  const threeMonthsAgo = addMonthsISO(today, -3);
  const fourMonthsAgo = addMonthsISO(today, -4);

  const mkStudent = (
    id: string,
    rollNo: string,
    name: string,
    fatherName: string,
    phone: string,
    cnic: string,
    groupId: GroupId,
    admissionDate: string,
    admissionFee: number,
    status: 'Active' | 'Completed' | 'Left',
    paidPattern: Array<'Paid' | 'Pending' | 'Partial'>,
    partialAmount = 1500,
    isDifferentlyAbled = false
  ): Student => {
    const course = courses[groupId];
    const baseFees = createFeeSchedule(
      admissionDate,
      course.durationMonths,
      course.monthlyFee,
      isDifferentlyAbled
    );
    const fees = isDifferentlyAbled
      ? baseFees
      : baseFees.map((item, idx) => {
          const mode = paidPattern[idx] ?? 'Pending';
          if (mode === 'Paid') {
            return {
              ...item,
              amountPaid: item.amountDue,
              paymentDate: `${item.dueYearMonth}-05`,
              status: 'Paid' as const,
            };
          }
          if (mode === 'Partial') {
            return {
              ...item,
              amountPaid: Math.min(partialAmount, item.amountDue),
              paymentDate: `${item.dueYearMonth}-08`,
              status: 'Partial' as const,
            };
          }
          return item;
        });

    return {
      id,
      rollNo,
      name,
      fatherName,
      phone,
      cnic,
      groupId,
      courseName: course.name,
      durationMonths: course.durationMonths,
      monthlyFee: isDifferentlyAbled ? 0 : course.monthlyFee,
      admissionDate,
      endDate: addMonthsISO(admissionDate, course.durationMonths),
      admissionFee: isDifferentlyAbled ? 0 : admissionFee,
      isDifferentlyAbled,
      photoDataUrl: '',
      status,
      fees,
      createdAt: `${admissionDate}T09:30:00.000Z`,
    };
  };

  const s1 = mkStudent(
    'std-101',
    'PSRD-A-101',
    'Muhammad Bilal',
    'Abdul Majeed',
    '0301-4528910',
    '35202-4418921-3',
    'A',
    twoMonthsAgo,
    courses.A.admissionFee,
    'Active',
    ['Paid', 'Paid', 'Pending', 'Pending']
  );
  if (s1.fees[1]) {
    s1.fees[1].paymentDate = `${currentYM}-03`;
  }

  const s2 = mkStudent(
    'std-102',
    'PSRD-A-102',
    'Ayesha Siddiqa',
    'Tariq Mehmood',
    '0321-8841205',
    '35201-7731092-8',
    'A',
    fourMonthsAgo,
    courses.A.admissionFee,
    'Completed',
    ['Paid', 'Paid', 'Paid', 'Paid']
  );

  const s3 = mkStudent(
    'std-103',
    'PSRD-B-101',
    'Hamza Raza',
    'Ghulam Mustafa',
    '0333-4198204',
    '35202-1194022-5',
    'B',
    oneMonthAgo,
    courses.B.admissionFee,
    'Active',
    ['Paid', 'Pending', 'Pending']
  );

  const s4 = mkStudent(
    'std-104',
    'PSRD-B-102',
    'Zainab Fatima',
    'Muhammad Ashraf',
    '0300-9421187',
    '',
    'B',
    today,
    0,
    'Active',
    ['Paid', 'Paid', 'Paid'],
    0,
    true // Differently Abled Free Special Offer demo
  );

  const s5 = mkStudent(
    'std-105',
    'PSRD-C-101',
    'Usman Ghani',
    'Nazeer Ahmed',
    '0345-6120983',
    '35202-8832104-1',
    'C',
    threeMonthsAgo,
    courses.C.admissionFee,
    'Completed',
    ['Paid', 'Paid', 'Partial'],
    1500
  );

  const s6 = mkStudent(
    'std-106',
    'PSRD-C-102',
    'Ali Hassan',
    'Safdar Hussain',
    '0312-7745190',
    '35201-5529011-7',
    'C',
    today,
    courses.C.admissionFee,
    'Active',
    ['Paid', 'Pending', 'Pending']
  );
  if (s6.fees[0]) {
    s6.fees[0].paymentDate = today;
  }

  return [s1, s2, s3, s4, s5, s6];
}

export function loadCourses(): Record<GroupId, CourseConfig> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COURSES);
    if (!raw) return DEFAULT_COURSES;
    const parsed = JSON.parse(raw) as Partial<Record<GroupId, CourseConfig>>;
    return {
      A: { ...DEFAULT_COURSES.A, ...(parsed.A || {}) },
      B: { ...DEFAULT_COURSES.B, ...(parsed.B || {}) },
      C: { ...DEFAULT_COURSES.C, ...(parsed.C || {}) },
    };
  } catch {
    return DEFAULT_COURSES;
  }
}

export function saveCourses(courses: Record<GroupId, CourseConfig>): void {
  localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
}

export function loadCenterInfo(): CenterInfo {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CENTER);
    if (!raw) return DEFAULT_CENTER_INFO;
    return { ...DEFAULT_CENTER_INFO, ...(JSON.parse(raw) as Partial<CenterInfo>) };
  } catch {
    return DEFAULT_CENTER_INFO;
  }
}

export function saveCenterInfo(info: CenterInfo): void {
  localStorage.setItem(STORAGE_KEYS.CENTER, JSON.stringify(info));
}

export function loadStudents(courses: Record<GroupId, CourseConfig>): Student[] {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (!initialized && !raw) {
      const sample = buildSampleStudents(courses);
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(sample));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      return sample;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Student[]) : [];
  } catch {
    return [];
  }
}

export function saveStudents(students: Student[]): void {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
}
