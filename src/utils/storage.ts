const STORAGE_PREFIX = 'nusantaraedu_v2_';

export const STORAGE_KEYS = {
  STUDENTS: `${STORAGE_PREFIX}students`,
  TEACHERS: `${STORAGE_PREFIX}teachers`,
  PARENTS: `${STORAGE_PREFIX}parents`,
  COURSES: `${STORAGE_PREFIX}courses`,
  ASSIGNMENTS: `${STORAGE_PREFIX}assignments`,
  TIMETABLE: `${STORAGE_PREFIX}timetable`,
  ANNOUNCEMENTS: `${STORAGE_PREFIX}announcements`,
  COMMUNITY: `${STORAGE_PREFIX}community`,
  ACTIVE_STUDENT_ID: `${STORAGE_PREFIX}active_student_id`,
  ACTIVE_TEACHER_ID: `${STORAGE_PREFIX}active_teacher_id`,
  ACTIVE_PARENT_ID: `${STORAGE_PREFIX}active_parent_id`,
  USER_ROLE: `${STORAGE_PREFIX}user_role`,
  IS_AUTHENTICATED: `${STORAGE_PREFIX}is_authenticated`,
  CHAT_MESSAGES: `${STORAGE_PREFIX}chat_messages`,
} as const;

export function loadPersistedState<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function savePersistedState<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearAllPersistedState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // ignore storage errors
  }
}

const MAX_DATA_URL_BYTES = 1.5 * 1024 * 1024; // 1.5 MB for safe localStorage persistence

export async function fileToPersistentUrl(file: File): Promise<string> {
  if (file.size <= MAX_DATA_URL_BYTES && typeof FileReader !== 'undefined') {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          resolve(URL.createObjectURL(file));
        }
      };
      reader.onerror = () => resolve(URL.createObjectURL(file));
      reader.readAsDataURL(file);
    });
  }
  return URL.createObjectURL(file);
}
