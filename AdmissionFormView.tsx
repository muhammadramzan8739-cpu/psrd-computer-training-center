import React, { useMemo, useState } from 'react';
import { Upload, UserCheck, X, Calendar, Wallet } from 'lucide-react';
import { CourseConfig, GroupId, Student } from '../types';
import {
  addMonthsISO,
  createFeeSchedule,
  formatDisplayDate,
  formatPKR,
  formatYearMonthLabel,
  generateRollNo,
  getTodayISO,
} from '../utils/storage';

interface AdmissionFormViewProps {
  courses: Record<GroupId, CourseConfig>;
  existingStudents: Student[];
  initialGroup?: GroupId;
  onSubmitStudent: (student: Student) => void;
  onCancel: () => void;
}

export const AdmissionFormView: React.FC<AdmissionFormViewProps> = ({
  courses,
  existingStudents,
  initialGroup = 'A',
  onSubmitStudent,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [phone, setPhone] = useState('');
  const [cnic, setCnic] = useState('');
  const [groupId, setGroupId] = useState<GroupId>(initialGroup);
  const [admissionDate, setAdmissionDate] = useState(getTodayISO());
  const [isDifferentlyAbled, setIsDifferentlyAbled] = useState(false);
  const [admissionFee, setAdmissionFee] = useState<string>(
    String(courses[initialGroup].admissionFee)
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const selectedCourse = courses[groupId];
  const endDate = useMemo(
    () => addMonthsISO(admissionDate, selectedCourse.durationMonths),
    [admissionDate, selectedCourse.durationMonths]
  );
  const previewRollNo = useMemo(
    () => generateRollNo(groupId, existingStudents),
    [groupId, existingStudents]
  );
  const previewSchedule = useMemo(
    () =>
      createFeeSchedule(
        admissionDate,
        selectedCourse.durationMonths,
        selectedCourse.monthlyFee,
        isDifferentlyAbled
      ),
    [admissionDate, selectedCourse.durationMonths, selectedCourse.monthlyFee, isDifferentlyAbled]
  );

  const handleGroupChange = (gid: GroupId) => {
    setGroupId(gid);
    if (!isDifferentlyAbled) {
      setAdmissionFee(String(courses[gid].admissionFee));
    }
  };

  const handleToggleDifferentlyAbled = (checked: boolean) => {
    setIsDifferentlyAbled(checked);
    setAdmissionFee(checked ? '0' : String(selectedCourse.admissionFee));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG or PNG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 220;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setPhotoDataUrl(canvas.toDataURL('image/jpeg', 0.8));
          setErrorMsg('');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanFather = fatherName.trim();
    const cleanPhone = phone.trim();

    if (!cleanName || !cleanFather || !cleanPhone) {
      setErrorMsg('Student Name, Father Name, and Phone Number are required.');
      return;
    }

    const parsedAdmissionFee = isDifferentlyAbled
      ? 0
      : Math.max(0, Number(admissionFee) || 0);
    const fees = createFeeSchedule(
      admissionDate,
      selectedCourse.durationMonths,
      selectedCourse.monthlyFee,
      isDifferentlyAbled
    );

    const newStudent: Student = {
      id: `std-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      rollNo: previewRollNo,
      name: cleanName,
      fatherName: cleanFather,
      phone: cleanPhone,
      cnic: cnic.trim(),
      groupId,
      courseName: selectedCourse.name,
      durationMonths: selectedCourse.durationMonths,
      monthlyFee: isDifferentlyAbled ? 0 : selectedCourse.monthlyFee,
      admissionDate,
      endDate,
      admissionFee: parsedAdmissionFee,
      isDifferentlyAbled,
      photoDataUrl,
      status: 'Active',
      fees,
      createdAt: new Date().toISOString(),
    };

    onSubmitStudent(newStudent);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/15 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 hospital-card p-6 space-y-5"
      >
        <div className="border-b border-white/10 pb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-lg text-white">
              New Student Admission · نیا داخلہ فارم
            </h2>
            <p className="text-xs text-white/55 mt-0.5">
              Student will be added to their selected Group with auto-generated monthly fee record.
            </p>
          </div>
          <span className="tabular-nums font-mono-num text-xs font-bold text-violet-300">
            {previewRollNo}
          </span>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Course Selection Cards */}
        <div>
          <label className="block text-xs font-semibold text-white/75 mb-2">
            Select Course / Group · کورس منتخب کریں <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['A', 'B', 'C'] as GroupId[]).map((gid) => {
              const c = courses[gid];
              const selected = groupId === gid;
              return (
                <button
                  key={gid}
                  type="button"
                  onClick={() => handleGroupChange(gid)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    selected
                      ? 'bg-[#4F46E5] border-indigo-400 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-white/[0.04] border-white/12 text-white/80 hover:border-indigo-400/50 hover:bg-white/[0.07]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-violet-200">
                      Group {gid}
                    </div>
                    <div className="font-bold text-sm mt-0.5 leading-snug text-white">
                      {c.name}
                    </div>
                    <div
                      className={`text-[11px] mt-1 leading-relaxed ${
                        selected ? 'text-indigo-100' : 'text-white/55'
                      }`}
                    >
                      {c.modules}
                    </div>
                  </div>
                  <div
                    className={`text-xs tabular-nums font-mono-num mt-2.5 pt-2 border-t ${
                      selected
                        ? 'border-white/20 text-white'
                        : 'border-white/10 text-indigo-300'
                    }`}
                  >
                    {c.durationMonths} Mo · Adm {formatPKR(c.admissionFee)} · {formatPKR(c.monthlyFee)}/mo
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Special Offer Toggle */}
        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 cursor-pointer">
          <input
            type="checkbox"
            checked={isDifferentlyAbled}
            onChange={(e) => handleToggleDifferentlyAbled(e.target.checked)}
            className="mt-0.5 rounded border-emerald-400/50 bg-white/10 text-emerald-500"
          />
          <div>
            <div className="text-xs font-bold text-emerald-300">
              Special Offer: FREE For Differently Abled Persons
            </div>
            <div className="text-[11px] text-emerald-200/80 mt-0.5">
              خصوصی رعایت: معذور افراد کے لیے داخلہ اور ماہانہ فیس بالکل مفت ہے (Rs. 0)
            </div>
          </div>
        </label>

        {/* Personal Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="adm-name"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              Student Name · طالب علم کا نام <span className="text-rose-400">*</span>
            </label>
            <input
              id="adm-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Muhammad Usman"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="adm-father"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              Father Name · والد کا نام <span className="text-rose-400">*</span>
            </label>
            <input
              id="adm-father"
              type="text"
              required
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              placeholder="e.g. Abdul Rehman"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="adm-phone"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              Phone / WhatsApp Number · موبائل نمبر <span className="text-rose-400">*</span>
            </label>
            <input
              id="adm-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-1234567"
              className={`${inputClass} tabular-nums font-mono-num`}
            />
          </div>

          <div>
            <label
              htmlFor="adm-cnic"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              CNIC (Optional) · شناختی کارڈ
            </label>
            <input
              id="adm-cnic"
              type="text"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="35202-1234567-1"
              className={`${inputClass} tabular-nums font-mono-num`}
            />
          </div>

          <div>
            <label
              htmlFor="adm-date"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              Admission Date · تاریخ داخلہ <span className="text-rose-400">*</span>
            </label>
            <input
              id="adm-date"
              type="date"
              required
              value={admissionDate}
              onChange={(e) => setAdmissionDate(e.target.value)}
              className={`${inputClass} tabular-nums font-mono-num`}
            />
          </div>

          <div>
            <label
              htmlFor="adm-fee"
              className="block text-xs font-semibold text-white/75 mb-1.5"
            >
              Admission Fee (Rs.) · داخلہ فیس
            </label>
            <input
              id="adm-fee"
              type="number"
              min="0"
              step="50"
              disabled={isDifferentlyAbled}
              value={admissionFee}
              onChange={(e) => setAdmissionFee(e.target.value)}
              placeholder="1500"
              className={`${inputClass} tabular-nums font-mono-num disabled:opacity-50`}
            />
          </div>
        </div>

        {/* Photo Upload */}
        <div>
          <label className="block text-xs font-semibold text-white/75 mb-1.5">
            Student Photo (Optional) · تصویر
          </label>
          <div className="flex items-center gap-4">
            {photoDataUrl ? (
              <div className="relative">
                <img
                  src={photoDataUrl}
                  alt="Student preview"
                  className="w-16 h-16 rounded-xl object-cover border border-white/20"
                />
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl('')}
                  aria-label="Remove photo"
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : null}
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/25 hover:border-indigo-400 text-xs font-semibold text-white/80 cursor-pointer bg-white/[0.04]">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>{photoDataUrl ? 'Change Photo' : 'Upload Student Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] text-sm font-semibold text-white hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>Submit Admission</span>
          </button>
        </div>
      </form>

      {/* Auto-Generated Schedule Preview */}
      <aside className="hospital-card p-6 space-y-4">
        <div className="border-b border-white/10 pb-3">
          <h3 className="font-extrabold text-base text-white">
            Auto Fee Schedule Preview
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            {selectedCourse.name} ({selectedCourse.durationMonths} Months)
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white/60 inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              Admission Date
            </span>
            <span className="tabular-nums font-mono-num font-semibold text-white">
              {formatDisplayDate(admissionDate)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/60 inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-violet-400" />
              Course End Date
            </span>
            <span className="tabular-nums font-mono-num font-semibold text-white">
              {formatDisplayDate(endDate)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/60 inline-flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              Total Course Tuition
            </span>
            <span className="tabular-nums font-mono-num font-bold text-emerald-400">
              {isDifferentlyAbled
                ? 'Rs. 0 (FREE)'
                : formatPKR(selectedCourse.monthlyFee * selectedCourse.durationMonths)}
            </span>
          </div>
        </div>

        <div className="border-t border-white/10 pt-3">
          <p className="text-xs font-semibold text-white/75 mb-2">
            {selectedCourse.durationMonths}-Month Fee Plan:
          </p>
          <div className="divide-y divide-white/10 border border-white/12 rounded-xl overflow-hidden bg-white/[0.03]">
            {previewSchedule.map((item) => (
              <div
                key={item.monthNumber}
                className="px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{item.label}</span>
                  <span className="text-white/50 ml-1.5">
                    ({formatYearMonthLabel(item.dueYearMonth)})
                  </span>
                </div>
                <span className="tabular-nums font-mono-num font-semibold text-indigo-300">
                  {isDifferentlyAbled ? 'FREE' : formatPKR(item.amountDue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
