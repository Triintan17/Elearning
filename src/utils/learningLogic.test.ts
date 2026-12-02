import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStudentLevel,
  calculateCourseProgress,
  evaluateQuizSubmission,
  filterCourses,
  calculateGPA,
  getLessonNarrationScript,
  getRoleCapabilities,
  calculateSnellRefraction,
  calculateParabolaVertex,
  calculateRubricScore,
  calculateClassAttendanceSummary,
  getSmartDeadlines,
  calculatePtnEligibility,
  filterCommunityQuestions,
  validateLoginCredentials,
  validateCourseMaterialInput,
  validateAssignmentInput,
  upsertLessonInCourse,
  deleteLessonFromCourse,
  upsertAssignmentInList,
  deleteAssignmentFromList,
  countWordsAndChars,
  validateStudentAssignmentSubmission,
  MAX_STUDENT_ASSIGNMENT_FILE_BYTES,
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isYouTubeUrl,
  validateNewStudentInput,
  resolveStudentAssignmentState,
  validateNewTeacherInput,
  validateNewParentInput,
  resolveParentLinkedChild,
  matchAccountByIdentifier,
} from './learningLogic.ts';
import { Course, CompetencyScore, Lesson, Assignment, UserProfile } from '../types/index.ts';

test('calculateStudentLevel accurately computes level, rank title, and percent progress', () => {
  const level1 = calculateStudentLevel(50);
  assert.equal(level1.level, 1);
  assert.equal(level1.progressPercent, 50);
  assert.equal(level1.title, 'Pelajar Pemula');

  const level9 = calculateStudentLevel(876);
  assert.equal(level9.level, 9);
  assert.equal(level9.progressPercent, 76);
  assert.equal(level9.title, 'Master Eksplorer');
});

test('calculateCourseProgress handles valid ratios and boundary checks', () => {
  assert.equal(calculateCourseProgress(18, 40), 45);
  assert.equal(calculateCourseProgress(0, 20), 0);
  assert.equal(calculateCourseProgress(25, 25), 100);
  assert.equal(calculateCourseProgress(10, 0), 0);
});

test('evaluateQuizSubmission properly scores and awards points', () => {
  const result = evaluateQuizSubmission([0, 1, 2], [0, 1, 2], 50);
  assert.equal(result.score, 100);
  assert.equal(result.earnedPoints, 150);
  assert.equal(result.isPassed, true);
  assert.equal(result.correctCount, 3);

  const partial = evaluateQuizSubmission([0, 0, 0], [0, 1, 2], 30);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.score, 33);
  assert.equal(partial.isPassed, false);
});

test('filterCourses filters accurately by query string and subject category', () => {
  const mockCourses = [
    { id: '1', code: 'MAT-12', title: 'Kalkulus Terapan', category: 'Matematika', teacher: 'Ibu Rahma' },
    { id: '2', code: 'FIS-12', title: 'Fisika Kuantum', category: 'IPA', teacher: 'Pak Budi' },
    { id: '3', code: 'RPL-12', title: 'Web Development', category: 'Informatika', teacher: 'Pak Deni' },
  ] as Course[];

  const all = filterCourses(mockCourses, '', 'semua');
  assert.equal(all.length, 3);

  const mathOnly = filterCourses(mockCourses, '', 'Matematika');
  assert.equal(mathOnly.length, 1);
  assert.equal(mathOnly[0].code, 'MAT-12');

  const searched = filterCourses(mockCourses, 'kuantum', 'semua');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, '2');
});

test('calculateGPA computes accurate average and grade predicates', () => {
  const sampleScores: CompetencyScore[] = [
    { subject: 'Matematika', score: 92, kkm: 75, grade: 'A', predicate: 'Sangat Baik', description: '', competencies: [] },
    { subject: 'Fisika', score: 88, kkm: 75, grade: 'B', predicate: 'Baik', description: '', competencies: [] },
    { subject: 'Informatika', score: 96, kkm: 75, grade: 'A', predicate: 'Sangat Baik', description: '', competencies: [] },
  ];

  const gpa = calculateGPA(sampleScores);
  assert.equal(gpa.average, 92);
  assert.equal(gpa.letterGrade, 'A');
  assert.equal(gpa.predicate, 'Sangat Memuaskan (Cum Laude)');
});

