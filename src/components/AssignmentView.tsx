import React, { useState } from 'react';
import {
  FolderKanban,
  Clock,
  CheckCircle,
  AlertCircle,
  FileUp,
  Award,
  Send,
  X,
  Plus,
  FileText,
  Upload,
  CheckCircle2,
  Trash2,
  Sliders,
  HelpCircle,
  BookOpen,
  Edit3,
  Download,
  Keyboard,
  Paperclip,
  Save,
  Layers,
  Eye,
  Users,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Assignment, StudentSubmissionMode, UserProfile } from '../types/index.ts';
import {
  calculateRubricScore,
  RubricCriteria,
  countWordsAndChars,
  validateStudentAssignmentSubmission,
  resolveStudentAssignmentState,
} from '../utils/learningLogic.ts';
import { fileToPersistentUrl } from '../utils/storage.ts';

interface UploadedStudentFile {
  name: string;
  size: string;
  type: string;
  url: string;
  sizeBytes?: number;
}

interface AssignmentViewProps {
  assignments: Assignment[];
  currentUser: UserProfile;
  students?: UserProfile[];
  onSubmitAssignment: (
    id: string,
    answerText: string,
    submissionMeta?: {
      mode: StudentSubmissionMode;
      attachment?: { name: string; size: string; url: string; type: string } | null;
    }
  ) => void;
  onGradeAssignment: (id: string, score: number, feedback: string, studentId?: string) => void;
  onAddNewAssignment: (newAsg: Assignment) => void;
  onEditAssignment?: (updatedAsg: Assignment) => void;
  onDeleteAssignment?: (id: string) => void;
}

const MATH_SCIENCE_SYMBOLS = ['∫', '∑', '√', 'π', '²', '³', '±', '≥', '≤', '≠', '→', '°'];

