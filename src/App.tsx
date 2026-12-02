import React, { useState, useEffect } from 'react';
import {
  Sidebar,
} from './components/Sidebar.tsx';
import {
  Header,
} from './components/Header.tsx';
import {
  RightProfilePanel,
} from './components/RightProfilePanel.tsx';
import {
  ContinueLearningCard,
} from './components/ContinueLearningCard.tsx';
import {
  RecommendedCourseCard,
} from './components/RecommendedCourseCard.tsx';
import {
  InteractiveLessonModal,
} from './components/InteractiveLessonModal.tsx';
import {
  AssignmentView,
} from './components/AssignmentView.tsx';
import {
  LeaderboardView,
} from './components/LeaderboardView.tsx';
import {
  SkillGraphView,
} from './components/SkillGraphView.tsx';
import {
  CertificatesView,
} from './components/CertificatesView.tsx';
import {
  MessagesView,
} from './components/MessagesView.tsx';
import {
  ExamPortalModal,
} from './components/ExamPortalModal.tsx';
import {
  AttendanceView,
} from './components/AttendanceView.tsx';
import {
  AchievementsView,
} from './components/AchievementsView.tsx';
import {
  ParentPortalView,
} from './components/ParentPortalView.tsx';
import {
  VirtualLabView,
} from './components/VirtualLabView.tsx';
import {
  DocumentationView,
} from './components/DocumentationView.tsx';
import {
  AcademicCalendarView,
} from './components/AcademicCalendarView.tsx';
import {
  CircularProgressBar,
} from './components/CircularProgressBar.tsx';
import {
  CommunityForumView,
} from './components/CommunityForumView.tsx';
import {
  PtnPredictorAndReportView,
} from './components/PtnPredictorAndReportView.tsx';
import {
  RoleAccessModal,
} from './components/RoleAccessModal.tsx';
import {
  LoginView,
} from './components/LoginView.tsx';
import {
  TeacherAdminStudioView,
} from './components/TeacherAdminStudioView.tsx';
import {
  UserAvatar,
} from './components/UserAvatar.tsx';

