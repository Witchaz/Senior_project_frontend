import { useState, useEffect } from "react";
import type { Route } from "./+types/student.upload";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "อัปโหลดเอกสาร - นิสิต" },
    { name: "description", content: "อัปโหลดเอกสารที่จำเป็นสำหรับการฝึกงานต่างประเทศ" },
  ];
}

interface DocumentType {
  id: string;
  name: string;
  required: boolean;
  description: string;
}

const documentTypes: DocumentType[] = [
  {
    id: "application",
    name: "ใบสมัครฝึกงาน",
    required: true,
    description: "ใบสมัครฝึกงานที่กรอกข้อมูลครบถ้วน"
  },
  {
    id: "transcript",
    name: "เอกสารรับรองผลการเรียน",
    required: true,
    description: "เอกสารรับรองผลการเรียนหรือทรานสคริปต์"
  },
  {
    id: "cover_letter",
    name: "จดหมายแนะนำตัว",
    required: true,
    description: "จดหมายแนะนำตัวเป็นภาษาอังกฤษ"
  },
  {
    id: "health_certificate",
    name: "ใบรับรองสุขภาพ",
    required: true,
    description: "ใบรับรองสุขภาพจากโรงพยาบาล"
  },
  {
    id: "passport",
    name: "หนังสือเดินทาง",
    required: true,
    description: "สำเนาหนังสือเดินทางที่มีอายุใช้งานเหลืออย่างน้อย 6 เดือน"
  },
  {
    id: "cv",
    name: "เรซูเม่",
    required: false,
    description: "เรซูเม่หรือประวัติส่วนตัวเป็นภาษาอังกฤษ"
  },
  {
    id: "portfolio",
    name: "ผลงาน",
    required: false,
    description: "ผลงานหรือ portfolio ที่เกี่ยวข้องกับสาขาที่จะไปฝึกงาน"
  }
];

export default function StudentUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File>>({});
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleFileUpload = (documentType: string, file: File) => {
    setUploadedFiles(prev => ({
      ...prev,
      [documentType]: file
    }));
  };

  const handleDragOver = (e: React.DragEvent, documentType: string) => {
    e.preventDefault();
    setDragOver(documentType);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(null);
  };

  const handleDrop = (e: React.DragEvent, documentType: string) => {
    e.preventDefault();
    setDragOver(null);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(documentType, files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(documentType, files[0]);
    }
  };

  const removeFile = (documentType: string) => {
    setUploadedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[documentType];
      return newFiles;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check required documents
    const requiredDocs = documentTypes.filter(doc => doc.required);
    const missingDocs = requiredDocs.filter(doc => !uploadedFiles[doc.id]);
    
    if (missingDocs.length > 0) {
      alert(`กรุณาอัปโหลดเอกสารจำเป็น: ${missingDocs.map(doc => doc.name).join(", ")}`);
      return;
    }

    // TODO: Implement file upload logic
    console.log("Uploading files:", uploadedFiles);
    alert("เอกสารถูกอัปโหลดเรียบร้อยแล้ว! อาจารย์จะตรวจสอบและแจ้งผลให้ทราบ");
    
    // Redirect to documents page
    window.location.href = "/student/documents";
  };

  const requiredDocs = documentTypes.filter(doc => doc.required);
  const uploadedRequiredDocs = requiredDocs.filter(doc => uploadedFiles[doc.id]).length;
  const completionPercentage = Math.round((uploadedRequiredDocs / requiredDocs.length) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          อัปโหลดเอกสาร
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
          สวัสดี {user?.name || "นิสิต"} รหัสนิสิต {user?.studentId || "63070001"}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          อัปโหลดเอกสารที่จำเป็นสำหรับการยื่นเพื่อไปฝึกงานต่างประเทศ
        </p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          ความคืบหน้าการอัปโหลดเอกสาร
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
          เอกสารจำเป็นที่อัปโหลดแล้ว: {uploadedRequiredDocs}/{requiredDocs.length} ฉบับ
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {documentTypes.map((docType) => (
          <div
            key={docType.id}
            className={`bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed p-6 transition-colors ${
              dragOver === docType.id
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-300 dark:border-gray-600"
            }`}
            onDragOver={(e) => handleDragOver(e, docType.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, docType.id)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {docType.name}
                  </h3>
                  {docType.required && (
                    <span className="ml-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full">
                      จำเป็น
                    </span>
                  )}
                  {!docType.required && (
                    <span className="ml-2 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-full">
                      ไม่จำเป็น
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {docType.description}
                </p>
              </div>
            </div>

            {uploadedFiles[docType.id] ? (
              <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">
                      {uploadedFiles[docType.id].name}
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400">
                      {(uploadedFiles[docType.id].size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(docType.id)}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="text-center">
                <input
                  type="file"
                  id={`file-${docType.id}`}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileInput(e, docType.id)}
                />
                <label
                  htmlFor={`file-${docType.id}`}
                  className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  เลือกไฟล์
                </label>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  หรือลากไฟล์มาวางที่นี่ (PDF, DOC, DOCX, JPG, PNG)
                </p>
              </div>
            )}
          </div>
        ))}

        <div className="flex justify-end space-x-4 pt-6">
          <a
            href="/student/dashboard"
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            ยกเลิก
          </a>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            อัปโหลดเอกสาร
          </button>
        </div>
      </form>
    </div>
  );
}
