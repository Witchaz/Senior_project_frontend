import { useState, useEffect } from "react";
import type { Route } from "./+types/student.documents";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "จัดการเอกสาร - นิสิต" },
    { name: "description", content: "จัดการและดูเอกสารที่อัปโหลดแล้ว" },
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
  },
  {
    id: "6",
    name: "เรซูเม่_สมศรี.pdf",
    type: "cv",
    uploadedAt: "2024-01-15T11:00:00Z",
    size: 1.1,
    status: "approved"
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

export default function StudentDocuments() {
  const [documents, setDocuments] = useState<Document[]>(mockStudentDocuments);
  const [user, setUser] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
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

  const handleReupload = (document: Document) => {
    if (confirm(`คุณต้องการอัปโหลดเอกสาร "${document.name}" ใหม่หรือไม่?`)) {
      // TODO: Implement reupload logic
      console.log("Reuploading:", document.name);
      alert(`กำลังนำคุณไปหน้าอัปโหลดเอกสาร "${documentTypeNames[document.type]}"`);
    }
  };

  const filteredDocuments = documents.filter(doc => 
    filterStatus === "all" || doc.status === filterStatus
  );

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
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          จัดการเอกสาร
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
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
        {completionPercentage === 100 && (
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                ยินดีด้วย! คุณได้อัปโหลดเอกสารจำเป็นครบถ้วนแล้ว
              </p>
            </div>
          </div>
        )}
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

      {/* Filter and Actions */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 sm:mb-0">
              รายการเอกสาร
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-700 dark:text-gray-300">กรองตามสถานะ:</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">ทั้งหมด</option>
                  <option value="uploaded">อัปโหลดแล้ว</option>
                  <option value="processing">กำลังตรวจสอบ</option>
                  <option value="approved">อนุมัติแล้ว</option>
                  <option value="rejected">ถูกปฏิเสธ</option>
                </select>
              </div>
              <a
                href="/student/upload"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                อัปโหลดเอกสารใหม่
              </a>
            </div>
          </div>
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
                  ขนาดไฟล์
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
              {filteredDocuments.map((document) => (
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
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {documentTypeNames[document.type] || document.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {document.size} MB
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {formatDate(document.uploadedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[document.status]}`}>
                      {statusLabels[document.status]}
                    </span>
                    {document.comments && (
                      <div className="mt-1 text-xs text-red-600 dark:text-red-400 max-w-xs">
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
                      {document.status === "rejected" && (
                        <button
                          onClick={() => handleReupload(document)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="อัปโหลดใหม่"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                        </button>
                      )}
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
        {filteredDocuments.length === 0 && (
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">ไม่มีเอกสาร</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {filterStatus === "all" 
                ? "เริ่มต้นอัปโหลดเอกสารของคุณ"
                : `ไม่มีเอกสารที่มีสถานะ "${statusLabels[filterStatus]}"`
              }
            </p>
            <div className="mt-6">
              <a
                href="/student/upload"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                อัปโหลดเอกสาร
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
