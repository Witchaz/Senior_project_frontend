import { useState, useEffect } from "react";
import type { Route } from "./+types/student.dashboard";
import { getStudentProjects, getStudentInvitations, acceptInvitation, rejectInvitation } from "../utils/projects";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard นิสิต - ระบบจัดการเอกสารฝึกงานต่างประเทศ" },
    { name: "description", content: "Dashboard สำหรับนิสิตในการจัดการเอกสารฝึกงาน" },
  ];
}

interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  size: number;
  status: "uploaded" | "processing" | "approved" | "rejected";
  comments?: string;
}

// Mock data for current student
const mockStudentDocuments: Document[] = [
  {
    id: "1",
    name: "ใบสมัครฝึกงาน_สมศรี.pdf",
    type: "application",
    uploadedAt: "2024-01-15T10:30:00Z",
    size: 2.5,
    status: "approved"
  },
  {
    id: "2",
    name: "เอกสารรับรองผลการเรียน.pdf",
    type: "transcript",
    uploadedAt: "2024-01-15T10:35:00Z",
    size: 1.8,
    status: "approved"
  },
  {
    id: "3",
    name: "จดหมายแนะนำตัว.pdf",
    type: "cover_letter",
    uploadedAt: "2024-01-15T10:40:00Z",
    size: 0.9,
    status: "rejected",
    comments: "ต้องแก้ไขการสะกดคำในภาษาอังกฤษ"
  },
  {
    id: "4",
    name: "ใบรับรองสุขภาพ.pdf",
    type: "health_certificate",
    uploadedAt: "2024-01-15T10:45:00Z",
    size: 1.2,
    status: "processing"
  },
  {
    id: "5",
    name: "หนังสือเดินทาง.pdf",
    type: "passport",
    uploadedAt: "2024-01-15T10:50:00Z",
    size: 0.8,
    status: "uploaded"
  }
];

const documentTypeNames: Record<string, string> = {
  application: "ใบสมัครฝึกงาน",
  transcript: "เอกสารรับรองผลการเรียน",
  cover_letter: "จดหมายแนะนำตัว",
  health_certificate: "ใบรับรองสุขภาพ",
  passport: "หนังสือเดินทาง",
  cv: "เรซูเม่",
  portfolio: "ผลงาน"
};

const statusColors: Record<string, string> = {
  uploaded: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  processing: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
};

const statusLabels: Record<string, string> = {
  uploaded: "อัปโหลดแล้ว",
  processing: "กำลังตรวจสอบ",
  approved: "อนุมัติแล้ว",
  rejected: "ถูกปฏิเสธ"
};

