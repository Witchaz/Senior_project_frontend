// Authentication utilities

export interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "teacher";
  studentId?: string;
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  
  const userData = localStorage.getItem("user");
  if (!userData) return null;
  
  try {
    return JSON.parse(userData);
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  
  const isAuth = localStorage.getItem("isAuthenticated");
  return isAuth === "true";
}

export function isStudent(): boolean {
  const user = getCurrentUser();
  return user?.role === "student";
}

export function isTeacher(): boolean {
  const user = getCurrentUser();
  return user?.role === "teacher";
}

export function logout(): void {
  if (typeof window === "undefined") return;
  
  localStorage.removeItem("user");
  localStorage.removeItem("isAuthenticated");
  window.location.href = "/login";
}

export function requireAuth(role?: "student" | "teacher"): boolean {
  if (!isAuthenticated()) {
    window.location.href = "/login";
    return false;
  }
  
  if (role && getCurrentUser()?.role !== role) {
    window.location.href = "/login";
    return false;
  }
  
  return true;
}

export function getRedirectPath(user: User): string {
  switch (user.role) {
    case "teacher":
      return "/teacher/dashboard";
    case "student":
      return "/student/dashboard";
    default:
      return "/";
  }
}