export const AssignmentView: React.FC<AssignmentViewProps> = ({
  assignments,
  currentUser,
  students = [],
  onSubmitAssignment,
  onGradeAssignment,
  onAddNewAssignment,
  onEditAssignment,
  onDeleteAssignment,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [selectedStudentIdForGrading, setSelectedStudentIdForGrading] = useState<string>('usr-001');
  const [submissionMode, setSubmissionMode] = useState<StudentSubmissionMode>('text');
  const [submissionText, setSubmissionText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedStudentFile | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isEditingSubmission, setIsEditingSubmission] = useState<boolean>(true);
  const [localDrafts, setLocalDrafts] = useState<Record<string, { text: string; savedAt: string }>>({});
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  // Teacher grading rubric state
  const [rubric, setRubric] = useState<RubricCriteria>({
    concept: 36,
    method: 27,
    neatness: 27,
  });
  const [gradingFeedback, setGradingFeedback] = useState('Analisis sangat baik, runtut, dan tepat rumus.');

  // Teacher create / edit task state
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Assignment | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Matematika Peminatan XII');
  const [newDueDate, setNewDueDate] = useState('14 Nov 2026, 23:59 WIB');
  const [newMaxScore, setNewMaxScore] = useState(100);
  const [newDesc, setNewDesc] = useState('');
  const [taskAttachment, setTaskAttachment] = useState<{ name: string; size: string; url: string } | null>(null);

  const studentRoster: UserProfile[] =
    students.length > 0
      ? students
      : [
          currentUser.role === 'siswa'
            ? currentUser
            : {
                id: 'usr-001',
                name: 'Ahmad Rizky Pratama',
                nis: '10214890',
                role: 'siswa',
                avatar: currentUser.avatar,
                className: 'Kelas XII MIPA 1 (Unggulan)',
                points: 876,
                streakDays: 54,
                monthlyGoals: 6,
                classRank: 2,
                totalCoursesInProgress: 3,
                totalCoursesCompleted: 17,
                weeklyWatchTimeHours: 4.4,
              },
        ];

  const viewingStudent =
    currentUser.role === 'siswa' ? currentUser : studentRoster[0];

  const getSubmissionForViewer = (item: Assignment) =>
    resolveStudentAssignmentState(item, viewingStudent);

  const currentRubricResult = calculateRubricScore(rubric);
  const wordStats = countWordsAndChars(submissionText);

  const pendingCount = assignments.filter(
    (a) => getSubmissionForViewer(a).status === 'belum_dikumpulkan'
  ).length;
  const submittedCount = assignments.filter(
    (a) => getSubmissionForViewer(a).status === 'menunggu_dinilai'
  ).length;
  const gradedCount = assignments.filter(
    (a) => getSubmissionForViewer(a).status === 'selesai_dinilai'
  ).length;

  const filtered = assignments.filter((item) => {
    const st = getSubmissionForViewer(item).status;
    if (filter === 'pending') return st === 'belum_dikumpulkan';
    if (filter === 'submitted') return st === 'menunggu_dinilai';
    if (filter === 'graded') return st === 'selesai_dinilai';
    return true;
  });

  const openAssignmentModal = (item: Assignment) => {
    setSelectedAssignment(item);
    setSubmitError(null);
    setDraftNotice(null);

    if (currentUser.role === 'guru') {
      const firstSubmitted =
        studentRoster.find(
          (st) => resolveStudentAssignmentState(item, st).status === 'menunggu_dinilai'
        ) ||
        studentRoster.find(
          (st) => resolveStudentAssignmentState(item, st).status === 'selesai_dinilai'
        ) ||
        studentRoster[0];
      setSelectedStudentIdForGrading(firstSubmitted.id);
    }

    const sub = getSubmissionForViewer(item);
    const draftKey = `${item.id}_${viewingStudent.id}`;
    const savedDraft = localDrafts[draftKey];
    setSubmissionText(savedDraft ? savedDraft.text : sub.studentAnswer || '');

    if (sub.studentAttachmentName) {
      setUploadedFile({
        name: sub.studentAttachmentName,
        size: sub.studentAttachmentSize || 'Dokumen',
        type: sub.studentAttachmentType || 'Berkas Jawaban',
        url: sub.studentAttachmentUrl || '#',
      });
    } else {
      setUploadedFile(null);
    }

    if (sub.submissionMode) {
      setSubmissionMode(sub.submissionMode);
    } else if (sub.studentAttachmentName && sub.studentAnswer) {
      setSubmissionMode('both');
    } else if (sub.studentAttachmentName) {
      setSubmissionMode('file');
    } else {
      setSubmissionMode('text');
    }

    setIsEditingSubmission(sub.status === 'belum_dikumpulkan');
  };

  const insertSymbol = (symbol: string) => {
    const el = textareaRef.current;
    if (!el) {
      setSubmissionText((prev) => prev + symbol);
      setSubmitError(null);
      return;
    }
    const start = el.selectionStart ?? submissionText.length;
    const end = el.selectionEnd ?? submissionText.length;
    const nextText = submissionText.slice(0, start) + symbol + submissionText.slice(end);
    setSubmissionText(nextText);
    setSubmitError(null);
    requestAnimationFrame(() => {
      el.focus();
      const nextPos = start + symbol.length;
      el.setSelectionRange(nextPos, nextPos);
    });
  };

  const handleSaveDraft = () => {
    if (!selectedAssignment) return;
    const timeLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const draftKey = `${selectedAssignment.id}_${viewingStudent.id}`;
    setLocalDrafts((prev) => ({
      ...prev,
      [draftKey]: {
        text: submissionText,
        savedAt: `${timeLabel} WIB`,
      },
    }));
    setDraftNotice(`Draf jawaban tersimpan (${timeLabel} WIB)`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    const validation = validateStudentAssignmentSubmission({
      mode: submissionMode,
      answerText: submissionText,
      hasFile: Boolean(uploadedFile),
      fileSizeBytes: uploadedFile?.sizeBytes,
    });

    if (!validation.isValid) {
      setSubmitError(validation.errorMessage || 'Lengkapi jawaban atau berkas tugas terlebih dahulu.');
      return;
    }

    const attachmentToSend =
      submissionMode === 'file' || submissionMode === 'both' ? uploadedFile : null;

    onSubmitAssignment(selectedAssignment.id, submissionText.trim(), {
      mode: submissionMode,
      attachment: attachmentToSend
        ? {
            name: attachmentToSend.name,
            size: attachmentToSend.size,
            url: attachmentToSend.url,
            type: attachmentToSend.type,
          }
        : null,
    });

    const draftKey = `${selectedAssignment.id}_${viewingStudent.id}`;
    setLocalDrafts((prev) => {
      if (!prev[draftKey]) return prev;
      const copy = { ...prev };
      delete copy[draftKey];
      return copy;
    });

    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#FF5A26', '#10B981', '#3B82F6'],
      });
    } catch (err) {}

    setSelectedAssignment(null);
    setSubmissionText('');
    setUploadedFile(null);
    setSubmitError(null);
    setDraftNotice(null);
  };

  const handleTeacherGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    const finalFeedbackWithRubric = `${gradingFeedback} (Rubrik: Konsep ${rubric.concept}/40, Langkah ${rubric.method}/30, Kerapian ${rubric.neatness}/30 - Predikat: ${currentRubricResult.predicate})`;
    onGradeAssignment(
      selectedAssignment.id,
      currentRubricResult.totalScore,
      finalFeedbackWithRubric,
      selectedStudentIdForGrading
    );
    try {
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.5 },
        colors: ['#10B981', '#FF5A26'],
      });
    } catch (e) {}
    setSelectedAssignment(null);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setNewTitle('');
    setNewSubject('Matematika Peminatan XII');
    setNewDueDate('14 Nov 2026, 23:59 WIB');
    setNewMaxScore(100);
    setNewDesc('');
    setTaskAttachment(null);
    setShowNewTaskModal(true);
  };

  const openEditModal = (asg: Assignment) => {
    setEditingTask(asg);
    setNewTitle(asg.title);
    setNewSubject(asg.subject);
    setNewDueDate(asg.dueDate);
    setNewMaxScore(asg.maxScore);
    setNewDesc(asg.description);
    setTaskAttachment(
      asg.attachmentName
        ? { name: asg.attachmentName, size: asg.attachmentSize || 'PDF', url: asg.attachmentUrl || '#' }
        : null
    );
    setShowNewTaskModal(true);
  };

  const handleCreateNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    if (editingTask && onEditAssignment) {
      onEditAssignment({
        ...editingTask,
        title: newTitle.trim(),
        subject: newSubject,
        dueDate: newDueDate,
        maxScore: newMaxScore,
        description: newDesc.trim() || editingTask.description,
        attachmentName: taskAttachment?.name,
        attachmentSize: taskAttachment?.size,
        attachmentUrl: taskAttachment?.url,
      });
    } else {
      const created: Assignment = {
        id: `asg-${Date.now()}`,
        title: newTitle.trim(),
        subject: newSubject,
        teacher: currentUser.name,
        dueDate: newDueDate,
        maxScore: newMaxScore,
        status: 'belum_dikumpulkan',
        description: newDesc.trim() || 'Kerjakan modul latihan soal berikut secara mandiri dan unggah resume jawabannya.',
        attachmentName: taskAttachment?.name,
        attachmentSize: taskAttachment?.size,
        attachmentUrl: taskAttachment?.url,
      };
      onAddNewAssignment(created);
    }

    setShowNewTaskModal(false);
    setEditingTask(null);
    setNewTitle('');
    setNewDesc('');
    setTaskAttachment(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Actions */}
      <div className="glass-card p-6 rounded-3xl border border-white/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-[#FF5A26] shrink-0" />
              Pusat Pengumpulan Tugas &amp; Penilaian Interaktif
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Kerjakan tugas dengan mengetik langsung atau unggah berkas digital lengkap dengan rubrik penilaian guru.
            </p>
          </div>

          {currentUser.role === 'guru' && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-sm cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Buat / Upload Tugas Baru</span>
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl w-fit">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({assignments.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              filter === 'pending'
                ? 'bg-white text-[#FF5A26] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Belum Kumpul ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('submitted')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              filter === 'submitted'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Menunggu Dinilai ({submittedCount})
          </button>
          <button
            onClick={() => setFilter('graded')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              filter === 'graded'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dinilai ({gradedCount})
          </button>
        </div>
      </div>

      {/* Assignment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item, idx) => {
          const sub = getSubmissionForViewer(item);
          const submittedRosterCount = studentRoster.filter(
            (st) => resolveStudentAssignmentState(item, st).status !== 'belum_dikumpulkan'
          ).length;

          let statusBadge = (
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0">
              <Clock className="w-3 h-3 shrink-0" /> Belum Dikumpulkan
            </span>
          );
          if (currentUser.role === 'guru') {
            statusBadge = (
              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <Users className="w-3 h-3 shrink-0" /> {submittedRosterCount}/{studentRoster.length} Siswa Kumpul
              </span>
            );
          } else if (sub.status === 'menunggu_dinilai') {
            statusBadge = (
              <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200/70 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <AlertCircle className="w-3 h-3 shrink-0" /> Menunggu Dinilai
              </span>
            );
          } else if (sub.status === 'selesai_dinilai') {
            statusBadge = (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <CheckCircle className="w-3 h-3 shrink-0" /> Nilai: {sub.score}/100
              </span>
            );
          }

          // Urgency tag based on index
          const urgencyBadge = currentUser.role !== 'guru' && sub.status === 'belum_dikumpulkan' && (
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-orange-100 text-orange-700 whitespace-nowrap shrink-0">
              {idx === 0 ? '🔥 Mendesak (H-1)' : '⏳ Tersisa 3 Hari'}
            </span>
          );

          return (
            <div
              key={item.id}
              className="glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
                    {item.subject}
                  </span>
                  {statusBadge}
                </div>

                {urgencyBadge && (
                  <div className="mb-1.5">{urgencyBadge}</div>
                )}

                <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 font-medium mt-1">
                  Guru: {item.teacher}
                </p>

                <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>

                {item.attachmentName && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200/70 text-[11px] font-bold text-purple-800">
                    <FileText className="w-3.5 h-3.5 text-purple-600" />
                    <span className="truncate max-w-[190px]">Soal: {item.attachmentName}</span>
                  </div>
                )}

                {currentUser.role !== 'guru' && sub.status !== 'belum_dikumpulkan' && (sub.studentAnswer || sub.studentAttachmentName) && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {sub.studentAnswer && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200/70 text-[10px] font-bold text-sky-800">
                        <Keyboard className="w-3 h-3 text-sky-600" /> Jawaban Diketik
                      </span>
                    )}
                    {sub.studentAttachmentName && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[10px] font-bold text-emerald-800">
                        <Paperclip className="w-3 h-3 text-emerald-600" />
                        <span className="truncate max-w-[140px]">{sub.studentAttachmentName}</span>
                      </span>
                    )}
                  </div>
                )}

                {currentUser.role !== 'guru' && sub.teacherFeedback && (
                  <div className="mt-3 p-3 rounded-2xl bg-emerald-50/80 border border-emerald-100 text-xs text-slate-700">
                    <p className="font-bold text-emerald-800 text-[10px] uppercase flex items-center gap-1">
                      <Award className="w-3 h-3 text-emerald-600" /> Hasil Evaluasi & Rubrik:
                    </p>
                    <p className="mt-1 text-emerald-950 font-medium leading-relaxed">{sub.teacherFeedback}</p>
                  </div>
                )}
                <p className="mt-3 text-slate-400 font-medium flex items-center gap-1.5 text-[11px]">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>Tenggat: {item.dueDate}</span>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-end gap-1.5 text-xs">
                {currentUser.role === 'guru' && (
                  <>
                    {onEditAssignment && (
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit tugas ${item.title}`}
                        title="Edit Tugas"
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDeleteAssignment && (
                      <button
                        type="button"
                        onClick={() => onDeleteAssignment(item.id)}
                        aria-label={`Hapus tugas ${item.title}`}
                        title="Hapus Tugas"
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                )}

                <button
                  onClick={() => openAssignmentModal(item)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FFF3EB] hover:bg-[#FFE6D9] text-[#FF5A26] font-bold transition-colors text-xs cursor-pointer"
                >
                  {currentUser.role === 'guru'
                    ? 'Koreksi Rubrik'
                    : currentUser.role === 'wali'
                    ? 'Lihat Detail'
                    : sub.status === 'belum_dikumpulkan'
                    ? 'Kerjakan / Upload'
                    : sub.status === 'menunggu_dinilai'
                    ? 'Lihat / Edit Jawaban'
                    : 'Lihat Detail'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Submission or Teacher Grading */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 p-6 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF5A26]">
                  {selectedAssignment.subject}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  {selectedAssignment.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Tenggat: {selectedAssignment.dueDate}</p>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                aria-label="Tutup detail tugas"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3.5 space-y-3.5 text-xs text-slate-600">
              <div>
                <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-orange-500" /> Instruksi &amp; Kisi-kisi Pengerjaan:
                </h4>
                <p className="bg-slate-50 p-3 rounded-2xl border border-slate-100 leading-relaxed text-slate-700">
                  {selectedAssignment.description}
                </p>
              </div>

              {selectedAssignment.attachmentName && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <div>
                      <p className="font-bold text-purple-950">{selectedAssignment.attachmentName}</p>
                      <p className="text-[10px] text-purple-700">Berkas Soal dari Guru ({selectedAssignment.attachmentSize || 'PDF'})</p>
                    </div>
                  </div>
                  <a
                    href={selectedAssignment.attachmentUrl || '#'}
                    download={selectedAssignment.attachmentName}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold text-[11px] flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Soal</span>
                  </a>
                </div>
              )}

              {/* Compact Rubric Strip */}
              <div className="px-3.5 py-2.5 bg-blue-50/70 rounded-2xl border border-blue-100 flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-blue-900 flex items-center gap-1.5 text-[11px]">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" /> Bobot Rubrik Guru:
                </span>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-blue-800">
                  <span className="bg-white px-2 py-0.5 rounded-lg border border-blue-100">40% Konsep</span>
                  <span className="bg-white px-2 py-0.5 rounded-lg border border-blue-100">30% Metode</span>
                  <span className="bg-white px-2 py-0.5 rounded-lg border border-blue-100">30% Kerapian</span>
                </div>
              </div>

              {/* Teacher Mode: Multi-Student Selector & Live Rubric Sliders */}
              {currentUser.role === 'guru' ? (() => {
                const targetStudent =
                  studentRoster.find((st) => st.id === selectedStudentIdForGrading) ||
                  studentRoster[0];
                const studentSub = resolveStudentAssignmentState(selectedAssignment, targetStudent);
                return (
                <form onSubmit={handleTeacherGrade} className="space-y-4 pt-2">
                  {/* Student Switcher for Grading */}
                  <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/70 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="grading-student-select" className="font-extrabold text-indigo-950 flex items-center gap-1.5 text-xs">
                        <Users className="w-4 h-4 text-indigo-600" />
                        Pilih Siswa untuk Dikoreksi ({studentRoster.length} Siswa):
                      </label>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200">
                        {studentSub.status === 'selesai_dinilai'
                          ? `Sudah Dinilai (${studentSub.score})`
                          : studentSub.status === 'menunggu_dinilai'
                          ? 'Siap Dinilai'
                          : 'Belum Mengumpulkan'}
                      </span>
                    </div>
                    <select
                      id="grading-student-select"
                      value={targetStudent.id}
                      onChange={(e) => setSelectedStudentIdForGrading(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                    >
                      {studentRoster.map((st) => {
                        const stSub = resolveStudentAssignmentState(selectedAssignment, st);
                        const labelStatus =
                          stSub.status === 'selesai_dinilai'
                            ? `Nilai: ${stSub.score}`
                            : stSub.status === 'menunggu_dinilai'
                            ? 'Sudah Kumpul'
                            : 'Belum Kumpul';
                        return (
                          <option key={st.id} value={st.id}>
                            {st.name} (NIS {st.nis}) — {labelStatus}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">Rubrik Penilaian Objektif:</span>
                      <span className="text-xs font-extrabold text-[#FF5A26] bg-orange-100 px-3 py-1 rounded-full">
                        Skor Total: {currentRubricResult.totalScore}/100 ({currentRubricResult.letterGrade})
                      </span>
                    </div>

                    {/* Criteria 1 */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>1. Pemahaman Konsep & Ketepatan Rumus (Max 40)</span>
                        <span className="text-orange-600 font-bold">{rubric.concept} Poin</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="40"
                        value={rubric.concept}
                        onChange={(e) => setRubric({ ...rubric, concept: Number(e.target.value) })}
                        className="w-full accent-orange-500 cursor-pointer"
                      />
                    </div>

                    {/* Criteria 2 */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>2. Sistematika & Langkah Pengerjaan (Max 30)</span>
                        <span className="text-orange-600 font-bold">{rubric.method} Poin</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        value={rubric.method}
                        onChange={(e) => setRubric({ ...rubric, method: Number(e.target.value) })}
                        className="w-full accent-orange-500 cursor-pointer"
                      />
                    </div>

                    {/* Criteria 3 */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>3. Kerapian, Format, & Orisinalitas (Max 30)</span>
                        <span className="text-orange-600 font-bold">{rubric.neatness} Poin</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        value={rubric.neatness}
                        onChange={(e) => setRubric({ ...rubric, neatness: Number(e.target.value) })}
                        className="w-full accent-orange-500 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Student Answer & File Attachment Review for Teacher */}
                  {(studentSub.studentAnswer || studentSub.studentAttachmentName) ? (
                    <div className="space-y-3">
                      {studentSub.studentAnswer && (
                        <div>
                          <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                            <Keyboard className="w-3.5 h-3.5 text-sky-600" /> Jawaban Tertulis {targetStudent.name}:
                          </h4>
                          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto">
                            {studentSub.studentAnswer}
                          </div>
                        </div>
                      )}

                      {studentSub.studentAttachmentName && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-emerald-950 truncate">{studentSub.studentAttachmentName}</p>
                              <p className="text-[10px] text-emerald-700">
                                Berkas Lampiran Siswa ({studentSub.studentAttachmentSize || 'Dokumen'})
                              </p>
                            </div>
                          </div>
                          <a
                            href={studentSub.studentAttachmentUrl || '#'}
                            download={studentSub.studentAttachmentName}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh Berkas</span>
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-amber-800 text-xs font-medium">
                      {targetStudent.name} belum menyerahkan jawaban ketikan maupun berkas untuk tugas ini.
                    </div>
                  )}

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Catatan Evaluasi & Umpan Balik Guru:
                    </label>
                    <textarea
                      rows={3}
                      value={gradingFeedback}
                      onChange={(e) => setGradingFeedback(e.target.value)}
                      placeholder="Tuliskan apresiasi, koreksi rumus, atau saran belajar..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:outline-none focus:border-[#FF5A26]"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAssignment(null)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Simpan Nilai ({currentRubricResult.totalScore}/100)
                    </button>
                  </div>
                </form>
                );
              })() : currentUser.role === 'wali' ? (() => {
                const childSub = resolveStudentAssignmentState(selectedAssignment, studentRoster[0]);
                return (
                /* Parent (Wali) Read-Only Assignment Review */
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Status Pengerjaan Anak</span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {childSub.status === 'selesai_dinilai'
                          ? `Dinilai: ${childSub.score}/100`
                          : childSub.status === 'menunggu_dinilai'
                          ? 'Menunggu Penilaian Guru'
                          : 'Belum Dikumpulkan'}
                      </span>
                    </div>

                    {childSub.submittedAt && (
                      <p className="text-[11px] text-slate-500">Waktu Pengumpulan: {childSub.submittedAt}</p>
                    )}

                    {childSub.studentAnswer && (
                      <div>
                        <p className="font-bold text-slate-700 mb-1">Jawaban Tertulis:</p>
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                          {childSub.studentAnswer}
                        </div>
                      </div>
                    )}

                    {childSub.studentAttachmentName && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-bold text-emerald-950 truncate">{childSub.studentAttachmentName}</span>
                        </div>
                        <a
                          href={childSub.studentAttachmentUrl || '#'}
                          download={childSub.studentAttachmentName}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh
                        </a>
                      </div>
                    )}

                    {childSub.teacherFeedback && (
                      <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                        <p className="font-bold text-[11px] text-emerald-800 mb-0.5">Umpan Balik Guru:</p>
                        <p className="text-xs leading-relaxed">{childSub.teacherFeedback}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedAssignment(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
                );
              })() : !isEditingSubmission && getSubmissionForViewer(selectedAssignment).status !== 'belum_dikumpulkan' ? (() => {
                const sub = getSubmissionForViewer(selectedAssignment);
                return (
                /* Student View Mode for Already Submitted / Graded Assignment */
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50/70 to-emerald-50/50 border border-sky-200/70 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Ringkasan Tugas Terkirim ({currentUser.name})
                      </span>
                      {sub.submittedAt && (
                        <span className="text-[11px] font-semibold text-slate-500">
                          Dikirim: {sub.submittedAt}
                        </span>
                      )}
                    </div>

                    {sub.studentAnswer && (
                      <div>
                        <p className="text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                          <Keyboard className="w-3.5 h-3.5 text-sky-600" /> Jawaban yang Anda Ketik:
                        </p>
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed max-h-52 overflow-y-auto">
                          {sub.studentAnswer}
                        </div>
                      </div>
                    )}

                    {sub.studentAttachmentName && (
                      <div className="p-3 bg-white border border-emerald-200 rounded-xl flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-emerald-950 truncate">{sub.studentAttachmentName}</p>
                            <p className="text-[10px] text-emerald-700">{sub.studentAttachmentSize || 'Dokumen'}</p>
                          </div>
                        </div>
                        <a
                          href={sub.studentAttachmentUrl || '#'}
                          download={sub.studentAttachmentName}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh
                        </a>
                      </div>
                    )}

                    {sub.status === 'selesai_dinilai' && (
                      <div className="p-3.5 rounded-xl bg-emerald-100/70 border border-emerald-200 text-emerald-950 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-emerald-900">Nilai Akhir:</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-extrabold text-xs">
                            {sub.score}/{selectedAssignment.maxScore}
                          </span>
                        </div>
                        {sub.teacherFeedback && (
                          <p className="text-xs leading-relaxed">{sub.teacherFeedback}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {sub.status === 'menunggu_dinilai' && (
                      <button
                        type="button"
                        onClick={() => setIsEditingSubmission(true)}
                        className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Revisi / Ubah Jawaban
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedAssignment(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
                );
              })() : (
                /* Student Workspace: Type Directly, Upload File, or Both */
                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                  {/* Submission Mode Selector */}
                  <div>
                    <label className="font-bold text-slate-800 block mb-2">
                      Pilih Cara Pengerjaan & Pengumpulan Tugas:
                    </label>
                    <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('text');
                          setSubmitError(null);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          submissionMode === 'text'
                            ? 'bg-white text-[#FF5A26] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Keyboard className="w-3.5 h-3.5" />
                        <span>Ketik Jawaban</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('file');
                          setSubmitError(null);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          submissionMode === 'file'
                            ? 'bg-white text-[#FF5A26] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmissionMode('both');
                          setSubmitError(null);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          submissionMode === 'both'
                            ? 'bg-white text-[#FF5A26] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Ketik + Upload</span>
                      </button>
                    </div>
                  </div>

                  {/* Direct Typing Editor Workspace */}
                  {(submissionMode === 'text' || submissionMode === 'both') && (
                    <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="student-typed-answer"
                          className="font-bold text-slate-800 flex items-center gap-1.5"
                        >
                          <Keyboard className="w-4 h-4 text-[#FF5A26]" />
                          Lembar Ketik Jawaban Langsung:
                        </label>
                        <span className="text-[11px] font-bold text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                          {wordStats.words} kata · {wordStats.chars} karakter
                        </span>
                      </div>

                      {/* Quick Symbol Insert Bar */}
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-400 mr-1">Sisipkan Simbol:</span>
                        {MATH_SCIENCE_SYMBOLS.map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => insertSymbol(sym)}
                            title={`Sisipkan ${sym}`}
                            className="w-7 h-7 rounded-lg bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-slate-700 hover:text-[#FF5A26] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>

                      <textarea
                        ref={textareaRef}
                        id="student-typed-answer"
                        rows={submissionMode === 'both' ? 4 : 6}
                        value={submissionText}
                        onChange={(e) => {
                          setSubmissionText(e.target.value);
                          setSubmitError(null);
                        }}
                        placeholder="Ketik langkah pengerjaan, uraian jawaban, atau hasil analisis Anda secara lengkap di sini..."
                        className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-[#FF5A26] focus:ring-2 focus:ring-orange-100"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          {draftNotice || 'Tip: Anda dapat menyimpan draf sebelum mengirim final.'}
                        </span>
                        <button
                          type="button"
                          onClick={handleSaveDraft}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5 text-slate-500" />
                          Simpan Draf
                        </button>
                      </div>
                    </div>
                  )}

                  {/* File Upload Workspace */}
                  {(submissionMode === 'file' || submissionMode === 'both') && (
                    <div className="space-y-2">
                      <label className="font-bold text-slate-800 block">
                        Unggah Berkas Lembar Jawaban (PDF / Word / PPT / Foto / ZIP):
                      </label>

                      {uploadedFile ? (
                        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-emerald-900 truncate">{uploadedFile.name}</p>
                              <p className="text-[10px] text-emerald-700">{uploadedFile.size} · Siap Dikirim ke Guru</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {uploadedFile.url && uploadedFile.url !== '#' && (
                              <a
                                href={uploadedFile.url}
                                download={uploadedFile.name}
                                className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-100"
                              >
                                <Eye className="w-3.5 h-3.5" /> Cek
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setUploadedFile(null)}
                              aria-label="Hapus berkas terlampir"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-white cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-slate-200 hover:border-orange-400 rounded-2xl p-5 text-center bg-slate-50 hover:bg-orange-50/30 transition">
                          <Upload className="w-6 h-6 mx-auto text-slate-400 mb-1.5" />
                          <p className="text-xs font-bold text-slate-700">
                            Pilih berkas tugas dari Komputer / HP Anda
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Mendukung PDF, DOCX, PPTX, ZIP, JPG, PNG hingga 25 MB
                          </p>

                          <input
                            type="file"
                            id="student-file-input"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.jpg,.jpeg,.png,.txt"
                            className="hidden"
                            onChange={async (e) => {
                              if (e.target.files && e.target.files[0]) {
                                const f = e.target.files[0];
                                const sizeLabel =
                                  f.size >= 1024 * 1024
                                    ? `${(f.size / (1024 * 1024)).toFixed(2)} MB`
                                    : `${Math.max(1, Math.round(f.size / 1024))} KB`;
                                const persistentUrl = await fileToPersistentUrl(f);
                                setUploadedFile({
                                  name: f.name,
                                  size: sizeLabel,
                                  sizeBytes: f.size,
                                  type: f.type || 'Dokumen Tugas',
                                  url: persistentUrl,
                                });
                                setSubmitError(null);
                              }
                            }}
                          />
                          <label
                            htmlFor="student-file-input"
                            className="inline-block mt-3 px-4 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] font-bold text-[#FF5A26] hover:bg-orange-50 cursor-pointer shadow-2xs"
                          >
                            Pilih Berkas Tugas
                          </label>
                        </div>
                      )}

                      {submissionMode === 'file' && (
                        <div className="pt-1">
                          <label htmlFor="student-file-note" className="font-bold text-slate-700 block mb-1">
                            Catatan Tambahan untuk Guru (Opsional):
                          </label>
                          <input
                            id="student-file-note"
                            type="text"
                            value={submissionText}
                            onChange={(e) => setSubmissionText(e.target.value)}
                            placeholder="Contoh: Berisi jawaban nomor 1 sampai 5 beserta grafik..."
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#FF5A26]"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedAssignment(null)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {getSubmissionForViewer(selectedAssignment).status === 'menunggu_dinilai'
                        ? 'Simpan Revisi Tugas'
                        : 'Kirim Tugas Sekarang'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Teacher Create or Edit Task */}
      {showNewTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                {editingTask ? (
                  <Edit3 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Plus className="w-5 h-5 text-[#FF5A26]" />
                )}
                {editingTask ? 'Edit Penugasan Siswa' : 'Buat Penugasan Baru untuk Siswa'}
              </h3>
              <button
                onClick={() => setShowNewTaskModal(false)}
                aria-label="Tutup modal tugas"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewTask} className="py-4 space-y-4 text-xs text-slate-700">
              <div>
                <label className="font-bold block mb-1">Judul Tugas:</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Modul 5: Turunan Parsial & Titik Stasioner"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Mata Pelajaran:</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  >
                    <option value="Matematika Peminatan XII">Matematika Peminatan XII</option>
                    <option value="Fisika Gelombang & Optika">Fisika Gelombang & Optika</option>
                    <option value="Biologi Molekuler">Biologi Molekuler</option>
                    <option value="Informatika & Pemrograman">Informatika & Pemrograman</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Batas Tenggat (Deadline):</label>
                  <input
                    type="text"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Skor Maksimal (10-100):</label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={newMaxScore}
                  onChange={(e) => setNewMaxScore(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Deskripsi Tugas & Kriteria:</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Sebutkan langkah pengerjaan, bab buku panduan, atau ketentuan file upload..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  required
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">Unggah File Soal / Panduan (Opsional):</p>
                  <p className="text-[10px] text-slate-500">
                    {taskAttachment ? `${taskAttachment.name} (${taskAttachment.size})` : 'Format PDF, DOCX, ZIP'}
                  </p>
                </div>
                <label className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-[#FF5A26] font-bold cursor-pointer">
                  <span>{taskAttachment ? 'Ganti File' : 'Pilih File'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.zip"
                    className="hidden"
                    onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        const f = e.target.files[0];
                        const persistentUrl = await fileToPersistentUrl(f);
                        setTaskAttachment({
                          name: f.name,
                          size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                          url: persistentUrl,
                        });
                      }
                    }}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  {editingTask ? 'Simpan Perubahan Tugas' : 'Terbitkan Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