test('getLessonNarrationScript returns context-specific Indonesian audio narration scripts and subtitles', () => {
  const mathNarration = getLessonNarrationScript('Matematika', 'Kalkulus Lanjut', 'Ibu Rahma', 5);
  assert.equal(mathNarration.sectionId, 1);
  assert.ok(mathNarration.text.includes('Kalkulus Lanjut'));
  assert.ok(mathNarration.text.includes('Ibu Rahma'));

  const mathMid = getLessonNarrationScript('Matematika', 'Kalkulus Lanjut', 'Ibu Rahma', 45);
  assert.equal(mathMid.sectionId, 2);
  assert.ok(mathMid.text.includes('gradien m'));

  const physics = getLessonNarrationScript('Fisika', 'Optika Modern', 'Pak Budi', 130);
  assert.ok(physics.text.includes('indeks bias'));

  const bio = getLessonNarrationScript('Biologi', 'Genetika', 'Ibu Linda', 45);
  assert.ok(bio.text.includes('adenin'));
});

test('getRoleCapabilities properly isolates features for siswa, guru, and wali', () => {
  const siswa = getRoleCapabilities('siswa');
  assert.equal(siswa.canGradeAssignments, false);
  assert.equal(siswa.canAccessVirtualLab, true);

  const guru = getRoleCapabilities('guru');
  assert.equal(guru.canGradeAssignments, true);
  assert.equal(guru.canSubmitExcuses, false);

  const wali = getRoleCapabilities('wali');
  assert.equal(wali.canSubmitExcuses, true);
  assert.equal(wali.canGradeAssignments, false);
  assert.ok(wali.allowedNavTabs.includes('parent-portal'));
});

test('calculateSnellRefraction correctly handles refraction and total internal reflection', () => {
  // Air (1.0) to Water (1.33) at 30 deg
  const airToWater = calculateSnellRefraction(1.0, 1.33, 30);
  assert.equal(airToWater.isTotalInternalReflection, false);
  assert.ok(airToWater.theta2Deg !== null && airToWater.theta2Deg > 21 && airToWater.theta2Deg < 23);

  // Glass (1.5) to Air (1.0) at 60 deg -> TIR (critical angle ~41.8 deg)
  const tir = calculateSnellRefraction(1.5, 1.0, 60);
  assert.equal(tir.isTotalInternalReflection, true);
  assert.equal(tir.theta2Deg, null);
  assert.ok(tir.criticalAngleDeg !== null && tir.criticalAngleDeg > 41 && tir.criticalAngleDeg < 42.5);
});

test('calculateParabolaVertex determines vertex, discriminant and roots', () => {
  // y = x^2 - 4x + 3 -> roots at x=1 and x=3, vertex at (2, -1)
  const res = calculateParabolaVertex(1, -4, 3);
  assert.equal(res.vertexX, 2);
  assert.equal(res.vertexY, -1);
  assert.equal(res.discriminant, 4);
  assert.deepEqual(res.roots, [1, 3]);
  assert.equal(res.curvature, 'Membuka ke Atas');
});

test('calculateRubricScore correctly calculates total score and qualitative grade', () => {
  const result = calculateRubricScore({ concept: 38, method: 28, neatness: 28 });
  assert.equal(result.totalScore, 94);
  assert.equal(result.letterGrade, 'A');
  assert.equal(result.predicate, 'Sangat Memuaskan & Komprehensif');

  const partial = calculateRubricScore({ concept: 30, method: 25, neatness: 20 });
  assert.equal(partial.totalScore, 75);
  assert.equal(partial.letterGrade, 'C');
});

