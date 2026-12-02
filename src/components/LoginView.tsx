import React, { useState } from 'react';
import {
  GraduationCap,
  UserCheck,
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  X,
  Compass,
  KeyRound,
  Users,
  BookOpen,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, UserRole } from '../types/index.ts';
import {
  validateLoginCredentials,
  matchAccountByIdentifier,
} from '../utils/learningLogic.ts';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_PARENTS } from '../data/mockData.ts';
import { UserAvatar } from './UserAvatar.tsx';

interface LoginViewProps {
  students?: UserProfile[];
  teachers?: UserProfile[];
  parents?: UserProfile[];
  onLogin: (role: UserRole, accountId?: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  students = INITIAL_STUDENTS,
  teachers = INITIAL_TEACHERS,
  parents = INITIAL_PARENTS,
  onLogin,
}) => {
  const safeStudents = students.length > 0 ? students : INITIAL_STUDENTS;
  const safeTeachers = teachers.length > 0 ? teachers : INITIAL_TEACHERS;
  const safeParents = parents.length > 0 ? parents : INITIAL_PARENTS;

  const [activeTab, setActiveTab] = useState<'quick' | 'form'>('quick');
  const [selectedRole, setSelectedRole] = useState<UserRole>('siswa');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(safeStudents[0].id);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(safeTeachers[0].id);
  const [selectedParentId, setSelectedParentId] = useState<string>(safeParents[0].id);
  const [identifier, setIdentifier] = useState(safeStudents[0].nis);
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);

  const selectedStudent = safeStudents.find((s) => s.id === selectedStudentId) || safeStudents[0];
  const selectedTeacher = safeTeachers.find((t) => t.id === selectedTeacherId) || safeTeachers[0];
  const selectedParent = safeParents.find((p) => p.id === selectedParentId) || safeParents[0];

  const handleQuickLogin = (role: UserRole) => {
    setIsLoading(true);
    try {
      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#FF5A26', '#10B981', '#4F46E5'],
      });
    } catch {
      // ignore confetti failures in headless mode
    }

    const accountId =
      role === 'siswa'
        ? selectedStudent.id
        : role === 'guru'
        ? selectedTeacher.id
        : selectedParent.id;

    setTimeout(() => {
      setIsLoading(false);
      onLogin(role, accountId);
    }, 280);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const validation = validateLoginCredentials(identifier, password, selectedRole);
    if (!validation.isValid) {
      setErrorMessage(validation.errorMessage || 'Kredensial tidak valid.');
      return;
    }

    const matched = matchAccountByIdentifier(identifier, {
      students: safeStudents,
      teachers: safeTeachers,
      parents: safeParents,
    });

    const resolvedRole = matched?.role || validation.matchedRole || selectedRole;
    const resolvedAccountId =
      matched?.userId ||
      (resolvedRole === 'guru'
        ? selectedTeacher.id
        : resolvedRole === 'wali'
        ? selectedParent.id
        : selectedStudent.id);

    setIsLoading(true);
    try {
      confetti({ particleCount: 45, spread: 50, origin: { y: 0.5 } });
    } catch {
      // ignore confetti failures
    }

    setTimeout(() => {
      setIsLoading(false);
      onLogin(resolvedRole, resolvedAccountId);
    }, 280);
  };

  const handleApplyPreset = (role: UserRole, presetAccount?: UserProfile) => {
    setSelectedRole(role);
    if (role === 'guru') {
      const target = presetAccount || selectedTeacher;
      setIdentifier(target.email || target.nis);
      setPassword('guru2026');
    } else if (role === 'wali') {
      const target = presetAccount || selectedParent;
      setIdentifier(target.email || target.nis);
      setPassword('wali2026');
    } else {
      const target = presetAccount || selectedStudent;
      setIdentifier(target.nis);
      setPassword('password123');
    }
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 md:p-8 selection:bg-orange-100 selection:text-[#FF5A26]">
      {/* Top Editorial Brand Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FF5A26] text-white flex items-center justify-center shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 block leading-none">
              Nusantara<span className="text-[#FF5A26]">Edu</span>
            </span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">
              SMAN 1 Unggulan Nusantara Jakarta
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <span className="hidden sm:inline">Tahun Ajaran 2026/2027</span>
          <span className="text-slate-300 hidden sm:inline">·</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Portal Sekolah Aktif</span>
          </span>
        </div>
      </header>

      {/* Main Centered Showcase & Multi-Account Selector */}
      <main className="max-w-6xl w-full mx-auto my-5 space-y-6">
        {/* Hero Editorial Strip */}
        <section className="surface-elevated rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A26]">
              Sistem E-Learning Terpadu · Multi-Pengguna
            </p>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Satu Ruang Belajar untuk{' '}
              <span className="text-[#FF5A26]">Siswa, Guru, &amp; Orang Tua</span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Pilih langsung salah satu akun dari daftar{' '}
              <strong className="text-slate-800">{safeStudents.length} siswa</strong>,{' '}
              <strong className="text-slate-800">{safeTeachers.length} guru pengajar</strong>, dan{' '}
              <strong className="text-slate-800">{safeParents.length} wali murid</strong> atau masuk
              menggunakan NIS, NIP, dan email sekolah.
            </p>

            {/* Clean Mode Switcher */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setActiveTab('quick')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'quick'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Pilih Akun Demo (1-Klik)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'form'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Masuk Manual (NIS / NIP / Email)
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-full bg-amber-50">
            <img
              src="/assets/images/campus_hero_banner_1796221284524.jpg"
              alt="Ilustrasi Ruang Belajar Inovasi SMAN 1 Unggulan Nusantara"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/10 to-transparent flex items-end p-5">
              <div className="text-white">
                <p className="font-display text-sm font-bold">Kurikulum Merdeka Digital</p>
                <p className="text-xs text-white/85 tabular-nums">
                  {safeTeachers.length} Pendidik Aktif · {safeStudents.length} Siswa · {safeParents.length} Wali Murid
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TAB 1: 1-KLIK MULTI-ACCOUNT ROLE CARDS */}
        {activeTab === 'quick' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. SISWA MULTI-SELECTOR CARD */}
            <div className="surface-elevated rounded-3xl p-6 flex flex-col justify-between space-y-5 hover:border-orange-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#FF5A26] uppercase tracking-wider">
                    Akun Siswa ({safeStudents.length})
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    NIS {selectedStudent.nis}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="login-student-picker"
                    className="block text-[11px] font-bold text-slate-600 mb-1.5"
                  >
                    Pilih Profil Siswa:
                  </label>
                  <select
                    id="login-student-picker"
                    value={selectedStudent.id}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF5A26] focus:bg-white"
                  >
                    {safeStudents.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} (NIS {st.nis})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <UserAvatar
                    src={selectedStudent.avatar}
                    name={selectedStudent.name}
                    role="siswa"
                    sizeClass="w-12 h-12 rounded-2xl ring-2 ring-orange-100"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-slate-900 truncate">
                      {selectedStudent.name}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">{selectedStudent.className}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Akses video materi YouTube, kerjakan tugas dengan ketik atau unggah berkas, kuis XP, dan presensi harian.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 tabular-nums">
                  {selectedStudent.points} XP · {selectedStudent.streakDays} Hr
                </span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickLogin('siswa')}
                  className="px-4 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Masuk Siswa</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 2. GURU / ADMIN MULTI-SELECTOR CARD */}
            <div className="surface-elevated rounded-3xl p-6 flex flex-col justify-between space-y-5 hover:border-emerald-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-700 uppercase tracking-wider">
                    Guru &amp; Admin ({safeTeachers.length})
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    NIP {selectedTeacher.nis.slice(0, 8)}…
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="login-teacher-picker"
                    className="block text-[11px] font-bold text-slate-600 mb-1.5"
                  >
                    Pilih Guru Pengajar / Wali Kelas:
                  </label>
                  <select
                    id="login-teacher-picker"
                    value={selectedTeacher.id}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  >
                    {safeTeachers.map((tch) => (
                      <option key={tch.id} value={tch.id}>
                        {tch.name} · {tch.subjectSpecialty || 'Pengajar'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <UserAvatar
                    src={selectedTeacher.avatar}
                    name={selectedTeacher.name}
                    role="guru"
                    sizeClass="w-12 h-12 rounded-2xl ring-2 ring-emerald-100"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-slate-900 truncate">
                      {selectedTeacher.name}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">{selectedTeacher.className}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Kelola Studio Admin: unggah video YouTube &amp; materi, buat tugas, nilai rubrik, dan tambah akun siswa/guru/wali.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-700 truncate">
                  {selectedTeacher.subjectSpecialty || 'Akses Admin Penuh'}
                </span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickLogin('guru')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Masuk Guru</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3. WALI / ORANG TUA MULTI-SELECTOR CARD */}
            <div className="surface-elevated rounded-3xl p-6 flex flex-col justify-between space-y-5 hover:border-indigo-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-indigo-700 uppercase tracking-wider">
                    Orang Tua / Wali ({safeParents.length})
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {selectedParent.nis}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="login-parent-picker"
                    className="block text-[11px] font-bold text-slate-600 mb-1.5"
                  >
                    Pilih Akun Wali Murid:
                  </label>
                  <select
                    id="login-parent-picker"
                    value={selectedParent.id}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-600 focus:bg-white"
                  >
                    {safeParents.map((prt) => (
                      <option key={prt.id} value={prt.id}>
                        {prt.name} (Wali {prt.childName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3.5 pt-1">
                  <UserAvatar
                    src={selectedParent.avatar}
                    name={selectedParent.name}
                    role="wali"
                    sizeClass="w-12 h-12 rounded-2xl ring-2 ring-indigo-100"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-slate-900 truncate">
                      {selectedParent.name}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      Wali dari {selectedParent.childName || 'Siswa'}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Pantau presensi real-time, grafik rapor nilai ananda, ajukan izin digital, dan konsultasi dengan wali kelas.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-700 truncate">
                  Anak: {selectedParent.childName?.split(' ')[0] || 'Terhubung'}
                </span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickLogin('wali')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Masuk Wali</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: MANUAL FORM LOGIN */}
        {activeTab === 'form' && (
          <section className="surface-elevated rounded-3xl p-6 sm:p-8 max-w-xl mx-auto space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Masuk dengan Kredensial Sekolah
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Masukkan NIS siswa, NIP guru, kode wali (WALI-...), atau email resmi sekolah.
              </p>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">
                Isi Cepat Akun Contoh:
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('siswa')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'siswa'
                      ? 'border-[#FF5A26] bg-orange-50 text-[#FF5A26]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Siswa</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('guru')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'guru'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Guru / Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('wali')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'wali'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Wali Murid</span>
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  NIS / NIP / ID Wali / Email Sekolah:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: 10214891, guru.hendra@nusantara.edu, atau wali.kartika@nusantara.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A26] focus:bg-white transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Kata Sandi:</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(true)}
                    className="text-[11px] text-[#FF5A26] hover:underline font-bold cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun Anda"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A26] focus:bg-white transition-all font-medium"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 font-medium select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#FF5A26] rounded cursor-pointer"
                />
                <span>Ingat sesi saya di perangkat ini</span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'Memverifikasi Akun...' : 'Masuk ke Dashboard NusantaraEdu'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Clean Footer Highlights */}
      <footer className="max-w-6xl w-full mx-auto py-4 space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF5A26] flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Video YouTube &amp; Lab</p>
              <p className="text-[11px] text-slate-500">Materi Terstruktur</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">{safeTeachers.length} Guru Pengajar</p>
              <p className="text-[11px] text-slate-500">Studio Admin Penuh</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">{safeParents.length} Wali Murid</p>
              <p className="text-[11px] text-slate-500">Pantau Anak Real-Time</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">{safeStudents.length} Siswa Aktif</p>
              <p className="text-[11px] text-slate-500">Rapor &amp; Prediksi PTN</p>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500 font-medium">
          © 2026 SMAN 1 Unggulan Nusantara Jakarta · Sistem E-Learning &amp; Manajemen Sekolah Terpadu
        </p>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF5A26] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Bantuan Lupa Kata Sandi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotPasswordModal(false)}
                aria-label="Tutup bantuan kata sandi"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Reset kata sandi akun siswa, guru pengajar, dan wali murid dikelola oleh Admin IT Sekolah.
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Layanan IT:</span>
                <span className="text-[#FF5A26] font-mono font-bold">helpdesk@sman-nusantara.sch.id</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Kata Sandi Demo:</span>
                <span className="font-mono bg-white px-2 py-0.5 rounded border text-slate-800 font-bold">
                  password123
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotPasswordModal(false)}
                className="px-4 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold cursor-pointer"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
