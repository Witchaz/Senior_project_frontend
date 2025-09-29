import { useState, useEffect } from "react";
import type { Route } from "./+types/teacher.projects";
import { getProjectsByTeacher, createProject } from "../utils/projects";
import type { Project } from "../utils/projects";
import { getCurrentUser } from "../utils/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "จัดการโครงการ - อาจารย์" },
    { name: "description", content: "จัดการโครงการฝึกงานต่างประเทศ" },
  ];
}

export default function TeacherProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = getCurrentUser();
    if (userData) {
      setUser(userData);
      const teacherProjects = getProjectsByTeacher(userData.id);
      setProjects(teacherProjects);
    }
  }, []);


  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const documentTypeNames: Record<string, string> = {
    application: "ใบสมัครฝึกงาน",
    transcript: "เอกสารรับรองผลการเรียน",
    cover_letter: "จดหมายแนะนำตัว",
    health_certificate: "ใบรับรองสุขภาพ",
    passport: "หนังสือเดินทาง",
    cv: "เรซูเม่",
    portfolio: "ผลงาน"
  };

  const totalStudents = projects.reduce((sum, project) => sum + project.students.length, 0);
  const totalDocuments = projects.reduce((sum, project) => 
    sum + project.students.reduce((studentSum, student) => studentSum + student.documentsUploaded, 0), 0
  );
  const approvedDocuments = projects.reduce((sum, project) => 
    sum + project.students.reduce((studentSum, student) => studentSum + student.documentsApproved, 0), 0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              จัดการโครงการ
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              จัดการโครงการฝึกงานต่างประเทศของคุณ
            </p>
          </div>
          <a
            href="/teacher/projects/create"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            สร้างโครงการใหม่
          </a>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">โครงการทั้งหมด</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{projects.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">นิสิตทั้งหมด</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">เอกสารทั้งหมด</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{totalDocuments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">อนุมัติแล้ว</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{approvedDocuments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Projects List */}
      <div className="space-y-6">
        {projects.map((project) => (
          <div key={project.id} className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {project.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-3">
                    {project.description}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>สร้างเมื่อ: {formatDateTime(project.createdAt)}</span>
                    {project.deadline && (
                      <span>หมดเขต: {formatDate(project.deadline)}</span>
                    )}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === "active" 
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : project.status === "completed"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                    }`}>
                      {project.status === "active" ? "กำลังดำเนินการ" : 
                       project.status === "completed" ? "เสร็จสิ้น" : "ร่าง"}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <a
                    href={`/teacher/projects/${project.id}/invite`}
                    className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    เชิญนิสิต
                  </a>
                  <a
                    href={`/teacher/projects/${project.id}/documents`}
                    className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                  >
                    จัดการเอกสาร
                  </a>
                </div>
              </div>

              {/* Document Types */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ประเภทเอกสารที่ต้องการ:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.documentTypes.map((type) => (
                    <span
                      key={type}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md text-xs"
                    >
                      {documentTypeNames[type] || type}
                    </span>
                  ))}
                </div>
              </div>

              {/* Students */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  นิสิตที่เข้าร่วม ({project.students.length} คน):
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {project.students.map((student) => (
                    <div key={student.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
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
                      <div className="text-xs text-gray-600 dark:text-gray-300">
                        <p>เอกสารอัปโหลด: {student.documentsUploaded}</p>
                        <p>เอกสารอนุมัติ: {student.documentsApproved}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">ไม่มีโครงการ</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              เริ่มต้นสร้างโครงการแรกของคุณ
            </p>
            <div className="mt-6">
              <a
                href="/teacher/projects/create"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                สร้างโครงการใหม่
              </a>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
