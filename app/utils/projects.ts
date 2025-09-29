// Project management utilities

export interface Project {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  teacherName: string;
  createdAt: string;
  status: "active" | "completed" | "draft";
  students: ProjectStudent[];
  documentTypes: string[];
  deadline?: string;
}

export interface ProjectStudent {
  id: string;
  name: string;
  studentId: string;
  email: string;
  status: "invited" | "accepted" | "rejected";
  joinedAt?: string;
  documentsUploaded: number;
  documentsApproved: number;
}

export interface ProjectInvitation {
  id: string;
  projectId: string;
  projectName: string;
  studentId: string;
  studentEmail: string;
  teacherId: string;
  teacherName: string;
  status: "pending" | "accepted" | "rejected";
  sentAt: string;
  expiresAt: string;
}

// Mock data for demonstration
export const mockProjects: Project[] = [
  {
    id: "project_001",
    name: "โครงการฝึกงานที่ประเทศญี่ปุ่น 2024",
    description: "โครงการฝึกงานสำหรับนิสิตชั้นปีที่ 3-4 ที่สนใจไปฝึกงานที่ประเทศญี่ปุ่น",
    teacherId: "teacher_001",
    teacherName: "อาจารย์สมชาย",
    createdAt: "2024-01-10T09:00:00Z",
    status: "active",
    deadline: "2024-03-15T23:59:59Z",
    documentTypes: ["application", "transcript", "cover_letter", "health_certificate", "passport", "cv"],
    students: [
      {
        id: "student_001",
        name: "สมศรี ใจดี",
        studentId: "63070001",
        email: "somsri@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-12T10:30:00Z",
        documentsUploaded: 6,
        documentsApproved: 4
      },
      {
        id: "student_002",
        name: "สมชาย รักเรียน",
        studentId: "63070002",
        email: "somchai@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-13T14:20:00Z",
        documentsUploaded: 5,
        documentsApproved: 3
      },
      {
        id: "student_003",
        name: "สมพร ขยัน",
        studentId: "63070003",
        email: "somporn@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-14T16:45:00Z",
        documentsUploaded: 7,
        documentsApproved: 5
      }
    ]
  },
  {
    id: "project_002",
    name: "โครงการฝึกงานที่ประเทศสิงคโปร์ 2024",
    description: "โครงการฝึกงานสำหรับนิสิตชั้นปีที่ 3-4 ที่สนใจไปฝึกงานที่ประเทศสิงคโปร์",
    teacherId: "teacher_001",
    teacherName: "อาจารย์สมชาย",
    createdAt: "2024-01-15T11:30:00Z",
    status: "active",
    deadline: "2024-03-20T23:59:59Z",
    documentTypes: ["application", "transcript", "cover_letter", "health_certificate", "passport", "cv", "portfolio"],
    students: [
      {
        id: "student_004",
        name: "สมใจ เก่งภาษา",
        studentId: "63070004",
        email: "somjai@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-16T09:15:00Z",
        documentsUploaded: 4,
        documentsApproved: 2
      },
      {
        id: "student_005",
        name: "สมศักดิ์ มีฝัน",
        studentId: "63070005",
        email: "somsak@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-17T13:30:00Z",
        documentsUploaded: 5,
        documentsApproved: 3
      },
      {
        id: "student_006",
        name: "สมบัติ รวยใจ",
        studentId: "63070006",
        email: "sombat@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-18T10:45:00Z",
        documentsUploaded: 6,
        documentsApproved: 4
      },
      {
        id: "student_007",
        name: "สมหมาย ตั้งใจ",
        studentId: "63070007",
        email: "sommai@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-19T15:20:00Z",
        documentsUploaded: 3,
        documentsApproved: 1
      },
      {
        id: "student_008",
        name: "สมปอง มีหวัง",
        studentId: "63070008",
        email: "sompong@student.ku.ac.th",
        status: "accepted",
        joinedAt: "2024-01-20T11:10:00Z",
        documentsUploaded: 7,
        documentsApproved: 5
      }
    ]
  }
];

export const mockInvitations: ProjectInvitation[] = [
  {
    id: "inv_001",
    projectId: "project_001",
    projectName: "โครงการฝึกงานที่ประเทศญี่ปุ่น 2024",
    studentId: "student_009",
    studentEmail: "newstudent@student.ku.ac.th",
    teacherId: "teacher_001",
    teacherName: "อาจารย์สมชาย",
    status: "pending",
    sentAt: "2024-01-21T10:00:00Z",
    expiresAt: "2024-01-28T23:59:59Z"
  }
];

export function getProjectsByTeacher(teacherId: string): Project[] {
  return mockProjects.filter(project => project.teacherId === teacherId);
}

export function getProjectById(projectId: string): Project | undefined {
  return mockProjects.find(project => project.id === projectId);
}

export function getStudentProjects(studentId: string): Project[] {
  return mockProjects.filter(project => 
    project.students.some(student => student.id === studentId && student.status === "accepted")
  );
}

export function getStudentInvitations(studentId: string): ProjectInvitation[] {
  return mockInvitations.filter(invitation => 
    invitation.studentId === studentId && invitation.status === "pending"
  );
}

export function createProject(projectData: Omit<Project, "id" | "createdAt" | "students">): Project {
  const newProject: Project = {
    ...projectData,
    id: `project_${Date.now()}`,
    createdAt: new Date().toISOString(),
    students: []
  };
  
  // In real application, this would save to database
  mockProjects.push(newProject);
  return newProject;
}

export function inviteStudentToProject(projectId: string, studentEmail: string, teacherId: string, teacherName: string): ProjectInvitation {
  const project = getProjectById(projectId);
  if (!project) {
    throw new Error("Project not found");
  }

  const newInvitation: ProjectInvitation = {
    id: `inv_${Date.now()}`,
    projectId,
    projectName: project.name,
    studentId: `student_${Date.now()}`, // In real app, this would be looked up by email
    studentEmail,
    teacherId,
    teacherName,
    status: "pending",
    sentAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
  };

  // In real application, this would save to database
  mockInvitations.push(newInvitation);
  return newInvitation;
}

export function acceptInvitation(invitationId: string, studentId: string): boolean {
  const invitation = mockInvitations.find(inv => inv.id === invitationId);
  if (!invitation) return false;

  const project = getProjectById(invitation.projectId);
  if (!project) return false;

  // Update invitation status
  invitation.status = "accepted";

  // Add student to project
  const newStudent: ProjectStudent = {
    id: studentId,
    name: "นิสิตใหม่", // In real app, this would be looked up
    studentId: "63070099", // In real app, this would be looked up
    email: invitation.studentEmail,
    status: "accepted",
    joinedAt: new Date().toISOString(),
    documentsUploaded: 0,
    documentsApproved: 0
  };

  project.students.push(newStudent);
  return true;
}

export function rejectInvitation(invitationId: string): boolean {
  const invitation = mockInvitations.find(inv => inv.id === invitationId);
  if (!invitation) return false;

  invitation.status = "rejected";
  return true;
}
