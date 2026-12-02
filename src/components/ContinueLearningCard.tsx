import React from 'react';
import {
  BookOpen,
  Clock,
  ArrowRight,
  Code2,
  PenTool,
  Binary,
  Sparkles,
} from 'lucide-react';
import { CircularProgressBar } from './CircularProgressBar.tsx';

interface ContinueLearningCardProps {
  title: string;
  category: string;
  progress: number;
  lessonsText: string;
  timeLeftText: string;
  iconType?: string;
  onResume: () => void;
}

export const ContinueLearningCard: React.FC<ContinueLearningCardProps> = ({
  title,
  category,
  progress,
  lessonsText,
  timeLeftText,
  iconType = 'design',
  onResume,
}) => {
  const getIconConfig = () => {
    switch (iconType) {
      case 'code':
        return {
          icon: <Code2 className="w-5 h-5 text-indigo-600" />,
          bg: 'bg-indigo-50 border-indigo-200/60',
          labelColor: 'text-indigo-700',
          progressColor: '#4F46E5',
        };
      case 'math':
        return {
          icon: <Binary className="w-5 h-5 text-emerald-600" />,
          bg: 'bg-emerald-50 border-emerald-200/60',
          labelColor: 'text-emerald-700',
          progressColor: '#059669',
        };
      case 'design':
      default:
        return {
          icon: <PenTool className="w-5 h-5 text-[#FF5A26]" />,
          bg: 'bg-orange-50 border-orange-200/60',
          labelColor: 'text-[#E84E1D]',
          progressColor: '#FF5A26',
        };
    }
  };

  const config = getIconConfig();

  return (
    <div className="surface-elevated glass-card-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden group">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl ${config.bg} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300`}
            >
              {config.icon}
            </div>
            <div className="min-w-0">
              <span
                className={`block text-[11px] font-extrabold uppercase tracking-wider ${config.labelColor}`}
              >
                {category}
              </span>
              <h3 className="font-display text-base font-bold text-slate-900 tracking-tight mt-0.5 line-clamp-1 group-hover:text-[#FF5A26] transition-colors">
                {title}
              </h3>
            </div>
          </div>

          <CircularProgressBar
            value={progress}
            size={52}
            strokeWidth={5}
            color={config.progressColor}
            trackColor="#E2E8F0"
          />
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
            <span>Progres Belajar</span>
            <span className="font-bold text-slate-900 tabular-nums">{progress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${progress}%`,
                backgroundColor: config.progressColor,
              }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            <span className="tabular-nums">{lessonsText}</span>
          </span>
          <span className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="tabular-nums">{timeLeftText}</span>
          </span>
        </div>
      </div>

      <button
        onClick={onResume}
        className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#FF5A26] hover:text-[#E84E1D] group/btn transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Lanjutkan Belajar</span>
        </span>
        <div className="w-7 h-7 rounded-full bg-[#FFF3EB] border border-orange-200/70 flex items-center justify-center group-hover/btn:bg-[#FF5A26] group-hover/btn:text-white transition-all duration-200">
          <ArrowRight className="w-3.5 h-3.5 text-[#FF5A26] group-hover/btn:text-white group-hover/btn:translate-x-0.5 transition-all" />
        </div>
      </button>
    </div>
  );
};
