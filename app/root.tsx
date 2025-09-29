import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { getCurrentUser, isAuthenticated, logout } from "./utils/auth";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const user = getCurrentUser();
  const authenticated = isAuthenticated();

  return (
    <html lang="th">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-gray-50 dark:bg-gray-900">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <a href="/" className="text-xl font-bold text-gray-900 dark:text-white">
                    ระบบจัดการเอกสารฝึกงานต่างประเทศ
                  </a>
                </div>
                {authenticated && (
                  <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                    {user?.role === "teacher" ? (
                      <>
                        <a
                          href="/teacher/dashboard"
                          className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                        >
                          Dashboard
                        </a>
                        <a
                          href="/teacher/projects"
                          className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                        >
                          จัดการโครงการ
                        </a>
                      </>
                    ) : (
                      <>
                        <a
                          href="/student/dashboard"
                          className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                        >
                          Dashboard นิสิต
                        </a>
                        <a
                          href="/student/upload"
                          className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                        >
                          อัปโหลดเอกสาร
                        </a>
                        <a
                          href="/student/documents"
                          className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                        >
                          จัดการเอกสาร
                        </a>
                      </>
                    )}
                  </div>
                )}
                <a
                  href="/home"
                  className="ml-6 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm"
                >
                  เกี่ยวกับระบบ
                </a>
              </div>

              <div className="flex items-center space-x-4">
                {authenticated ? (
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      สวัสดี {user?.name}
                    </span>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full">
                      {user?.role === "teacher" ? "อาจารย์" : "นิสิต"}
                    </span>
                    <button
                      onClick={logout}
                      className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      ออกจากระบบ
                    </button>
                  </div>
                ) : (
                  <a
                    href="/login"
                    className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    เข้าสู่ระบบ
                  </a>
                )}
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-screen">
          {children}
        </main>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
