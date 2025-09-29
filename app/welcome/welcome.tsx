import logoDark from "./logo-dark.svg";
import logoLight from "./logo-light.svg";

export function Welcome() {
  return (
    <main className="flex items-center justify-center pt-16 pb-4 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex-1 flex flex-col items-center gap-16 min-h-0">
        <header className="flex flex-col items-center gap-9">
          <div className="w-[300px] max-w-[100vw] p-4">
            <img
              src={logoLight}
              alt="โลโก้ระบบจัดการเอกสารฝึกงานต่างประเทศ"
              className="block w-full dark:hidden"
            />
            <img
              src={logoDark}
              alt="โลโก้ระบบจัดการเอกสารฝึกงานต่างประเทศ (dark)"
              className="hidden w-full dark:block"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white text-center">
            ระบบจัดการเอกสารฝึกงานต่างประเทศ
          </h1>
        </header>
        <div className="w-full max-w-xs space-y-6 px-4">
          <a
            href="/login"
            className="block w-full text-center px-6 py-3 rounded-md bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition-colors"
          >
            เข้าสู่ระบบ
          </a>
          <a
            href="/home"
            className="block w-full text-center px-6 py-3 rounded-md border border-blue-600 text-blue-600 font-semibold text-lg hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors"
          >
            ข้อมูลเกี่ยวกับระบบ
          </a>
        </div>
      </div>
    </main>
  );
}

export default Welcome;