test('calculateClassAttendanceSummary calculates accurate percentages and status counts', () => {
  const students = [
    { status: 'hadir' },
    { status: 'hadir' },
    { status: 'hadir' },
    { status: 'izin' },
    { status: 'sakit' },
  ];
  const summary = calculateClassAttendanceSummary(students);
  assert.equal(summary.totalStudents, 5);
  assert.equal(summary.presentCount, 3);
  assert.equal(summary.permittedCount, 1);
  assert.equal(summary.sickCount, 1);
  assert.equal(summary.absentCount, 0);
  assert.equal(summary.attendancePercentage, 60);
});

test('getSmartDeadlines filters only pending tasks and tags urgency', () => {
  const mockTasks = [
    { id: '1', title: 'Tugas 1', subject: 'Matematika', dueDate: 'Besok', status: 'belum_dikumpulkan' },
    { id: '2', title: 'Tugas 2', subject: 'Fisika', dueDate: 'Lusa', status: 'belum_dikumpulkan' },
    { id: '3', title: 'Tugas 3', subject: 'Kimia', dueDate: 'Kemarin', status: 'selesai_dinilai' },
  ];
  const deadlines = getSmartDeadlines(mockTasks);
  assert.equal(deadlines.length, 2);
  assert.equal(deadlines[0].priority, 'Mendesak');
  assert.equal(deadlines[1].priority, 'Mendekati');
});

test('calculatePtnEligibility determines correct admission probability and risk status', () => {
  // High score vs moderate passing grade (94 vs 86)
  const high = calculatePtnEligibility(94, 86, 300);
  assert.ok(high.probabilityPercent >= 80);
  assert.equal(high.status, 'Aman / Peluang Tinggi');

  // Competitive (88 vs 88)
  const comp = calculatePtnEligibility(88, 88, 0);
  assert.equal(comp.probabilityPercent, 50);
  assert.equal(comp.status, 'Kompetitif / Cukup Peluang');

  // Below target (80 vs 87)
  const tight = calculatePtnEligibility(80, 87, 0);
  assert.ok(tight.probabilityPercent < 55);
  assert.equal(tight.status, 'Perlu Peningkatan / Ketat');
});

test('filterCommunityQuestions correctly filters by subject, query, and status tabs', () => {
  const sampleQuestions = [
    { id: '1', title: 'Cara mencari limit tak hingga', content: 'Pembagian pangkat tertinggi', subject: 'Matematika', isSolved: true, upvotes: 15 },
    { id: '2', title: 'Hukum Snellius pembiasan', content: 'Sudut datang dan indeks bias', subject: 'Fisika', isSolved: false, upvotes: 4 },
    { id: '3', title: 'Rekursi fungsi di Python', content: 'Base case recursion', subject: 'Informatika', isSolved: false, upvotes: 12 },
  ];

  const mathOnly = filterCommunityQuestions(sampleQuestions, '', 'Matematika', 'all');
  assert.equal(mathOnly.length, 1);
  assert.equal(mathOnly[0].id, '1');

  const solvedOnly = filterCommunityQuestions(sampleQuestions, '', 'semua', 'solved');
  assert.equal(solvedOnly.length, 1);
  assert.equal(solvedOnly[0].id, '1');

  const popularOnly = filterCommunityQuestions(sampleQuestions, '', 'semua', 'popular');
  assert.equal(popularOnly.length, 2); // 15 and 12 upvotes

  const searched = filterCommunityQuestions(sampleQuestions, 'Snellius', 'semua', 'all');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, '2');
});

