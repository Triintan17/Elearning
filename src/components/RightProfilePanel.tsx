import React, { useState } from 'react';
import {
  Info,
  Calendar,
  Flame,
  Target,
  Medal,
  CheckCircle2,
  Sparkles,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { UserProfile } from '../types/index.ts';
import { WEEKLY_WATCH_HOURS } from '../data/mockData.ts';
import { CircularProgressBar } from './CircularProgressBar.tsx';
import { UserAvatar } from './UserAvatar.tsx';

interface RightProfilePanelProps {
  user: UserProfile;
  linkedChild?: UserProfile;
  isOpen: boolean;
  onToggle: () => void;
  onOpenCourse?: (courseId: string) => void;
  onNavigateTab?: (tabId: string) => void;
}

export const RightProfilePanel: React.FC<RightProfilePanelProps> = ({
  user,
  linkedChild,
  isOpen,
  onToggle,
  onNavigateTab,
}) => {
  const isTeacher = user.role === 'guru';
  const isParent = user.role === 'wali';

  const monitoredChildName = linkedChild?.name || user.childName || 'Ahmad Rizky Pratama';
  const monitoredChildFirstName = monitoredChildName.split(' ')[0];
  const monitoredChildClass = linkedChild?.className || 'XII MIPA 1';
  const monitoredChildPoints = linkedChild?.points ?? 876;

  const [selectedDayIndex, setSelectedDayIndex] = useState(2);
  const [streakDays, setStreakDays] = useState([
    { day: 'Sen', date: '29', active: true },
    { day: 'Sel', date: '30', active: true },
    { day: 'Rab', date: '31', active: true },
    { day: 'Kam', date: '1', active: false },
    { day: 'Jum', date: '2', active: false },
    { day: 'Sab', date: '3', active: false },
    { day: 'Min', date: '4', active: false },
  ]);

  const toggleDayCheck = (index: number) => {
    setStreakDays((prev) =>
      prev.map((d, i) => (i === index ? { ...d, active: !d.active } : d))
    );
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed right-4 bottom-6 z-40 bg-[#FF5A26] hover:bg-[#E84E1D] text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold transition-transform hover:scale-105 xl:hidden cursor-pointer"
      >
        <Medal className="w-4 h-4" />
        <span>Buka Statistik</span>
      </button>
    );
  }

  const totalWeeklyHours = WEEKLY_WATCH_HOURS.reduce((acc, curr) => acc + curr.hours, 0);
  const targetWeeklyHours = 20;
  const weeklyCompletionRate = Math.min(
    100,
    Math.round((totalWeeklyHours / targetWeeklyHours) * 100)
  );

  return (
    <aside className="w-full xl:w-84 2xl:w-92 shrink-0 bg-transparent xl:border-l border-slate-200/70 p-4 md:p-6 space-y-5">
      {/* Top Toggle Bar */}
      <div className="flex items-center justify-between pb-1">
        <button
          onClick={onToggle}
          className="flex items-center gap-1.5 text-xs font-bold text-[#FF5A26] hover:text-[#E84E1D] transition-colors cursor-pointer"
        >
          <span className="w-4 h-4 rounded-full border border-[#FF5A26] flex items-center justify-center text-[10px]">
            &minus;
          </span>
          <span>Tutup Rincian</span>
        </button>

        <span
          className={`text-[10px] font-extrabold uppercase tracking-wider ${
            isTeacher ? 'text-emerald-700' : isParent ? 'text-indigo-700' : 'text-[#E84E1D]'
          }`}
        >
          {isTeacher ? 'Pendidik & Admin' : isParent ? 'Wali Murid' : 'Pelajar Aktif'}
        </span>
      </div>

      {/* 1. Main Profile Bento Card */}
      <div className="surface-elevated rounded-3xl p-6 text-center relative overflow-hidden group">
        <div className="relative flex flex-col items-center">
          <div className="relative mb-3">
            <UserAvatar
              src={user.avatar}
              name={user.name}
              role={user.role}
              sizeClass="w-20 h-20"
              roundedClass="rounded-3xl"
              className={`ring-4 shadow-md transition-transform duration-300 group-hover:scale-105 ${
                isTeacher ? 'ring-emerald-100' : isParent ? 'ring-indigo-100' : 'ring-orange-100'
              }`}
            />
            <div
              className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full text-white flex items-center justify-center shadow-xs ${
                isTeacher ? 'bg-emerald-600' : isParent ? 'bg-indigo-600' : 'bg-[#FF5A26]'
              }`}
            >
              {isTeacher ? (
                <UserCheck className="w-3.5 h-3.5" />
              ) : isParent ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
            </div>
          </div>

          <h3 className="font-display text-base font-bold text-slate-900 tracking-tight">
            {user.name}
          </h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            {isTeacher && user.subjectSpecialty ? `${user.subjectSpecialty} · ${user.className}` : user.className}
          </p>

          {isParent && (
            <p className="mt-2 text-[11px] font-bold text-indigo-700">
              Wali dari {monitoredChildName} ({monitoredChildClass})
            </p>
          )}

          {isTeacher && (
            <p className="mt-2 text-[11px] font-mono font-semibold text-emerald-700">
              NIP: {user.nis}
            </p>
          )}

          {!isTeacher && !isParent && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-[#E84E1D] text-xs font-bold tabular-nums">
              <Medal className="w-3.5 h-3.5" />
              <span>{user.points} XP Terkumpul</span>
            </div>
          )}

          {/* 3 Stats in a Row */}
          <div className="grid grid-cols-3 gap-2 w-full mt-5 pt-4 border-t border-slate-100 text-center tabular-nums">
            {isTeacher ? (
              <>
                <div className="p-1">
                  <div className="text-emerald-700 font-extrabold text-sm">32</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Siswa Kelas</p>
                </div>
                <div className="p-1 border-x border-slate-100">
                  <div className="text-[#FF5A26] font-extrabold text-sm">12</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Perlu Koreksi</p>
                </div>
                <div className="p-1">
                  <div className="text-amber-500 font-extrabold text-sm">4.9 ★</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Rating Guru</p>
                </div>
              </>
            ) : isParent ? (
              <>
                <div className="p-1">
                  <div className="text-emerald-700 font-extrabold text-sm">06:42</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Masuk Hari Ini</p>
                </div>
                <div className="p-1 border-x border-slate-100">
                  <div className="text-indigo-700 font-extrabold text-sm">{monitoredChildPoints}</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">XP Ananda</p>
                </div>
                <div className="p-1">
                  <div className="text-emerald-600 font-extrabold text-sm">
                    Juara 0{linkedChild?.classRank || 1}
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Peringkat</p>
                </div>
              </>
            ) : (
              <>
                <div className="p-1">
                  <div className="flex items-center justify-center gap-1 text-slate-900 font-extrabold text-sm">
                    <Flame className="w-4 h-4 text-[#FF5A26] fill-[#FF5A26]" />
                    <span>{user.streakDays}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Days Streak</p>
                </div>
                <div className="p-1 border-x border-slate-100">
                  <div className="text-slate-900 font-extrabold text-sm">0{user.monthlyGoals}</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Target Bulan</p>
                </div>
                <div className="p-1">
                  <div className="text-amber-600 font-extrabold text-sm">Juara 0{user.classRank}</div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Peringkat</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. Role Specific Widget 2 */}
      {isTeacher ? (
        <div className="surface-elevated rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-xs font-bold text-slate-900">Beban Mengajar Mingguan</h4>
              <p className="text-[11px] text-slate-500 font-medium">28 dari 30 jam wajib KBM</p>
            </div>
            <CircularProgressBar
              value={93}
              size={50}
              strokeWidth={5}
              color="#059669"
              trackColor="#E2E8F0"
            />
          </div>

          <div className="pt-1 space-y-2">
            <button
              onClick={() => onNavigateTab && onNavigateTab('assignments')}
              className="w-full py-2.5 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#E84E1D] text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Periksa Tugas Masuk</span>
              <span>&rarr;</span>
            </button>
            <button
              onClick={() => onNavigateTab && onNavigateTab('attendance')}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Rekap Absensi Kelas</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      ) : isParent ? (
        <div className="surface-elevated rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-xs font-bold text-slate-900">
                Kehadiran {monitoredChildFirstName}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">Semester 1: 92/94 hari masuk</p>
            </div>
            <CircularProgressBar
              value={98}
              size={50}
              strokeWidth={5}
              color="#4F46E5"
              trackColor="#E0E7FF"
            />
          </div>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => onNavigateTab && onNavigateTab('parent-portal')}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Ajukan Surat Izin / Sakit</span>
              <span>&rarr;</span>
            </button>
            <button
              onClick={() => onNavigateTab && onNavigateTab('messages')}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Konsultasi Wali Kelas</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="surface-elevated rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-display text-xs font-bold text-slate-900">Target Belajar Mandiri</h4>
                <p className="text-[11px] text-slate-500 font-medium tabular-nums">
                  {totalWeeklyHours.toFixed(1)} dari {targetWeeklyHours} jam
                </p>
              </div>
            </div>

            <CircularProgressBar
              value={weeklyCompletionRate}
              size={48}
              strokeWidth={5}
              color="#059669"
              trackColor="#E2E8F0"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 bg-emerald-50/70 border border-emerald-200/60 px-3 py-1.5 rounded-xl tabular-nums">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Konsistensi Bagus
            </span>
            <span>{weeklyCompletionRate}%</span>
          </div>
        </div>
      )}

      {/* 3. Weekly Streak / Presensi Widget */}
      <div className="surface-elevated rounded-3xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            <h4 className="font-display text-xs font-bold text-slate-900">
              {isTeacher ? 'Presensi Kelas' : isParent ? `Presensi ${monitoredChildFirstName}` : 'Presensi & Streak'}
            </h4>
            <Info className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Mei 2026</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {streakDays.map((item, idx) => (
            <button
              key={idx}
              onClick={() => toggleDayCheck(idx)}
              className={`py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                item.active
                  ? isTeacher
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isParent
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-[#FF5A26] text-white shadow-xs'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <span className={`text-[10px] font-semibold ${item.active ? 'text-white/90' : 'text-slate-400'}`}>
                {item.day}
              </span>
              <span className="text-xs font-extrabold mt-0.5 tabular-nums">
                {item.date}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Watch Time / Activity Chart */}
      <div className="surface-elevated rounded-3xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <h4 className="font-display text-xs font-bold text-slate-900">
              {isTeacher ? 'Jam Konsultasi & KBM' : isParent ? 'Waktu Belajar Ananda' : 'Aktivitas Belajar'}
            </h4>
            <Info className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <span className="text-[10px] text-slate-400 font-semibold">Mei 2026</span>
        </div>

        <div className="relative pt-8 pb-1">
          <div
            className="absolute top-0 transition-all duration-200 pointer-events-none"
            style={{
              left: `${(selectedDayIndex / 6) * 78 + 4}%`,
            }}
          >
            <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-md whitespace-nowrap tabular-nums">
              {WEEKLY_WATCH_HOURS[selectedDayIndex].label}
            </div>
            <div className="w-1.5 h-1.5 bg-slate-900 rotate-45 mx-auto -mt-0.5" />
          </div>

          <div className="h-32 flex items-end justify-between gap-2.5 px-2">
            {WEEKLY_WATCH_HOURS.map((item, idx) => {
              const isSelected = selectedDayIndex === idx;
              const heightPercent = (item.hours / 6) * 100;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDayIndex(idx)}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                >
                  <div className="w-full flex justify-center items-end h-24">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-3.5 rounded-full transition-all duration-300 ${
                        isSelected
                          ? isTeacher
                            ? 'bg-emerald-600 ring-2 ring-emerald-200'
                            : isParent
                            ? 'bg-indigo-600 ring-2 ring-indigo-200'
                            : 'bg-[#FF5A26] ring-2 ring-orange-200'
                          : 'bg-slate-200/80 group-hover:bg-slate-300'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold mt-2 ${
                      isSelected
                        ? isTeacher
                          ? 'text-emerald-700'
                          : isParent
                          ? 'text-indigo-700'
                          : 'text-[#FF5A26]'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>{isTeacher ? 'Jadwal Aktif: 5 Hari KBM' : 'Keaktifan Terjadwal'}</span>
          <span className="font-bold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Normal &amp; Disiplin
          </span>
        </div>
      </div>
    </aside>
  );
};