export default function StudentDashboard() {
  const [documents, setDocuments] = useState<Document[]>(mockStudentDocuments);
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Get student projects and invitations
      const studentProjects = getStudentProjects(parsedUser.id);
      const studentInvitations = getStudentInvitations(parsedUser.id);
      setProjects(studentProjects);
      setInvitations(studentInvitations);
    }
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDownload = (document: Document) => {
    // TODO: Implement download logic
    console.log("Downloading:", document.name);
    alert(`กำลังดาวน์โหลด: ${document.name}`);
  };

  const handleDelete = (document: Document) => {
    if (confirm(`คุณแน่ใจหรือไม่ที่จะลบเอกสาร "${document.name}"?`)) {
      setDocuments(prev => prev.filter(doc => doc.id !== document.id));
      alert(`เอกสาร "${document.name}" ถูกลบเรียบร้อยแล้ว`);
    }
  };

  const handleAcceptInvitation = (invitationId: string) => {
    if (confirm("คุณต้องการเข้าร่วมโครงการนี้หรือไม่?")) {
      const success = acceptInvitation(invitationId, user?.id || "");
      if (success) {
        // Refresh projects and invitations
        const studentProjects = getStudentProjects(user?.id || "");
        const studentInvitations = getStudentInvitations(user?.id || "");
        setProjects(studentProjects);
        setInvitations(studentInvitations);
        alert("เข้าร่วมโครงการเรียบร้อยแล้ว!");
      } else {
        alert("เกิดข้อผิดพลาดในการเข้าร่วมโครงการ");
      }
    }
  };

  const handleRejectInvitation = (invitationId: string) => {
    if (confirm("คุณต้องการปฏิเสธการเชิญเข้าร่วมโครงการนี้หรือไม่?")) {
      const success = rejectInvitation(invitationId);
      if (success) {
        // Refresh invitations
        const studentInvitations = getStudentInvitations(user?.id || "");
        setInvitations(studentInvitations);
        alert("ปฏิเสธการเชิญเรียบร้อยแล้ว");
      } else {
        alert("เกิดข้อผิดพลาดในการปฏิเสธการเชิญ");
      }
    }
  };

  const totalDocuments = documents.length;
  const approvedDocuments = documents.filter(doc => doc.status === "approved").length;
  const pendingDocuments = documents.filter(doc => doc.status === "uploaded" || doc.status === "processing").length;
  const rejectedDocuments = documents.filter(doc => doc.status === "rejected").length;

  const requiredDocuments = [
    "application", "transcript", "cover_letter", "health_certificate", "passport"
  ];
  const uploadedRequiredDocs = documents.filter(doc => 
    requiredDocuments.includes(doc.type) && doc.status === "approved"
  ).length;
  const completionPercentage = Math.round((uploadedRequiredDocs / requiredDocuments.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard นิสิต
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          สวัสดี {user?.name || "นิสิต"} รหัสนิสิต {user?.studentId || "63070001"}
        </p>
      </div>

      {/* Progress Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          ความคืบหน้าการยื่นเอกสาร
        </h2>
        <div className="flex items-center mb-4">
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div 
              className="bg-blue-600 h-4 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          <span className="ml-4 text-sm font-medium text-gray-700 dark:text-gray-300">
            {completionPercentage}%
          </span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          เอกสารจำเป็นที่อนุมัติแล้ว: {uploadedRequiredDocs}/{requiredDocuments.length} ฉบับ
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">อนุมัติแล้ว</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{approvedDocuments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">รอตรวจสอบ</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{pendingDocuments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">ถูกปฏิเสธ</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{rejectedDocuments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Project Invitations */}
      {invitations.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            การเชิญเข้าร่วมโครงการ
          </h2>
          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-yellow-200 dark:border-yellow-700">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {invitation.projectName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      เชิญโดย: {invitation.teacherName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      ส่งเมื่อ: {formatDate(invitation.sentAt)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleAcceptInvitation(invitation.id)}
                      className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                    >
                      ยอมรับ
                    </button>
                    <button
                      onClick={() => handleRejectInvitation(invitation.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                    >
                      ปฏิเสธ
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Projects */}
      {projects.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            โครงการที่เข้าร่วม ({projects.length} โครงการ)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => (
              <div key={project.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {project.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                  {project.description}
                </p>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mb-3">
                  <span>อาจารย์: {project.teacherName}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    project.status === "active" 
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                  }`}>
                    {project.status === "active" ? "กำลังดำเนินการ" : "เสร็จสิ้น"}
                  </span>
                </div>
                {project.deadline && (
                  <p className="text-xs text-red-600 dark:text-red-400 mb-3">
                    หมดเขต: {formatDate(project.deadline)}
                  </p>
                )}
                <div className="flex space-x-2">
                  <a
                    href={`/student/projects/${project.id}/upload`}
                    className="flex-1 text-center px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    อัปโหลดเอกสาร
                  </a>
                  <a
                    href={`/student/projects/${project.id}/documents`}
                    className="flex-1 text-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                  >
                    จัดการเอกสาร
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              อัปโหลดเอกสาร
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            อัปโหลดเอกสารที่จำเป็นสำหรับการฝึกงานต่างประเทศ
          </p>
          <a
            href="/student/upload"
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            อัปโหลดเอกสาร
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              จัดการเอกสาร
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            ดูและจัดการเอกสารที่อัปโหลดแล้ว
          </p>
          <a
            href="/student/documents"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            จัดการเอกสาร
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
              เอกสารที่จำเป็น
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            ดูรายการเอกสารที่จำเป็นสำหรับการฝึกงาน
          </p>
          <button
            onClick={() => alert("แสดงรายการเอกสารที่จำเป็น")}
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            ดูรายการ
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Recent Documents */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">เอกสารล่าสุด</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  ชื่อเอกสาร
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  ประเภท
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  วันที่อัปโหลด
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  การดำเนินการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {documents.slice(0, 5).map((document) => (
                <tr key={document.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {document.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {document.size} MB
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {documentTypeNames[document.type] || document.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {formatDate(document.uploadedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[document.status]}`}>
                      {statusLabels[document.status]}
                    </span>
                    {document.comments && (
                      <div className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {document.comments}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDownload(document)}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        title="ดาวน์โหลด"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(document)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                        title="ลบ"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