test('validateLoginCredentials validates credentials, length, and auto-detects roles', () => {
  // Empty identifier error
  const emptyId = validateLoginCredentials('', 'password123');
  assert.equal(emptyId.isValid, false);
  assert.ok(emptyId.errorMessage?.includes('kosong'));

  // Short password error
  const shortPass = validateLoginCredentials('siswa@nusantara.edu', '123');
  assert.equal(shortPass.isValid, false);
  assert.ok(shortPass.errorMessage?.includes('minimal 4'));

  // Siswa credentials
  const siswa = validateLoginCredentials('10214890', 'password123');
  assert.equal(siswa.isValid, true);
  assert.equal(siswa.matchedRole, 'siswa');

  // Guru credentials
  const guru = validateLoginCredentials('guru.siti@nusantara.edu', 'guru2026');
  assert.equal(guru.isValid, true);
  assert.equal(guru.matchedRole, 'guru');

  // Wali credentials
  const wali = validateLoginCredentials('wali.hendra@nusantara.edu', 'wali2026');
  assert.equal(wali.isValid, true);
  assert.equal(wali.matchedRole, 'wali');
});

test('Guru Admin role capabilities and validation/CRUD helpers work end-to-end', () => {
  const guru = getRoleCapabilities('guru');
  assert.equal(guru.canManageContent, true);
  assert.equal(guru.canUploadVideos, true);
  assert.equal(guru.canEditMaterials, true);
  assert.equal(guru.canDeleteItems, true);
  assert.ok(guru.allowedNavTabs.includes('admin-studio'));

  const siswa = getRoleCapabilities('siswa');
  assert.equal(siswa.canManageContent, false);
  assert.equal(siswa.canUploadVideos, false);

  // Material validation
  assert.equal(validateCourseMaterialInput({ title: 'AB', summary: 'Ringkasan cukup panjang' }).isValid, false);
  assert.equal(validateCourseMaterialInput({ title: 'Integral Parsial', summary: 'Ringkas' }).isValid, false);
  assert.equal(validateCourseMaterialInput({ title: 'Integral Parsial', category: 'Matematika', summary: 'Materi lengkap video dan PDF latihan mandiri.' }).isValid, true);

  // Assignment validation
  assert.equal(validateAssignmentInput({ title: 'T1', subject: 'Matematika', dueDate: 'Besok', maxScore: 100 }).isValid, false);
  assert.equal(validateAssignmentInput({ title: 'Latihan Bab 5', subject: 'Matematika', dueDate: '18 Nov 2026', maxScore: 150 }).isValid, false);
  assert.equal(validateAssignmentInput({ title: 'Latihan Bab 5', subject: 'Matematika', dueDate: '18 Nov 2026', maxScore: 100 }).isValid, true);

  // Lesson upsert and delete
  const baseCourse: Course = {
    id: 'c1',
    code: 'MAT-1',
    title: 'Matematika',
    category: 'Matematika',
    teacher: 'Bu Siti',
    teacherTitle: 'Guru',
    teacherAvatar: '',
    thumbnail: '',
    progressPercent: 50,
    completedLessons: 1,
    totalLessons: 2,
    hoursLeft: 1,
    rating: 5,
    ratingCount: 10,
    accentColor: '#FF5A26',
    lessons: [
      { id: 'l1', title: 'Bab 1', duration: '10:00', videoTime: '00:00 / 10:00', summary: 'Ringkasan bab 1 lengkap', keyPoints: [], quiz: [] },
    ],
  };

  const newLesson: Lesson = {
    id: 'l2',
    title: 'Bab 2 Video Upload',
    duration: '14:00',
    videoTime: '00:00 / 14:00',
    videoUrl: 'https://example.com/video.mp4',
    videoSourceType: 'url',
    summary: 'Penjelasan bab 2 dengan video upload',
    keyPoints: ['Poin A'],
    quiz: [],
  };

  const updatedCourse = upsertLessonInCourse(baseCourse, newLesson);
  assert.equal(updatedCourse.lessons.length, 2);
  assert.equal(updatedCourse.lessons[1].title, 'Bab 2 Video Upload');

  const editedCourse = upsertLessonInCourse(updatedCourse, { ...newLesson, title: 'Bab 2 Revisi' });
  assert.equal(editedCourse.lessons.length, 2);
  assert.equal(editedCourse.lessons[1].title, 'Bab 2 Revisi');

  const afterDelete = deleteLessonFromCourse(editedCourse, 'l2');
  assert.equal(afterDelete.lessons.length, 1);

  // Assignment upsert and delete
  const asg1: Assignment = {
    id: 'a1',
    title: 'Tugas Pertama',
    subject: 'Fisika',
    teacher: 'Bu Siti',
    dueDate: '20 Nov 2026',
    maxScore: 100,
    status: 'belum_dikumpulkan',
    description: 'Kerjakan soal 1-5',
  };
  const addedList = upsertAssignmentInList([], asg1);
  assert.equal(addedList.length, 1);
  const editedList = upsertAssignmentInList(addedList, { ...asg1, title: 'Tugas Pertama (Revisi)' });
  assert.equal(editedList.length, 1);
  assert.equal(editedList[0].title, 'Tugas Pertama (Revisi)');
  const clearedList = deleteAssignmentFromList(editedList, 'a1');
  assert.equal(clearedList.length, 0);
});

