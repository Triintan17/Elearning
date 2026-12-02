import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  BookOpen,
  Video,
  FolderKanban,
  Calendar,
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Upload,
  FileText,
  Play,
  CheckCircle2,
  X,
  Link as LinkIcon,
  Sparkles,
  Clock,
  Pin,
  AlertCircle,
  Film,
  HelpCircle,
  Image as ImageIcon,
  Users,
  Youtube,
  UserPlus,
  Award,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  Course,
  Lesson,
  Assignment,
  UserProfile,
  WeeklyTimetable,
  DayOfWeek,
  ScheduleSession,
  SchoolAnnouncement,
} from '../types/index.ts';
import {
  validateCourseMaterialInput,
  validateAssignmentInput,
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
  isYouTubeUrl,
  validateNewStudentInput,
  validateNewTeacherInput,
  validateNewParentInput,
} from '../utils/learningLogic.ts';
import { fileToPersistentUrl } from '../utils/storage.ts';
import { UserAvatar } from './UserAvatar.tsx';

interface TeacherAdminStudioViewProps {
  currentUser: UserProfile;
  students: UserProfile[];
  teachers?: UserProfile[];
  parents?: UserProfile[];
  courses: Course[];
  assignments: Assignment[];
  timetable: WeeklyTimetable;
  announcements: SchoolAnnouncement[];
  initialEditCourseId?: string | null;
  onAddStudent: (student: UserProfile) => void;
  onAddTeacher?: (teacher: UserProfile) => void;
  onAddParent?: (parent: UserProfile) => void;
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
  onUpsertLesson: (courseId: string, lesson: Lesson) => void;
  onDeleteLesson: (courseId: string, lessonId: string) => void;
  onUpsertAssignment: (assignment: Assignment) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onUpdateTimetable: (nextTimetable: WeeklyTimetable) => void;
  onUpsertAnnouncement: (announcement: SchoolAnnouncement) => void;
  onDeleteAnnouncement: (announcementId: string) => void;
  onPreviewCourse: (course: Course) => void;
  onNavigateTab: (tabId: string) => void;
}

const THUMBNAIL_PRESETS = [
  {
    label: 'Matematika & Kalkulus',
    url: '/assets/images/lesson_math_calculus_1793793454251.jpg',
  },
  {
    label: 'Informatika & Koding',
    url: '/assets/images/lesson_computer_webdev_1793793455377.jpg',
  },
  {
    label: 'Fisika & Optika',
    url: '/assets/images/lesson_physics_modern_1793793454680.jpg',
  },
  {
    label: 'Biologi & Genetika',
    url: '/assets/images/lesson_biology_genetics_1793793456072.jpg',
  },
];

const STUDENT_AVATAR_PRESETS = [
  '/assets/images/avatar_student_male_1796221285286.jpg',
  '/assets/images/avatar_student_female_1796221285021.jpg',
];

const TEACHER_AVATAR_PRESETS = [
  '/assets/images/avatar_guru_female_1796221284712.jpg',
  '/assets/images/avatar_guru_male_1796221285837.jpg',
];

const PARENT_AVATAR_PRESETS = [
  '/assets/images/avatar_parent_adult_1796221285523.jpg',
  '/assets/images/avatar_guru_female_1796221284712.jpg',
];

