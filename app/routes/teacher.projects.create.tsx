import { useState, useEffect } from "react";
import type { Route } from "./+types/teacher.projects.create";
import { createProject, inviteStudentToProject } from "../utils/projects";
import type { Project } from "../utils/projects";
import { getCurrentUser } from "../utils/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "สร้างโครงการใหม่ - อาจารย์" },
    { name: "description", content: "สร้างโครงการฝึกงานใหม่และเชิญนิสิต" },
  ];
}

const documentTypes = [
  { id: "application", name: "ใบสมัครฝึกงาน", required: true },
  { id: "transcript", name: "เอกสารรับรองผลการเรียน", required: true },
  { id: "cover_letter", name: "จดหมายแนะนำตัว", required: true },
  { id: "health_certificate", name: "ใบรับรองสุขภาพ", required: true },
  { id: "passport", name: "หนังสือเดินทาง", required: true },
  { id: "cv", name: "เรซูเม่", required: false },
  { id: "portfolio", name: "ผลงาน", required: false }
];

export default function CreateProject() {
  const [user, setUser] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Project form data
  const [projectData, setProjectData] = useState({
    name: "",
    description: "",
    deadline: "",
    documentTypes: [] as string[]
  });

  // Student invitation data
  const [invitationData, setInvitationData] = useState({
    emails: "",
    message: ""
  });

  useEffect(() => {
    const userData = getCurrentUser();
    if (userData) {
      setUser(userData);
    }
  }, []);

  const handleNextStep = () => {
    if (currentStep === 1 && (!projectData.name || !projectData.description)) {
      alert("กรุณากรอกชื่อโครงการและคำอธิบาย");
      return;
    }
    if (currentStep === 2 && projectData.documentTypes.length === 0) {
      alert("กรุณาเลือกเอกสารที่ต้องการอย่างน้อย 1 ประเภท");
      return;
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleDocumentTypeChange = (docType: string, checked: boolean) => {
    setProjectData(prev => ({
      ...prev,
      documentTypes: checked 
        ? [...prev.documentTypes, docType]
        : prev.documentTypes.filter(type => type !== docType)
    }));
  };

  const handleCreateProject = async () => {
    if (!user) return;

    setIsLoading(true);
    
    try {
      // Create project
      const newProject = createProject({
        name: projectData.name,
        description: projectData.description,
        teacherId: user.id,
        teacherName: user.name,
        status: "active",
        documentTypes: projectData.documentTypes,
        deadline: projectData.deadline || undefined
      });

      // Send invitations if emails provided
      if (invitationData.emails.trim()) {
        const emailList = invitationData.emails
          .split('\n')
          .map(email => email.trim())
          .filter(email => email);

        for (const email of emailList) {
          inviteStudentToProject(newProject.id, email, user.id, user.name);
        }
      }

      setSuccessMessage(`สร้างโครงการ "${projectData.name}" เรียบร้อยแล้ว! ${invitationData.emails.trim() ? 'และส่งการเชิญให้นิสิตแล้ว' : ''}`);
      
      // Reset form after 3 seconds and redirect
      setTimeout(() => {
        window.location.href = "/teacher/projects";
      }, 3000);

    } catch (error) {
      alert("เกิดข้อผิดพลาดในการสร้างโครงการ");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (successMessage) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 mb-4">
            <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            สร้างโครงการเรียบร้อยแล้ว!
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
            {successMessage}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            กำลังนำคุณไปยังหน้าการจัดการโครงการ...
          </p>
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
          สร้างโครงการใหม่
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          สร้างโครงการฝึกงานและเชิญนิสิตเข้าร่วม
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-8">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                currentStep >= step
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              }`}>
                {step}
              </div>
              <span className={`ml-2 text-sm font-medium ${
                currentStep >= step
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}>
                {step === 1 ? "ข้อมูลโครงการ" : step === 2 ? "เอกสารที่ต้องการ" : "เชิญนิสิต"}
              </span>
              {step < 3 && (
                <div className={`ml-4 w-16 h-0.5 ${
                  currentStep > step
                    ? "bg-blue-600"
                    : "bg-gray-300 dark:bg-gray-600"
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        {/* Step 1: Project Information */}
        {currentStep === 1 && (
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              ข้อมูลโครงการ
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ชื่อโครงการ *
                </label>
                <input
                  type="text"
                  required
                  value={projectData.name}
                  onChange={(e) => setProjectData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="เช่น โครงการฝึกงานที่ประเทศญี่ปุ่น 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  คำอธิบายโครงการ *
                </label>
                <textarea
                  required
                  rows={4}
                  value={projectData.description}
                  onChange={(e) => setProjectData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="อธิบายรายละเอียดของโครงการ เช่น ประเทศปลายทาง ระยะเวลา เงื่อนไขการเข้าร่วม..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  วันที่หมดเขตส่งเอกสาร
                </label>
                <input
                  type="datetime-local"
                  value={projectData.deadline}
                  onChange={(e) => setProjectData(prev => ({ ...prev, deadline: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  หากไม่ระบุ จะไม่มีวันที่หมดเขต
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Document Types */}
        {currentStep === 2 && (
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              เอกสารที่ต้องการจากนิสิต
            </h2>
            
            <div className="space-y-4">
              {documentTypes.map((docType) => (
                <div key={docType.id} className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      type="checkbox"
                      id={docType.id}
                      checked={projectData.documentTypes.includes(docType.id)}
                      onChange={(e) => handleDocumentTypeChange(docType.id, e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor={docType.id} className="font-medium text-gray-900 dark:text-white cursor-pointer">
                      {docType.name}
                      {docType.required && (
                        <span className="ml-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full">
                          จำเป็น
                        </span>
                      )}
                    </label>
                    <p className="text-gray-500 dark:text-gray-400">
                      {docType.required ? "เอกสารที่จำเป็นสำหรับการฝึกงาน" : "เอกสารเพิ่มเติม (ไม่บังคับ)"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    เอกสารที่เลือกแล้ว: {projectData.documentTypes.length} ประเภท
                  </h3>
                  <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                    นิสิตจะต้องอัปโหลดเอกสารตามประเภทที่คุณเลือก
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Invite Students */}
        {currentStep === 3 && (
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              เชิญนิสิตเข้าร่วมโครงการ
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  อีเมลนิสิต
                </label>
                <textarea
                  rows={6}
                  value={invitationData.emails}
                  onChange={(e) => setInvitationData(prev => ({ ...prev, emails: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="กรอกอีเมลนิสิตแต่ละบรรทัด&#10;เช่น:&#10;student1@student.ku.ac.th&#10;student2@student.ku.ac.th&#10;student3@student.ku.ac.th"
                />
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  กรอกอีเมลนิสิตแต่ละบรรทัด หรือเว้นว่างไว้เพื่อเชิญทีหลัง
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ข้อความเพิ่มเติม (ไม่บังคับ)
                </label>
                <textarea
                  rows={3}
                  value={invitationData.message}
                  onChange={(e) => setInvitationData(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="ข้อความที่จะส่งไปพร้อมการเชิญ..."
                />
              </div>
            </div>

            {/* Project Summary */}
            <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                สรุปโครงการที่จะสร้าง
              </h3>
              <div className="space-y-2 text-sm">
                <p><strong>ชื่อโครงการ:</strong> {projectData.name}</p>
                <p><strong>คำอธิบาย:</strong> {projectData.description}</p>
                {projectData.deadline && (
                  <p><strong>วันที่หมดเขต:</strong> {formatDate(projectData.deadline)}</p>
                )}
                <p><strong>เอกสารที่ต้องการ:</strong> {projectData.documentTypes.length} ประเภท</p>
                <p><strong>นิสิตที่จะเชิญ:</strong> {invitationData.emails.trim() ? invitationData.emails.split('\n').filter(email => email.trim()).length : 0} คน</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between">
          <button
            onClick={handlePrevStep}
            disabled={currentStep === 1}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ย้อนกลับ
          </button>

          <div className="flex space-x-3">
            {currentStep < 3 ? (
              <button
                onClick={handleNextStep}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                ถัดไป
              </button>
            ) : (
              <button
                onClick={handleCreateProject}
                disabled={isLoading}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "กำลังสร้าง..." : "สร้างโครงการ"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


