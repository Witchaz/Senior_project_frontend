import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("welcome/welcome.tsx"),
  route("home", "routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("upload", "routes/upload.tsx"),
  route("documents", "routes/documents.tsx"),
  route("teacher/dashboard", "routes/teacher.dashboard.tsx"),
  route("teacher/projects", "routes/teacher.projects.tsx"),
  route("teacher/projects/create", "routes/teacher.projects.create.tsx"),
  route("teacher/projects/:projectId/invite", "routes/teacher.projects.$projectId.invite.tsx"),
  route("student/dashboard", "routes/student.dashboard.tsx"),
  route("student/upload", "routes/student.upload.tsx"),
  route("student/documents", "routes/student.documents.tsx"),
] satisfies RouteConfig;
