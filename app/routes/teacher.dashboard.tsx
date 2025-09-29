import { useState, useEffect } from "react";
import type { Route } from "./+types/teacher.dashboard";
import { getProjectsByTeacher } from "../utils/projects";
import { getCurrentUser } from "../utils/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard อาจารย์ - ระบบจัดการเอกสารฝึกงานต่างประเทศ" },
    { name: "description", content: "Dashboard สำหรับอาจารย์ในการจัดการเอกสารฝึกงาน" },
  ];
}

interface Document {
  id: string;
  studentId: string;
  studentName: string;
  name: string;
  type: string;
  uploadedAt: string;
  size: number;
  status: "uploaded" | "processing" | "approved" | "rejected";
  comments?: string;
}

interface Student {
  id: string;
  name: string;
  studentId: string;
  email: string;
  totalDocuments: number;
  approvedDocuments: number;
  pendingDocuments: number;
}

// Mock data for demonstration
const mockStudents: Student[] = [
  {
    id: "student_001",
    name: "สมศรี ใจดี",
    studentId: "63070001",
    email: "somsri@student.ku.ac.th",
    totalDocuments: 7,
    approvedDocuments: 5,
    pendingDocuments: 2
  },
  {
    id: "student_002",
    name: "สมชาย รักเรียน",
    studentId: "63070002",
    email: "somchai@student.ku.ac.th",
    totalDocuments: 6,
    approvedDocuments: 4,
    pendingDocuments: 2
  },
  {
    id: "student_003",
    name: "สมพร ขยัน",
    studentId: "63070003",
    email: "somporn@student.ku.ac.th",
    totalDocuments: 8,
    approvedDocuments: 6,
    pendingDocuments: 2
  }
];

const mockDocuments: Document[] = [
  {
    id: "1",
    studentId: "student_001",
    studentName: "สมศรี ใจดี",
    name: "ใบสมัครฝึกงาน_สมศรี.pdf",
    type: "application",
    uploadedAt: "2024-01-15T10:30:00Z",
    size: 2.5,
    status: "processing"
  },
  {
    id: "2",
    studentId: "student_001",
    studentName: "สมศรี ใจดี",
    name: "เอกสารรับรองผลการเรียน.pdf",
    type: "transcript",
    uploadedAt: "2024-01-15T10:35:00Z",
    size: 1.8,
    status: "approved"
  },
  {
    id: "3",
    studentId: "student_002",
    studentName: "สมชาย รักเรียน",
    name: "จดหมายแนะนำตัว.pdf",
    type: "cover_letter",
    uploadedAt: "2024-01-15T11:00:00Z",
    size: 0.9,
    status: "rejected",
    comments: "ต้องแก้ไขการสะกดคำในภาษาอังกฤษ"
  },
  {
    id: "4",
    studentId: "student_003",
    studentName: "สมพร ขยัน",
    name: "ใบรับรองสุขภาพ.pdf",
    type: "health_certificate",
    uploadedAt: "2024-01-15T11:15:00Z",
    size: 1.2,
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

export default function TeacherDashboard() {
  const [students] = useState<Student[]>(mockStudents);
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalComment, setApprovalComment] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleApprove = (documentId: string, status: "approved" | "rejected") => {
    setDocuments(prev => prev.map(doc => 
      doc.id === documentId 
        ? { ...doc, status, comments: status === "rejected" ? approvalComment : undefined }
        : doc
    ));
    setShowApprovalModal(false);
    setSelectedDocument(null);
    setApprovalComment("");
  };

  const openApprovalModal = (document: Document) => {
    setSelectedDocument(document);
    setShowApprovalModal(true);
  };

  const totalStudents = students.length;
  const totalDocuments = documents.length;
  const pendingDocuments = documents.filter(doc => doc.status === "uploaded" || doc.status === "processing").length;
  const approvedDocuments = documents.filter(doc => doc.status === "approved").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard อาจารย์
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          จัดการและตรวจสอบเอกสารฝึกงานของนิสิต
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">จำนวนนิสิต</p>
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
      </div>

      {/* Projects Overview */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">โครงการของฉัน</h2>
            <a
              href="/teacher/projects"
              className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              จัดการโครงการ →
            </a>
          </div>
        </div>
        <div className="p-6">
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.slice(0, 3).map((project) => (
                <div key={project.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {project.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                    <span>นิสิต: {project.students.length} คน</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === "active" 
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                    }`}>
                      {project.status === "active" ? "กำลังดำเนินการ" : "เสร็จสิ้น"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">ยังไม่มีโครงการ</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                เริ่มต้นสร้างโครงการแรกของคุณ
              </p>
              <div className="mt-4">
                <a
                  href="/teacher/projects"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  สร้างโครงการใหม่
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Students Overview */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">ภาพรวมนิสิต</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  นิสิต
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  รหัสนิสิต
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  เอกสารทั้งหมด
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  อนุมัติแล้ว
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  รอตรวจสอบ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {student.name.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {student.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {student.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {student.studentId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {student.totalDocuments}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      {student.approvedDocuments}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                      {student.pendingDocuments}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Documents Management */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">จัดการเอกสาร</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  นิสิต
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  เอกสาร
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
              {documents.map((document) => (
                <tr key={document.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {document.studentName}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {document.studentId}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {document.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {document.size} MB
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
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openApprovalModal(document)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        title="ตรวจสอบและอนุมัติ"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => {/* TODO: Download logic */}}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        title="ดาวน์โหลด"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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

      {/* Approval Modal */}
      {showApprovalModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                ตรวจสอบเอกสาร
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>นิสิต:</strong> {selectedDocument.studentName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>เอกสาร:</strong> {selectedDocument.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>ประเภท:</strong> {documentTypeNames[selectedDocument.type]}
                </p>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ความคิดเห็น (สำหรับการปฏิเสธ)
                </label>
                <textarea
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="กรอกความคิดเห็นหากต้องการปฏิเสธ..."
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => handleApprove(selectedDocument.id, "rejected")}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  ปฏิเสธ
                </button>
                <button
                  onClick={() => handleApprove(selectedDocument.id, "approved")}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  อนุมัติ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
