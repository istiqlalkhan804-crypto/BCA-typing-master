import React, { useState } from 'react';
import { Award, Check, ChevronDown, Play } from 'lucide-react';
import { Course, SubLesson, UserProfile } from '../types/typing';
import { COURSES } from '../data/courses';
import { formatHoursMinutes, getCourseSubLessonIds } from '../utils/storage';

interface CourseDashboardProps {
  user: UserProfile;
  course: Course;
  selectedLessonNumber: number;
  selectedSubLessonId: string;
  onSelectLessonNumber: (lessonNum: number) => void;
  onSelectSubLesson: (subLesson: SubLesson) => void;
  onStartSubLesson: (subLesson: SubLesson) => void;
  onChangeCourse: (courseId: string) => void;
  onChangeDurationMultiplier: (multiplier: 0.6 | 1 | 1.4) => void;
  onOpenCertificates?: () => void;
}

export const CourseDashboard: React.FC<CourseDashboardProps> = ({
  user,
  course,
  selectedLessonNumber,
  selectedSubLessonId,
  onSelectLessonNumber,
  onSelectSubLesson,
  onStartSubLesson,
  onChangeCourse,
  onChangeDurationMultiplier,
  onOpenCertificates,
}) => {
  const [showCoursePicker, setShowCoursePicker] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);

  const activeLesson =
    course.lessons.find((l) => l.number === selectedLessonNumber) ||
    course.lessons[0];

  const nextLesson = course.lessons.find(
    (l) => l.number === activeLesson.number + 1
  );

  const totalCourseSeconds = course.totalMinutes * 60;
  const progressRatio = Math.min(
    1,
    totalCourseSeconds > 0 ? user.totalStudySeconds / totalCourseSeconds : 0
  );

  const getAdjustedDurationLabel = (sub: SubLesson) => {
    if (!sub.durationLabel) return '';
    const mult = user.settings.durationMultiplier;
    if (mult === 1) return sub.durationLabel;
    const mins = Math.max(1, Math.round(sub.defaultMinutes * mult));
    return `${mins} min.`;
  };

  return (
    <div className="flex flex-col h-full justify-between bg-white">
      {/* Upper Main Content Area */}
      <div className="px-7 pt-6 pb-4 flex-1 flex flex-col">
        {/* Course Title Header */}
        <div className="border-b border-[#5B9AE6] pb-3">
          <h1 className="text-[28px] font-normal tracking-tight text-slate-900 leading-tight">
            {course.name}
          </h1>
        </div>

        {/* Lesson Number Strip (1 .. N) */}
        <div className="flex items-center gap-1.5 mt-0.5 mb-7 flex-wrap">
          {course.lessons.map((lesson) => {
            const isActive = lesson.number === activeLesson.number;
            const allSubsDone = lesson.subLessons.every((s) =>
              user.completedSubLessonIds.includes(s.id)
            );
            const someSubsDone = lesson.subLessons.some((s) =>
              user.completedSubLessonIds.includes(s.id)
            );

            return (
              <button
                key={lesson.number}
                type="button"
                onClick={() => onSelectLessonNumber(lesson.number)}
                title={`Lesson ${lesson.number}: ${lesson.title}`}
                className={`w-[32px] h-[30px] text-[15px] font-semibold flex items-center justify-center transition-colors cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-[#0B5FD4] text-white shadow-xs'
                    : allSubsDone
                    ? 'bg-[#DCEBFB] text-[#0B5FD4] hover:bg-[#C6DFFA]'
                    : someSubsDone
                    ? 'text-[#397FD8] hover:bg-slate-100'
                    : 'text-[#B5CFF2] hover:text-[#4F8BE0] hover:bg-slate-50'
                }`}
              >
                {lesson.number}
              </button>
            );
          })}
        </div>

        {/* Active Lesson Heading */}
        <h2 className="text-center text-[22px] font-normal text-slate-900 mb-5">
          Lesson {activeLesson.number}: {activeLesson.title}
        </h2>

        {/* Sub-Lessons Interactive List */}
        <div className="max-w-[440px] w-full mx-auto space-y-1.5 flex-1">
          {activeLesson.subLessons.map((sub) => {
            const isCompleted = user.completedSubLessonIds.includes(sub.id);
            const isSelected = selectedSubLessonId === sub.id;

            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubLesson(sub)}
                onDoubleClick={() => onStartSubLesson(sub)}
                className={`group flex items-center justify-between px-3 py-2 rounded-[5px] transition-colors cursor-pointer border ${
                  isSelected
                    ? 'border-[#89B7EE] bg-[#F3F8FF]'
                    : 'border-transparent hover:border-[#C2DBF7] hover:bg-[#F8FBFF]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Circular Checkmark Badge */}
                  <span
                    className={`w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                      isCompleted
                        ? 'bg-[#1D74E4] border-[#1D74E4] text-white'
                        : 'bg-[#F0F6FD] border-[#9EC4EE] text-[#9EC4EE]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  </span>

                  <span className="text-[14px] font-bold text-slate-900 w-7 shrink-0 tabular-nums">
                    {sub.code}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSubLesson(sub);
                      onStartSubLesson(sub);
                    }}
                    className="text-[14px] text-[#0D38A8] underline underline-offset-2 hover:text-[#0B5FD4] text-left truncate cursor-pointer"
                  >
                    {sub.title}
                  </button>
                </div>

                <span className="text-[13px] text-slate-800 ml-3 shrink-0 tabular-nums whitespace-nowrap">
                  {getAdjustedDurationLabel(sub)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Course Completed Certificate Callout */}
        {getCourseSubLessonIds(course).every((id) =>
          user.completedSubLessonIds.includes(id)
        ) && (
          <div className="mt-4 bg-[#EEF7EE] border border-[#A5D6A7] rounded-[5px] px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[13px] text-[#1B5E20]">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                Course completed! Your <strong>BCA Typing Master</strong> certificate is ready.
              </span>
            </div>
            {onOpenCertificates && (
              <button
                type="button"
                onClick={onOpenCertificates}
                className="px-3 py-1 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-[4px] text-[12px] font-medium whitespace-nowrap cursor-pointer"
              >
                View Certificate
              </button>
            )}
          </div>
        )}

        {/* Bottom-Right Next Lesson Circular Action Button */}
        <div className="flex justify-end items-end mt-4 pr-2 min-h-[68px]">
          {nextLesson ? (
            <button
              type="button"
              onClick={() => onSelectLessonNumber(nextLesson.number)}
              className="group flex flex-col items-center cursor-pointer"
            >
              <span className="w-11 h-11 rounded-full bg-[#0B66DF] group-hover:bg-[#0852B8] text-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
              <span className="mt-1 text-[13px] text-[#0B5FD4] group-hover:underline">
                Lesson {nextLesson.number}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectLessonNumber(1)}
              className="group flex flex-col items-center cursor-pointer"
            >
              <span className="w-11 h-11 rounded-full bg-[#0B66DF] group-hover:bg-[#0852B8] text-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
              <span className="mt-1 text-[13px] text-[#0B5FD4] group-hover:underline">
                Lesson 1
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Course Progress & Course Controls Strip */}
      <div className="relative bg-[#E7F0FD] border-t border-[#D6E4FA] px-7 py-4 flex flex-col sm:flex-row items-center justify-between gap-5">
        {/* Left: Course Progress Bar */}
        <div className="w-full sm:w-[48%] flex flex-col items-center">
          <span className="text-[13px] text-slate-900 mb-2">
            Course progress
          </span>
          <div className="w-full h-[26px] bg-white border border-[#5D99E6] relative flex items-center justify-between px-2.5 overflow-hidden">
            <div
              className="absolute left-0 top-0 bottom-0 bg-[#B6D4FA] transition-all duration-300"
              style={{ width: `${Math.max(4, Math.round(progressRatio * 100))}%` }}
            />
            <span className="relative z-10 text-[13px] text-slate-900 tabular-nums">
              {formatHoursMinutes(user.totalStudySeconds)}
            </span>
            <span className="relative z-10 text-[13px] text-slate-900 tabular-nums">
              {formatHoursMinutes(totalCourseSeconds)}
            </span>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="hidden sm:block w-px h-16 bg-[#7AAAE8]" />

        {/* Right: Course Action Buttons */}
        <div className="w-full sm:w-[44%] flex flex-col gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowCoursePicker((v) => !v);
                setShowDurationPicker(false);
              }}
              className="w-full py-2 px-4 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">Change course</span>
            </button>

            {showCoursePicker && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#7AAAE8] shadow-lg rounded-[6px] p-1.5 z-30">
                {COURSES.map((c) => {
                  const active = c.id === course.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onChangeCourse(c.id);
                        setShowCoursePicker(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-[4px] text-[13px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#E7F0FD] text-[#0B5FD4] font-semibold'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <div>{c.name}</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        {c.lessons.length} lessons · {formatHoursMinutes(c.totalMinutes * 60)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowDurationPicker((v) => !v);
                setShowCoursePicker(false);
              }}
              className="w-full py-2 px-4 bg-white border border-[#5C9CE6] hover:border-[#0E63D6] hover:bg-[#F5F9FF] text-[#0B5FD4] rounded-[6px] text-[13px] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span className="w-4 h-4 rounded-full bg-[#0B5FD4] text-white flex items-center justify-center shrink-0">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </span>
              <span className="whitespace-nowrap">Adjust course duration</span>
            </button>

            {showDurationPicker && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#7AAAE8] shadow-lg rounded-[6px] p-2 z-30">
                <div className="text-[12px] font-semibold text-slate-700 px-2 pb-1.5">
                  Drill Timer Length
                </div>
                {[
                  { label: 'Short (3 min. per drill)', value: 0.6 as const },
                  { label: 'Standard (5 min. per drill)', value: 1 as const },
                  { label: 'Extended (7 min. per drill)', value: 1.4 as const },
                ].map((opt) => {
                  const active = user.settings.durationMultiplier === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChangeDurationMultiplier(opt.value);
                        setShowDurationPicker(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-[4px] text-[13px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#E7F0FD] text-[#0B5FD4] font-semibold'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
