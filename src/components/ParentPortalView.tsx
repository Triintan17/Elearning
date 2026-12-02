import React, { useState } from 'react';
import {
  UserCheck,
  Calendar,
  Clock,
  Award,
  AlertCircle,
  FileText,
  Send,
  Download,
  MessageSquare,
  CheckCircle2,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  Upload,
  X,
  Flame,
} from 'lucide-react';
import { UserProfile, CompetencyScore, AttendanceRecord } from '../types/index.ts';
import { CircularProgressBar } from './CircularProgressBar.tsx';
import { UserAvatar } from './UserAvatar.tsx';

interface ParentPortalViewProps {
  user: UserProfile;
  linkedChild?: UserProfile;
  teachers?: UserProfile[];
  attendanceHistory: AttendanceRecord[];
  competencies: CompetencyScore[];
  onOpenChatWithTeacher?: () => void;
  onNavigateTab: (tab: string) => void;
}

export const ParentPortalView: React.FC<ParentPortalViewProps> = ({
  user,
  linkedChild,
  teachers = [],
  attendanceHistory,
  competencies,
  onOpenChatWithTeacher,
  onNavigateTab,
}) => {
  const childName = linkedChild?.name || user.childName || 'Ahmad Rizky Pratama';
  const childNis = linkedChild?.nis || user.childNis || '10214890';
  const childClass = linkedChild?.className || 'XII MIPA 1';
  const childPoints = linkedChild?.points ?? 876;
  const childStreak = linkedChild?.streakDays ?? 54;
  const childRank = linkedChild?.classRank ?? 2;

  // Pick homeroom teacher dynamically from teacher roster
  const homeroomTeacher: UserProfile =
    teachers.find((t) => t.className.toLowerCase().includes('wali')) ||
    teachers[0] || {
      id: 'tch-001',
      name: 'Dra. Siti Rahmawati, M.Pd',
      nis: '19820315 200501 2 004',
      className: `Wali Kelas ${childClass}`,
      subjectSpecialty: 'Matematika Peminatan',
      avatar: '/assets/images/avatar_guru_female_1796221284712.jpg',
      role: 'guru',
      points: 9999,
      streakDays: 120,
      monthlyGoals: 12,
      classRank: 1,
    };

  const [excuseType, setExcuseType] = useState<'Sakit' | 'Izin Keluarga' | 'Dispensasi Lomba'>('Sakit');
  const [excuseDate, setExcuseDate] = useState<string>('2026-11-05');
  const [excuseReason, setExcuseReason] = useState<string>('');
  const [excuseFileName, setExcuseFileName] = useState<string>('');
  const [submittedExcuses, setSubmittedExcuses] = useState<
    Array<{
      id: string;
      type: string;
      date: string;
      reason: string;
      fileName?: string;
      status: 'Disetujui Wali Kelas' | 'Menunggu Verifikasi';
      timestamp: string;
    }>
  >([
    {
      id: 'EXC-01',
      type: 'Sakit',
      date: '28 Oktober 2026',
      reason: 'Demam tinggi dan istirahat dokter selama 1 hari.',
      fileName: 'surat_dokter_klinik_sehat.pdf',
      status: 'Disetujui Wali Kelas',
      timestamp: '28 Okt 2026, 06:15 WIB',
    },
  ]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [kwitansiNotice, setKwitansiNotice] = useState<string | null>(null);

  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [consultationMode, setConsultationMode] = useState<'Tatap Muka di Ruang BK' | 'Google Meet / Online'>(
    'Tatap Muka di Ruang BK'
  );
  const [consultationDate, setConsultationDate] = useState('Jumat, 06 Nov 2026 (14:00 WIB)');
  const [consultationTopic, setConsultationTopic] = useState('Konsultasi Minat Bakat Jurusan Kuliah PTN');
  const [consultationBookedToast, setConsultationBookedToast] = useState(false);

  const handleSubmitExcuse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!excuseReason.trim()) return;

    const newExcuse = {
      id: `EXC-0${submittedExcuses.length + 1}`,
      type: excuseType,
      date: excuseDate,
      reason: excuseReason,
      fileName: excuseFileName || 'surat_keterangan_wali.pdf',
      status: 'Disetujui Wali Kelas' as const,
      timestamp: 'Baru saja',
    };

    setSubmittedExcuses([newExcuse, ...submittedExcuses]);
    setExcuseReason('');
    setExcuseFileName('');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 4000);
  };

  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConsultationModal(false);
    setConsultationBookedToast(true);
    setTimeout(() => setConsultationBookedToast(false), 5000);
  };

  const handleDownloadReceipt = () => {
    const receiptText = [
      'KWITANSI PEMBAYARAN SPP RESMI - SMAN 1 UNGGULAN NUSANTARA',
      '========================================================',
      `No. Referensi : KWT-2026-11-${childNis.slice(-4)}`,
      `Nama Siswa    : ${childName}`,
      `NIS / Kelas   : ${childNis} · ${childClass}`,
      `Wali Murid    : ${user.name}`,
      'Periode       : November 2026 (Semester Ganjil 2026/2027)',
      'Nominal       : Rp 450.000',
      'Status        : LUNAS TERVERIFIKASI',
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Kwitansi_SPP_${childName.replace(/\s+/g, '_')}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setKwitansiNotice(`Kwitansi SPP resmi untuk ${childName} berhasil diunduh.`);
    setTimeout(() => setKwitansiNotice(null), 4000);
  };

  const presentDays = attendanceHistory.filter(
    (a) => a.status === 'Hadir' || a.status === 'hadir'
  ).length;
  const attendanceRate =
    attendanceHistory.length > 0 ? Math.round((presentDays / attendanceHistory.length) * 100) : 98;

  const totalScores = competencies.reduce((acc, c) => acc + c.score, 0);
  const avgScore = competencies.length > 0 ? (totalScores / competencies.length).toFixed(1) : '92.4';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Welcome Banner for Parent */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Portal Pemantauan Orang Tua &amp; Wali Murid
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Datang, {user.name}
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Memantau perkembangan akademis &amp; keaktifan belajar putra/putri Anda:{' '}
              <strong className="text-white">{childName}</strong> (NIS: {childNis} · {childClass}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setShowConsultationModal(true)}
              className="px-4 py-2.5 bg-white text-slate-900 hover:bg-indigo-50 font-bold rounded-2xl shadow-sm transition-colors flex items-center gap-2 text-xs whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>Jadwalkan Konsultasi</span>
            </button>
            <button
              onClick={onOpenChatWithTeacher}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-colors flex items-center gap-2 text-xs whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat Wali Kelas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Status Toasts */}
      {showSuccessToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-sm font-medium">
            Surat izin digital untuk <strong>{childName}</strong> berhasil dikirimkan ke {homeroomTeacher.name}.
          </div>
        </div>
      )}

      {consultationBookedToast && (
        <div className="bg-indigo-50 border border-indigo-200 text-indigo-900 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
          <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
          <div className="text-sm font-medium">
            Jadwal konsultasi dengan {homeroomTeacher.name} dipesan: <strong>{consultationDate}</strong> ({consultationMode}).
          </div>
        </div>
      )}

      {kwitansiNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-sm font-medium">{kwitansiNotice}</span>
        </div>
      )}

      {/* Quick KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-elevated glass-card-hover p-5 rounded-3xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
              Presensi {childName.split(' ')[0]}
            </span>
            <div className="font-display text-2xl font-extrabold text-slate-900 tracking-tight pt-0.5 tabular-nums">
              {attendanceRate}%
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Kehadiran Semester Ini</p>
            <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 pt-0.5">
              <Clock className="w-3.5 h-3.5" /> Masuk 06:42 WIB
            </p>
          </div>

          <CircularProgressBar
            value={attendanceRate}
            size={56}
            strokeWidth={5}
            color="#059669"
            trackColor="#D1FAE5"
          />
        </div>

        <div className="surface-elevated glass-card-hover p-5 rounded-3xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84E1D]">
              Predikat A
            </span>
            <div className="font-display text-2xl font-extrabold text-slate-900 tracking-tight pt-0.5 tabular-nums">
              {avgScore} <span className="text-sm font-semibold text-slate-400">/ 100</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Rata-rata Nilai Rapor</p>
            <p className="text-[11px] text-[#E84E1D] font-bold flex items-center gap-1 pt-0.5 tabular-nums">
              <TrendingUp className="w-3.5 h-3.5" /> Peringkat {childRank} di {childClass}
            </p>
          </div>

          <CircularProgressBar
            value={parseFloat(avgScore) || 89}
            size={56}
            strokeWidth={5}
            color="#FF5A26"
            trackColor="#FFE6D9"
          />
        </div>

        <div className="surface-elevated glass-card-hover p-5 rounded-3xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 tabular-nums">
              Streak {childStreak} Hari
            </span>
            <div className="font-display text-2xl font-extrabold text-slate-900 tracking-tight pt-0.5 tabular-nums">
              {childPoints} <span className="text-sm font-semibold text-slate-400">XP</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Poin Keaktifan Belajar</p>
            <p className="text-[11px] text-indigo-600 font-bold flex items-center gap-1 pt-0.5">
              <Award className="w-3.5 h-3.5" /> Pelajar Disiplin Aktif
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200/70 flex items-center justify-center text-indigo-600 shrink-0">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="surface-elevated glass-card-hover p-5 rounded-3xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
              Lunas Terverifikasi
            </span>
            <div className="font-display text-xl font-extrabold text-slate-900 tracking-tight pt-0.5">
              Semester Ganjil
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Administrasi &amp; SPP</p>
            <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 pt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Periode 2026/2027
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-600 shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Weekly Activity */}
          <div className="surface-elevated rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#FF5A26] fill-[#FF5A26]" />
                  <span>Keaktifan Belajar Mandiri {childName}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Waktu tonton video materi, kuis harian, dan eksperimen lab sains
                </p>
              </div>
              <span className="text-xs font-bold text-[#E84E1D] shrink-0 tabular-nums">
                4.4 Jam Minggu Ini
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1 tabular-nums">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Modul Selesai</span>
                <div className="font-display text-lg font-extrabold text-slate-900 mt-0.5">17 / 40</div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#FF5A26] h-full w-[42.5%]" />
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Akurasi Kuis</span>
                <div className="font-display text-lg font-extrabold text-emerald-600 mt-0.5">94%</div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[94%]" />
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Daily Streak</span>
                <div className="font-display text-lg font-extrabold text-indigo-600 mt-0.5">
                  {childStreak} Hari
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full w-[80%]" />
                </div>
              </div>
            </div>
          </div>

          {/* Academic Grade Breakdown */}
          <div className="surface-elevated rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#FF5A26]" />
                  <span>Rapor Nilai Mata Pelajaran Utama</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Penilaian formatif harian, kuis terintegrasi, dan tugas Kurikulum Merdeka
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('skill-graph')}
                className="text-xs font-bold text-[#FF5A26] hover:text-[#E84E1D] flex items-center gap-1 cursor-pointer"
              >
                <span>Grafik Radar</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {competencies.map((comp, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{comp.subject}</span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        · Predikat {comp.grade}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {comp.predicate} · KKM: {comp.kkm}
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <div className="font-display text-lg font-extrabold text-slate-900">{comp.score}</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">
                      Tuntas +{comp.score - comp.kkm}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Homeroom Teacher Feedback Note */}
            <div className="mt-5 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-bold text-amber-900">
                  Catatan Evaluasi Wali Kelas ({homeroomTeacher.name}):
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  &ldquo;Ananda <strong>{childName}</strong> menunjukkan konsistensi belajar yang sangat baik di kelas {childClass}. Terus jaga ritme latihan soal dan istirahat yang cukup.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col */}
        <div className="space-y-6">
          {/* Homeroom Teacher Card */}
          <div className="surface-elevated rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#FF5A26]" />
              <span>Wali Kelas {childClass}</span>
            </h3>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <UserAvatar
                src={homeroomTeacher.avatar}
                name={homeroomTeacher.name}
                role="guru"
                sizeClass="w-12 h-12"
                roundedClass="rounded-xl"
                className="ring-2 ring-emerald-200"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 truncate">{homeroomTeacher.name}</h4>
                <p className="text-[11px] text-slate-500 truncate">
                  {homeroomTeacher.subjectSpecialty || 'Guru & Wali Kelas'}
                </p>
                <span className="inline-block text-[10px] font-bold text-emerald-700 mt-0.5">
                  Aktif Menerima Konsultasi
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => setShowConsultationModal(true)}
                className="py-2.5 px-3 bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Pesan Sesi</span>
              </button>
              <button
                onClick={onOpenChatWithTeacher}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#FF5A26]" />
                <span>Kirim Pesan</span>
              </button>
            </div>
          </div>

          {/* Digital Permission Form */}
          <div className="surface-elevated rounded-3xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2 mb-1.5">
              <FileText className="w-5 h-5 text-[#FF5A26]" />
              <span>Surat Izin Digital ({childName.split(' ')[0]})</span>
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Kirimkan surat dispensasi atau permohonan izin anak ke {homeroomTeacher.name}.
            </p>

            <form onSubmit={handleSubmitExcuse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenis Ketidakhadiran
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Sakit', 'Izin Keluarga', 'Dispensasi Lomba'] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setExcuseType(type)}
                      className={`text-xs font-semibold py-2 px-1 rounded-xl border text-center transition-colors cursor-pointer ${
                        excuseType === type
                          ? 'border-[#FF5A26] bg-orange-50 text-[#E84E1D]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tanggal Izin
                </label>
                <input
                  type="date"
                  value={excuseDate}
                  onChange={(e) => setExcuseDate(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF5A26]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alasan / Keterangan Orang Tua
                </label>
                <textarea
                  rows={3}
                  value={excuseReason}
                  onChange={(e) => setExcuseReason(e.target.value)}
                  placeholder={`Contoh: Mohon izin ananda ${childName.split(' ')[0]} beristirahat karena demam...`}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF5A26] resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Lampiran Surat Dokter / Bukti (Opsional)
                </label>
                <div className="border border-dashed border-slate-300 rounded-xl p-3 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 mx-auto text-slate-400 mb-1" />
                  <span className="text-[11px] text-slate-600 font-medium">
                    {excuseFileName ? excuseFileName : 'Unggah Surat Dokter / Bukti Izin (PDF/JPG)'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    id="excuse-file-upload"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setExcuseFileName(e.target.files[0].name);
                      }
                    }}
                  />
                  <label
                    htmlFor="excuse-file-upload"
                    className="block text-[10px] text-[#FF5A26] font-bold mt-1 cursor-pointer"
                  >
                    Pilih Berkas dari Perangkat
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Permohonan Izin</span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Riwayat Pengajuan Surat Izin:</div>
              {submittedExcuses.map((exc) => (
                <div key={exc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {exc.type} · {exc.date}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-bold">{exc.status}</span>
                  </div>
                  <p className="text-slate-500 text-[11px] line-clamp-1">{exc.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tuition & SPP Card */}
          <div className="surface-elevated rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF5A26]" />
              <span>Status Biaya Pendidikan (SPP)</span>
            </h2>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white space-y-2 shadow-sm">
              <div className="flex items-center justify-between text-xs text-emerald-100">
                <span>{childName} · TA 2026/2027</span>
                <span className="font-extrabold tracking-wider">LUNAS</span>
              </div>
              <div className="font-display text-xl font-bold">Bulan November 2026</div>
              <div className="text-xs text-white/90 tabular-nums">
                Rp 450.000 · Virtual Account Terverifikasi
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Unduh Kwitansi Pembayaran Resmi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Book Consultation Session */}
      {showConsultationModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#FF5A26]" />
                <span>Jadwalkan Konsultasi Wali Kelas</span>
              </h3>
              <button
                onClick={() => setShowConsultationModal(false)}
                aria-label="Tutup modal konsultasi"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookConsultation} className="py-4 space-y-4 text-xs text-slate-700">
              <div>
                <label className="font-bold block mb-1">Pilih Mode Pertemuan:</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Tatap Muka di Ruang BK', 'Google Meet / Online'] as const).map((mode) => (
                    <button
                      type="button"
                      key={mode}
                      onClick={() => setConsultationMode(mode)}
                      className={`p-2.5 rounded-xl border text-center font-bold transition text-xs cursor-pointer ${
                        consultationMode === mode
                          ? 'border-[#FF5A26] bg-orange-50 text-[#FF5A26]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Pilihan Waktu Tersedia:</label>
                <select
                  value={consultationDate}
                  onChange={(e) => setConsultationDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                >
                  <option value="Jumat, 06 Nov 2026 (14:00 WIB)">Jumat, 06 Nov 2026 (14:00 WIB)</option>
                  <option value="Senin, 09 Nov 2026 (15:00 WIB)">Senin, 09 Nov 2026 (15:00 WIB)</option>
                  <option value="Rabu, 11 Nov 2026 (14:30 WIB)">Rabu, 11 Nov 2026 (14:30 WIB)</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Topik Utama Konsultasi:</label>
                <input
                  type="text"
                  value={consultationTopic}
                  onChange={(e) => setConsultationTopic(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConsultationModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  Konfirmasi Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
