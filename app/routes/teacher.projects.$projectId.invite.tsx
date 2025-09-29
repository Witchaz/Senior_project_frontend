import { useState, useEffect } from "react";
import type { Route } from "./+types/teacher.projects.$projectId.invite";
import { getProjectById, inviteStudentToProject } from "../utils/projects";
import type { Project } from "../utils/projects";
import { getCurrentUser } from "../utils/auth";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `เชิญนิสิต - โครงการ` },
    { name: "description", content: "เชิญนิสิตเข้าร่วมโครงการ" },
  ];
}

export default function ProjectInvite({ params }: Route.ComponentProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [user, setUser] = useState<any>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [invitedStudents, setInvitedStudents] = useState<string[]>([]);

  useEffect(() => {
    const userData = getCurrentUser();
    if (userData) {
      setUser(userData);
    }

    const projectData = getProjectById(params.projectId);
    if (projectData) {
      setProject(projectData);
    }
  }, [params.projectId]);

  const handleInviteStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!project || !user || !inviteEmail.trim()) return;

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      inviteStudentToProject(project.id, inviteEmail.trim(), user.id, user.name);
      setInvitedStudents(prev => [...prev, inviteEmail.trim()]);
      setInviteEmail("");
      setInviteMessage("เชิญนิสิตเรียบร้อยแล้ว! นิสิตจะได้รับอีเมลแจ้งเตือน");
      
      setTimeout(() => setInviteMessage(""), 3000);
    } catch (error) {
      setInviteMessage("เกิดข้อผิดพลาดในการเชิญนิสิต");
      setTimeout(() => setInviteMessage(""), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkInvite = () => {
    const emails = inviteEmail.split('\n').map(email => email.trim()).filter(email => email);
    
    if (emails.length === 0) {
      setInviteMessage("กรุณากรอกอีเมลอย่างน้อย 1 อีเมล");
      setTimeout(() => setInviteMessage(""), 3000);
      return;
    }

    // Simulate bulk invite
    setInvitedStudents(prev => [...prev, ...emails]);
    setInviteEmail("");
    setInviteMessage(`เชิญนิสิต ${emails.length} คนเรียบร้อยแล้ว!`);
    setTimeout(() => setInviteMessage(""), 3000);
  };

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ไม่พบโครงการ
          </h1>
          <a
            href="/teacher/projects"
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            กลับไปยังรายการโครงการ
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <a
            href="/teacher/projects"
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 mr-4"
          >
            ← กลับไปยังรายการโครงการ
          </a>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          เชิญนิสิตเข้าร่วมโครงการ
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          {project.name}
        </p>
      </div>

      {/* Project Info */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          ข้อมูลโครงการ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              <strong>ชื่อโครงการ:</strong> {project.name}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              <strong>คำอธิบาย:</strong> {project.description}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              <strong>นิสิตที่เข้าร่วมแล้ว:</strong> {project.students.length} คน
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              <strong>สถานะ:</strong> 
              <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                project.status === "active" 
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
              }`}>
                {project.status === "active" ? "กำลังดำเนินการ" : "เสร็จสิ้น"}
              </span>
            </p>
            {project.deadline && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                <strong>วันที่หมดเขต:</strong> {new Date(project.deadline).toLocaleDateString('th-TH')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Invite Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          เชิญนิสิตใหม่
        </h2>

        {inviteMessage && (
          <div className={`mb-4 p-4 rounded-md ${
            inviteMessage.includes("เรียบร้อย") 
              ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200"
              : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200"
          }`}>
            {inviteMessage}
          </div>
        )}

        <form onSubmit={handleInviteStudent} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              อีเมลนิสิต
            </label>
            <div className="space-y-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="student@student.ku.ac.th"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                สำหรับเชิญหลายคน: กรอกอีเมลแต่ละบรรทัด
              </p>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isLoading || !inviteEmail.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "กำลังส่ง..." : "เชิญนิสิต"}
            </button>
            
            <button
              type="button"
              onClick={handleBulkInvite}
              disabled={isLoading || !inviteEmail.trim()}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              เชิญหลายคน
            </button>
          </div>
        </form>
      </div>

      {/* Current Students */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          นิสิตที่เข้าร่วมแล้ว ({project.students.length} คน)
        </h2>
        
        {project.students.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.students.map((student) => (
              <div key={student.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {student.name.charAt(0)}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {student.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {student.studentId}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                  <p>อีเมล: {student.email}</p>
                  <p>เอกสารอัปโหลด: {student.documentsUploaded}</p>
                  <p>เอกสารอนุมัติ: {student.documentsApproved}</p>
                  <p>เข้าร่วม: {new Date(student.joinedAt || "").toLocaleDateString('th-TH')}</p>
                </div>
                <div className="mt-3">
                  <a
                    href={`/teacher/projects/${project.id}/students/${student.id}`}
                    className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    ดูรายละเอียด →
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">ไม่มีนิสิตเข้าร่วม</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              เริ่มต้นเชิญนิสิตเข้าร่วมโครงการของคุณ
            </p>
          </div>
        )}
      </div>

      {/* Recently Invited */}
      {invitedStudents.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            เชิญล่าสุด
          </h2>
          <div className="space-y-2">
            {invitedStudents.map((email, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <span className="text-sm text-green-800 dark:text-green-200">{email}</span>
                <span className="text-xs text-green-600 dark:text-green-400">ส่งแล้ว</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
