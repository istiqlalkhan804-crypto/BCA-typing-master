import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Download, Lock, Printer } from 'lucide-react';
import { COURSES } from '../data/courses';
import { CertificateRecord, UserProfile } from '../types/typing';
import { formatHoursMinutes, getCourseSubLessonIds } from '../utils/storage';

interface CertificatePanelProps {
  user: UserProfile;
  onGoToCourse: (courseId: string) => void;
}

const LOGO_SRC = './assets/aistudio/BCA_Typing_Master_Logo_Banner_c367bc0b.png';

export const CertificatePanel: React.FC<CertificatePanelProps> = ({
  user,
  onGoToCourse,
}) => {
  const certificates = user.certificates || [];
  const [selectedCertId, setSelectedCertId] = useState<string | null>(
    certificates[certificates.length - 1]?.id || null
  );
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (certificates.length > 0) {
      const stillExists = certificates.some((c) => c.id === selectedCertId);
      if (!stillExists) {
        setSelectedCertId(certificates[certificates.length - 1].id);
      }
    } else {
      setSelectedCertId(null);
    }
  }, [certificates, selectedCertId]);

  const activeCert: CertificateRecord | null =
    certificates.find((c) => c.id === selectedCertId) ||
    certificates[certificates.length - 1] ||
    null;

  const allCourseSubIds = COURSES.flatMap(getCourseSubLessonIds);
  const totalCompletedAcrossAll = allCourseSubIds.filter((id) =>
    user.completedSubLessonIds.includes(id)
  ).length;

  const handleDownloadPng = async (cert: CertificateRecord) => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle ivory tint interior
      ctx.fillStyle = '#FCFDFE';
      ctx.fillRect(36, 36, canvas.width - 72, canvas.height - 72);

      // Outer Navy Border
      ctx.strokeStyle = '#0A3E8C';
      ctx.lineWidth = 10;
      ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

      // Inner Gold Border
      ctx.strokeStyle = '#D4A017';
      ctx.lineWidth = 4;
      ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

      // Inner Hairline Blue Border
      ctx.strokeStyle = '#93B8EA';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

      // Load and draw BCA Typing Master Logo
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const targetH = 175;
          const aspect = img.width / Math.max(1, img.height);
          const targetW = targetH * aspect;
          ctx.drawImage(
            img,
            (canvas.width - targetW) / 2,
            96,
            targetW,
            targetH
          );
          resolve();
        };
        img.onerror = () => resolve();
        img.src = LOGO_SRC;
      });

      ctx.textAlign = 'center';

      // Subtitle
      ctx.fillStyle = '#0A3E8C';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('OFFICIAL CERTIFICATE OF COMPLETION', canvas.width / 2, 325);

      // Decorative divider
      ctx.strokeStyle = '#D4A017';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 220, 348);
      ctx.lineTo(canvas.width / 2 + 220, 348);
      ctx.stroke();

      // Presented to
      ctx.fillStyle = '#475569';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('THIS IS PROUDLY PRESENTED TO', canvas.width / 2, 412);

      // Recipient Name
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 62px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cert.recipientName, canvas.width / 2, 492);

      // Underline under name
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 300, 514);
      ctx.lineTo(canvas.width / 2 + 300, 514);
      ctx.stroke();

      // Achievement line
      ctx.fillStyle = '#334155';
      ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'for successfully completing all lessons and skill assessments in',
        canvas.width / 2,
        566
      );

      // Course Name
      ctx.fillStyle = '#0B5FD4';
      ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cert.courseName, canvas.width / 2, 622);

      // Metrics Box
      const boxX = 180;
      const boxY = 672;
      const boxW = canvas.width - 360;
      const boxH = 148;
      ctx.fillStyle = '#F3F7FE';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = '#C3D7F5';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      const speedLabel = user.settings.speedUnit;
      const netVal = speedLabel === 'CPM' ? cert.netWpm * 5 : cert.netWpm;
      const grossVal = speedLabel === 'CPM' ? cert.grossWpm * 5 : cert.grossWpm;

      const metrics = [
        { label: 'NET SPEED', value: `${netVal} ${speedLabel}` },
        { label: 'GROSS SPEED', value: `${grossVal} ${speedLabel}` },
        { label: 'ACCURACY', value: `${cert.accuracy}%` },
        { label: 'PRACTICE TIME', value: formatHoursMinutes(cert.totalStudySeconds) },
        { label: 'STANDING', value: cert.grade },
      ];

      const colW = boxW / metrics.length;
      metrics.forEach((m, i) => {
        const cx = boxX + colW * i + colW / 2;
        ctx.fillStyle = '#64748B';
        ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(m.label, cx, boxY + 52);

        ctx.fillStyle = i === 0 ? '#0B5FD4' : '#0F172A';
        ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(m.value, cx, boxY + 104);
      });

      // Bottom Footer: Date, Seal, Signature
      const issueDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(issueDate, 175, 950);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(175, 964);
      ctx.lineTo(445, 964);
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Date Issued', 175, 992);

      // Gold Seal Center
      const sealX = canvas.width / 2;
      const sealY = 948;
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(sealX, sealY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#A16207';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(sealX, sealY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#854D0E';
      ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CERTIFIED', sealX, sealY - 2);
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cert.grade.toUpperCase(), sealX, sealY + 18);

      // Signature Right
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0A3E8C';
      ctx.font = 'italic 700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('BCA Typing Master', canvas.width - 175, 950);
      ctx.strokeStyle = '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(canvas.width - 445, 964);
      ctx.lineTo(canvas.width - 175, 964);
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Certificate ID: ${cert.certificateNumber}`, canvas.width - 175, 992);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const safeName = cert.recipientName.replace(/[^a-z0-9]+/gi, '-');
      link.download = `BCA-Typing-Master-Certificate-${safeName}.png`;
      link.href = url;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="p-7 flex flex-col h-full bg-white overflow-y-auto tm-scroll">
      <div className="border-b border-[#5B9AE6] pb-3 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-normal text-slate-900">Certificates</h1>
        </div>
        {activeCert && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadPng(activeCert)}
              disabled={downloading}
              className="px-4 py-1.5 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Preparing PNG...' : 'Download PNG'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-1.5 bg-white border border-[#5C9CE6] hover:bg-[#F5F9FF] text-[#0B5FD4] rounded-[6px] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        )}
      </div>

      {/* Course Completion & Certificate Unlock Trackers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {COURSES.map((course) => {
          const reqIds = getCourseSubLessonIds(course);
          const doneCount = reqIds.filter((id) =>
            user.completedSubLessonIds.includes(id)
          ).length;
          const pct = Math.round((doneCount / Math.max(1, reqIds.length)) * 100);
          const earnedCert = certificates.find((c) => c.courseId === course.id);
          const isSelected = earnedCert && activeCert?.id === earnedCert.id;

          return (
            <div
              key={course.id}
              onClick={() => {
                if (earnedCert) setSelectedCertId(earnedCert.id);
              }}
              className={`border rounded-[4px] p-3.5 transition-colors ${
                earnedCert
                  ? isSelected
                    ? 'bg-[#EEF5FE] border-[#0B5FD4] cursor-pointer'
                    : 'bg-[#F6FAFF] border-[#9EC4EE] hover:border-[#0B5FD4] cursor-pointer'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-slate-900 truncate">
                    {course.name}
                  </div>
                  <div className="text-[12px] text-slate-500 tabular-nums">
                    {doneCount} / {reqIds.length} exercises completed ({pct}%)
                  </div>
                </div>
                {earnedCert ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2E7D32] shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Earned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] text-slate-400 shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    In progress
                  </span>
                )}
              </div>

              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    earnedCert ? 'bg-[#2E7D32]' : 'bg-[#0B5FD4]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {!earnedCert && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoToCourse(course.id);
                  }}
                  className="mt-2 text-[12px] text-[#0B5FD4] hover:underline cursor-pointer"
                >
                  Continue course
                </button>
              )}
            </div>
          );
        })}

        {/* Complete All-Courses Master Diploma Card */}
        {(() => {
          const masterCert = certificates.find(
            (c) => c.courseId === 'all-courses-master'
          );
          const masterPct = Math.round(
            (totalCompletedAcrossAll / Math.max(1, allCourseSubIds.length)) * 100
          );
          const isSelected = masterCert && activeCert?.id === masterCert.id;

          return (
            <div
              onClick={() => {
                if (masterCert) setSelectedCertId(masterCert.id);
              }}
              className={`border rounded-[4px] p-3.5 transition-colors ${
                masterCert
                  ? isSelected
                    ? 'bg-[#EEF5FE] border-[#0B5FD4] cursor-pointer'
                    : 'bg-[#F6FAFF] border-[#9EC4EE] hover:border-[#0B5FD4] cursor-pointer'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-slate-900 truncate">
                    All-Courses Master Diploma
                  </div>
                  <div className="text-[12px] text-slate-500 tabular-nums">
                    {totalCompletedAcrossAll} / {allCourseSubIds.length} total exercises ({masterPct}%)
                  </div>
                </div>
                {masterCert ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2E7D32] shrink-0">
                    <Award className="w-4 h-4" />
                    Earned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] text-slate-400 shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    Locked
                  </span>
                )}
              </div>

              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    masterCert ? 'bg-amber-500' : 'bg-[#0B5FD4]'
                  }`}
                  style={{ width: `${masterPct}%` }}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Rendered Certificate Preview */}
      {activeCert ? (
        <div
          id="bca-certificate-printable"
          className="border-[6px] border-[#0A3E8C] p-2 bg-white shadow-md"
        >
          <div className="border-2 border-[#D4A017] p-5 sm:p-7 bg-[#FCFDFE] text-center relative">
            <img
              src={LOGO_SRC}
              alt="BCA Typing Master"
              referrerPolicy="no-referrer"
              className="h-[74px] w-auto object-contain mx-auto mb-3"
            />

            <div className="text-[12px] font-bold tracking-[0.2em] text-[#0A3E8C] uppercase">
              Official Certificate of Completion
            </div>
            <div className="w-40 h-[2px] bg-[#D4A017] mx-auto my-2.5" />

            <p className="text-[12px] text-slate-500 uppercase tracking-wider mt-3">
              This is proudly presented to
            </p>
            <h2 className="text-[28px] sm:text-[32px] font-bold text-slate-900 mt-1 pb-1 border-b border-slate-300 inline-block px-8">
              {activeCert.recipientName}
            </h2>

            <p className="text-[13px] text-slate-600 mt-3">
              for successfully completing all lessons and assessments in
            </p>
            <div className="text-[18px] font-bold text-[#0B5FD4] mt-1 mb-4">
              {activeCert.courseName}
            </div>

            {/* Verified Performance Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#F3F7FE] border border-[#C3D7F5] rounded-[4px] py-3 px-3 mb-5">
              <div>
                <div className="text-[10px] font-semibold text-slate-500">NET SPEED</div>
                <div className="text-[16px] font-bold text-[#0B5FD4] tabular-nums">
                  {user.settings.speedUnit === 'CPM'
                    ? activeCert.netWpm * 5
                    : activeCert.netWpm}{' '}
                  {user.settings.speedUnit}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-500">GROSS SPEED</div>
                <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                  {user.settings.speedUnit === 'CPM'
                    ? activeCert.grossWpm * 5
                    : activeCert.grossWpm}{' '}
                  {user.settings.speedUnit}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-500">ACCURACY</div>
                <div className="text-[16px] font-bold text-[#2E7D32] tabular-nums">
                  {activeCert.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-500">PRACTICE TIME</div>
                <div className="text-[16px] font-bold text-slate-900 tabular-nums">
                  {formatHoursMinutes(activeCert.totalStudySeconds)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-500">STANDING</div>
                <div className="text-[16px] font-bold text-amber-700">
                  {activeCert.grade}
                </div>
              </div>
            </div>

            {/* Footer Signatures & Seal */}
            <div className="flex flex-wrap items-end justify-between gap-4 pt-2 text-left">
              <div>
                <div className="text-[13px] font-semibold text-slate-900 border-b border-slate-400 pb-0.5 pr-6">
                  {new Date(activeCert.issuedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Date Issued</div>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-amber-400 border-2 border-amber-700 flex flex-col items-center justify-center shadow-sm">
                  <span className="text-[8px] font-bold text-amber-950 leading-tight">
                    CERTIFIED
                  </span>
                  <span className="text-[8px] font-bold text-amber-900 leading-tight">
                    {activeCert.grade.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[14px] font-bold italic text-[#0A3E8C] border-b border-slate-400 pb-0.5 pl-6">
                  BCA Typing Master
                </div>
                <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  ID: {activeCert.certificateNumber}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-6 text-center">
          <Award className="w-9 h-9 text-[#0B5FD4] mx-auto mb-2" />
          <h2 className="text-[16px] font-semibold text-slate-900 mb-1">
            No Certificates Earned Yet
          </h2>
          <p className="text-[13px] text-slate-600 max-w-md mx-auto">
            Complete all exercises in any course (or finish all courses together) and your personalized BCA Typing Master certificate will be generated automatically using your live speed and accuracy statistics.
          </p>
        </div>
      )}
    </div>
  );
};