test('Student assignment submission supports typed answers, file uploads, combined mode, and word counts', () => {
  // Word & character counter
  assert.deepEqual(countWordsAndChars(''), { words: 0, chars: 0 });
  assert.deepEqual(countWordsAndChars('   '), { words: 0, chars: 3 });
  const counts = countWordsAndChars('Diketahui f(x) = x² + 2x');
  assert.equal(counts.words, 6);
  assert.ok(counts.chars > 10);

  // Text-only mode
  assert.equal(
    validateStudentAssignmentSubmission({ mode: 'text', answerText: 'abc', hasFile: false }).isValid,
    false
  );
  assert.equal(
    validateStudentAssignmentSubmission({
      mode: 'text',
      answerText: '1. Turunan pertama f\'(x) = 2x + 2, titik stasioner x = -1.',
      hasFile: false,
    }).isValid,
    true
  );

  // File-only mode (no typed essay required)
  assert.equal(
    validateStudentAssignmentSubmission({ mode: 'file', answerText: '', hasFile: false }).isValid,
    false
  );
  assert.equal(
    validateStudentAssignmentSubmission({
      mode: 'file',
      answerText: '',
      hasFile: true,
      fileSizeBytes: 1024 * 500,
    }).isValid,
    true
  );

  // Oversized file rejection
  const oversized = validateStudentAssignmentSubmission({
    mode: 'file',
    answerText: '',
    hasFile: true,
    fileSizeBytes: MAX_STUDENT_ASSIGNMENT_FILE_BYTES + 1,
  });
  assert.equal(oversized.isValid, false);
  assert.ok(oversized.errorMessage?.includes('25 MB'));

  // Combined (text + file) mode
  assert.equal(
    validateStudentAssignmentSubmission({
      mode: 'both',
      answerText: 'Penjelasan lengkap nomor 1-5 ada di bawah ini.',
      hasFile: false,
    }).isValid,
    false
  );
  assert.equal(
    validateStudentAssignmentSubmission({
      mode: 'both',
      answerText: 'ok',
      hasFile: true,
    }).isValid,
    false
  );
  assert.equal(
    validateStudentAssignmentSubmission({
      mode: 'both',
      answerText: 'Berikut hasil perhitungan integral beserta lampiran grafik GeoGebra.',
      hasFile: true,
      fileSizeBytes: 256000,
    }).isValid,
    true
  );
});

