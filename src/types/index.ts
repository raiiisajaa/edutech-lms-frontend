// ==========================================
// TIPE DATA GLOBAL APLIKASI LMS
// ==========================================

export type Role = "STUDENT" | "TEACHER" | "ADMIN";

export interface User {
  userId: string;
  email: string;
  role: Role;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description?: string;
  price: number;
  isPublished: boolean;
  teacherId: string;
}

export interface CourseProgress {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  isCompleted: boolean;
}

export interface ApiError {
  message: string;
  error: string;
  statusCode: number;
}