import {
  INITIAL_USER,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_PARENTS,
  INITIAL_TEACHER,
  INITIAL_PARENT,
  COURSES_DATA,
  CONTINUE_LEARNING_COURSES,
  ASSIGNMENTS_DATA,
  LEADERBOARD_DATA,
  COMPETENCY_SCORES,
  CERTIFICATES_DATA,
  INITIAL_CHAT_MESSAGES,
  ATTENDANCE_HISTORY,
  INITIAL_COMMUNITY_QUESTIONS,
  INITIAL_TIMETABLE,
  INITIAL_ANNOUNCEMENTS,
} from './data/mockData.ts';
import {
  Course,
  Lesson,
  Assignment,
  UserRole,
  UserProfile,
  ChatMessage,
  CommunityQuestion,
  WeeklyTimetable,
  SchoolAnnouncement,
  StudentSubmissionMode,
  LeaderboardEntry,
} from './types/index.ts';
import {
  filterCourses,
  upsertLessonInCourse,
  deleteLessonFromCourse,
  upsertAssignmentInList,
  deleteAssignmentFromList,
  resolveStudentAssignmentState,
  resolveParentLinkedChild,
} from './utils/learningLogic.ts';
import {
  STORAGE_KEYS,
  loadPersistedState,
  savePersistedState,
  clearAllPersistedState,
} from './utils/storage.ts';
import {
  Compass,
  Code2,
  Binary,
  Layers,
  Sparkles,
  ArrowRight,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
  BookOpen,
  Calendar,
  GraduationCap,
  FlaskConical,
  Users,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Download,
  CreditCard,
  FileText,
  Sliders,
  Check,
  Megaphone,
  Plus,
  Upload,
} from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadPersistedState<boolean>(STORAGE_KEYS.IS_AUTHENTICATED, true)
  );
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [userRole, setUserRole] = useState<UserRole>(() =>
    loadPersistedState<UserRole>(STORAGE_KEYS.USER_ROLE, 'siswa')
  );
  const [students, setStudents] = useState<UserProfile[]>(() => {
    const loaded = loadPersistedState<UserProfile[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : INITIAL_STUDENTS;
  });
  const [activeStudentId, setActiveStudentId] = useState<string>(() =>
    loadPersistedState<string>(STORAGE_KEYS.ACTIVE_STUDENT_ID, INITIAL_STUDENTS[0]?.id || 'usr-001')
  );
  const [teachers, setTeachers] = useState<UserProfile[]>(() => {
    const loaded = loadPersistedState<UserProfile[]>(STORAGE_KEYS.TEACHERS, INITIAL_TEACHERS);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : INITIAL_TEACHERS;
  });
  const [activeTeacherId, setActiveTeacherId] = useState<string>(() =>
    loadPersistedState<string>(STORAGE_KEYS.ACTIVE_TEACHER_ID, INITIAL_TEACHERS[0]?.id || 'tch-001')
  );
  const [parents, setParents] = useState<UserProfile[]>(() => {
    const loaded = loadPersistedState<UserProfile[]>(STORAGE_KEYS.PARENTS, INITIAL_PARENTS);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : INITIAL_PARENTS;
  });
  const [activeParentId, setActiveParentId] = useState<string>(() =>
    loadPersistedState<string>(STORAGE_KEYS.ACTIVE_PARENT_ID, INITIAL_PARENTS[0]?.id || 'prt-001')
  );
  const [courses, setCourses] = useState<Course[]>(() => {
    const loaded = loadPersistedState<Course[]>(STORAGE_KEYS.COURSES, COURSES_DATA);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : COURSES_DATA;
  });
  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const loaded = loadPersistedState<Assignment[]>(STORAGE_KEYS.ASSIGNMENTS, ASSIGNMENTS_DATA);
    return Array.isArray(loaded) ? loaded : ASSIGNMENTS_DATA;
  });
  const [timetable, setTimetable] = useState<WeeklyTimetable>(() =>
    loadPersistedState<WeeklyTimetable>(STORAGE_KEYS.TIMETABLE, INITIAL_TIMETABLE)
  );
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>(() =>
    loadPersistedState<SchoolAnnouncement[]>(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadPersistedState<ChatMessage[]>(STORAGE_KEYS.CHAT_MESSAGES, INITIAL_CHAT_MESSAGES)
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('semua');
  const [communityQuestions, setCommunityQuestions] = useState<CommunityQuestion[]>(() =>
    loadPersistedState<CommunityQuestion[]>(STORAGE_KEYS.COMMUNITY, INITIAL_COMMUNITY_QUESTIONS)
  );

  // Derive active profiles per role & linked child for active parent
  const activeStudent: UserProfile =
    students.find((s) => s.id === activeStudentId) || students[0] || INITIAL_USER;
  const activeTeacher: UserProfile =
    teachers.find((t) => t.id === activeTeacherId) || teachers[0] || INITIAL_TEACHER;
  const activeParent: UserProfile =
    parents.find((p) => p.id === activeParentId) || parents[0] || INITIAL_PARENT;
  const linkedChild: UserProfile =
    resolveParentLinkedChild(activeParent, students) || activeStudent;
  const homeroomTeacher: UserProfile =
    teachers.find((t) => t.className.toLowerCase().includes('wali')) || activeTeacher;

  const userProfile: UserProfile =
    userRole === 'guru'
      ? activeTeacher
      : userRole === 'wali'
      ? activeParent
      : activeStudent;

  // Modals & Drawers
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);
  const [studioEditCourseId, setStudioEditCourseId] = useState<string | null>(null);
  const [showExamPortal, setShowExamPortal] = useState<boolean>(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [teacherMarkedAllToday, setTeacherMarkedAllToday] = useState<boolean>(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  // Persist changes immediately to localStorage
  useEffect(() => {
    savePersistedState(STORAGE_KEYS.IS_AUTHENTICATED, isAuthenticated);
  }, [isAuthenticated]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.USER_ROLE, userRole);
  }, [userRole]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.STUDENTS, students);
  }, [students]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.ACTIVE_STUDENT_ID, activeStudentId);
  }, [activeStudentId]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.TEACHERS, teachers);
  }, [teachers]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.ACTIVE_TEACHER_ID, activeTeacherId);
  }, [activeTeacherId]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.PARENTS, parents);
  }, [parents]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.ACTIVE_PARENT_ID, activeParentId);
  }, [activeParentId]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.COURSES, courses);
  }, [courses]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.ASSIGNMENTS, assignments);
  }, [assignments]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.TIMETABLE, timetable);
  }, [timetable]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.ANNOUNCEMENTS, announcements);
  }, [announcements]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.CHAT_MESSAGES, chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    savePersistedState(STORAGE_KEYS.COMMUNITY, communityQuestions);
  }, [communityQuestions]);

  // Role Access Guard Modal State
  const [roleModalState, setRoleModalState] = useState<{
    isOpen: boolean;
    requiredRole: UserRole;
    actionTitle: string;
  }>({
    isOpen: false,
    requiredRole: 'guru',
    actionTitle: '',
  });

  const triggerRoleGuard = (requiredRole: UserRole, actionTitle: string) => {
    setRoleModalState({
      isOpen: true,
      requiredRole,
      actionTitle,
    });
  };

  // Switch role handler
  const handleSwitchRole = (role: UserRole, accountId?: string) => {
    if (accountId) {
      if (role === 'guru') {
        setActiveTeacherId(accountId);
      } else if (role === 'wali') {
        setActiveParentId(accountId);
      } else {
        setActiveStudentId(accountId);
      }
    }
    setUserRole(role);
    if (role === 'guru') {
      if (currentTab === 'parent-portal') setCurrentTab('overview');
    } else if (role === 'wali') {
      setCurrentTab('parent-portal');
    } else {
      if (currentTab === 'parent-portal' || currentTab === 'admin-studio') {
        setCurrentTab('overview');
      }
    }
  };

  // Select specific student / teacher / parent account
  const handleSelectStudent = (studentId: string) => {
    setActiveStudentId(studentId);
    setUserRole('siswa');
    if (currentTab === 'parent-portal' || currentTab === 'admin-studio') {
      setCurrentTab('overview');
    }
  };

  const handleSelectTeacher = (teacherId: string) => {
    setActiveTeacherId(teacherId);
    setUserRole('guru');
    if (currentTab === 'parent-portal') {
      setCurrentTab('overview');
    }
  };

  const handleSelectParent = (parentId: string) => {
    setActiveParentId(parentId);
    setUserRole('wali');
    if (currentTab === 'admin-studio') {
      setCurrentTab('parent-portal');
    }
  };

  // Add new student / teacher / parent (Guru Admin)
  const handleAddStudent = (newStudent: UserProfile) => {
    setStudents((prev) => [...prev, newStudent]);
  };

  const handleAddTeacher = (newTeacher: UserProfile) => {
    setTeachers((prev) => [...prev, newTeacher]);
  };

  const handleAddParent = (newParent: UserProfile) => {
    setParents((prev) => [...prev, newParent]);
  };

  // Login handler
  const handleLogin = (role: UserRole, accountId?: string) => {
    handleSwitchRole(role, accountId);
    setIsAuthenticated(true);
  };

  // Logout handler
  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Reset all persisted data back to demo defaults
  const handleResetDemoData = () => {
    clearAllPersistedState();
    setStudents(INITIAL_STUDENTS);
    setActiveStudentId(INITIAL_STUDENTS[0]?.id || 'usr-001');
    setTeachers(INITIAL_TEACHERS);
    setActiveTeacherId(INITIAL_TEACHERS[0]?.id || 'tch-001');
    setParents(INITIAL_PARENTS);
    setActiveParentId(INITIAL_PARENTS[0]?.id || 'prt-001');
    setCourses(COURSES_DATA);
    setAssignments(ASSIGNMENTS_DATA);
    setTimetable(INITIAL_TIMETABLE);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setCommunityQuestions(INITIAL_COMMUNITY_QUESTIONS);
    setConfirmResetOpen(false);
    setResetNotice('Semua data berhasil dikembalikan ke pengaturan awal demo.');
    setTimeout(() => setResetNotice(null), 4000);
  };

  // Gamification points addition (persisted onto active student)
  const handleAwardPoints = (addedPoints: number) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === activeStudent.id
          ? { ...student, points: student.points + addedPoints }
          : student
      )
    );
  };

  // Complete lesson
  const handleCompleteLesson = (courseId: string, lessonId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const nextCompleted = Math.min(c.totalLessons, c.completedLessons + 1);
          return {
            ...c,
            completedLessons: nextCompleted,
            progressPercent: Math.round((nextCompleted / c.totalLessons) * 100),
          };
        }
        return c;
      })
    );
  };

  // Submit assignment (per-student typed answer, file upload, or both)
  const handleSubmitAssignment = (
    id: string,
    answerText: string,
    submissionMeta?: {
      mode: StudentSubmissionMode;
      attachment?: { name: string; size: string; url: string; type: string } | null;
    }
  ) => {
    const existing = assignments.find((a) => a.id === id);
    const prevStudentSub = existing ? resolveStudentAssignmentState(existing, activeStudent) : null;
    const isFirstSubmission = !prevStudentSub || prevStudentSub.status === 'belum_dikumpulkan';
    const att = submissionMeta?.attachment || null;
    const trimmedText = answerText.trim();
    const resolvedMode: StudentSubmissionMode =
      submissionMeta?.mode || (att ? (trimmedText ? 'both' : 'file') : 'text');
    const submittedTimeLabel =
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB (Baru saja)';

    setAssignments((prev) =>
      prev.map((asg) => {
        if (asg.id !== id) return asg;
        const nextStudentSubmission = {
          studentId: activeStudent.id,
          studentName: activeStudent.name,
          status: 'menunggu_dinilai' as const,
          submissionMode: resolvedMode,
          studentAnswer: trimmedText,
          studentAttachmentName: att ? att.name : undefined,
          studentAttachmentSize: att ? att.size : undefined,
          studentAttachmentUrl: att ? att.url : undefined,
          studentAttachmentType: att ? att.type : undefined,
          submittedAt: submittedTimeLabel,
        };
        const nextByStudent = {
          ...(asg.submissionsByStudent || {}),
          [activeStudent.id]: nextStudentSubmission,
        };
        const isPrimaryStudent = activeStudent.id === 'usr-001';
        return {
          ...asg,
          submissionsByStudent: nextByStudent,
          ...(isPrimaryStudent
            ? {
                status: 'menunggu_dinilai' as const,
                submissionMode: resolvedMode,
                studentAnswer: trimmedText,
                studentAttachmentName: att ? att.name : undefined,
                studentAttachmentSize: att ? att.size : undefined,
                studentAttachmentUrl: att ? att.url : undefined,
                studentAttachmentType: att ? att.type : undefined,
                submittedAt: submittedTimeLabel,
              }
            : {}),
        };
      })
    );

    if (isFirstSubmission) {
      handleAwardPoints(25);
    }
  };

  // Grade assignment (Teacher) per student
  const handleGradeAssignment = (
    id: string,
    score: number,
    feedback: string,
    studentId?: string
  ) => {
    const targetStudentId = studentId || activeStudent.id || 'usr-001';
    const targetStudent = students.find((s) => s.id === targetStudentId) || activeStudent;

    setAssignments((prev) =>
      prev.map((asg) => {
        if (asg.id !== id) return asg;
        const resolvedExisting = resolveStudentAssignmentState(asg, targetStudent);
        const nextByStudent = {
          ...(asg.submissionsByStudent || {}),
          [targetStudent.id]: {
            ...resolvedExisting,
            studentId: targetStudent.id,
            studentName: targetStudent.name,
            status: 'selesai_dinilai' as const,
            score,
            teacherFeedback: feedback,
          },
        };
        const isPrimaryStudent = targetStudent.id === 'usr-001';
        return {
          ...asg,
          submissionsByStudent: nextByStudent,
          ...(isPrimaryStudent
            ? {
                status: 'selesai_dinilai' as const,
                score,
                teacherFeedback: feedback,
              }
            : {}),
        };
      })
    );
  };

  // Add / Upsert / Delete Assignment (Guru Admin)
  const handleAddNewAssignment = (newAsg: Assignment) => {
    setAssignments((prev) => upsertAssignmentInList(prev, newAsg));
  };

  const handleEditAssignment = (updatedAsg: Assignment) => {
    setAssignments((prev) => upsertAssignmentInList(prev, updatedAsg));
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments((prev) => deleteAssignmentFromList(prev, id));
  };

  // Course & Lesson CRUD Handlers (Guru Admin)
  const handleAddCourse = (newCourse: Course) => {
    setCourses((prev) => [newCourse, ...prev]);
  };

  const handleUpdateCourse = (updatedCourse: Course) => {
    setCourses((prev) => prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
    if (selectedCourseForModal?.id === updatedCourse.id) {
      setSelectedCourseForModal(updatedCourse);
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (selectedCourseForModal?.id === courseId) {
      setSelectedCourseForModal(null);
    }
  };

  const handleUpsertLesson = (courseId: string, lesson: Lesson) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? upsertLessonInCourse(c, lesson) : c))
    );
  };

  const handleDeleteLesson = (courseId: string, lessonId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? deleteLessonFromCourse(c, lessonId) : c))
    );
  };

  const handleUpsertAnnouncement = (announcement: SchoolAnnouncement) => {
    setAnnouncements((prev) => {
      const exists = prev.some((a) => a.id === announcement.id);
      if (exists) {
        return prev.map((a) => (a.id === announcement.id ? announcement : a));
      }
      return [announcement, ...prev];
    });
  };

  const handleDeleteAnnouncement = (announcementId: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId));
  };

  const handleEditCourseInStudio = (courseId: string) => {
    if (userRole !== 'guru') {
      triggerRoleGuard('guru', 'Edit Materi & Upload Video Pembelajaran');
      return;
    }
    setStudioEditCourseId(courseId);
    setSelectedCourseForModal(null);
    setCurrentTab('admin-studio');
  };

  // Send message
  const handleSendMessage = (text: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: userProfile.name,
      role: userProfile.role,
      text,
      time: 'Baru saja',
      isCurrent: true,
    };
    setChatMessages((prev) => [...prev, newMsg]);
  };

  const filteredCoursesList = filterCourses(courses, searchQuery, selectedCategory);
  const activeModalCourse = selectedCourseForModal
    ? courses.find((c) => c.id === selectedCourseForModal.id) || selectedCourseForModal
    : null;

  // Dynamic leaderboard derived from registered students sorted by XP
  const dynamicLeaderboardEntries: LeaderboardEntry[] = [...students]
    .sort((a, b) => b.points - a.points)
    .map((student, idx) => {
      const matchedSeed = LEADERBOARD_DATA.find((e) => e.id === student.id || e.name === student.name);
      return {
        id: student.id,
        rank: idx + 1,
        name: student.name,
        avatar: student.avatar,
        className: student.className,
        points: student.points,
        streak: student.streakDays,
        badges: matchedSeed?.badges || [idx === 0 ? 'Bintang Kelas' : 'Pelajar Aktif'],
      };
    });

  // Nearest pending assignment for active student on Overview banner
  const nearestPendingAssignment = assignments.find(
    (asg) => resolveStudentAssignmentState(asg, activeStudent).status === 'belum_dikumpulkan'
  );

  // If user is not authenticated, display dedicated Login & Authentication View
  if (!isAuthenticated) {
    return (
      <LoginView
        students={students}
        teachers={teachers}
        parents={parents}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col font-sans">
      {/* 1. Left Fixed Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tabId) => setCurrentTab(tabId)}
        unreadCount={5}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenExamPortal={() => setShowExamPortal(true)}
        userRole={userRole}
        onLogout={handleLogout}
      />

      {/* 2. Main Layout Container (offset by sidebar width on desktop) */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <Header
          currentTabName={
            currentTab === 'overview'
              ? userRole === 'guru'
                ? 'Dashboard Admin & Pengajar'
                : userRole === 'wali'
                ? 'Ringkasan Wali Murid'
                : 'Beranda Belajar'
              : currentTab === 'admin-studio'
              ? 'Studio Admin'
              : currentTab === 'calendar'
              ? 'Jadwal Kelas & Kalender Akademik'
              : currentTab === 'parent-portal'
              ? 'Portal Orang Tua / Wali'
              : currentTab === 'lab'
              ? 'Laboratorium Virtual Sains'
              : currentTab === 'docs'
              ? 'Buku Panduan & Dokumentasi'
              : currentTab === 'lessons'
              ? 'Mata Pelajaran'
              : currentTab === 'assignments'
              ? userRole === 'guru'
                ? 'Evaluasi & Kelola Tugas'
                : 'Tugas & Ujian'
              : currentTab === 'attendance'
              ? 'Presensi & Kehadiran'
              : currentTab === 'achievements'
              ? 'Pencapaian & Badge'
              : currentTab === 'leaderboard'
              ? 'Papan Peringkat'
              : currentTab === 'skill-graph'
              ? 'Grafik Kemampuan & Radar'
              : currentTab === 'certificates'
              ? 'Sertifikat'
              : currentTab === 'messages'
              ? 'Pesan & Diskusi'
              : currentTab === 'community'
              ? 'Forum Komunitas & Tanya Jawab'
              : currentTab === 'ptn-report'
              ? 'Prediksi Kelulusan PTN & Rapor Digital'
              : 'Pengaturan'
          }
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentUser={userProfile}
          students={students}
          teachers={teachers}
          parents={parents}
          currentTab={currentTab}
          onSwitchRole={handleSwitchRole}
          onSelectStudent={handleSelectStudent}
          onSelectTeacher={handleSelectTeacher}
          onSelectParent={handleSelectParent}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenMessagesTab={() => setCurrentTab('messages')}
          onNavigateTab={(target) => setCurrentTab(target)}
          onLogout={handleLogout}
        />

        {/* 3. Central Working Canvas + Collapsible Right Profile Panel */}
        <div className="flex-1 flex flex-col xl:flex-row min-w-0">
          {/* Main Content Area */}
          <main className="flex-1 min-w-0 p-4 md:p-8 space-y-8">
            {/* TAB: OVERVIEW (MODERN BENTO GRID ARCHITECTURE DIVERSIFIED PER ROLE) */}
            {currentTab === 'overview' && (
              userRole === 'guru' ? (
                /* ================= 1. TEACHER BENTO DASHBOARD ================= */
                <div className="space-y-8 animate-in fade-in duration-200">
                  {/* Hero Banner for Teacher */}
                  <div className="rounded-3xl p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white shadow-lg">
                    <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2.5 max-w-2xl">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                          Admin &amp; Pendidik · {userProfile.subjectSpecialty || userProfile.className} · NIP {userProfile.nis}
                        </p>

                        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
                          Selamat Datang, <span className="text-emerald-300">{userProfile.name}</span>
                        </h1>
                        <p className="text-xs md:text-sm text-emerald-50/85 leading-relaxed">
                          Kelola materi pembelajaran dan video YouTube, atur direktori siswa-guru-wali, pantau tugas masuk, dan perbarui jadwal kelas.
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            onClick={() => {
                              setStudioEditCourseId(null);
                              setCurrentTab('admin-studio');
                            }}
                            className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Buka Studio Admin</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('lessons')}
                            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Mata Pelajaran ({courses.length})</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('assignments')}
                            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Sliders className="w-3.5 h-3.5 text-amber-300" />
                            <span>Koreksi Tugas</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('calendar')}
                            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Calendar className="w-3.5 h-3.5 text-sky-300" />
                            <span>Jadwal Mengajar</span>
                          </button>
                        </div>
                      </div>

                      {/* Teacher Profile Summary Card */}
                      <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={userProfile.avatar}
                            name={userProfile.name}
                            role="guru"
                            sizeClass="w-12 h-12"
                            roundedClass="rounded-2xl"
                            className="ring-2 ring-emerald-300/60"
                          />
                          <div>
                            <p className="font-display text-xs font-bold text-white leading-tight">
                              {userProfile.name}
                            </p>
                            <p className="text-[11px] text-emerald-200 font-medium">
                              {userProfile.className}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] text-emerald-100 font-semibold tabular-nums">
                          {teachers.length} Guru · {students.length} Siswa · {parents.length} Wali
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. TEACHER KPI ROW */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div
                      onClick={() => setCurrentTab('assignments')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84E1D]">
                          Evaluasi Berkas
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-[#FF5A26] transition-colors tabular-nums">
                          {assignments.length} Tugas Aktif
                        </h4>
                        <p className="text-xs text-slate-500">Siap dinilai per siswa</p>
                        <span className="text-[11px] font-bold text-[#FF5A26] flex items-center gap-1 pt-0.5">
                          <Clock className="w-3.5 h-3.5" /> Rubrik Objektif
                        </span>
                      </div>
                      <CircularProgressBar
                        value={85}
                        size={56}
                        strokeWidth={5}
                        color="#FF5A26"
                        trackColor="#FFE6D9"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('attendance')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Presensi Hari Ini
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors tabular-nums">
                          Kehadiran 98.4%
                        </h4>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {students.length} Siswa Terdaftar
                        </p>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Geofence Aktif
                        </span>
                      </div>
                      <CircularProgressBar
                        value={98}
                        size={56}
                        strokeWidth={5}
                        color="#059669"
                        trackColor="#D1FAE5"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('admin-studio')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                          Direktori Sekolah
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tabular-nums">
                          {teachers.length} Guru · {parents.length} Wali
                        </h4>
                        <p className="text-xs text-slate-500">Multi-akun terhubung</p>
                        <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 pt-0.5">
                          <Users className="w-3.5 h-3.5" /> Kelola Direktori
                        </span>
                      </div>
                      <CircularProgressBar
                        value={100}
                        size={56}
                        strokeWidth={5}
                        color="#4F46E5"
                        trackColor="#E0E7FF"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('ptn-report')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700">
                          Capaian Kelas
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors tabular-nums">
                          Rata-Rata 87.5
                        </h4>
                        <p className="text-xs text-slate-500">Lolos KKM 75</p>
                        <span className="text-[11px] font-bold text-sky-700 flex items-center gap-1 pt-0.5">
                          <TrendingUp className="w-3.5 h-3.5" /> +3.8 Poin Semester
                        </span>
                      </div>
                      <CircularProgressBar
                        value={88}
                        size={56}
                        strokeWidth={5}
                        color="#0284C7"
                        trackColor="#E0F2FE"
                      />
                    </div>
                  </div>

                  {/* 3. STUDENT SUBMISSION QUEUE (DYNAMIC FROM STUDENTS STATE) */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight">
                          Antrean Pengumpulan Tugas Siswa
                        </h2>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Pantau dan beri nilai objektif untuk setiap berkas maupun jawaban ketik siswa
                        </p>
                      </div>
                      <button
                        onClick={() => setCurrentTab('assignments')}
                        className="text-xs font-bold text-[#FF5A26] hover:text-[#E84E1D] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Buka Tab Evaluasi</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {students.slice(0, 3).map((studentItem, idx) => {
                        const relatedAssignment = assignments[idx % assignments.length];
                        const subState = relatedAssignment
                          ? resolveStudentAssignmentState(relatedAssignment, studentItem)
                          : null;
                        return (
                          <div
                            key={studentItem.id}
                            className="surface-elevated glass-card-hover rounded-3xl p-5 space-y-3"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-extrabold uppercase tracking-wider text-[#E84E1D] truncate">
                                {relatedAssignment?.subject || 'Matematika Peminatan'}
                              </span>
                              <span className="font-semibold text-slate-400 shrink-0">
                                {subState?.submittedAt || 'Siap Koreksi'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                src={studentItem.avatar}
                                name={studentItem.name}
                                role="siswa"
                                sizeClass="w-10 h-10"
                                roundedClass="rounded-2xl"
                                className="ring-2 ring-orange-100"
                              />
                              <div className="min-w-0">
                                <h4 className="font-display text-xs font-bold text-slate-900 truncate">
                                  {studentItem.name}
                                </h4>
                                <p className="text-[11px] text-slate-500 font-mono truncate">
                                  NIS {studentItem.nis} · {studentItem.className}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-slate-700 font-medium line-clamp-2">
                              {relatedAssignment?.title || 'Tugas Terstruktur Kurikulum Merdeka'}
                            </p>
                            <div className="pt-2.5 flex items-center justify-between border-t border-slate-100">
                              <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                                <FileText className="w-3.5 h-3.5" />
                                {subState?.status === 'selesai_dinilai'
                                  ? `Nilai: ${subState.score}/100`
                                  : subState?.status === 'menunggu_dinilai'
                                  ? 'Menunggu Nilai'
                                  : 'Belum Dikumpulkan'}
                              </span>
                              <button
                                onClick={() => setCurrentTab('assignments')}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-[#FF5A26] text-white text-xs font-bold transition-colors cursor-pointer"
                              >
                                Koreksi
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. SCHEDULE & QUICK ADMIN ACTIONS */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="surface-elevated rounded-3xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-display text-sm font-bold text-slate-900">
                              Jadwal Mengajar Hari Ini
                            </h3>
                            <p className="text-[11px] text-slate-500 font-medium">
                              Rabu · Pengajar: {userProfile.name}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-700">3 Sesi Aktif</span>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        {timetable.Rabu.slice(0, 3).map((sess, i) => (
                          <div
                            key={sess.id || i}
                            className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{sess.subject}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {sess.teacher} · {sess.room}
                              </p>
                            </div>
                            <span className="font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shrink-0 tabular-nums">
                              {sess.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="surface-elevated rounded-3xl p-6 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            Aksi Cepat Administrasi Guru
                          </h3>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Presensi kelas dan ekspor rekapitulasi siswa
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <button
                          onClick={() => setTeacherMarkedAllToday(true)}
                          className={`w-full p-3 rounded-2xl text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                            teacherMarkedAllToday
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Check className="w-4 h-4" />
                            {teacherMarkedAllToday
                              ? `Seluruh ${students.length} Siswa Telah Ditandai Hadir`
                              : `Tandai Hadir Seluruh Siswa Hari Ini (${students.length} Siswa)`}
                          </span>
                          <span className="text-[10px] font-mono">1-Klik</span>
                        </button>

                        <button
                          onClick={() => {
                            let csv = 'NIS,Nama Siswa,Kelas,Status Presensi,Poin XP\n';
                            students.forEach((s) => {
                              csv += `"${s.nis}","${s.name}","${s.className}",HADIR,${s.points}\n`;
                            });
                            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.setAttribute(
                              'download',
                              `Rekap_Presensi_${new Date().toISOString().slice(0, 10)}.csv`
                            );
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);
                          }}
                          className="w-full p-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Download className="w-4 h-4 text-[#FF5A26]" />
                            <span>Unduh Rekapitulasi Siswa Aktif (CSV)</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">.csv</span>
                        </button>

                        <button
                          onClick={() => setCurrentTab('admin-studio')}
                          className="w-full p-3 rounded-2xl border border-slate-200 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-emerald-600" />
                            <span>Tambah Guru Pengajar / Wali Murid / Siswa</span>
                          </span>
                          <span>&rarr;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : userRole === 'wali' ? (
                /* ================= 2. PARENT BENTO DASHBOARD ================= */
                <div className="space-y-8 animate-in fade-in duration-200">
                  <div className="rounded-3xl p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-lg">
                    <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2.5 max-w-2xl">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                          Portal Wali Murid · Memantau {linkedChild.name} ({linkedChild.className})
                        </p>

                        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
                          Selamat Datang, <span className="text-indigo-300">{userProfile.name}</span>
                        </h1>
                        <p className="text-xs md:text-sm text-indigo-50/85 leading-relaxed">
                          Pantau presensi harian {linkedChild.name.split(' ')[0]}, evaluasi capaian nilai rapor, ajukan surat izin digital, dan terhubung langsung dengan {homeroomTeacher.name}.
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            onClick={() => setCurrentTab('parent-portal')}
                            className="px-4 py-2.5 rounded-2xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Buka Portal Orang Tua</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('ptn-report')}
                            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                            <span>Rapor &amp; Prediksi PTN</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('messages')}
                            className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Users className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Hubungi {homeroomTeacher.name.split(',')[0]}</span>
                          </button>
                        </div>
                      </div>

                      {/* Linked Child Snapshot Card */}
                      <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={linkedChild.avatar}
                            name={linkedChild.name}
                            role="siswa"
                            sizeClass="w-12 h-12"
                            roundedClass="rounded-2xl"
                            className="ring-2 ring-indigo-300/60"
                          />
                          <div>
                            <p className="font-display text-xs font-bold text-white leading-tight">
                              {linkedChild.name}
                            </p>
                            <p className="text-[11px] text-indigo-200 font-medium tabular-nums">
                              {linkedChild.className} · NIS {linkedChild.nis}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-emerald-300 tabular-nums">
                          {linkedChild.points} XP · Juara {linkedChild.classRank} Kelas
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. PARENT KPI ROW */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div
                      onClick={() => setCurrentTab('attendance')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Presensi Hari Ini
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors tabular-nums">
                          Hadir 06:55 WIB
                        </h4>
                        <p className="text-xs text-slate-500">Geofence GPS Terverifikasi</p>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 pt-0.5 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 92 dari 94 hari
                        </span>
                      </div>
                      <CircularProgressBar
                        value={98}
                        size={56}
                        strokeWidth={5}
                        color="#059669"
                        trackColor="#D1FAE5"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('ptn-report')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                          Nilai Rapor
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tabular-nums">
                          Rata-Rata 89.5
                        </h4>
                        <p className="text-xs text-slate-500">Predikat A (Sangat Baik)</p>
                        <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 pt-0.5 tabular-nums">
                          <Award className="w-3.5 h-3.5" /> Juara {linkedChild.classRank} di Kelas
                        </span>
                      </div>
                      <CircularProgressBar
                        value={90}
                        size={56}
                        strokeWidth={5}
                        color="#4F46E5"
                        trackColor="#E0E7FF"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('parent-portal')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Administrasi SPP
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                          Status: Lunas
                        </h4>
                        <p className="text-xs text-slate-500">Semester Ganjil 2026/2027</p>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Kwitansi Tersedia
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                        <CreditCard className="w-6 h-6" />
                      </div>
                    </div>

                    <div
                      onClick={() => setCurrentTab('ptn-report')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84E1D]">
                          Peluang PTN
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-[#FF5A26] transition-colors tabular-nums">
                          88.5% Probabilitas
                        </h4>
                        <p className="text-xs text-slate-500">Target Pilihan Utama</p>
                        <span className="text-[11px] font-bold text-[#FF5A26] flex items-center gap-1 pt-0.5">
                          <GraduationCap className="w-3.5 h-3.5" /> Peluang Tinggi
                        </span>
                      </div>
                      <CircularProgressBar
                        value={89}
                        size={56}
                        strokeWidth={5}
                        color="#FF5A26"
                        trackColor="#FFE6D9"
                      />
                    </div>
                  </div>

                  {/* 3. BENTO SECTION: CHILD ACTIVITY & SCHOOL CONNECTION */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="surface-elevated rounded-3xl p-6 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            Aktivitas {linkedChild.name} Hari Ini
                          </h3>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Catatan real-time otomatis dari sistem sekolah
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900">Check-in Presensi Terverifikasi</p>
                            <p className="text-slate-600">
                              {linkedChild.name} tiba di sekolah pukul 06:55 WIB di {linkedChild.className}.
                            </p>
                            <p className="text-[10px] text-emerald-700 font-mono pt-1">
                              Hari Ini · 06:55 WIB
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900">Evaluasi Nilai Terbaru</p>
                            <p className="text-slate-600">
                              {homeroomTeacher.name} menerbitkan evaluasi capaian belajar untuk {linkedChild.name}.
                            </p>
                            <p className="text-[10px] text-indigo-700 font-mono pt-1">
                              Kemarin · 14:20 WIB
                            </p>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-100 flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-[#FF5A26] mt-1.5 shrink-0" />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900 tabular-nums">
                              Streak Belajar {linkedChild.streakDays} Hari
                            </p>
                            <p className="text-slate-600">
                              {linkedChild.name} mengumpulkan total {linkedChild.points} XP keaktifan belajar.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="surface-elevated rounded-3xl p-6 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            Koneksi Wali Murid &amp; Sekolah
                          </h3>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Wali Kelas: {homeroomTeacher.name}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => setCurrentTab('parent-portal')}
                          className="w-full p-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors flex items-center justify-between shadow-xs cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span>Ajukan Surat Keterangan Sakit / Izin</span>
                          </span>
                          <span>&rarr;</span>
                        </button>

                        <button
                          onClick={() => setCurrentTab('parent-portal')}
                          className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-indigo-50 text-slate-800 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-indigo-600" />
                            <span>Jadwalkan Konsultasi Tatap Muka</span>
                          </span>
                          <span>&rarr;</span>
                        </button>

                        <button
                          onClick={() => setCurrentTab('messages')}
                          className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-emerald-600" />
                            <span>Kirim Pesan ke {homeroomTeacher.name}</span>
                          </span>
                          <span>&rarr;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ================= 3. STUDENT BENTO DASHBOARD ================= */
                <div className="space-y-8 animate-in fade-in duration-200">
                  {/* 1. HERO BANNER */}
                  <div className="rounded-3xl p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-[#FFF4EC] via-[#FFE9DC] to-[#FFE0CE] border border-orange-200/70 shadow-xs">
                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2.5 max-w-2xl">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-[#E84E1D]">
                          {userProfile.className} · Semester Ganjil 2026/2027
                        </p>

                        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                          Selamat Datang Kembali, <span className="text-[#FF5A26]">{userProfile.name}</span>
                        </h1>
                        <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-medium">
                          Lanjutkan pembelajaran video interaktif, kumpulkan tugas tepat waktu, dan pertahankan streak belajar harian Anda.
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <button
                            onClick={() => setCurrentTab('lessons')}
                            className="px-4 py-2 rounded-2xl bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Buka Mata Pelajaran</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('assignments')}
                            className="px-3.5 py-2 rounded-2xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold border border-orange-200/70 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#FF5A26]" />
                            <span>Kerjakan Tugas</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('attendance')}
                            className="px-3.5 py-2 rounded-2xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold border border-orange-200/70 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Presensi</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('lab')}
                            className="px-3.5 py-2 rounded-2xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold border border-orange-200/70 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <FlaskConical className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Lab Sains</span>
                          </button>
                          <button
                            onClick={() => setCurrentTab('ptn-report')}
                            className="px-3.5 py-2 rounded-2xl bg-white/90 hover:bg-white text-slate-800 text-xs font-bold border border-orange-200/70 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                            <span>Prediksi PTN</span>
                          </button>
                        </div>
                      </div>

                      {/* Quick Profile Summary Card */}
                      <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white shadow-xs">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={userProfile.avatar}
                            name={userProfile.name}
                            role="siswa"
                            sizeClass="w-12 h-12"
                            roundedClass="rounded-2xl"
                            className="ring-2 ring-orange-200"
                          />
                          <div>
                            <p className="font-display text-xs font-bold text-slate-900 leading-tight">
                              {userProfile.name}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {userProfile.className} · NIS {userProfile.nis}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-[#E84E1D] tabular-nums">
                          {userProfile.points} XP · Juara {userProfile.classRank} Kelas
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. KPI SNAPSHOT */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div
                      onClick={() => setCurrentTab('attendance')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Presensi Terverifikasi
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors tabular-nums">
                          Kehadiran 98.4%
                        </h4>
                        <p className="text-xs text-slate-500 tabular-nums">92 dari 94 hari aktif</p>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> GPS Geofence Aktif
                        </span>
                      </div>

                      <CircularProgressBar
                        value={98}
                        size={58}
                        strokeWidth={5}
                        color="#059669"
                        trackColor="#D1FAE5"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('assignments')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                          Nilai Akademik
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tabular-nums">
                          Rata-Rata 89 / 100
                        </h4>
                        <p className="text-xs text-slate-500">Predikat A (Sangat Baik)</p>
                        <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 pt-0.5">
                          <TrendingUp className="w-3.5 h-3.5" /> +4.2 Poin Semester
                        </span>
                      </div>

                      <CircularProgressBar
                        value={89}
                        size={58}
                        strokeWidth={5}
                        color="#4F46E5"
                        trackColor="#E0E7FF"
                      />
                    </div>

                    <div
                      onClick={() => setCurrentTab('lessons')}
                      className="surface-elevated glass-card-hover rounded-3xl p-5 flex items-center justify-between cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84E1D]">
                          Silabus Terlaksana
                        </span>
                        <h4 className="font-display text-base font-bold text-slate-900 group-hover:text-[#FF5A26] transition-colors tabular-nums">
                          Modul Selesai 68%
                        </h4>
                        <p className="text-xs text-slate-500 tabular-nums">18 dari 40 modul kurikulum</p>
                        <span className="text-[11px] font-bold text-[#FF5A26] flex items-center gap-1 pt-0.5">
                          <Clock className="w-3.5 h-3.5" /> On-Track Target Ujian
                        </span>
                      </div>

                      <CircularProgressBar
                        value={68}
                        size={58}
                        strokeWidth={5}
                        color="#FF5A26"
                        trackColor="#FFE6D9"
                      />
                    </div>
                  </div>

                  {/* 3. CONTINUE LEARNING */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight">
                          Lanjutkan Pembelajaran
                        </h2>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Materi interaktif terakhir yang sedang Anda pelajari
                        </p>
                      </div>
                      <button
                        onClick={() => setCurrentTab('lessons')}
                        className="text-xs font-bold text-[#FF5A26] hover:text-[#E84E1D] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Lihat Semua</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <ContinueLearningCard
                        title="Matematika Peminatan (Kalkulus)"
                        category="MATEMATIKA"
                        iconType="math"
                        progress={68}
                        lessonsText="18/40 Modul"
                        timeLeftText="2 jam tersisa"
                        onResume={() => setSelectedCourseForModal(courses[0])}
                      />

                      <ContinueLearningCard
                        title="Dasar Pemrograman Web & UI"
                        category="INFORMATIKA"
                        iconType="code"
                        progress={60}
                        lessonsText="24/40 Modul"
                        timeLeftText="1.5 jam tersisa"
                        onResume={() => setSelectedCourseForModal(courses[1] || courses[0])}
                      />
                    </div>
                  </div>

                  {/* 4. SMART DEADLINES BANNER */}
                  <div className="surface-elevated rounded-3xl p-5 border border-orange-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-orange-50/80 via-white to-amber-50/70">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#FF5A26] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-bold text-slate-900">
                            Pengingat Pintar &amp; Tenggat Tugas
                          </span>
                          <span className="text-[11px] font-bold text-[#E84E1D]">
                            · {nearestPendingAssignment ? 'Tenggat Aktif' : 'Semua Terkumpul'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 font-medium">
                          {nearestPendingAssignment ? (
                            <>
                              Tugas Terdekat ({activeStudent.name.split(' ')[0]}):{' '}
                              <strong className="text-slate-900">{nearestPendingAssignment.title}</strong> ({nearestPendingAssignment.dueDate})
                            </>
                          ) : (
                            <>
                              Mantap, {activeStudent.name.split(' ')[0]}! Seluruh tugas aktif sudah dikumpulkan.
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setCurrentTab('calendar')}
                        className="px-4 py-2 bg-white hover:bg-orange-50 text-slate-700 hover:text-[#E84E1D] text-xs font-bold rounded-2xl border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Buka Jadwal
                      </button>
                      <button
                        onClick={() => setCurrentTab('assignments')}
                        className="px-4 py-2 bg-[#FF5A26] hover:bg-[#E84E1D] text-white text-xs font-bold rounded-2xl transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                      >
                        Kumpulkan Tugas
                      </button>
                    </div>
                  </div>

                  {/* 5. RECOMMENDED COURSES */}
                  <div>
                    <div className="flex items-center justify-between mb-4 gap-3">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight">
                          Mata Pelajaran Rekomendasi
                        </h2>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Materi unggulan kurikulum sekolah oleh tim pengajar NusantaraEdu
                        </p>
                      </div>

                      <div className="hidden sm:flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200/80">
                        {['semua', 'Matematika', 'Informatika', 'IPA / Fisika'].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer ${
                              selectedCategory === cat
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {filteredCoursesList.slice(0, 4).map((course) => (
                        <RecommendedCourseCard
                          key={course.id}
                          course={course}
                          onOpen={() => setSelectedCourseForModal(course)}
                          isAdminMode={false}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )
            )}

            {/* BENTO ANNOUNCEMENTS BANNER ON OVERVIEW (SHARED LIVE UPDATES FROM GURU ADMIN) */}
            {currentTab === 'overview' && announcements.length > 0 && (
              <div className="glass-card rounded-3xl p-5 border border-indigo-200/70 bg-gradient-to-r from-indigo-50/60 via-white to-sky-50/60 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <Megaphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Papan Pengumuman Sekolah &amp; Guru Admin
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Informasi terbaru yang diterbitkan langsung oleh wali kelas dan guru pengajar
                      </p>
                    </div>
                  </div>
                  {userRole === 'guru' && (
                    <button
                      onClick={() => setCurrentTab('admin-studio')}
                      className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Kelola Pengumuman</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {announcements
                    .slice()
                    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
                    .slice(0, 2)
                    .map((ann) => (
                      <div
                        key={ann.id}
                        className="p-3.5 rounded-2xl bg-white/85 border border-slate-200/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              ann.category === 'Ujian'
                                ? 'bg-rose-100 text-rose-700'
                                : ann.category === 'Tugas'
                                ? 'bg-orange-100 text-[#FF5A26]'
                                : 'bg-indigo-100 text-indigo-700'
                            }`}
                          >
                            {ann.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {ann.createdAt}
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900 leading-snug">
                          {ann.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                          {ann.content}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* TAB: TEACHER ADMIN STUDIO (GURU ADMIN ONLY) */}
            {currentTab === 'admin-studio' && (
              userRole === 'guru' ? (
                <TeacherAdminStudioView
                  currentUser={userProfile}
                  students={students}
                  teachers={teachers}
                  parents={parents}
                  courses={courses}
                  assignments={assignments}
                  timetable={timetable}
                  announcements={announcements}
                  initialEditCourseId={studioEditCourseId}
                  onAddStudent={handleAddStudent}
                  onAddTeacher={handleAddTeacher}
                  onAddParent={handleAddParent}
                  onAddCourse={handleAddCourse}
                  onUpdateCourse={handleUpdateCourse}
                  onDeleteCourse={handleDeleteCourse}
                  onUpsertLesson={handleUpsertLesson}
                  onDeleteLesson={handleDeleteLesson}
                  onUpsertAssignment={handleAddNewAssignment}
                  onDeleteAssignment={handleDeleteAssignment}
                  onUpdateTimetable={setTimetable}
                  onUpsertAnnouncement={handleUpsertAnnouncement}
                  onDeleteAnnouncement={handleDeleteAnnouncement}
                  onPreviewCourse={(course) => setSelectedCourseForModal(course)}
                  onNavigateTab={(tabId) => setCurrentTab(tabId)}
                />
              ) : (
                <div className="surface-elevated rounded-3xl p-8 max-w-lg mx-auto text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900">
                    Studio Admin Khusus Guru Pengajar
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Halaman ini hanya dapat diakses oleh akun dengan peran Admin &amp; Guru untuk mengunggah dan menyunting materi, video, tugas, jadwal, dan direktori akun.
                  </p>
                  <button
                    onClick={() => handleSwitchRole('guru')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Beralih ke Mode Admin &amp; Guru
                  </button>
                </div>
              )
            )}

            {/* TAB: LESSONS (MATA PELAJARAN LENGKAP) */}
            {currentTab === 'lessons' && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 surface-elevated p-6 rounded-3xl">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
                      Katalog Mata Pelajaran Lengkap
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {userRole === 'guru'
                        ? 'Mode Admin aktif: Anda dapat langsung mengedit materi, mengunggah video YouTube baru, atau menghapus mata pelajaran.'
                        : 'Silabus terstruktur kurikulum SMA kelas XII MIPA & Kejuruan Digital'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {['semua', 'Matematika', 'Informatika', 'IPA / Fisika', 'IPA / Biologi'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-[#FF5A26] text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {userRole === 'guru' && (
                      <button
                        onClick={() => {
                          setStudioEditCourseId(null);
                          setCurrentTab('admin-studio');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Tambah / Upload Materi</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCoursesList.map((course) => (
                    <RecommendedCourseCard
                      key={course.id}
                      course={course}
                      onOpen={() => setSelectedCourseForModal(course)}
                      isAdminMode={userRole === 'guru'}
                      onEdit={() => handleEditCourseInStudio(course.id)}
                      onDelete={() => handleDeleteCourse(course.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB: LEADERBOARD */}
            {currentTab === 'leaderboard' && (
              <LeaderboardView
                entries={dynamicLeaderboardEntries}
                currentUserId={userRole === 'wali' ? linkedChild.id : userProfile.id}
              />
            )}

            {/* TAB: SKILL GRAPH */}
            {currentTab === 'skill-graph' && (
              <SkillGraphView
                scores={COMPETENCY_SCORES}
                studentName={userRole === 'wali' ? linkedChild.name : userProfile.name}
                studentNis={userRole === 'wali' ? linkedChild.nis : userProfile.nis}
                className={userRole === 'wali' ? linkedChild.className : userProfile.className}
              />
            )}

            {/* TAB: CALENDAR & TIMETABLE */}
            {currentTab === 'calendar' && (
              <AcademicCalendarView
                assignments={assignments}
                currentUser={userProfile}
                onNavigateToAssignment={() => setCurrentTab('assignments')}
                timetable={timetable}
                onUpdateTimetable={setTimetable}
              />
            )}

            {/* TAB: ASSIGNMENTS & TESTS */}
            {currentTab === 'assignments' && (
              <AssignmentView
                assignments={assignments}
                currentUser={userProfile}
                students={students}
                onSubmitAssignment={handleSubmitAssignment}
                onGradeAssignment={handleGradeAssignment}
                onAddNewAssignment={handleAddNewAssignment}
                onEditAssignment={handleEditAssignment}
                onDeleteAssignment={handleDeleteAssignment}
              />
            )}

            {/* TAB: ATTENDANCE */}
            {currentTab === 'attendance' && (
              <AttendanceView currentUser={userRole === 'wali' ? linkedChild : userProfile} />
            )}

            {/* TAB: ACHIEVEMENTS */}
            {currentTab === 'achievements' && (
              <AchievementsView
                currentUser={userProfile}
                onAwardBonusXp={handleAwardPoints}
              />
            )}

            {/* TAB: CERTIFICATES */}
            {currentTab === 'certificates' && (
              <CertificatesView
                certificates={CERTIFICATES_DATA}
                studentName={userRole === 'wali' ? linkedChild.name : userProfile.name}
              />
            )}

            {/* TAB: MESSAGES */}
            {currentTab === 'messages' && (
              <MessagesView
                messages={chatMessages}
                currentUser={userProfile}
                onSendMessage={handleSendMessage}
              />
            )}

            {/* TAB: PARENT PORTAL (PORTAL WALI MURID) */}
            {currentTab === 'parent-portal' && (
              <ParentPortalView
                user={userProfile}
                linkedChild={linkedChild}
                teachers={teachers}
                attendanceHistory={ATTENDANCE_HISTORY}
                competencies={COMPETENCY_SCORES}
                onOpenChatWithTeacher={() => setCurrentTab('messages')}
                onNavigateTab={(target) => setCurrentTab(target)}
              />
            )}

            {/* TAB: COMMUNITY FORUM & PEER Q&A */}
            {currentTab === 'community' && (
              <CommunityForumView
                currentUser={userProfile}
                initialQuestions={communityQuestions}
                onAwardPoints={handleAwardPoints}
              />
            )}

            {/* TAB: PTN PREDICTOR & DIGITAL REPORT CARD */}
            {currentTab === 'ptn-report' && (
              <PtnPredictorAndReportView
                currentUser={userRole === 'wali' ? linkedChild : userProfile}
                competencies={COMPETENCY_SCORES}
                onOpenCourse={(cId) => {
                  const targetCourse = courses.find((c) => c.id === cId) || courses[0];
                  setSelectedCourseForModal(targetCourse);
                }}
              />
            )}

            {/* TAB: VIRTUAL LAB */}
            {currentTab === 'lab' && <VirtualLabView />}

            {/* TAB: DOCUMENTATION & USER GUIDE */}
            {currentTab === 'docs' && <DocumentationView />}

            {/* TAB: SETTINGS */}
            {currentTab === 'settings' && (
              <div className="surface-elevated rounded-3xl p-6 md:p-8 max-w-2xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    Pengaturan Akun &amp; Sekolah
                  </h2>
                  <span className="text-[11px] font-bold text-emerald-700">
                    Tersimpan Otomatis di Perangkat Ini
                  </span>
                </div>

                {resetNotice && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{resetNotice}</span>
                  </div>
                )}

                <div className="space-y-4 text-xs text-slate-600">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Nama Lengkap:</label>
                    <input
                      type="text"
                      value={userProfile.name}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Nomor Induk / NIP:</label>
                    <input
                      type="text"
                      value={userProfile.nis}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Instansi Sekolah:</label>
                    <input
                      type="text"
                      value="SMAN 1 Unggulan Nusantara Jakarta"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                      readOnly
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800">Notifikasi WhatsApp &amp; Email</p>
                      <p className="text-slate-400">Terima pengingat tugas harian dan jadwal kuis</p>
                    </div>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 accent-[#FF5A26] rounded cursor-pointer"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div>
                      <p className="font-bold text-slate-800">Penyimpanan Lokal &amp; Reset Data Demo</p>
                      <p className="text-slate-500 tabular-nums">
                        {students.length} siswa, {teachers.length} guru pengajar, {parents.length} wali murid, dan {courses.length} mata pelajaran tersimpan otomatis di browser Anda.
                      </p>
                    </div>

                    {!confirmResetOpen ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResetOpen(true)}
                        className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer"
                      >
                        Reset Semua Data ke Awal (Demo)
                      </button>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-rose-800">
                          Kembalikan semua data materi, video, tugas, guru, wali, dan siswa ke kondisi awal?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmResetOpen(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleResetDemoData}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
                          >
                            Ya, Reset Sekarang
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>

          {/* Right Profile Panel */}
          <RightProfilePanel
            user={userProfile}
            linkedChild={linkedChild}
            isOpen={isRightPanelOpen}
            onToggle={() => setIsRightPanelOpen(!isRightPanelOpen)}
            onNavigateTab={(tabId) => setCurrentTab(tabId)}
            onOpenCourse={(id) => {
              const target = courses.find((c) => c.id === id);
              if (target) setSelectedCourseForModal(target);
            }}
          />
        </div>
      </div>

      {/* Modals */}
      {activeModalCourse && (
        <InteractiveLessonModal
          course={activeModalCourse}
          onClose={() => setSelectedCourseForModal(null)}
          onAwardPoints={handleAwardPoints}
          onCompleteLesson={handleCompleteLesson}
          userRole={userRole}
          studentName={activeStudent.name}
          onEditCourseInStudio={handleEditCourseInStudio}
        />
      )}

      {showExamPortal && (
        <ExamPortalModal
          onClose={() => setShowExamPortal(false)}
          onAwardPoints={handleAwardPoints}
        />
      )}

      {/* Role Access Guard Modal */}
      <RoleAccessModal
        isOpen={roleModalState.isOpen}
        onClose={() => setRoleModalState((prev) => ({ ...prev, isOpen: false }))}
        requiredRole={roleModalState.requiredRole}
        currentRole={userRole}
        actionTitle={roleModalState.actionTitle}
        onSwitchRole={handleSwitchRole}
      />
    </div>
  );
}