test('YouTube URL parser supports watch, youtu.be, shorts, embed, and rejects invalid URLs', () => {
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtu.be/WUvTyaaNkzM?si=abc123'), 'WUvTyaaNkzM');
  assert.equal(extractYouTubeVideoId('https://youtube.com/shorts/aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/embed/WUvTyaaNkzM'), 'WUvTyaaNkzM');
  assert.equal(extractYouTubeVideoId('https://vimeo.com/123456'), null);
  assert.equal(extractYouTubeVideoId('bukan-link'), null);

  assert.equal(isYouTubeUrl('https://youtu.be/WUvTyaaNkzM'), true);
  assert.equal(isYouTubeUrl('https://example.com/video.mp4'), false);
  assert.equal(
    getYouTubeEmbedUrl('https://www.youtube.com/watch?v=WUvTyaaNkzM'),
    'https://www.youtube.com/embed/WUvTyaaNkzM?rel=0&modestbranding=1'
  );
  assert.equal(
    getYouTubeThumbnailUrl('https://youtu.be/WUvTyaaNkzM'),
    'https://img.youtube.com/vi/WUvTyaaNkzM/hqdefault.jpg'
  );
});

test('validateNewStudentInput validates name, numeric NIS uniqueness, and class', () => {
  const existing = [{ nis: '10214890' }, { nis: '10214891' }];
  assert.equal(
    validateNewStudentInput({ name: 'AB', nis: '10214899', className: 'XII MIPA 1' }, existing).isValid,
    false
  );
  assert.equal(
    validateNewStudentInput({ name: 'Siti Aminah', nis: '10214890', className: 'XII MIPA 1' }, existing).isValid,
    false
  );
  assert.equal(
    validateNewStudentInput({ name: 'Siti Aminah', nis: 'abc', className: 'XII MIPA 1' }, existing).isValid,
    false
  );
  assert.equal(
    validateNewStudentInput({ name: 'Siti Aminah', nis: '10214899', className: 'XII MIPA 2' }, existing).isValid,
    true
  );
});

test('resolveStudentAssignmentState isolates submission status per student', () => {
  const asg: Assignment = {
    id: 'asg-test',
    title: 'Tugas Uji',
    subject: 'Matematika',
    teacher: 'Bu Siti',
    dueDate: 'Besok',
    maxScore: 100,
    status: 'belum_dikumpulkan',
    description: 'Uji per siswa',
    submissionsByStudent: {
      'usr-002': {
        studentId: 'usr-002',
        studentName: 'Nabila Azzahra Putri',
        status: 'selesai_dinilai',
        score: 97,
        studentAnswer: 'Jawaban Nabila',
      },
    },
  };

  const r1 = resolveStudentAssignmentState(asg, { id: 'usr-001', name: 'Ahmad Rizky', className: 'XII' });
  assert.equal(r1.status, 'belum_dikumpulkan');

  const r2 = resolveStudentAssignmentState(asg, { id: 'usr-002', name: 'Nabila Azzahra Putri', className: 'XII' });
  assert.equal(r2.status, 'selesai_dinilai');
  assert.equal(r2.score, 97);
  assert.equal(r2.studentAnswer, 'Jawaban Nabila');

  const r3 = resolveStudentAssignmentState(asg, { id: 'usr-003', name: 'Farhan Dwi', className: 'XII' });
  assert.equal(r3.status, 'belum_dikumpulkan');
});

