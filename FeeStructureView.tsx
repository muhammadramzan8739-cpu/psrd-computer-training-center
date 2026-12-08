import React from 'react';
import {
  Phone,
  Mail,
  ArrowRight,
  Clock,
  BookOpen,
  Printer,
  Check,
  HeartHandshake,
} from 'lucide-react';
import { CenterInfo, CourseConfig, GroupId } from '../types';
import { formatPKR } from '../utils/storage';

interface FeeStructureViewProps {
  courses: Record<GroupId, CourseConfig>;
  centerInfo: CenterInfo;
  onApplyNow: (groupId?: GroupId) => void;
}

export const FeeStructureView: React.FC<FeeStructureViewProps> = ({
  courses,
  centerInfo,
  onApplyNow,
}) => {
  const cards: Array<{
    groupId: GroupId;
    title: string;
    subjects: string;
    admissionFee: number;
    monthlyFee: number;
    durationMonths: number;
    highlights: string[];
  }> = [
    {
      groupId: 'A',
      title: 'Diploma in Office Automation',
      subjects: 'MS-Word, Excel, PowerPoint, Publisher, Email Handling',
      admissionFee: courses.A.admissionFee,
      monthlyFee: courses.A.monthlyFee,
      durationMonths: courses.A.durationMonths,
      highlights: [
        'Practical Office & Document Skills',
        'Spreadsheets & Professional Presentations',
        'Certificate Upon Completion',
      ],
    },
    {
      groupId: 'B',
      title: 'Certificate in Designing',
      subjects: 'Adobe Photoshop, Adobe Illustrator, Canva',
      admissionFee: courses.B.admissionFee,
      monthlyFee: courses.B.monthlyFee,
      durationMonths: courses.B.durationMonths,
      highlights: [
        'Logo, Social Media & Print Design',
        'Hands-on Portfolio Projects',
        'Certificate Upon Completion',
      ],
    },
    {
      groupId: 'C',
      title: 'Web Development',
      subjects: 'WordPress, Shopify',
      admissionFee: courses.C.admissionFee,
      monthlyFee: courses.C.monthlyFee,
      durationMonths: courses.C.durationMonths,
      highlights: [
        'Complete Business Websites in WordPress',
        'E-Commerce Store Setup with Shopify',
        'Certificate Upon Completion',
      ],
    },
  ];

  return (
    <div className="space-y-6 print-reset">
      {/* Top Print Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="text-xs font-semibold text-violet-300">
            Student Information & Admissions
          </p>
          <p className="text-xs text-white/55">
            Official PSRD fee structure for prospective students and print handouts
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 bg-white/[0.06] text-white hover:bg-white/10 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Printer className="w-4 h-4 text-violet-300" />
          <span>Print Fee Structure</span>
        </button>
      </div>

      {/* Big Top Banner: FREE FOR DIFFERENTLY ABLED PERSONS */}
      <section className="hospital-card p-6 sm:p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl no-print"
        />
        <div className="relative max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-indigo-300 tracking-wide">
            {centerInfo.centerName} · Admissions Open
          </p>
          <h2 className="font-extrabold text-2xl sm:text-4xl tracking-tight text-white mt-2 leading-tight">
            FREE FOR DIFFERENTLY ABLED PERSONS
          </h2>
          <p className="font-urdu text-base sm:text-lg text-violet-200 mt-2" dir="rtl">
            خصوصی افراد (معذور طلبہ و طالبات) کے لیے تمام کمپیوٹر کورسز بالکل مفت ہیں
          </p>
          <p className="text-sm sm:text-base text-white/70 mt-3 max-w-2xl leading-relaxed">
            Quality, career-focused computer training for students in Lahore. Choose your
            programme below and submit your admission today.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onApplyNow('A')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-extrabold text-sm transition-colors shadow-lg shadow-indigo-500/25 whitespace-nowrap no-print"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-emerald-400 font-semibold">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>100% Fee Waiver for Differently Abled Students</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Course Fee Cards */}
      <section aria-label="Course Fee Structure" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card, index) => (
          <article
            key={card.groupId}
            className="hospital-card overflow-hidden flex flex-col justify-between hover:border-indigo-400/40 transition-colors"
          >
            <div>
              {/* Card Header */}
              <div className="bg-white/[0.04] border-b border-white/10 px-6 py-5 print-surface-light">
                <div className="text-xs font-semibold text-violet-300">
                  Course 0{index + 1} · Group {card.groupId}
                </div>
                <h3 className="font-extrabold text-xl text-white mt-1 leading-snug">
                  {card.title}
                </h3>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-indigo-300">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Duration: {card.durationMonths} Months</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-5">
                {/* Subjects */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white/85">
                    <BookOpen className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span>Subjects Covered</span>
                  </div>
                  <p className="text-sm text-white/70 mt-1.5 leading-relaxed">
                    {card.subjects}
                  </p>
                </div>

                {/* Fee Table */}
                <div className="border-t border-b border-white/10 py-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60">Admission Fee</span>
                    <span className="tabular-nums font-mono-num font-bold text-white">
                      {formatPKR(card.admissionFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white/60">Monthly Fee</span>
                    <span className="tabular-nums font-mono-num text-2xl font-extrabold text-indigo-300">
                      {formatPKR(card.monthlyFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/50 pt-1">
                    <span>Duration</span>
                    <span className="font-semibold text-white/80">
                      {card.durationMonths} Months
                    </span>
                  </div>
                </div>

                {/* Key Benefits */}
                <ul className="space-y-2 text-xs text-white/65">
                  {card.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Card Action Button */}
            <div className="px-6 pb-6 pt-1 no-print">
              <button
                type="button"
                onClick={() => onApplyNow(card.groupId)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors shadow-md shadow-indigo-500/20 whitespace-nowrap"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* Contact Bar */}
      <footer className="hospital-card px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-base text-white">
            Need Guidance? Contact Admissions Office
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            {centerInfo.centerName} · {centerInfo.address}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-white">
          <a
            href="tel:04237427130"
            className="inline-flex items-center gap-2 hover:text-indigo-300 transition-colors tabular-nums font-mono-num"
          >
            <Phone className="w-4 h-4 text-violet-400 shrink-0" />
            <span>042-37427130</span>
          </a>
          <a
            href="mailto:psrdctc@gmail.com"
            className="inline-flex items-center gap-2 hover:text-indigo-300 transition-colors"
          >
            <Mail className="w-4 h-4 text-violet-400 shrink-0" />
            <span>psrdctc@gmail.com</span>
          </a>
        </div>
      </footer>
    </div>
  );
};