export const TeacherAdminStudioView: React.FC<TeacherAdminStudioViewProps> = ({
  currentUser,
  students,
  teachers = [],
  parents = [],
  courses,
  assignments,
  timetable,
  announcements,
  initialEditCourseId,
  onAddStudent,
  onAddTeacher,
  onAddParent,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onUpsertLesson,
  onDeleteLesson,
  onUpsertAssignment,
  onDeleteAssignment,
  onUpdateTimetable,
  onUpsertAnnouncement,
  onDeleteAnnouncement,
  onPreviewCourse,
  onNavigateTab,
}) => {
  const [activeStudioTab, setActiveStudioTab] = useState<'materials' | 'assignments' | 'schedule' | 'students'>('materials');
  const [directorySubTab, setDirectorySubTab] = useState<'students' | 'teachers' | 'parents'>('students');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialEditCourseId || courses[0]?.id || ''
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialEditCourseId && courses.some((c) => c.id === initialEditCourseId)) {
      setSelectedCourseId(initialEditCourseId);
      setActiveStudioTab('materials');
    }
  }, [initialEditCourseId, courses]);

  const showSuccessToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  // ========= COURSE MODAL STATE =========
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseCode, setCourseCode] = useState('MAT-XII-02');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('Matematika');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseThumbnail, setCourseThumbnail] = useState(THUMBNAIL_PRESETS[0].url);
  const [courseError, setCourseError] = useState('');

  const openCreateCourseModal = () => {
    setEditingCourse(null);
    setCourseCode(`MAPEL-${Math.floor(100 + Math.random() * 899)}`);
    setCourseTitle('');
    setCourseCategory('Matematika');
    setCourseDescription('');
    setCourseThumbnail(THUMBNAIL_PRESETS[0].url);
    setCourseError('');
    setShowCourseModal(true);
  };

  const openEditCourseModal = (course: Course) => {
    setEditingCourse(course);
    setCourseCode(course.code);
    setCourseTitle(course.title);
    setCourseCategory(course.category);
    setCourseDescription(course.description || '');
    setCourseThumbnail(course.thumbnail);
    setCourseError('');
    setShowCourseModal(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateCourseMaterialInput({
      title: courseTitle,
      category: courseCategory,
    });
    if (!check.isValid) {
      setCourseError(check.errorMessage || 'Periksa kembali input mata pelajaran.');
      return;
    }

    if (editingCourse) {
      onUpdateCourse({
        ...editingCourse,
        code: courseCode.trim() || editingCourse.code,
        title: courseTitle.trim(),
        category: courseCategory,
        description: courseDescription.trim(),
        thumbnail: courseThumbnail,
      });
      showSuccessToast(`Mata pelajaran "${courseTitle.trim()}" berhasil diperbarui.`);
    } else {
      const newCourseId = `crs-${Date.now()}`;
      const newCourse: Course = {
        id: newCourseId,
        code: courseCode.trim() || 'BARU-12',
        title: courseTitle.trim(),
        category: courseCategory,
        description: courseDescription.trim() || 'Materi terstruktur kurikulum sekolah unggulan.',
        teacher: currentUser.name,
        teacherTitle: 'Admin & Guru Penggerak',
        teacherAvatar: currentUser.avatar,
        thumbnail: courseThumbnail,
        progressPercent: 0,
        completedLessons: 0,
        totalLessons: 1,
        hoursLeft: 2,
        rating: 5.0,
        ratingCount: 1,
        accentColor: '#FF5A26',
        isRecommended: true,
        lessons: [
          {
            id: `lsn-${Date.now()}`,
            title: `Pengantar ${courseTitle.trim()}`,
            duration: '09:32',
            videoTime: '00:00 / 09:32',
            videoSourceType: 'canvas',
            summary:
              courseDescription.trim() ||
              `Pengenalan konsep dasar dan tujuan pembelajaran untuk mata pelajaran ${courseTitle.trim()}.`,
            keyPoints: [
              'Pemahaman konsep dasar dan definisi utama',
              'Contoh penerapan soal dalam ujian sekolah',
            ],
            quiz: [
              {
                id: `q-${Date.now()}`,
                question: `Apa fokus utama pada modul pengantar ${courseTitle.trim()}?`,
                options: [
                  'Memahami konsep dasar & penerapannya',
                  'Menghafal tanpa memahami rumus',
                  'Mengabaikan latihan soal',
                  'Semua jawaban salah',
                ],
                correctAnswer: 0,
                explanation: 'Pemahaman konsep dasar adalah kunci menguasai materi lanjutan.',
              },
            ],
          },
        ],
      };
      onAddCourse(newCourse);
      setSelectedCourseId(newCourseId);
      try {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      } catch (err) {}
      showSuccessToast(`Mata pelajaran baru "${newCourse.title}" berhasil diterbitkan!`);
    }
    setShowCourseModal(false);
  };

  // ========= STUDENT ROSTER MODAL STATE =========
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentNameInput, setStudentNameInput] = useState('');
  const [studentNisInput, setStudentNisInput] = useState('');
  const [studentClassInput, setStudentClassInput] = useState('Kelas XII MIPA 1 (Unggulan)');
  const [studentAvatarIdx, setStudentAvatarIdx] = useState(0);
  const [studentError, setStudentError] = useState('');

  const openCreateStudentModal = () => {
    const nextNisNumber = 10214890 + students.length;
    setStudentNameInput('');
    setStudentNisInput(String(nextNisNumber));
    setStudentClassInput('Kelas XII MIPA 1 (Unggulan)');
    setStudentAvatarIdx(students.length % STUDENT_AVATAR_PRESETS.length);
    setStudentError('');
    setShowStudentModal(true);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewStudentInput(
      {
        name: studentNameInput,
        nis: studentNisInput,
        className: studentClassInput,
      },
      students
    );
    if (!validation.isValid) {
      setStudentError(validation.errorMessage || 'Periksa kembali data siswa.');
      return;
    }

    const newStudent: UserProfile = {
      id: `usr-${Date.now()}`,
      name: studentNameInput.trim(),
      nis: studentNisInput.trim(),
      role: 'siswa',
      avatar: STUDENT_AVATAR_PRESETS[studentAvatarIdx] || STUDENT_AVATAR_PRESETS[0],
      className: studentClassInput.trim(),
      points: 500,
      streakDays: 1,
      monthlyGoals: 4,
      classRank: students.length + 1,
      totalCoursesInProgress: courses.length,
      totalCoursesCompleted: 0,
      weeklyWatchTimeHours: 1.0,
    };

    onAddStudent(newStudent);
    setShowStudentModal(false);
    try {
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
    } catch (err) {}
    showSuccessToast(`Siswa baru "${newStudent.name}" (NIS ${newStudent.nis}) berhasil ditambahkan & tersimpan!`);
  };

  // ========= TEACHER ROSTER MODAL STATE =========
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [teacherNameInput, setTeacherNameInput] = useState('');
  const [teacherNipInput, setTeacherNipInput] = useState('');
  const [teacherSubjectInput, setTeacherSubjectInput] = useState('Kimia & Sains');
  const [teacherClassInput, setTeacherClassInput] = useState('Pengajar Mapel & Pembina Kelas');
  const [teacherAvatarIdx, setTeacherAvatarIdx] = useState(0);
  const [teacherError, setTeacherError] = useState('');

  const openCreateTeacherModal = () => {
    const nextNip = `199105${String(100000 + teachers.length * 137).slice(0, 6)}2001`;
    setTeacherNameInput('');
    setTeacherNipInput(nextNip);
    setTeacherSubjectInput('Kimia & Sains');
    setTeacherClassInput('Pengajar Kelas XII MIPA');
    setTeacherAvatarIdx(teachers.length % TEACHER_AVATAR_PRESETS.length);
    setTeacherError('');
    setShowTeacherModal(true);
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewTeacherInput(
      {
        name: teacherNameInput,
        nip: teacherNipInput,
        subjectSpecialty: teacherSubjectInput,
        className: teacherClassInput,
      },
      teachers
    );
    if (!validation.isValid) {
      setTeacherError(validation.errorMessage || 'Periksa kembali data guru.');
      return;
    }
    const cleanName = teacherNameInput.trim();
    const firstSlug = cleanName
      .replace(/^(dra\.|dr\.|bpk\.|ibu|ust\.|drs\.)\s*/i, '')
      .split(/[\s,]+/)[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

    const newTeacher: UserProfile = {
      id: `tch-${Date.now()}`,
      name: cleanName,
      nis: teacherNipInput.trim(),
      role: 'guru',
      avatar: TEACHER_AVATAR_PRESETS[teacherAvatarIdx] || TEACHER_AVATAR_PRESETS[0],
      className: teacherClassInput.trim(),
      subjectSpecialty: teacherSubjectInput.trim(),
      email: `guru.${firstSlug || 'baru'}@nusantara.edu`,
      points: 1850,
      streakDays: 30,
      monthlyGoals: 8,
      classRank: teachers.length + 1,
      totalCoursesInProgress: 2,
      totalCoursesCompleted: 12,
      weeklyWatchTimeHours: 8.5,
    };

    if (onAddTeacher) {
      onAddTeacher(newTeacher);
    }
    setShowTeacherModal(false);
    try {
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
    } catch (err) {}
    showSuccessToast(`Guru baru "${newTeacher.name}" berhasil ditambahkan & tersimpan!`);
  };

  // ========= PARENT / GUARDIAN ROSTER MODAL STATE =========
  const [showParentModal, setShowParentModal] = useState(false);
  const [parentNameInput, setParentNameInput] = useState('');
  const [parentChildIdInput, setParentChildIdInput] = useState(students[0]?.id || '');
  const [parentAvatarIdx, setParentAvatarIdx] = useState(0);
  const [parentError, setParentError] = useState('');

  const openCreateParentModal = () => {
    setParentNameInput('');
    setParentChildIdInput(students[0]?.id || '');
    setParentAvatarIdx(parents.length % PARENT_AVATAR_PRESETS.length);
    setParentError('');
    setShowParentModal(true);
  };

  const handleCreateParent = (e: React.FormEvent) => {
    e.preventDefault();
    const linkedStudent = students.find((s) => s.id === parentChildIdInput) || students[0];
    const validation = validateNewParentInput(
      {
        name: parentNameInput,
        childNis: linkedStudent?.nis || '',
        childName: linkedStudent?.name || '',
      },
      parents
    );
    if (!validation.isValid || !linkedStudent) {
      setParentError(validation.errorMessage || 'Periksa kembali data wali murid.');
      return;
    }

    const cleanName = parentNameInput.trim();
    const firstSlug = cleanName
      .replace(/^(bpk\.|ibu|sdr\.|ny\.)\s*/i, '')
      .split(/[\s,]+/)[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

    const newParent: UserProfile = {
      id: `prt-${Date.now()}`,
      name: cleanName,
      nis: `WALI-${linkedStudent.nis}`,
      role: 'wali',
      avatar: PARENT_AVATAR_PRESETS[parentAvatarIdx] || PARENT_AVATAR_PRESETS[0],
      className: `Orang Tua / Wali dari ${linkedStudent.name}`,
      childId: linkedStudent.id,
      childName: linkedStudent.name,
      childNis: linkedStudent.nis,
      email: `wali.${firstSlug || 'baru'}@nusantara.edu`,
      points: linkedStudent.points,
      streakDays: linkedStudent.streakDays,
      monthlyGoals: 4,
      classRank: linkedStudent.classRank,
      totalCoursesInProgress: linkedStudent.totalCoursesInProgress,
      totalCoursesCompleted: linkedStudent.totalCoursesCompleted,
      weeklyWatchTimeHours: linkedStudent.weeklyWatchTimeHours,
    };

    if (onAddParent) {
      onAddParent(newParent);
    }
    setShowParentModal(false);
    try {
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
    } catch (err) {}
    showSuccessToast(`Wali murid "${newParent.name}" terhubung ke ${linkedStudent.name} & tersimpan!`);
  };

  // ========= LESSON & VIDEO MODAL STATE =========
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('09:32');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonKeyPointsText, setLessonKeyPointsText] = useState('');
  const [videoSourceType, setVideoSourceType] = useState<'canvas' | 'url' | 'upload' | 'youtube'>('youtube');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [uploadedVideoName, setUploadedVideoName] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<{
    name: string;
    size: string;
    url: string;
  } | null>(null);
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptionA, setQuizOptionA] = useState('');
  const [quizOptionB, setQuizOptionB] = useState('');
  const [quizOptionC, setQuizOptionC] = useState('');
  const [quizOptionD, setQuizOptionD] = useState('');
  const [quizCorrectIdx, setQuizCorrectIdx] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('');
  const [lessonError, setLessonError] = useState('');

  const openCreateLessonModal = () => {
    setEditingLesson(null);
    setLessonTitle('');
    setLessonDuration('12:30');
    setLessonSummary('');
    setLessonKeyPointsText(
      'Definisi dan konsep inti materi\nLangkah penyelesaian soal terstruktur\nRangkuman poin penting untuk ujian'
    );
    setVideoSourceType('youtube');
    setLessonVideoUrl('');
    setUploadedVideoName('');
    setAttachmentFile(null);
    setQuizQuestion('');
    setQuizOptionA('');
    setQuizOptionB('');
    setQuizOptionC('');
    setQuizOptionD('');
    setQuizCorrectIdx(0);
    setQuizExplanation('');
    setLessonError('');
    setShowLessonModal(true);
  };

  const openEditLessonModal = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonTitle(lesson.title);
    setLessonDuration(lesson.duration);
    setLessonSummary(lesson.summary);
    setLessonKeyPointsText(lesson.keyPoints.join('\n'));
    const inferredSource =
      lesson.videoSourceType ||
      (isYouTubeUrl(lesson.videoUrl) ? 'youtube' : lesson.videoUrl ? 'url' : 'canvas');
    setVideoSourceType(inferredSource);
    setLessonVideoUrl(lesson.videoUrl || '');
    setUploadedVideoName(inferredSource === 'upload' ? 'Video Terunggah' : '');
    setAttachmentFile(
      lesson.attachmentName
        ? {
            name: lesson.attachmentName,
            size: lesson.attachmentSize || 'PDF',
            url: lesson.attachmentUrl || '#',
          }
        : null
    );
    const firstQuiz = lesson.quiz?.[0];
    setQuizQuestion(firstQuiz?.question || '');
    setQuizOptionA(firstQuiz?.options[0] || '');
    setQuizOptionB(firstQuiz?.options[1] || '');
    setQuizOptionC(firstQuiz?.options[2] || '');
    setQuizOptionD(firstQuiz?.options[3] || '');
    setQuizCorrectIdx(firstQuiz?.correctAnswer || 0);
    setQuizExplanation(firstQuiz?.explanation || '');
    setLessonError('');
    setShowLessonModal(true);
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    const check = validateCourseMaterialInput({
      title: lessonTitle,
      summary: lessonSummary,
      duration: lessonDuration,
    });
    if (!check.isValid) {
      setLessonError(check.errorMessage || 'Data modul tidak valid.');
      return;
    }

    if (videoSourceType === 'youtube') {
      const ytId = extractYouTubeVideoId(lessonVideoUrl);
      if (!ytId) {
        setLessonError('Masukkan tautan YouTube yang valid (contoh: https://www.youtube.com/watch?v=... atau https://youtu.be/...).');
        return;
      }
    }

    if (videoSourceType === 'url' && !lessonVideoUrl.trim()) {
      setLessonError('Masukkan URL video pembelajaran (MP4/WebM atau YouTube) atau pilih mode lain.');
      return;
    }

    const effectiveSourceType: Lesson['videoSourceType'] =
      videoSourceType === 'url' && isYouTubeUrl(lessonVideoUrl)
        ? 'youtube'
        : videoSourceType;

    const parsedKeyPoints = lessonKeyPointsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const quizList = quizQuestion.trim()
      ? [
          {
            id: editingLesson?.quiz?.[0]?.id || `q-${Date.now()}`,
            question: quizQuestion.trim(),
            options: [
              quizOptionA.trim() || 'Pilihan A',
              quizOptionB.trim() || 'Pilihan B',
              quizOptionC.trim() || 'Pilihan C',
              quizOptionD.trim() || 'Pilihan D',
            ],
            correctAnswer: quizCorrectIdx,
            explanation: quizExplanation.trim() || 'Lihat kembali rangkuman dan video pembelajaran.',
          },
        ]
      : editingLesson?.quiz || [];

    const nextLesson: Lesson = {
      id: editingLesson?.id || `lsn-${Date.now()}`,
      title: lessonTitle.trim(),
      duration: lessonDuration.trim() || '10:00',
      videoTime: `00:00 / ${lessonDuration.trim() || '10:00'}`,
      videoSourceType: effectiveSourceType,
      videoUrl:
        effectiveSourceType === 'canvas'
          ? undefined
          : lessonVideoUrl.trim() ||
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      attachmentName: attachmentFile?.name,
      attachmentSize: attachmentFile?.size,
      attachmentUrl: attachmentFile?.url,
      summary: lessonSummary.trim(),
      keyPoints:
        parsedKeyPoints.length > 0
          ? parsedKeyPoints
          : ['Ringkasan materi inti pembelajaran'],
      quiz: quizList,
    };

    onUpsertLesson(selectedCourse.id, nextLesson);
    setShowLessonModal(false);
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (err) {}
    showSuccessToast(
      editingLesson
        ? `Modul & Video "${nextLesson.title}" diperbarui & tersimpan otomatis!`
        : `Modul & Video "${nextLesson.title}" diunggah ke ${selectedCourse.title} & tersimpan otomatis!`
    );
  };

  // ========= ASSIGNMENT MODAL STATE =========
  const [showAsgModal, setShowAsgModal] = useState(false);
  const [editingAsg, setEditingAsg] = useState<Assignment | null>(null);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgSubject, setAsgSubject] = useState('Matematika Peminatan XII');
  const [asgDueDate, setAsgDueDate] = useState('18 Nov 2026, 23:59 WIB');
  const [asgMaxScore, setAsgMaxScore] = useState(100);
  const [asgDescription, setAsgDescription] = useState('');
  const [asgAttachment, setAsgAttachment] = useState<{
    name: string;
    size: string;
    url: string;
  } | null>(null);
  const [asgError, setAsgError] = useState('');

  const openCreateAsgModal = () => {
    setEditingAsg(null);
    setAsgTitle('');
    setAsgSubject(courses[0]?.title || 'Matematika Peminatan XII');
    setAsgDueDate('20 Nov 2026, 23:59 WIB');
    setAsgMaxScore(100);
    setAsgDescription('');
    setAsgAttachment(null);
    setAsgError('');
    setShowAsgModal(true);
  };

  const openEditAsgModal = (asg: Assignment) => {
    setEditingAsg(asg);
    setAsgTitle(asg.title);
    setAsgSubject(asg.subject);
    setAsgDueDate(asg.dueDate);
    setAsgMaxScore(asg.maxScore);
    setAsgDescription(asg.description);
    setAsgAttachment(
      asg.attachmentName
        ? {
            name: asg.attachmentName,
            size: asg.attachmentSize || 'PDF',
            url: asg.attachmentUrl || '#',
          }
        : null
    );
    setAsgError('');
    setShowAsgModal(true);
  };

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAssignmentInput({
      title: asgTitle,
      subject: asgSubject,
      dueDate: asgDueDate,
      maxScore: asgMaxScore,
    });
    if (!check.isValid) {
      setAsgError(check.errorMessage || 'Periksa kembali input tugas.');
      return;
    }

    const nextAsg: Assignment = {
      id: editingAsg?.id || `asg-${Date.now()}`,
      title: asgTitle.trim(),
      subject: asgSubject.trim(),
      teacher: editingAsg?.teacher || currentUser.name,
      dueDate: asgDueDate.trim(),
      maxScore: asgMaxScore,
      status: editingAsg?.status || 'belum_dikumpulkan',
      score: editingAsg?.score,
      submissionMode: editingAsg?.submissionMode,
      studentAnswer: editingAsg?.studentAnswer,
      studentAttachmentName: editingAsg?.studentAttachmentName,
      studentAttachmentSize: editingAsg?.studentAttachmentSize,
      studentAttachmentUrl: editingAsg?.studentAttachmentUrl,
      studentAttachmentType: editingAsg?.studentAttachmentType,
      teacherFeedback: editingAsg?.teacherFeedback,
      submittedAt: editingAsg?.submittedAt,
      description:
        asgDescription.trim() ||
        'Pelajari materi yang diunggah guru dan kerjakan soal terlampir sebelum tenggat.',
      attachmentName: asgAttachment?.name,
      attachmentSize: asgAttachment?.size,
      attachmentUrl: asgAttachment?.url,
    };

    onUpsertAssignment(nextAsg);
    setShowAsgModal(false);
    showSuccessToast(
      editingAsg
        ? `Tugas "${nextAsg.title}" berhasil diperbarui.`
        : `Tugas baru "${nextAsg.title}" berhasil diterbitkan ke siswa!`
    );
  };

  // ========= SCHEDULE & ANNOUNCEMENT STATE =========
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Rabu');
  const [sesTime, setSesTime] = useState('15:30 - 16:30');
  const [sesSubject, setSesSubject] = useState('');
  const [sesRoom, setSesRoom] = useState('R. XII MIPA 1');
  const [sesType, setSesType] = useState('Materi Inti');

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'Akademik' | 'Tugas' | 'Ujian' | 'Umum'>('Akademik');
  const [annPinned, setAnnPinned] = useState(true);

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesSubject.trim()) return;
    const newSession: ScheduleSession = {
      id: `ses-${Date.now()}`,
      time: sesTime.trim() || '08:00 - 09:30',
      subject: sesSubject.trim(),
      teacher: currentUser.name,
      room: sesRoom.trim() || 'R. XII MIPA 1',
      type: sesType,
    };
    onUpdateTimetable({
      ...timetable,
      [selectedDay]: [...timetable[selectedDay], newSession],
    });
    setSesSubject('');
    showSuccessToast(`Sesi jadwal "${newSession.subject}" ditambahkan pada hari ${selectedDay}.`);
  };

  const handleDeleteSession = (day: DayOfWeek, sessionId: string) => {
    onUpdateTimetable({
      ...timetable,
      [day]: timetable[day].filter((s) => s.id !== sessionId),
    });
    showSuccessToast(`Sesi jadwal pada hari ${day} berhasil dihapus.`);
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    const nextAnn: SchoolAnnouncement = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      content: annContent.trim(),
      category: annCategory,
      author: currentUser.name,
      createdAt: 'Baru saja',
      isPinned: annPinned,
    };
    onUpsertAnnouncement(nextAnn);
    setAnnTitle('');
    setAnnContent('');
    showSuccessToast('Pengumuman sekolah berhasil diterbitkan untuk Siswa & Orang Tua!');
  };

  const totalVideosCount = courses.reduce((acc, c) => acc + c.lessons.length, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold animate-in slide-in-from-bottom-4 duration-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Hero Card */}
      <div className="surface-elevated rounded-3xl p-6 md:p-8 bg-gradient-to-br from-emerald-50/75 via-white to-teal-50/55 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-800">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Studio Admin</span>
            </span>
            <span className="text-slate-600 font-semibold">
              {currentUser.name} · Tersimpan Otomatis
            </span>
          </div>

          <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Konten &amp; Direktori Sekolah
          </h2>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            Unggah video pembelajaran (YouTube, MP4, atau Papan Tulis), atur tugas, dan kelola akun banyak siswa, banyak guru pengajar, serta wali murid.
          </p>
        </div>

        {/* Studio Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 text-center min-w-[92px]">
            <p className="font-display text-xl font-extrabold text-slate-900 tabular-nums">{courses.length}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Mapel</p>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 text-center min-w-[92px]">
            <p className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">{totalVideosCount}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Modul</p>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 text-center min-w-[92px]">
            <p className="font-display text-xl font-extrabold text-[#FF5A26] tabular-nums">{teachers.length}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Guru</p>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 text-center min-w-[92px]">
            <p className="font-display text-xl font-extrabold text-indigo-700 tabular-nums">{students.length + parents.length}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Siswa &amp; Wali</p>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/70">
          <button
            type="button"
            onClick={() => setActiveStudioTab('materials')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeStudioTab === 'materials'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Materi & Video ({totalVideosCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStudioTab('assignments')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeStudioTab === 'assignments'
                ? 'bg-white text-[#FF5A26] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Kelola Tugas & Soal ({assignments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStudioTab('schedule')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeStudioTab === 'schedule'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Jadwal & Pengumuman ({announcements.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStudioTab('students')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeStudioTab === 'students'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Direktori Akun ({students.length + teachers.length + parents.length})</span>
          </button>
        </div>

        {(activeStudioTab === 'materials' || activeStudioTab === 'assignments') && (
          <div className="flex items-center gap-2">
            {activeStudioTab === 'materials' && (
              <button
                type="button"
                onClick={openCreateCourseModal}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Mata Pelajaran</span>
              </button>
            )}
            {activeStudioTab === 'assignments' && (
              <button
                type="button"
                onClick={openCreateAsgModal}
                className="px-4 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Buat / Upload Tugas Baru</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ================= TAB 1: MATERI & VIDEO PEMBELAJARAN ================= */}
      {activeStudioTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left column: Course List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Daftar Mata Pelajaran ({courses.length})
              </h3>
            </div>

            <div className="space-y-2.5">
              {courses.map((course) => {
                const isSelected = selectedCourse?.id === course.id;
                return (
                  <div
                    key={course.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-300 shadow-xs'
                        : 'bg-white border-slate-200/80 hover:border-emerald-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCourseId(course.id)}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 whitespace-nowrap shrink-0">
                            {course.code}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 whitespace-nowrap">
                            {course.lessons.length} Video
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900 leading-snug line-clamp-2">
                          {course.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-1">{course.category}</p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditCourseModal(course)}
                          aria-label={`Edit mata pelajaran ${course.title}`}
                          title="Edit info mata pelajaran"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-300 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {courses.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCourse(course.id);
                              showSuccessToast(`Mata pelajaran "${course.title}" dihapus.`);
                            }}
                            aria-label={`Hapus mata pelajaran ${course.title}`}
                            title="Hapus mata pelajaran"
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: Selected Course Lessons & Video Uploads */}
          <div className="lg:col-span-8">
            {selectedCourse ? (
              <div className="glass-card rounded-3xl p-6 border border-white/80 shadow-xs space-y-5">
                <div className="flex flex-col gap-3.5 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={selectedCourse.thumbnail}
                      alt={selectedCourse.title}
                      className="w-16 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                        {selectedCourse.category} · {selectedCourse.code}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {selectedCourse.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewCourse(selectedCourse)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 text-[#FF5A26]" />
                      <span>Pratinjau Siswa</span>
                    </button>
                    <button
                      type="button"
                      onClick={openCreateLessonModal}
                      className="px-4 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Video / Modul Baru</span>
                    </button>
                  </div>
                </div>

                {/* Lessons List */}
                <div className="space-y-3">
                  {selectedCourse.lessons.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 space-y-2">
                      <Film className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">
                        Belum ada modul video di mata pelajaran ini
                      </p>
                      <button
                        type="button"
                        onClick={openCreateLessonModal}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        + Upload Video Pertama
                      </button>
                    </div>
                  ) : (
                    selectedCourse.lessons.map((lesson, idx) => (
                      <div
                        key={lesson.id}
                        className="p-4 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/70 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900 truncate">
                              {lesson.title}
                            </h4>
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-2 pl-8">
                            {lesson.summary}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pl-8 pt-1">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {lesson.duration}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                lesson.videoSourceType === 'youtube' || isYouTubeUrl(lesson.videoUrl)
                                  ? 'bg-rose-100 text-rose-800'
                                  : lesson.videoSourceType === 'upload'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : lesson.videoSourceType === 'url'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-orange-100 text-[#FF5A26]'
                              }`}
                            >
                              {lesson.videoSourceType === 'youtube' || isYouTubeUrl(lesson.videoUrl) ? (
                                <Youtube className="w-3 h-3" />
                              ) : (
                                <Video className="w-3 h-3" />
                              )}
                              {lesson.videoSourceType === 'youtube' || isYouTubeUrl(lesson.videoUrl)
                                ? 'Video YouTube'
                                : lesson.videoSourceType === 'upload'
                                ? 'Video Upload MP4/WebM'
                                : lesson.videoSourceType === 'url'
                                ? 'Video URL Eksternal'
                                : 'Simulasi Papan Tulis'}
                            </span>

                            {lesson.attachmentName && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                                <FileText className="w-3 h-3" />
                                {lesson.attachmentName}
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              <HelpCircle className="w-3 h-3" />
                              {lesson.quiz?.length || 0} Soal Kuis
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => openEditLessonModal(lesson)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-bold text-slate-700 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onDeleteLesson(selectedCourse.id, lesson.id);
                              showSuccessToast(`Modul "${lesson.title}" berhasil dihapus.`);
                            }}
                            aria-label={`Hapus modul ${lesson.title}`}
                            className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ================= TAB 2: KELOLA TUGAS & SOAL ================= */}
      {activeStudioTab === 'assignments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map((asg) => (
            <div
              key={asg.id}
              className="glass-card rounded-3xl p-5 border border-slate-200/80 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF5A26]">
                    {asg.subject}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    Skor Maks: {asg.maxScore}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                  {asg.title}
                </h4>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {asg.description}
                </p>

                {asg.attachmentName && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-xl">
                    <FileText className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[200px]">{asg.attachmentName}</span>
                  </div>
                )}

                <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tenggat: {asg.dueDate}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('assignments')}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  Koreksi Rubrik ➔
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditAsgModal(asg)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAssignment(asg.id);
                      showSuccessToast(`Tugas "${asg.title}" berhasil dihapus.`);
                    }}
                    aria-label={`Hapus tugas ${asg.title}`}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB 3: JADWAL & PENGUMUMAN SEKOLAH ================= */}
      {activeStudioTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Weekly Timetable Editor */}
          <div className="glass-card rounded-3xl p-6 border border-white/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Kelola Jadwal Pelajaran Kelas
              </h3>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'] as DayOfWeek[]).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    selectedDay === day
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {timetable[selectedDay].map((ses) => (
                <div
                  key={ses.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 truncate">{ses.subject}</p>
                    <p className="text-[11px] text-slate-500">
                      {ses.time} · {ses.room} · <span className="font-semibold">{ses.type}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(selectedDay, ses.id)}
                    aria-label={`Hapus sesi ${ses.subject}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new schedule session form */}
            <form onSubmit={handleAddSession} className="pt-3 border-t border-slate-100 space-y-3 text-xs">
              <p className="font-extrabold text-slate-800">+ Tambah Sesi Baru Hari {selectedDay}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={sesSubject}
                  onChange={(e) => setSesSubject(e.target.value)}
                  placeholder="Nama Mata Pelajaran"
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                  required
                />
                <input
                  type="text"
                  value={sesTime}
                  onChange={(e) => setSesTime(e.target.value)}
                  placeholder="Jam (08:00 - 09:30)"
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                />
                <input
                  type="text"
                  value={sesRoom}
                  onChange={(e) => setSesRoom(e.target.value)}
                  placeholder="Ruangan / Lab"
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                />
                <select
                  value={sesType}
                  onChange={(e) => setSesType(e.target.value)}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Materi Inti">Materi Inti</option>
                  <option value="Praktikum">Praktikum</option>
                  <option value="Evaluasi">Evaluasi / Kuis</option>
                  <option value="Konseling">Konseling</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                Simpan Sesi ke Jadwal {selectedDay}
              </button>
            </form>
          </div>

          {/* Right: School Announcements Editor */}
          <div className="glass-card rounded-3xl p-6 border border-white/80 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#FF5A26]" />
              Terbitkan Pengumuman Sekolah
            </h3>

            <form onSubmit={handleAddAnnouncement} className="space-y-3 text-xs bg-orange-50/50 p-4 rounded-2xl border border-orange-100">
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Judul pengumuman (cth: Jadwal Remedial & Upload Video Baru)"
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-semibold"
                required
              />
              <textarea
                rows={2}
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                placeholder="Isi pesan pengumuman untuk siswa dan orang tua..."
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                required
              />
              <div className="flex items-center justify-between gap-3">
                <select
                  value={annCategory}
                  onChange={(e) => setAnnCategory(e.target.value as any)}
                  className="p-2 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  <option value="Akademik">Akademik</option>
                  <option value="Tugas">Tugas</option>
                  <option value="Ujian">Ujian</option>
                  <option value="Umum">Umum</option>
                </select>

                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annPinned}
                    onChange={(e) => setAnnPinned(e.target.checked)}
                    className="accent-[#FF5A26]"
                  />
                  <span>Sematkan di Beranda</span>
                </label>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold cursor-pointer"
                >
                  Terbitkan
                </button>
              </div>
            </form>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-100 text-[#FF5A26]">
                        {ann.category}
                      </span>
                      {ann.isPinned && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                          <Pin className="w-3 h-3" /> Disematkan
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">{ann.createdAt}</span>
                    </div>
                    <h4 className="text-xs font-extrabold text-slate-900">{ann.title}</h4>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{ann.content}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAnnouncement(ann.id);
                      showSuccessToast('Pengumuman dihapus.');
                    }}
                    aria-label={`Hapus pengumuman ${ann.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: DIREKTORI AKUN (SISWA, GURU & WALI) ================= */}
      {activeStudioTab === 'students' && (
        <div className="space-y-5">
          {/* Sub-tab header + contextual Add button */}
          <div className="surface-elevated rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setDirectorySubTab('students')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    directorySubTab === 'students'
                      ? 'bg-white text-[#FF5A26] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Siswa ({students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDirectorySubTab('teachers')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    directorySubTab === 'teachers'
                      ? 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Guru Pengajar ({teachers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDirectorySubTab('parents')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    directorySubTab === 'parents'
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Orang Tua / Wali ({parents.length})
                </button>
              </div>

              <p className="text-xs text-slate-600">
                {directorySubTab === 'students'
                  ? 'Semua siswa dapat masuk dengan NIS masing-masing atau melalui pemilih akun di Header & Login.'
                  : directorySubTab === 'teachers'
                  ? 'Semua guru pengajar dapat masuk ke Studio Admin sesuai bidang mata pelajaran dan kelas binaan.'
                  : 'Setiap wali murid terhubung ke data rapor, presensi, dan konsultasi kelas milik ananda.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {directorySubTab === 'students' && (
                <button
                  type="button"
                  onClick={openCreateStudentModal}
                  className="px-4 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah Siswa Baru</span>
                </button>
              )}
              {directorySubTab === 'teachers' && (
                <button
                  type="button"
                  onClick={openCreateTeacherModal}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah Guru Baru</span>
                </button>
              )}
              {directorySubTab === 'parents' && (
                <button
                  type="button"
                  onClick={openCreateParentModal}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah Wali Murid</span>
                </button>
              )}
            </div>
          </div>

          {/* Directory Grid 1: Students */}
          {directorySubTab === 'students' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((std, idx) => (
                <div
                  key={std.id}
                  className="surface-elevated rounded-3xl p-5 space-y-3 hover:border-orange-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={std.avatar}
                        name={std.name}
                        role="siswa"
                        sizeClass="w-12 h-12 rounded-2xl ring-2 ring-orange-100"
                      />
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-slate-900 truncate">{std.name}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{std.className}</p>
                        <p className="text-[11px] font-mono font-semibold text-[#FF5A26] mt-0.5 tabular-nums">
                          NIS: {std.nis}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 tabular-nums shrink-0">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-orange-50/70 text-[#FF5A26]">
                      <p className="font-extrabold tabular-nums flex items-center justify-center gap-1">
                        <Award className="w-3 h-3" /> {std.points}
                      </p>
                      <p className="text-[10px] text-slate-500 font-semibold">Total XP</p>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-50/70 text-amber-700">
                      <p className="font-extrabold tabular-nums flex items-center justify-center gap-1">
                        <Flame className="w-3 h-3" /> {std.streakDays} hr
                      </p>
                      <p className="text-[10px] text-slate-500 font-semibold">Streak</p>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50/70 text-emerald-700">
                      <p className="font-extrabold tabular-nums">{std.totalCoursesCompleted}</p>
                      <p className="text-[10px] text-slate-500 font-semibold">Modul</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Directory Grid 2: Teachers */}
          {directorySubTab === 'teachers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teachers.map((tch, idx) => (
                <div
                  key={tch.id}
                  className="surface-elevated rounded-3xl p-5 space-y-3 hover:border-emerald-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={tch.avatar}
                        name={tch.name}
                        role="guru"
                        sizeClass="w-12 h-12 rounded-2xl ring-2 ring-emerald-100"
                      />
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-slate-900 truncate">{tch.name}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{tch.className}</p>
                        <p className="text-[11px] font-mono font-semibold text-emerald-700 mt-0.5 tabular-nums">
                          NIP: {tch.nis}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 tabular-nums shrink-0">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-700">
                      {tch.subjectSpecialty || 'Guru Pengajar'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono truncate max-w-[160px]">
                      {tch.email || 'guru@nusantara.edu'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Directory Grid 3: Parents / Guardians */}
          {directorySubTab === 'parents' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {parents.map((prt, idx) => (
                <div
                  key={prt.id}
                  className="surface-elevated rounded-3xl p-5 space-y-3 hover:border-indigo-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={prt.avatar}
                        name={prt.name}
                        role="wali"
                        sizeClass="w-12 h-12 rounded-2xl ring-2 ring-indigo-100"
                      />
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-slate-900 truncate">{prt.name}</h4>
                        <p className="text-[11px] text-indigo-700 font-semibold truncate">
                          Wali dari {prt.childName || 'Siswa'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          ID: {prt.nis}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 tabular-nums shrink-0">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-semibold truncate">
                      NIS Anak: {prt.childNis || '-'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono truncate max-w-[155px]">
                      {prt.email || 'wali@nusantara.edu'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: TAMBAH SISWA BARU ================= */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#FF5A26]" />
                Tambah Akun Siswa Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                aria-label="Tutup modal tambah siswa"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="py-4 space-y-4 text-xs text-slate-700">
              {studentError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{studentError}</span>
                </div>
              )}

              <div>
                <label htmlFor="new-student-name" className="font-bold block mb-1">
                  Nama Lengkap Siswa:
                </label>
                <input
                  id="new-student-name"
                  type="text"
                  value={studentNameInput}
                  onChange={(e) => setStudentNameInput(e.target.value)}
                  placeholder="Contoh: Raisa Ayuningtyas"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-student-nis" className="font-bold block mb-1">
                    NIS (6-12 Digit):
                  </label>
                  <input
                    id="new-student-nis"
                    type="text"
                    value={studentNisInput}
                    onChange={(e) => setStudentNisInput(e.target.value)}
                    placeholder="10214895"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-student-class" className="font-bold block mb-1">
                    Kelas:
                  </label>
                  <input
                    id="new-student-class"
                    type="text"
                    value={studentClassInput}
                    onChange={(e) => setStudentClassInput(e.target.value)}
                    placeholder="Kelas XII MIPA 1"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1.5">Pilih Foto Profil:</label>
                <div className="flex items-center gap-2">
                  {STUDENT_AVATAR_PRESETS.map((av, i) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setStudentAvatarIdx(i)}
                      className={`w-11 h-11 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                        studentAvatarIdx === i
                          ? 'border-[#FF5A26] ring-2 ring-orange-200 scale-105'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={av} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold shadow-sm cursor-pointer"
                >
                  Simpan Siswa Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: TAMBAH GURU BARU ================= */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                Tambah Akun Guru Pengajar
              </h3>
              <button
                type="button"
                onClick={() => setShowTeacherModal(false)}
                aria-label="Tutup modal tambah guru"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="py-4 space-y-4 text-xs text-slate-700">
              {teacherError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{teacherError}</span>
                </div>
              )}

              <div>
                <label htmlFor="new-teacher-name" className="font-bold block mb-1">
                  Nama &amp; Gelar Guru:
                </label>
                <input
                  id="new-teacher-name"
                  type="text"
                  value={teacherNameInput}
                  onChange={(e) => setTeacherNameInput(e.target.value)}
                  placeholder="Contoh: Drs. Budi Santoso, M.Pd"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-teacher-nip" className="font-bold block mb-1">
                    NIP / Kode Pengajar:
                  </label>
                  <input
                    id="new-teacher-nip"
                    type="text"
                    value={teacherNipInput}
                    onChange={(e) => setTeacherNipInput(e.target.value)}
                    placeholder="1991051000012001"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-teacher-subject" className="font-bold block mb-1">
                    Mata Pelajaran:
                  </label>
                  <input
                    id="new-teacher-subject"
                    type="text"
                    value={teacherSubjectInput}
                    onChange={(e) => setTeacherSubjectInput(e.target.value)}
                    placeholder="Kimia & Sains"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-teacher-class" className="font-bold block mb-1">
                  Jabatan / Kelas Binaan:
                </label>
                <input
                  id="new-teacher-class"
                  type="text"
                  value={teacherClassInput}
                  onChange={(e) => setTeacherClassInput(e.target.value)}
                  placeholder="Wali Kelas XII MIPA 3 & Pengajar Kimia"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="font-bold block mb-1.5">Pilih Foto Profil:</label>
                <div className="flex items-center gap-2">
                  {TEACHER_AVATAR_PRESETS.map((av, i) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setTeacherAvatarIdx(i)}
                      className={`w-11 h-11 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                        teacherAvatarIdx === i
                          ? 'border-emerald-600 ring-2 ring-emerald-200 scale-105'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={av} alt={`Avatar Guru ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTeacherModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Simpan Guru Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: TAMBAH WALI MURID BARU ================= */}
      {showParentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                Tambah Akun Orang Tua / Wali
              </h3>
              <button
                type="button"
                onClick={() => setShowParentModal(false)}
                aria-label="Tutup modal tambah wali"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateParent} className="py-4 space-y-4 text-xs text-slate-700">
              {parentError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{parentError}</span>
                </div>
              )}

              <div>
                <label htmlFor="new-parent-name" className="font-bold block mb-1">
                  Nama Lengkap Orang Tua / Wali:
                </label>
                <input
                  id="new-parent-name"
                  type="text"
                  value={parentNameInput}
                  onChange={(e) => setParentNameInput(e.target.value)}
                  placeholder="Contoh: Ibu Dewi Anggraini"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label htmlFor="new-parent-child" className="font-bold block mb-1">
                  Terhubung ke Siswa:
                </label>
                <select
                  id="new-parent-child"
                  value={parentChildIdInput}
                  onChange={(e) => setParentChildIdInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} (NIS {st.nis} · {st.className})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1.5">Pilih Foto Profil:</label>
                <div className="flex items-center gap-2">
                  {PARENT_AVATAR_PRESETS.map((av, i) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setParentAvatarIdx(i)}
                      className={`w-11 h-11 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                        parentAvatarIdx === i
                          ? 'border-indigo-600 ring-2 ring-indigo-200 scale-105'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={av} alt={`Avatar Wali ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowParentModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Simpan Wali Murid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT COURSE ================= */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                {editingCourse ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                aria-label="Tutup modal mata pelajaran"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="py-4 space-y-4 text-xs text-slate-700">
              {courseError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{courseError}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold block mb-1">Kode Mapel:</label>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-bold block mb-1">Kategori:</label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <option value="Matematika">Matematika</option>
                    <option value="Informatika">Informatika</option>
                    <option value="IPA / Fisika">IPA / Fisika</option>
                    <option value="IPA / Biologi">IPA / Biologi</option>
                    <option value="Kimia & Sains">Kimia & Sains</option>
                    <option value="Bahasa & Sastra">Bahasa & Sastra</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Judul Mata Pelajaran:</label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Contoh: Kimia Organik & Reaksi Hidrokarbon XII"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Deskripsi Silabus:</label>
                <textarea
                  rows={2}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Jelaskan cakupan bab dan kompetensi yang akan dipelajari siswa..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div>
                <label className="font-bold block mb-1.5">Sampul / Thumbnail Kelas:</label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {THUMBNAIL_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setCourseThumbnail(preset.url)}
                      className={`rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        courseThumbnail === preset.url
                          ? 'border-emerald-600 ring-2 ring-emerald-200'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-12 object-cover" />
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Atau Unggah Gambar Sampul Sendiri</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const url = URL.createObjectURL(e.target.files[0]);
                        setCourseThumbnail(url);
                      }
                    }}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingCourse ? 'Simpan Perubahan' : 'Terbitkan Mata Pelajaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: UPLOAD / EDIT VIDEO & LESSON ================= */}
      {showLessonModal && selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 p-6 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  {selectedCourse.title}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mt-0.5">
                  <Video className="w-5 h-5 text-[#FF5A26]" />
                  {editingLesson ? 'Edit Modul & Video Pembelajaran' : 'Upload Video & Materi Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLessonModal(false)}
                aria-label="Tutup modal upload materi"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="py-4 space-y-4 text-xs text-slate-700">
              {lessonError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{lessonError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold block mb-1">Judul Modul / Bab Video:</label>
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Contoh: Bab 3 - Aplikasi Integral Luas Daerah Kurva"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Durasi Video (MM:SS):</label>
                  <input
                    type="text"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    placeholder="12:30"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              {/* Video Source Selector */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <label className="font-extrabold text-slate-900 block">
                  Sumber Video Pembelajaran:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setVideoSourceType('youtube')}
                    className={`p-2.5 rounded-xl border font-bold text-left flex items-center gap-2 cursor-pointer ${
                      videoSourceType === 'youtube'
                        ? 'bg-rose-50 border-rose-500 text-rose-700'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <Youtube className="w-4 h-4 shrink-0" />
                    <span>Link YouTube</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoSourceType('upload')}
                    className={`p-2.5 rounded-xl border font-bold text-left flex items-center gap-2 cursor-pointer ${
                      videoSourceType === 'upload'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Upload File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoSourceType('url')}
                    className={`p-2.5 rounded-xl border font-bold text-left flex items-center gap-2 cursor-pointer ${
                      videoSourceType === 'url'
                        ? 'bg-blue-50 border-blue-500 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <LinkIcon className="w-4 h-4 shrink-0" />
                    <span>URL MP4/WebM</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoSourceType('canvas')}
                    className={`p-2.5 rounded-xl border font-bold text-left flex items-center gap-2 cursor-pointer ${
                      videoSourceType === 'canvas'
                        ? 'bg-orange-50 border-[#FF5A26] text-[#FF5A26]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Papan Tulis</span>
                  </button>
                </div>

                {videoSourceType === 'youtube' && (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-white border border-rose-200/80">
                    <div>
                      <label htmlFor="youtube-url-input" className="font-bold text-slate-800 block mb-1">
                        Tempel Tautan Video YouTube:
                      </label>
                      <input
                        id="youtube-url-input"
                        type="url"
                        value={lessonVideoUrl}
                        onChange={(e) => {
                          setLessonVideoUrl(e.target.value);
                          setLessonError('');
                        }}
                        placeholder="https://www.youtube.com/watch?v=WUvTyaaNkzM atau https://youtu.be/..."
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-rose-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400">Contoh cepat:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setLessonVideoUrl('https://www.youtube.com/watch?v=WUvTyaaNkzM');
                          setLessonError('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] border border-rose-200 cursor-pointer"
                      >
                        Kalkulus (YouTube)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLessonVideoUrl('https://youtu.be/r6sGWTCMz2k');
                          setLessonError('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] border border-rose-200 cursor-pointer"
                      >
                        Deret Fourier (youtu.be)
                      </button>
                    </div>

                    {extractYouTubeVideoId(lessonVideoUrl) ? (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                        <img
                          src={getYouTubeThumbnailUrl(lessonVideoUrl) || ''}
                          alt="Pratinjau YouTube"
                          className="w-24 h-14 rounded-lg object-cover border border-emerald-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-emerald-900 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            Video YouTube Terdeteksi!
                          </p>
                          <p className="text-[10px] font-mono text-emerald-700 truncate">
                            ID: {extractYouTubeVideoId(lessonVideoUrl)} · Siap diputar langsung oleh siswa
                          </p>
                        </div>
                      </div>
                    ) : lessonVideoUrl.trim() ? (
                      <p className="text-[11px] font-bold text-rose-600">
                        Format link YouTube belum dikenali. Gunakan link youtube.com/watch?v=..., youtu.be/..., atau /shorts/...
                      </p>
                    ) : null}
                  </div>
                )}

                {videoSourceType === 'upload' && (
                  <div className="p-3.5 rounded-xl bg-white border border-dashed border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-800">
                        {uploadedVideoName
                          ? `Terpilih: ${uploadedVideoName}`
                          : 'Pilih file video rekaman mengajar (MP4, WebM, MOV)'}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Video langsung diputar oleh siswa di Pemutar Video NusantaraEdu.
                      </p>
                    </div>
                    <label className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shrink-0 text-center">
                      <span>Pilih File Video</span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            setUploadedVideoName(file.name);
                            const persistentUrl = await fileToPersistentUrl(file);
                            setLessonVideoUrl(persistentUrl);
                          }
                        }}
                      />
                    </label>
                  </div>
                )}

                {videoSourceType === 'url' && (
                  <input
                    type="url"
                    value={lessonVideoUrl}
                    onChange={(e) => setLessonVideoUrl(e.target.value)}
                    placeholder="https://example.com/materi-pembelajaran.mp4 atau link YouTube"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  />
                )}
              </div>

              {/* Attachment PDF/Slides Upload */}
              <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-purple-950 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-purple-600" />
                    Lampiran Handout / Slide Materi (PDF, PPTX, DOCX)
                  </p>
                  <p className="text-[11px] text-purple-700 mt-0.5">
                    {attachmentFile
                      ? `${attachmentFile.name} (${attachmentFile.size})`
                      : 'Opsional — Siswa dapat mengunduh modul PDF langsung di halaman belajar.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {attachmentFile && (
                    <button
                      type="button"
                      onClick={() => setAttachmentFile(null)}
                      className="p-1.5 rounded-lg bg-white text-rose-600 border border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <label className="px-3 py-1.5 rounded-xl bg-white border border-purple-300 text-purple-700 hover:bg-purple-100 font-bold cursor-pointer">
                    <span>{attachmentFile ? 'Ganti File' : 'Unggah PDF/Slide'}</span>
                    <input
                      type="file"
                      accept=".pdf,.ppt,.pptx,.doc,.docx"
                      className="hidden"
                      onChange={async (e) => {
                        if (e.target.files && e.target.files[0]) {
                          const f = e.target.files[0];
                          const persistentUrl = await fileToPersistentUrl(f);
                          setAttachmentFile({
                            name: f.name,
                            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                            url: persistentUrl,
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Ringkasan Materi:</label>
                <textarea
                  rows={2}
                  value={lessonSummary}
                  onChange={(e) => setLessonSummary(e.target.value)}
                  placeholder="Tuliskan penjelasan ringkas materi yang dipelajari pada video ini..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Poin Pengetahuan Kunci (1 baris per poin):</label>
                <textarea
                  rows={3}
                  value={lessonKeyPointsText}
                  onChange={(e) => setLessonKeyPointsText(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              {/* Quick Quiz Editor */}
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 space-y-2.5">
                <p className="font-extrabold text-amber-950 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  Kuis Evaluasi Singkat (Opsional)
                </p>
                <input
                  type="text"
                  value={quizQuestion}
                  onChange={(e) => setQuizQuestion(e.target.value)}
                  placeholder="Pertanyaan kuis (kosongkan jika tidak ingin menambah soal)"
                  className="w-full p-2 rounded-xl border border-slate-200 bg-white"
                />
                {quizQuestion.trim() && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={quizOptionA}
                        onChange={(e) => setQuizOptionA(e.target.value)}
                        placeholder="Opsi A"
                        className="p-2 rounded-xl border border-slate-200 bg-white"
                      />
                      <input
                        type="text"
                        value={quizOptionB}
                        onChange={(e) => setQuizOptionB(e.target.value)}
                        placeholder="Opsi B"
                        className="p-2 rounded-xl border border-slate-200 bg-white"
                      />
                      <input
                        type="text"
                        value={quizOptionC}
                        onChange={(e) => setQuizOptionC(e.target.value)}
                        placeholder="Opsi C"
                        className="p-2 rounded-xl border border-slate-200 bg-white"
                      />
                      <input
                        type="text"
                        value={quizOptionD}
                        onChange={(e) => setQuizOptionD(e.target.value)}
                        placeholder="Opsi D"
                        className="p-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={quizCorrectIdx}
                        onChange={(e) => setQuizCorrectIdx(Number(e.target.value))}
                        className="p-2 rounded-xl border border-slate-200 bg-white font-bold"
                      >
                        <option value={0}>Kunci: A</option>
                        <option value={1}>Kunci: B</option>
                        <option value={2}>Kunci: C</option>
                        <option value={3}>Kunci: D</option>
                      </select>
                      <input
                        type="text"
                        value={quizExplanation}
                        onChange={(e) => setQuizExplanation(e.target.value)}
                        placeholder="Pembahasan jawaban benar..."
                        className="col-span-2 p-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingLesson ? 'Simpan Perubahan Modul' : 'Unggah & Terbitkan Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT ASSIGNMENT ================= */}
      {showAsgModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-[#FF5A26]" />
                {editingAsg ? 'Edit Tugas & Batas Tenggat' : 'Buat & Upload Tugas Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAsgModal(false)}
                aria-label="Tutup modal tugas"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAssignment} className="py-4 space-y-4 text-xs text-slate-700">
              {asgError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{asgError}</span>
                </div>
              )}

              <div>
                <label className="font-bold block mb-1">Judul Tugas / Ujian:</label>
                <input
                  type="text"
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  placeholder="Contoh: Proyek Analisis Kurva & Video Presentasi"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Mata Pelajaran:</label>
                  <input
                    type="text"
                    value={asgSubject}
                    onChange={(e) => setAsgSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Skor Maksimal (10-100):</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={asgMaxScore}
                    onChange={(e) => setAsgMaxScore(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Batas Tenggat Waktu:</label>
                <input
                  type="text"
                  value={asgDueDate}
                  onChange={(e) => setAsgDueDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Instruksi Pengerjaan:</label>
                <textarea
                  rows={3}
                  value={asgDescription}
                  onChange={(e) => setAsgDescription(e.target.value)}
                  placeholder="Tuliskan detail instruksi dan kriteria rubrik penilaian..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  required
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">Lampiran Soal / Lembar Kerja (PDF/DOCX)</p>
                  <p className="text-[10px] text-slate-500">
                    {asgAttachment ? `${asgAttachment.name} (${asgAttachment.size})` : 'Opsional'}
                  </p>
                </div>
                <label className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 font-bold text-[#FF5A26] cursor-pointer">
                  <span>{asgAttachment ? 'Ganti File' : 'Unggah Soal'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.zip"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const f = e.target.files[0];
                        setAsgAttachment({
                          name: f.name,
                          size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                          url: URL.createObjectURL(f),
                        });
                      }
                    }}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAsgModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingAsg ? 'Simpan Perubahan' : 'Terbitkan Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