test('validateNewTeacherInput and validateNewParentInput enforce required fields and uniqueness', () => {
  const existingTeachers = [{ nis: '198204122005012004' }];
  assert.equal(
    validateNewTeacherInput(
      { name: 'Bu', nip: '199105052018012001', subjectSpecialty: 'Kimia', className: 'XII MIPA 3' },
      existingTeachers
    ).isValid,
    false
  );
  assert.equal(
    validateNewTeacherInput(
      { name: 'Drs. Budi Santoso, M.Pd', nip: '198204122005012004', subjectSpecialty: 'Sejarah', className: 'XII IPS 1' },
      existingTeachers
    ).isValid,
    false
  );
  assert.equal(
    validateNewTeacherInput(
      { name: 'Drs. Budi Santoso, M.Pd', nip: '199105052018012001', subjectSpecialty: 'Sejarah', className: 'XII IPS 1' },
      existingTeachers
    ).isValid,
    true
  );

  const existingParents = [{ name: 'Bpk. Hendra Pratama, S.E', childNis: '10214890' }];
  assert.equal(
    validateNewParentInput({ name: 'AB', childNis: '10214890', childName: 'Ahmad' }, existingParents).isValid,
    false
  );
  assert.equal(
    validateNewParentInput(
      { name: 'Bpk. Hendra Pratama, S.E', childNis: '10214890', childName: 'Ahmad Rizky Pratama' },
      existingParents
    ).isValid,
    false
  );
  assert.equal(
    validateNewParentInput(
      { name: 'Ibu Dewi Anggraini', childNis: '10214891', childName: 'Nabila Azzahra Putri' },
      existingParents
    ).isValid,
    true
  );
});

test('resolveParentLinkedChild and matchAccountByIdentifier resolve multi-teacher and multi-parent accounts', () => {
  const students: UserProfile[] = [
    {
      id: 'usr-001',
      name: 'Ahmad Rizky Pratama',
      nis: '10214890',
      role: 'siswa',
      avatar: '',
      className: 'XII MIPA 1',
      points: 876,
      streakDays: 54,
      monthlyGoals: 6,
      classRank: 2,
      totalCoursesInProgress: 3,
      totalCoursesCompleted: 17,
      weeklyWatchTimeHours: 4.4,
    },
    {
      id: 'usr-002',
      name: 'Nabila Azzahra Putri',
      nis: '10214891',
      role: 'siswa',
      avatar: '',
      className: 'XII MIPA 1',
      points: 920,
      streakDays: 62,
      monthlyGoals: 8,
      classRank: 1,
      totalCoursesInProgress: 2,
      totalCoursesCompleted: 22,
      weeklyWatchTimeHours: 5.8,
    },
  ];
  const teachers: UserProfile[] = [
    {
      ...students[0],
      id: 'tch-001',
      name: 'Dra. Siti Rahmawati, M.Pd',
      nis: '198204122005012004',
      role: 'guru',
      email: 'guru.siti@nusantara.edu',
    },
    {
      ...students[0],
      id: 'tch-002',
      name: 'Dr. Hendra Gunawan, M.Si',
      nis: '197908172004011002',
      role: 'guru',
      email: 'guru.hendra@nusantara.edu',
    },
  ];
  const parents: UserProfile[] = [
    {
      ...students[0],
      id: 'prt-001',
      name: 'Bpk. Hendra Pratama, S.E',
      nis: 'WALI-10214890',
      role: 'wali',
      childId: 'usr-001',
      childNis: '10214890',
      childName: 'Ahmad Rizky Pratama',
      email: 'wali.hendra@nusantara.edu',
    },
    {
      ...students[0],
      id: 'prt-002',
      name: 'Ibu Kartika Sari, M.M',
      nis: 'WALI-10214891',
      role: 'wali',
      childId: 'usr-002',
      childNis: '10214891',
      childName: 'Nabila Azzahra Putri',
      email: 'wali.kartika@nusantara.edu',
    },
  ];

  const linkedChild = resolveParentLinkedChild(parents[1], students);
  assert.equal(linkedChild?.id, 'usr-002');
  assert.equal(linkedChild?.name, 'Nabila Azzahra Putri');

  assert.deepEqual(
    matchAccountByIdentifier('guru.hendra@nusantara.edu', { students, teachers, parents }),
    { role: 'guru', userId: 'tch-002' }
  );
  assert.deepEqual(
    matchAccountByIdentifier('wali.kartika@nusantara.edu', { students, teachers, parents }),
    { role: 'wali', userId: 'prt-002' }
  );
  assert.deepEqual(
    matchAccountByIdentifier('10214891', { students, teachers, parents }),
    { role: 'siswa', userId: 'usr-002' }
  );
});
