import type { Route } from "./+types/home";
import { getCurrentUser, isAuthenticated } from "../utils/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "เกี่ยวกับระบบ - ระบบจัดการเอกสารฝึกงานต่างประเทศ" },
    { name: "description", content: "ข้อมูลเกี่ยวกับระบบจัดการเอกสารฝึกงานต่างประเทศ" },
  ];
}

export default function Home() {
  const user = getCurrentUser();
  const authenticated = isAuthenticated();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          เกี่ยวกับระบบจัดการเอกสารฝึกงานต่างประเทศ
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
          ระบบนี้ช่วยให้นิสิตและอาจารย์สามารถจัดการเอกสารที่เกี่ยวข้องกับการฝึกงานต่างประเทศได้อย่างสะดวกและปลอดภัย
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <a
            href="/"
            className="inline-flex items-center px-6 py-3 border border-blue-600 text-blue-600 rounded-md font-medium hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors"
          >
            กลับหน้าต้อนรับ
          </a>
          {!authenticated && (
            <a
              href="/login"
              className="inline-flex items-center px-6 py-3 border border-transparent text-white bg-blue-600 rounded-md font-medium hover:bg-blue-700 transition-colors"
            >
              เข้าสู่ระบบ
            </a>
          )}
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">ฟีเจอร์หลัก</h2>
        <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
          <li>นิสิตสามารถอัปโหลดและจัดการเอกสารฝึกงานได้</li>
          <li>อาจารย์สามารถตรวจสอบและอนุมัติเอกสาร</li>
          <li>ระบบแจ้งเตือนสถานะเอกสาร</li>
          <li>รองรับการใช้งานทั้งนิสิตและอาจารย์</li>
        </ul>
      </div>
    </div>
  );
}
