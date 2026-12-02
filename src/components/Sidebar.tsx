import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Activity,
  FolderKanban,
  Award,
  CalendarCheck,
  Calendar,
  Flame,
  MessageSquare,
  Settings,
  Sparkles,
  ArrowUpRight,
  X,
  Compass,
  ShieldCheck,
  HelpCircle,
  Users,
  GraduationCap,
  LogOut,
} from 'lucide-react';
import { UserRole } from '../types/index.ts';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  unreadCount?: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenExamPortal: () => void;
  userRole?: UserRole;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  unreadCount = 5,
  isOpenMobile,
  onCloseMobile,
  onOpenExamPortal,
  userRole = 'siswa',
  onLogout,
}) => {
  let menuItems: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeText?: string;
  }> = [
    { id: 'overview', label: 'Beranda', icon: LayoutDashboard },
    { id: 'calendar', label: 'Jadwal & Kalender', icon: Calendar },
    { id: 'lessons', label: 'Mata Pelajaran', icon: BookOpen },
    { id: 'community', label: 'Forum Komunitas', icon: Users },
    { id: 'ptn-report', label: 'Prediksi PTN & Rapor', icon: GraduationCap },
    { id: 'assignments', label: 'Tugas & Ujian', icon: FolderKanban },
    { id: 'attendance', label: 'Presensi Siswa', icon: CalendarCheck },
    { id: 'achievements', label: 'Pencapaian & Badge', icon: Flame },
    { id: 'lab', label: 'Lab Virtual Sains', icon: Compass },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'skill-graph', label: 'Skill Graph', icon: Activity },
    { id: 'certificates', label: 'Sertifikat', icon: Award },
    { id: 'messages', label: 'Pesan', icon: MessageSquare, badge: unreadCount },
    { id: 'docs', label: 'Buku Panduan', icon: HelpCircle },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  if (userRole === 'guru') {
    menuItems = [
      { id: 'overview', label: 'Overview Kelas', icon: LayoutDashboard },
      { id: 'admin-studio', label: 'Studio Admin', icon: ShieldCheck, badgeText: 'Admin' },
      { id: 'calendar', label: 'Jadwal & Kalender', icon: Calendar },
      { id: 'lessons', label: 'Mata Pelajaran', icon: BookOpen },
      { id: 'community', label: 'Moderasi Forum', icon: Users },
      { id: 'ptn-report', label: 'Rekap Rapor & PTN', icon: GraduationCap },
      { id: 'assignments', label: 'Evaluasi Tugas', icon: FolderKanban },
      { id: 'attendance', label: 'Presensi Kelas', icon: CalendarCheck },
      { id: 'lab', label: 'Lab Virtual Sains', icon: Compass },
      { id: 'leaderboard', label: 'Leaderboard Siswa', icon: Trophy },
      { id: 'skill-graph', label: 'Skill Graph', icon: Activity },
      { id: 'messages', label: 'Konsultasi Siswa', icon: MessageSquare, badge: unreadCount },
      { id: 'docs', label: 'Buku Panduan', icon: HelpCircle },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ];
  } else if (userRole === 'wali') {
    menuItems = [
      { id: 'parent-portal', label: 'Portal Orang Tua', icon: ShieldCheck },
      { id: 'overview', label: 'Ringkasan Wali', icon: LayoutDashboard },
      { id: 'ptn-report', label: 'Prediksi PTN & Rapor', icon: GraduationCap },
      { id: 'calendar', label: 'Jadwal Kelas Anak', icon: Calendar },
      { id: 'attendance', label: 'Presensi & Jam Masuk', icon: CalendarCheck },
      { id: 'skill-graph', label: 'Rapor Nilai & Radar', icon: Activity },
      { id: 'messages', label: 'Konsultasi Guru', icon: MessageSquare, badge: unreadCount },
      { id: 'docs', label: 'Buku Panduan', icon: HelpCircle },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ];
  }

  const activeAccentClass =
    userRole === 'guru'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200/70'
      : userRole === 'wali'
      ? 'bg-indigo-50 text-indigo-800 border-indigo-200/70'
      : 'bg-[#FFF3EB] text-[#E84E1D] border-orange-200/70';

  const activeIconClass =
    userRole === 'guru'
      ? 'text-emerald-600'
      : userRole === 'wali'
      ? 'text-indigo-600'
      : 'text-[#FF5A26]';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-[#FCFBF8]/95 backdrop-blur-xl border-r border-slate-200/80 flex flex-col z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo - Clickable to return to Beranda */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-slate-200/70">
          <button
            onClick={() => {
              onSelectTab('overview');
              onCloseMobile();
            }}
            className="flex items-center gap-3 text-left hover:opacity-85 transition-opacity group cursor-pointer"
            title="Kembali ke Beranda"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5A26] to-amber-500 flex items-center justify-center text-white shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 block leading-none">
                Nusantara<span className="text-[#FF5A26]">Edu</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mt-1 block truncate">
                SMAN 1 Unggulan
              </span>
            </div>
          </button>

          <button
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Navigasi Utama
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold border transition-all duration-150 cursor-pointer ${
                    isActive
                      ? `${activeAccentClass} shadow-2xs`
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/80'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? activeIconClass : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && item.badge > 0 ? (
                    <span className="w-5 h-5 rounded-full bg-[#FF5A26] text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {item.badge}
                    </span>
                  ) : item.badgeText ? (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 shrink-0">
                      {item.badgeText}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Card - Tryout UTBK */}
        <div className="p-4 mx-3.5 mb-3 rounded-2xl bg-slate-900 text-white relative overflow-hidden shadow-md">
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-[#FF5A26]/25 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center gap-2.5 mb-2.5 relative">
            <div className="w-8 h-8 rounded-lg bg-[#FF5A26] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display text-sm font-bold text-white leading-tight">
                Tryout UTBK
              </h4>
              <span className="text-[10px] text-slate-400 font-medium">
                Bank 5.000+ Soal
              </span>
            </div>
          </div>

          <button
            onClick={onOpenExamPortal}
            className="w-full py-2 px-3 bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Mulai Simulasi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Logout Button */}
        {onLogout && (
          <div className="px-3.5 pb-3.5">
            <button
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
              title="Keluar dari sesi saat ini"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Keluar Akun (Logout)</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
