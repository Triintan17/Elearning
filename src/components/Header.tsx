import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  MessageSquare,
  Menu,
  ChevronDown,
  UserCheck,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Home,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { UserProfile, UserRole } from '../types/index.ts';
import { UserAvatar } from './UserAvatar.tsx';

interface HeaderProps {
  currentTabName: string;
  currentTab?: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentUser: UserProfile;
  students?: UserProfile[];
  teachers?: UserProfile[];
  parents?: UserProfile[];
  onSwitchRole: (role: UserRole) => void;
  onSelectStudent?: (studentId: string) => void;
  onSelectTeacher?: (teacherId: string) => void;
  onSelectParent?: (parentId: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenMessagesTab: () => void;
  onSelectSubject?: (subjectCode: string) => void;
  onNavigateTab?: (tabId: string) => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTabName,
  currentTab = 'overview',
  searchQuery,
  onSearchChange,
  currentUser,
  students = [],
  teachers = [],
  parents = [],
  onSwitchRole,
  onSelectStudent,
  onSelectTeacher,
  onSelectParent,
  onOpenMobileSidebar,
  onOpenMessagesTab,
  onNavigateTab,
  onLogout,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [menuRoleTab, setMenuRoleTab] = useState<UserRole>(currentUser.role);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showUserMenu) {
      setMenuRoleTab(currentUser.role);
    }
  }, [showUserMenu, currentUser.role]);

  const [notificationsList, setNotificationsList] = useState([
    {
      id: 'n1',
      title: 'Tugas Kalkulus Dinilai',
      desc: 'Nilai terbaru telah masuk ke buku rapor digital Anda.',
      time: '10 menit lalu',
      unread: true,
      targetTab: 'assignments',
      category: 'Tugas',
    },
    {
      id: 'n2',
      title: 'Presensi Otomatis Tercatat',
      desc: 'Kehadiran sesi Fisika Optika telah terverifikasi sistem.',
      time: '1 jam lalu',
      unread: true,
      targetTab: 'attendance',
      category: 'Presensi',
    },
    {
      id: 'n3',
      title: 'Pencapaian Baru: 50 Hari Streak!',
      desc: 'Anda memperoleh 50 Poin XP dan Badge Pelajar Disiplin.',
      time: 'Kemarin',
      unread: false,
      targetTab: 'achievements',
      category: 'Pencapaian',
    },
  ]);

  const handleNotificationClick = (item: (typeof notificationsList)[0]) => {
    if (onNavigateTab && item.targetTab) {
      onNavigateTab(item.targetTab);
    }
    setShowNotifications(false);
    setNotificationsList((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotificationsList((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifCount = notificationsList.filter((n) => n.unread).length;
  const shortDisplayName = currentUser.name
    .replace(/^(Dra\.|Dr\.|Bpk\.|Ibu|Ust\.|Drs\.)\s*/i, '')
    .split(' ')
    .slice(0, 2)
    .join(' ');

  return (
    <header className="h-20 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 px-4 md:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left zone: Mobile toggle, Kembali ke Beranda CTA & Title */}
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Buka menu navigasi"
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {currentTab && currentTab !== 'overview' && onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab('overview')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#FF5A26] border border-orange-200/80 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
            <span className="sm:hidden">Beranda</span>
          </button>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab('overview')}
              className="hover:text-[#FF5A26] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Home className="w-3 h-3 text-[#FF5A26]" />
              <span>Beranda</span>
            </button>
            {currentTab !== 'overview' && (
              <>
                <span className="text-slate-300">/</span>
                <span className="text-slate-600 truncate max-w-[140px] sm:max-w-none">
                  {currentTabName}
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-base sm:text-lg md:text-xl font-extrabold text-slate-900 tracking-tight leading-snug truncate">
            {currentTabName}
          </h1>
        </div>
      </div>

      {/* Middle & Right zone: Search bar, multi-account switcher, icons, and avatar */}
      <div className="flex items-center gap-2.5 md:gap-4 shrink-0">
        <div className="relative hidden md:flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari materi, tugas, guru, atau kelas..."
            className="w-56 lg:w-72 h-10 pl-10 pr-12 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A26] focus:bg-white transition-all"
          />
          <kbd className="absolute right-3 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white border border-slate-200 text-slate-500 pointer-events-none">
            ⌘K
          </kbd>
        </div>

        {/* Multi-Role & Multi-Account Switcher */}
        <div className="relative" ref={userRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 transition-colors text-xs font-bold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            title="Ganti Akun Siswa / Guru / Orang Tua"
          >
            {currentUser.role === 'siswa' ? (
              <GraduationCap className="w-4 h-4 text-[#FF5A26] shrink-0" />
            ) : currentUser.role === 'guru' ? (
              <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            )}
            <span className="hidden sm:inline truncate max-w-[135px]">{shortDisplayName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-84 max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-3.5 z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Pilih Akun Pengguna
                </p>
                <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                  {students.length + teachers.length + parents.length} Akun
                </span>
              </div>

              {/* 3 Role Tabs inside Switcher */}
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl my-2.5">
                <button
                  type="button"
                  onClick={() => setMenuRoleTab('siswa')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
                    menuRoleTab === 'siswa'
                      ? 'bg-white text-[#FF5A26] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Siswa ({students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMenuRoleTab('guru')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
                    menuRoleTab === 'guru'
                      ? 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Guru ({teachers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMenuRoleTab('wali')}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
                    menuRoleTab === 'wali'
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Wali ({parents.length})
                </button>
              </div>

              {/* Account Roster List for Selected Role */}
              <div className="max-h-64 overflow-y-auto space-y-1 pr-0.5">
                {menuRoleTab === 'siswa' &&
                  students.map((student) => {
                    const isActive =
                      currentUser.role === 'siswa' && currentUser.id === student.id;
                    return (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => {
                          if (onSelectStudent) onSelectStudent(student.id);
                          else onSwitchRole('siswa');
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-orange-50 text-[#FF5A26]'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <UserAvatar
                          src={student.avatar}
                          name={student.name}
                          role="siswa"
                          sizeClass="w-8 h-8 rounded-lg ring-1 ring-orange-200"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{student.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            NIS {student.nis} · {student.className}
                          </p>
                        </div>
                        {isActive && (
                          <CheckCircle2 className="w-4 h-4 text-[#FF5A26] shrink-0" />
                        )}
                      </button>
                    );
                  })}

                {menuRoleTab === 'guru' &&
                  teachers.map((teacher) => {
                    const isActive =
                      currentUser.role === 'guru' && currentUser.id === teacher.id;
                    return (
                      <button
                        key={teacher.id}
                        type="button"
                        onClick={() => {
                          if (onSelectTeacher) onSelectTeacher(teacher.id);
                          else onSwitchRole('guru');
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <UserAvatar
                          src={teacher.avatar}
                          name={teacher.name}
                          role="guru"
                          sizeClass="w-8 h-8 rounded-lg ring-1 ring-emerald-200"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{teacher.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {teacher.subjectSpecialty || 'Pengajar'} · {teacher.className}
                          </p>
                        </div>
                        {isActive && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}

                {menuRoleTab === 'wali' &&
                  parents.map((parent) => {
                    const isActive =
                      currentUser.role === 'wali' && currentUser.id === parent.id;
                    return (
                      <button
                        key={parent.id}
                        type="button"
                        onClick={() => {
                          if (onSelectParent) onSelectParent(parent.id);
                          else onSwitchRole('wali');
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-800'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <UserAvatar
                          src={parent.avatar}
                          name={parent.name}
                          role="wali"
                          sizeClass="w-8 h-8 rounded-lg ring-1 ring-indigo-200"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{parent.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            Wali dari {parent.childName || 'Siswa'}
                          </p>
                        </div>
                        {isActive && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
              </div>

              {onLogout && (
                <div className="pt-2.5 mt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Keluar Akun (Halaman Login)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Message Button */}
        <button
          type="button"
          onClick={onOpenMessagesTab}
          aria-label="Pesan masuk"
          className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-colors shrink-0 cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifikasi sistem"
            className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-colors relative shrink-0 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5A26] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-5 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Notifikasi Sekolah ({unreadNotifCount})
                </h4>
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs text-[#FF5A26] hover:underline font-bold cursor-pointer"
                >
                  Tandai Dibaca
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto mt-1">
                {notificationsList.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-3 rounded-xl transition-colors cursor-pointer ${
                      item.unread ? 'bg-orange-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        <span className="text-[#FF5A26]">{item.category} · </span>
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">{item.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Logout button */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 shrink-0">
          <div title={`${currentUser.name} (${currentUser.role})`}>
            <UserAvatar
              src={currentUser.avatar}
              name={currentUser.name}
              role={currentUser.role}
              sizeClass="w-10 h-10 rounded-xl ring-2 ring-slate-200"
            />
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Keluar Akun (Logout)"
              aria-label="Keluar Akun"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
