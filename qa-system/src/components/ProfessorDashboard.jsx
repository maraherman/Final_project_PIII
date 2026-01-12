import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  TransitionChild,
} from "@headlessui/react";
import {
  Bars3Icon,
  HomeIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import {
  SubjectsListPage,
  SubjectQuestionsPage,
  QuestionChatPage,
} from "./QaApiPages";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

const navigationItems = [
  { name: "Subjects", href: "/professor", icon: HomeIcon },
  { name: "Questions", href: "/professor/subjects", icon: ChatBubbleLeftRightIcon },
];

export default function ProfessorDashboard({ onLogout, userEmail }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <div className="min-h-screen bg-white">
        <Dialog
          open={sidebarOpen}
          onClose={setSidebarOpen}
          className="relative z-50 lg:hidden"
        >
          <DialogBackdrop
            transition
            className="fixed inset-0 bg-gray-900/80 transition-opacity duration-300 ease-linear data-closed:opacity-0"
          />
          <div className="fixed inset-0 flex">
            <DialogPanel
              transition
              className="relative mr-16 flex w-full max-w-xs flex-1 transform transition duration-300 ease-in-out data-closed:-translate-x-full"
            >
              <TransitionChild>
                <div className="absolute top-0 left-full flex w-16 justify-center pt-5 duration-300 ease-in-out data-closed:opacity-0">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="-m-2.5 p-2.5"
                  >
                    <span className="sr-only">Close sidebar</span>
                    <XMarkIcon aria-hidden="true" className="size-6 text-white" />
                  </button>
                </div>
              </TransitionChild>

              <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-2">
                <div className="flex h-16 shrink-0 items-center">
                  <span className="text-xl font-bold text-gray-900">
                    Q&A System
                  </span>
                </div>
                <nav className="flex flex-1 flex-col">
                  <ul className="flex flex-1 flex-col gap-y-7">
                    {navigationItems.map((item) => (
                      <li key={item.name}>
                        <Link
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={classNames(
                            location.pathname === item.href
                              ? "bg-blue-50 text-blue-600"
                              : "text-gray-700 hover:bg-blue-50",
                            "group flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold"
                          )}
                        >
                          <item.icon className="size-6 shrink-0" />
                          {item.name}
                        </Link>
                      </li>
                    ))}
                    <li className="mt-auto -mx-6">
                      <button
                        onClick={onLogout}
                        className="flex w-full items-center gap-x-4 px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-blue-50"
                      >
                        <div className="flex size-8 items-center justify-center rounded-full bg-blue-600 text-white">
                          {userEmail?.charAt(0).toUpperCase() || "P"}
                        </div>
                        <span>Logout</span>
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </DialogPanel>
          </div>
        </Dialog>

        {/* Desktop sidebar */}
        <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
          <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6">
            <div className="flex h-16 shrink-0 items-center">
              <span className="text-xl font-bold text-gray-900">Q&A System</span>
            </div>
            <nav className="flex flex-1 flex-col">
              <ul className="flex flex-1 flex-col gap-y-7">
                {navigationItems.map((item) => (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={classNames(
                        location.pathname === item.href
                          ? "bg-blue-50 text-blue-600"
                          : "text-gray-700 hover:bg-blue-50",
                        "group flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold"
                      )}
                    >
                      <item.icon className="size-6 shrink-0" />
                      {item.name}
                    </Link>
                  </li>
                ))}
                <li className="mt-auto -mx-6">
                  <button
                    onClick={onLogout}
                    className="flex w-full items-center gap-x-4 px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-blue-50"
                  >
                    <div className="flex size-8 items-center justify-center rounded-full bg-blue-600 text-white">
                      {userEmail?.charAt(0).toUpperCase() || "P"}
                    </div>
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* Mobile header */}
        <div className="sticky top-0 z-40 flex items-center gap-x-6 bg-white px-4 py-4 shadow-sm lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="-m-2.5 p-2.5 text-gray-700"
          >
            <Bars3Icon className="size-6" />
          </button>
          <div className="flex-1 text-sm font-semibold text-gray-900">
            Professor
          </div>
          <button onClick={onLogout}>
            <div className="flex size-8 items-center justify-center rounded-full bg-blue-600 text-white">
              {userEmail?.charAt(0).toUpperCase() || "P"}
            </div>
          </button>
        </div>

        <main className="py-10 lg:pl-72">
          <Routes>
            <Route
              index
              element={<SubjectsListPage basePath="/professor" title="Subjects" />}
            />
            <Route
              path="subjects"
              element={<SubjectsListPage basePath="/professor" title="Subjects" />}
            />
            <Route
              path="subjects/:subjectId"
              element={
                <SubjectQuestionsPage
                  basePath="/professor"
                  canCreateQuestion={false}
                  userEmail={userEmail}
                />
              }
            />
            <Route
              path="questions/:questionId"
              element={
                <QuestionChatPage
                  basePath="/professor"
                  canPost={true}
                  canResolve={true}
                  userEmail={userEmail}
                />
              }
            />
            <Route path="*" element={<Navigate to="/professor" />} />
          </Routes>
        </main>
      </div>
    </>
  );
}

