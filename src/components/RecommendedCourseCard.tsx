import React, { useState } from 'react';
import { Play, Star, Clock, BookOpen, Edit3, Trash2 } from 'lucide-react';
import { Course } from '../types/index.ts';

interface RecommendedCourseCardProps {
  course: Course;
  onOpen: () => void;
  isAdminMode?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const RecommendedCourseCard: React.FC<RecommendedCourseCardProps> = ({
  course,
  onOpen,
  isAdminMode = false,
  onEdit,
  onDelete,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      onClick={onOpen}
      className="surface-elevated glass-card-hover rounded-3xl overflow-hidden cursor-pointer flex flex-col group relative"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
        {!imgError ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white/70">
            <BookOpen className="w-10 h-10" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-black/15 pointer-events-none" />

        {/* Single category label top left */}
        <div className="absolute top-3.5 left-3.5">
          <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-900 text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
            {course.category}
          </span>
        </div>

        {/* Duration label top right */}
        <div className="absolute top-3.5 right-3.5">
          <span className="px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 tabular-nums">
            <Clock className="w-3 h-3" />
            {course.hoursLeft ? `${course.hoursLeft} Jam` : '2 Jam'}
          </span>
        </div>

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-white/25 backdrop-blur-md border border-white/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 shadow-xl">
            <Play className="w-5 h-5 ml-0.5 fill-current text-white" />
          </div>
        </div>

        {/* Bottom mini progress bar */}
        <div className="absolute bottom-3 inset-x-3 flex items-center gap-2.5 bg-slate-950/70 backdrop-blur-md px-3 py-2 rounded-2xl border border-white/10">
          <div className="w-6 h-6 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0 group-hover:bg-[#FF5A26] group-hover:text-white transition-colors">
            <Play className="w-3 h-3 ml-0.5 fill-current" />
          </div>
          <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FF5A26] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(15, course.progressPercent || 40)}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-white/90 shrink-0 tabular-nums">
            {course.lessons.length} Video
          </span>
        </div>
      </div>

      {/* Course Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="font-display text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#FF5A26] transition-colors">
            {course.title}
          </h4>
          <p className="text-xs text-slate-500 mt-1.5 font-medium truncate">
            Pengajar: <span className="text-slate-700 font-semibold">{course.teacher}</span>
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-slate-700 font-semibold tabular-nums">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="font-extrabold text-slate-900">{course.rating}</span>
            <span className="text-slate-400 text-[11px]">({course.ratingCount})</span>
          </div>

          <div className="flex items-center gap-1.5 font-bold text-[#FF5A26] tabular-nums">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {course.lessons.length} Video · {course.totalLessons} Modul
            </span>
          </div>
        </div>

        {isAdminMode && (onEdit || onDelete) && (
          <div className="mt-3 pt-3 border-t border-emerald-100 flex items-center justify-between gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                aria-label={`Edit materi ${course.title}`}
                className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit &amp; Upload Video</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                aria-label={`Hapus mata pelajaran ${course.title}`}
                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                title="Hapus Mata Pelajaran"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
