import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminApi, subjectsApi, questionsApi, postsApi } from "../api";
import { createChatSocket, ChatEvents } from "../realtime/chat";
import {
  ChevronLeftIcon,
  PlusIcon,
  PaperAirplaneIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getAnonToken(userEmail) {
  const key = "anon_token";
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const rand =
    (typeof crypto !== "undefined" &&
      crypto.randomUUID &&
      crypto.randomUUID()) ||
    String(Math.random()).slice(2);
  const token = `${userEmail || "student"}-${rand}`.slice(0, 50);
  localStorage.setItem(key, token);
  return token;
}

export function SubjectsListPage({
  basePath,
  title = "Subjects",
  canManageSubjects = false,
}) {
  // Fallback: if we’re rendering under the admin dashboard basePath, allow subject management.
  // This makes the "New subject" button appear even if a caller forgets to pass canManageSubjects.
  const canManage = canManageSubjects || basePath === "/admin";
  const isAdminPage = basePath === "/admin";

  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(null); // subjectId or null
  const [professors, setProfessors] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);
  const [assignStatus, setAssignStatus] = useState("");
  const [form, setForm] = useState({
    subjectCode: "",
    name: "",
    professorId: "",
  });

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      const data = await subjectsApi.listSubjects();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load subjects");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const loadStudents = async () => {
    try {
      const list = await adminApi.listStudents();
      setStudents(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Failed to load students");
    }
  };

  useEffect(() => {
    if (isAdminPage) void loadStudents();
  }, [isAdminPage]);

  const loadProfessors = async () => {
    try {
      const list = await adminApi.listProfessors();
      setProfessors(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Failed to load professors");
    }
  };

  const openCreate = async () => {
    setError("");
    setIsCreating(true);
    setIsEditing(null);
    setForm({ subjectCode: "", name: "", professorId: "" });
    await loadProfessors();
  };

  const openEdit = async (subject) => {
    setError("");
    setIsEditing(subject.subjectId);
    setIsCreating(false);
    setForm({
      subjectCode: subject.subjectCode,
      name: subject.name,
      professorId: subject.professorId ? String(subject.professorId) : "",
    });
    await loadProfessors();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await subjectsApi.createSubject({
        subjectCode: form.subjectCode.trim(),
        name: form.name.trim(),
        professorId: Number(form.professorId),
      });
      setIsCreating(false);
      setForm({ subjectCode: "", name: "", professorId: "" });
      await load();
    } catch (err) {
      setError(err?.message || "Failed to create subject");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await subjectsApi.updateSubject(isEditing, {
        name: form.name.trim(),
        professorId: Number(form.professorId),
      });
      setIsEditing(null);
      setForm({ subjectCode: "", name: "", professorId: "" });
      await load();
    } catch (err) {
      setError(err?.message || "Failed to update subject");
    }
  };

  const handleDelete = async (subjectId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this subject? All questions in this subject will also be deleted."
      )
    ) {
      return;
    }
    setError("");
    try {
      await subjectsApi.deleteSubject(subjectId);
      await load();
    } catch (err) {
      setError(err?.message || "Failed to delete subject");
    }
  };

  const cancelForm = () => {
    setIsCreating(false);
    setIsEditing(null);
    setForm({ subjectCode: "", name: "", professorId: "" });
  };

  const handleBulkAssignment = async (mode) => {
    setError("");
    setAssignStatus("");

    const payload = {
      studentIds: selectedStudentIds.map((id) => Number(id)),
      subjectIds: selectedSubjectIds.map((id) => Number(id)),
    };

    if (payload.studentIds.length === 0 || payload.subjectIds.length === 0) {
      setError("Select at least 1 student and 1 subject.");
      return;
    }

    try {
      if (mode === "assign") {
        await adminApi.assignSubjectsToStudents(payload);
        setAssignStatus("Assigned successfully.");
      } else {
        await adminApi.unassignSubjectsFromStudents(payload);
        setAssignStatus("Unassigned successfully.");
      }
    } catch (e) {
      setError(e?.message || "Failed to update assignments");
    }
  };

  const noProfessors = canManage && professors.length === 0;

  return (
    <div className='px-4 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>{title}</h1>
          <p className='mt-2 text-sm text-gray-600'>
            Select a subject to view questions.
          </p>
        </div>
        {canManage ? (
          <button
            onClick={openCreate}
            className='inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
          >
            <PlusIcon className='h-5 w-5' />
            New subject
          </button>
        ) : null}
      </div>

      {error ? (
        <div className='mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      {/* Create Form */}
      {isCreating ? (
        <form
          onSubmit={handleCreate}
          className='mt-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm'
        >
          <h3 className='text-sm font-semibold text-gray-900 mb-3'>
            Create New Subject
          </h3>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Subject code
              </label>
              <input
                value={form.subjectCode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, subjectCode: e.target.value }))
                }
                className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                placeholder='CS101'
                maxLength={20}
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Name
              </label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                placeholder='Algorithms'
                maxLength={100}
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Professor
              </label>
              <select
                value={form.professorId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, professorId: e.target.value }))
                }
                className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                required
                disabled={noProfessors}
              >
                <option value=''>
                  {noProfessors ? "No professors found" : "Select professor…"}
                </option>
                {professors.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.email}
                  </option>
                ))}
              </select>
              {noProfessors ? (
                <p className='mt-2 text-xs text-gray-500'>
                  You need at least 1 professor account before you can create a
                  subject. Create one in{" "}
                  <Link
                    className='text-blue-600 hover:underline'
                    to='/admin/professors'
                  >
                    Admin → Professors
                  </Link>
                  .
                </p>
              ) : null}
            </div>
          </div>
          <div className='mt-4 flex gap-3'>
            <button
              type='submit'
              disabled={noProfessors}
              className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60'
            >
              Create
            </button>
            <button
              type='button'
              onClick={cancelForm}
              className='rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Edit Form */}
      {isEditing ? (
        <form
          onSubmit={handleUpdate}
          className='mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm'
        >
          <h3 className='text-sm font-semibold text-gray-900 mb-3'>
            Edit Subject
          </h3>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Subject code
              </label>
              <input
                value={form.subjectCode}
                disabled
                className='mt-1 block w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Name
              </label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                placeholder='Algorithms'
                maxLength={100}
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Professor
              </label>
              <select
                value={form.professorId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, professorId: e.target.value }))
                }
                className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                required
              >
                <option value=''>Select professor…</option>
                {professors.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.email}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className='mt-4 flex gap-3'>
            <button
              type='submit'
              className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
            >
              Save Changes
            </button>
            <button
              type='button'
              onClick={cancelForm}
              className='rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <div className='mt-8 text-sm text-gray-600'>Loading...</div>
      ) : (
        <>
          <div className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {subjects.map((s) => (
              <div
                key={s.subjectId}
                className='rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:border-blue-300 hover:ring-2 hover:ring-blue-100'
              >
                <Link to={`${basePath}/subjects/${s.subjectId}`}>
                  <div className='flex items-start justify-between gap-3'>
                    <div>
                      <p className='text-xs font-semibold text-blue-600'>
                        {s.subjectCode}
                      </p>
                      <p className='mt-1 text-lg font-semibold text-gray-900'>
                        {s.name}
                      </p>
                      <p className='mt-1 text-sm text-gray-500'>
                        Professor: {s.professorEmail ?? "—"}
                      </p>
                    </div>
                  </div>
                </Link>
                {canManage ? (
                  <div className='mt-3 flex items-center gap-2 border-t border-gray-100 pt-3'>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        openEdit(s);
                      }}
                      className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50'
                    >
                      <PencilIcon className='h-4 w-4' />
                      Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(s.subjectId);
                      }}
                      className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50'
                    >
                      <TrashIcon className='h-4 w-4' />
                      Delete
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
            {subjects.length === 0 ? (
              <div className='text-sm text-gray-600'>No subjects yet.</div>
            ) : null}
          </div>

          {isAdminPage ? (
            <div className='mt-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm'>
              <h3 className='text-sm font-semibold text-gray-900'>
                Assign subjects to students
              </h3>
              <p className='mt-1 text-sm text-gray-600'>
                Select multiple students and multiple subjects, then assign or
                unassign.
              </p>

              <div className='mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2'>
                <div>
                  <label className='block text-sm font-medium text-gray-700'>
                    Students
                  </label>
                  <select
                    multiple
                    value={selectedStudentIds}
                    onChange={(e) =>
                      setSelectedStudentIds(
                        Array.from(e.target.selectedOptions).map((o) => o.value)
                      )
                    }
                    className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                    size={8}
                  >
                    {students.map((u) => (
                      <option key={u.userId} value={String(u.userId)}>
                        {u.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700'>
                    Subjects
                  </label>
                  <select
                    multiple
                    value={selectedSubjectIds}
                    onChange={(e) =>
                      setSelectedSubjectIds(
                        Array.from(e.target.selectedOptions).map((o) => o.value)
                      )
                    }
                    className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                    size={8}
                  >
                    {subjects.map((s) => (
                      <option key={s.subjectId} value={String(s.subjectId)}>
                        {s.subjectCode} — {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className='mt-4 flex flex-wrap gap-3'>
                <button
                  type='button'
                  onClick={() => handleBulkAssignment("assign")}
                  className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
                >
                  Assign
                </button>
                <button
                  type='button'
                  onClick={() => handleBulkAssignment("unassign")}
                  className='rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
                >
                  Unassign
                </button>
                {assignStatus ? (
                  <span className='self-center text-sm text-green-700'>
                    {assignStatus}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export function SubjectQuestionsPage({
  basePath,
  canCreateQuestion,
  userEmail,
}) {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");

  const anonToken = useMemo(() => getAnonToken(userEmail), [userEmail]);

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      const data = await questionsApi.listQuestionsBySubject(subjectId);
      setQuestions(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load questions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      console.log("[Create Question] Attempting to create question:", {
        subjectId,
        title: title.trim(),
        anonymousToken: anonToken,
      });
      const result = await questionsApi.createQuestion(subjectId, {
        title: title.trim(),
        anonymousToken: anonToken,
      });
      console.log("[Create Question] Success:", result);
      setTitle("");
      setIsCreating(false);
      await load();
    } catch (e2) {
      console.error("[Create Question] Error:", {
        error: e2,
        message: e2?.message,
        status: e2?.status,
        data: e2?.data,
      });
      setError(e2?.message || "Failed to create question");
    }
  };

  return (
    <div className='px-4 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => navigate(`${basePath}`)}
            className='p-2 hover:bg-gray-100 rounded-full'
          >
            <ChevronLeftIcon className='h-6 w-6 text-gray-500' />
          </button>
          <div>
            <h1 className='text-xl font-bold text-gray-900'>Questions</h1>
            <p className='text-sm text-gray-600'>Subject ID: {subjectId}</p>
          </div>
        </div>
        {canCreateQuestion ? (
          <button
            onClick={() => setIsCreating((v) => !v)}
            className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
          >
            Ask a question
          </button>
        ) : null}
      </div>

      {isCreating ? (
        <form
          onSubmit={handleCreate}
          className='mt-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm'
        >
          <label className='block text-sm font-medium text-gray-700'>
            Question title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className='mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
            placeholder='Type your question...'
            maxLength={200}
          />
          <p className='mt-2 text-xs text-gray-500'>
            Anonymous token: <span className='font-mono'>{anonToken}</span>
          </p>
          <div className='mt-4 flex gap-3'>
            <button
              type='submit'
              className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
            >
              Submit
            </button>
            <button
              type='button'
              onClick={() => setIsCreating(false)}
              className='rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <div className='mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className='mt-8 text-sm text-gray-600'>Loading...</div>
      ) : (
        <div className='mt-8 space-y-3'>
          {questions.map((q) => (
            <Link
              key={q.questionId}
              to={`${basePath}/questions/${q.questionId}`}
              className='block rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-300 hover:ring-2 hover:ring-blue-100'
            >
              <div className='flex items-center justify-between gap-3'>
                <div>
                  <p className='text-sm font-semibold text-gray-900'>
                    {q.title}
                  </p>
                  <p className='mt-1 text-xs text-gray-500'>
                    Created: {String(q.createdAt)}
                  </p>
                </div>
                <span
                  className={classNames(
                    q.status === "OPEN"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-green-100 text-green-800",
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                  )}
                >
                  {q.status}
                </span>
              </div>
            </Link>
          ))}
          {questions.length === 0 ? (
            <div className='text-sm text-gray-600'>No questions yet.</div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function QuestionChatPage({ canPost, canResolve, userEmail }) {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [questionStatus, setQuestionStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const chatSocketRef = useRef(null);

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      const data = await postsApi.listPosts(questionId);
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load posts");
    } finally {
      setIsLoading(false);
    }
  };

  // WebSocket connection and message handling
  useEffect(() => {
    let unsubscribeMessage = null;
    let unsubscribeResolved = null;
    let pollInterval = null;
    let offOpen = null;
    let offClose = null;
    let offError = null;
    let offReconnecting = null;
    let offReconnectFailed = null;

    const setupWebSocket = async () => {
      try {
        console.log(
          "[QuestionChatPage] Setting up WebSocket for question:",
          questionId
        );
        const chatSocket = createChatSocket();
        chatSocketRef.current = chatSocket;
        const isCurrentSocket = () => chatSocketRef.current === chatSocket;

        // Flag to track if we've joined the room (to avoid duplicate joins)
        let hasJoinedRoom = false;

        const joinRoomIfOpen = () => {
          if (!hasJoinedRoom && chatSocket.state === "open") {
            console.log(
              "[QuestionChatPage] Socket is open, joining question room:",
              questionId
            );
            try {
              chatSocket.joinQuestion(questionId);
              hasJoinedRoom = true;
            } catch (err) {
              console.error("[QuestionChatPage] Error joining room:", err);
            }
          }
        };

        // Listen for connection status before connecting
        offOpen = chatSocket.on("open", () => {
          if (!isCurrentSocket()) return;
          console.log(
            "[QuestionChatPage] WebSocket opened event received, state:",
            chatSocket.state
          );
          setWsConnected(true);
          joinRoomIfOpen();
        });
        offClose = chatSocket.on("close", (ev) => {
          if (!isCurrentSocket()) return;
          console.log("[QuestionChatPage] WebSocket closed event:", {
            code: ev.code,
            reason: ev.reason,
            wasClean: ev.wasClean,
          });
          setWsConnected(false);
          hasJoinedRoom = false; // Reset so we rejoin on reconnect
        });
        offError = chatSocket.on("error", (err) => {
          if (!isCurrentSocket()) return;
          console.error("[QuestionChatPage] WebSocket error event:", err);
          setWsConnected(false);
        });
        offReconnecting = chatSocket.on("reconnecting", (data) => {
          if (!isCurrentSocket()) return;
          console.log("[QuestionChatPage] WebSocket reconnecting:", data);
        });
        offReconnectFailed = chatSocket.on("reconnect_failed", (err) => {
          if (!isCurrentSocket()) return;
          console.error("[QuestionChatPage] WebSocket reconnect failed:", err);
        });

        console.log("[QuestionChatPage] Attempting to connect WebSocket...");
        try {
          await chatSocket.connect();
          console.log(
            "[QuestionChatPage] WebSocket connect() promise resolved, state:",
            chatSocket.state
          );

          // Try to join immediately if already open, otherwise wait for open event
          joinRoomIfOpen();
        } catch (connectErr) {
          console.error(
            "[QuestionChatPage] WebSocket connect() failed:",
            connectErr
          );
          setWsConnected(false);
          // Don't throw: we can still fall back to REST polling below.
        }

        // Listen for new messages
        unsubscribeMessage = chatSocket.onMessageCreated((msg) => {
          if (msg && msg.questionId === Number(questionId)) {
            // Add new message to the list
            setPosts((prev) => {
              // Avoid duplicates
              if (prev.some((p) => p.postId === msg.postId)) return prev;
              return [...prev, msg];
            });
          }
        });

        // Listen for question resolved
        unsubscribeResolved = chatSocket.onQuestionResolved((data) => {
          if (!isCurrentSocket()) return;
          console.log("[QuestionChatPage] Question resolved event:", data);
          if (data && data.questionId === Number(questionId)) {
            setQuestionStatus("ANSWERED");
          }
        });
      } catch (err) {
        console.warn("WebSocket connection failed, falling back to REST:", err);
        setWsConnected(false);
        // Fallback: poll for new messages every 3 seconds
        pollInterval = setInterval(() => {
          void load();
        }, 3000);
      }
    };

    void setupWebSocket();

    // Initial load
    void load();

    return () => {
      if (unsubscribeMessage) unsubscribeMessage();
      if (unsubscribeResolved) unsubscribeResolved();
      if (offOpen) offOpen();
      if (offClose) offClose();
      if (offError) offError();
      if (offReconnecting) offReconnecting();
      if (offReconnectFailed) offReconnectFailed();
      const chatSocket = chatSocketRef.current;
      if (chatSocket) {
        // Only try to leave if WebSocket is connected
        if (chatSocket.state === "open") {
          try {
            chatSocket.leaveQuestion(questionId);
          } catch (err) {
            console.warn(
              "[QuestionChatPage] Error leaving question room:",
              err
            );
          }
        }
        chatSocket.disconnect();
        chatSocketRef.current = null;
      }
      if (pollInterval) clearInterval(pollInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setIsSending(true);
    setError("");
    const messageText = message.trim();
    setMessage("");

    try {
      // Try WebSocket first if connected, otherwise fall back to REST
      const chatSocket = chatSocketRef.current;
      if (wsConnected && chatSocket && chatSocket.state === "open") {
        const ok = chatSocket.sendMessage(questionId, messageText);
        if (ok) {
          // message will arrive via onMessageCreated broadcast
          setIsSending(false);
          return;
        }
        console.warn(
          "[QuestionChatPage] WS send returned false, falling back to REST"
        );
      }

      // Fallback to REST API
      await postsApi.createPost(questionId, { content: messageText });
      await load();
    } catch (e2) {
      setError(e2?.message || "Failed to send message");
      setMessage(messageText); // Restore message on error
    } finally {
      setIsSending(false);
    }
  };

  const handleResolve = async () => {
    setError("");
    try {
      // Try WebSocket first if connected
      const chatSocket = chatSocketRef.current;
      if (wsConnected && chatSocket && chatSocket.state === "open") {
        const ok = chatSocket.resolveQuestion(questionId);
        if (ok) {
          setQuestionStatus("ANSWERED");
          return;
        }
        console.warn(
          "[QuestionChatPage] WS resolve returned false, falling back to REST"
        );
      }

      // Fallback to REST API
      const updated = await questionsApi.markQuestionAnswered(questionId);
      setQuestionStatus(updated?.status ?? "ANSWERED");
    } catch (e) {
      setError(e?.message || "Failed to mark answered");
    }
  };

  return (
    <div className='flex flex-col h-[calc(100vh-160px)] px-4 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between gap-3 mb-6'>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => navigate(-1)}
            className='p-2 hover:bg-gray-100 rounded-full'
          >
            <ChevronLeftIcon className='h-6 w-6 text-gray-500' />
          </button>
          <div>
            <h1 className='text-lg font-bold text-gray-900'>
              Question #{questionId}
            </h1>
            <p className='text-sm text-gray-500'>
              Chat (posts). {questionStatus ? `Status: ${questionStatus}` : ""}
              {wsConnected ? (
                <span className='ml-2 text-green-600'>● Live</span>
              ) : (
                <span className='ml-2 text-gray-400'>○ Polling</span>
              )}
            </p>
          </div>
        </div>
        {canResolve ? (
          <button
            onClick={handleResolve}
            className='rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 ring-1 ring-inset ring-green-600/20 hover:bg-green-100'
          >
            Mark answered
          </button>
        ) : null}
      </div>

      {error ? (
        <div className='mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      <div className='flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-2xl mb-4'>
        {isLoading ? (
          <div className='text-sm text-gray-600'>Loading...</div>
        ) : (
          posts.map((p) => {
            const isMine =
              userEmail && p.authorEmail && p.authorEmail === userEmail;
            return (
              <div
                key={p.postId}
                className={classNames(
                  isMine ? "justify-end" : "justify-start",
                  "flex"
                )}
              >
                <div
                  className={classNames(
                    isMine
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white text-gray-900 rounded-bl-none shadow-sm",
                    "max-w-[80%] rounded-2xl px-4 py-2"
                  )}
                >
                  <p className='text-xs font-semibold mb-1 opacity-70'>
                    {p.authorEmail ?? "Unknown"}
                  </p>
                  <p className='text-sm'>{p.content}</p>
                  <p
                    className={classNames(
                      isMine ? "text-blue-100" : "text-gray-400",
                      "text-[10px] mt-1 text-right"
                    )}
                  >
                    {String(p.createdAt ?? "")}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {canPost ? (
        <form onSubmit={handleSend} className='flex gap-4'>
          <input
            type='text'
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder='Type your message...'
            disabled={isSending}
            className='flex-1 rounded-full border border-gray-300 px-6 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-sm disabled:opacity-60'
          />
          <button
            type='submit'
            disabled={isSending}
            className='inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-500 active:scale-95 disabled:opacity-60'
          >
            <PaperAirplaneIcon className='h-5 w-5' />
          </button>
        </form>
      ) : (
        <div className='text-xs text-gray-500'>
          Posting is disabled for your role.
        </div>
      )}
    </div>
  );
}