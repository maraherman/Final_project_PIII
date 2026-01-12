import { useState, useEffect } from "react";
import { adminApi, subjectsApi } from "../api";
import { PlusIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  TransitionChild,
} from "@headlessui/react";

export function ProfessorsListPage() {
  const [professors, setProfessors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "PROFESSOR",
  });

  useEffect(() => {
    loadProfessors();
  }, []);

  const loadProfessors = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await adminApi.listProfessors();
      setProfessors(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Failed to load professors");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const created = await adminApi.createProfessor({
        email: formData.email,
        password: formData.password,
        role: "PROFESSOR",
      });

      const professorId = created?.userId ?? null;
      if (professorId && selectedSubjectIds.length > 0) {
        await Promise.all(
          selectedSubjectIds.map((subjectId) =>
            subjectsApi.updateSubject(subjectId, { professorId })
          )
        );
      }

      setIsCreating(false);
      setFormData({ email: "", password: "", role: "PROFESSOR" });
      setSelectedSubjectIds([]);
      loadProfessors();
    } catch (err) {
      setError(err?.message || "Failed to create professor");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {};
      if (formData.role && formData.role !== isEditing.role) {
        payload.role = formData.role;
      }
      if (formData.password && formData.password.trim()) {
        payload.password = formData.password;
      }
      if (Object.keys(payload).length > 0) {
        await adminApi.updateProfessor(isEditing.userId, payload);
      }

      // Optional: assign selected subjects to this professor (reassigns from previous professor)
      if (selectedSubjectIds.length > 0) {
        await Promise.all(
          selectedSubjectIds.map((subjectId) =>
            subjectsApi.updateSubject(subjectId, {
              professorId: isEditing.userId,
            })
          )
        );
      }

      setIsEditing(null);
      setFormData({ email: "", password: "", role: "PROFESSOR" });
      setSelectedSubjectIds([]);
      loadProfessors();
    } catch (err) {
      setError(err?.message || "Failed to update professor");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this professor?")) return;
    setError("");
    try {
      await adminApi.deleteProfessor(id);
      loadProfessors();
    } catch (err) {
      setError(err?.message || "Failed to delete professor");
    }
  };

  const loadSubjects = async () => {
    try {
      const data = await subjectsApi.listSubjects();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Failed to load subjects");
    }
  };

  const startEdit = async (prof) => {
    setIsEditing(prof);
    setFormData({ email: prof.email, password: "", role: prof.role });
    setSelectedSubjectIds([]);
    await loadSubjects();
  };

  const startCreate = async () => {
    setIsCreating(true);
    setSelectedSubjectIds([]);
    await loadSubjects();
  };

  const toggleSubject = (subjectId) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  return (
    <div className='px-4 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-bold text-gray-900'>Professors</h1>
        <button
          onClick={startCreate}
          className='inline-flex items-center gap-x-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
        >
          <PlusIcon className='h-5 w-5' />
          Add Professor
        </button>
      </div>

      {error ? (
        <div className='mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className='text-sm text-gray-600'>Loading...</div>
      ) : (
        <div className='mt-8 overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
          <table className='min-w-full divide-y divide-gray-300'>
            <thead className='bg-gray-50'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Email
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Role
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Created
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 bg-white'>
              {professors.map((prof) => (
                <tr key={prof.userId}>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-900'>
                    {prof.email}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-500'>
                    {prof.role}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-500'>
                    {prof.createdAt
                      ? new Date(prof.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-right text-sm font-medium'>
                    <div className='flex items-center justify-end gap-2'>
                      <button
                        onClick={() => startEdit(prof)}
                        className='text-blue-600 hover:text-blue-900'
                      >
                        <PencilIcon className='h-5 w-5' />
                      </button>
                      <button
                        onClick={() => handleDelete(prof.userId)}
                        className='text-red-600 hover:text-red-900'
                      >
                        <TrashIcon className='h-5 w-5' />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {professors.length === 0 ? (
            <div className='px-6 py-4 text-sm text-gray-600 text-center'>
              No professors yet.
            </div>
          ) : null}
        </div>
      )}

      {/* Create Modal */}
      <Dialog
        open={isCreating}
        onClose={() => setIsCreating(false)}
        className='relative z-50'
      >
        <DialogBackdrop className='fixed inset-0 bg-gray-900/80' />
        <div className='fixed inset-0 flex items-center justify-center p-4'>
          <DialogPanel className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h2 className='text-lg font-semibold text-gray-900 mb-4'>
              Add Professor
            </h2>
            <form onSubmit={handleCreate} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  placeholder='name.lastname@e-uvt.ro'
                  required
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Password
                </label>
                <input
                  type='password'
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Assign subjects (optional)
                </label>
                <div className='mt-2 max-h-40 overflow-auto rounded-lg border border-gray-200 p-2'>
                  {subjects.length === 0 ? (
                    <div className='text-xs text-gray-500'>
                      No subjects found. Create a subject first in Admin →
                      Subjects.
                    </div>
                  ) : (
                    subjects.map((s) => (
                      <label
                        key={s.subjectId}
                        className='flex items-center gap-2 py-1 text-sm'
                      >
                        <input
                          type='checkbox'
                          checked={selectedSubjectIds.includes(s.subjectId)}
                          onChange={() => toggleSubject(s.subjectId)}
                        />
                        <span className='text-gray-900'>
                          {s.subjectCode} — {s.name}
                        </span>
                      </label>
                    ))
                  )}
                </div>
                <p className='mt-2 text-xs text-gray-500'>
                  Selecting subjects will set their professor to this new
                  account.
                </p>
              </div>
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
                >
                  Create
                </button>
                <button
                  type='button'
                  onClick={() => setIsCreating(false)}
                  className='flex-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
                >
                  Cancel
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={isEditing !== null}
        onClose={() => {
          setIsEditing(null);
          setSelectedSubjectIds([]);
        }}
        className='relative z-50'
      >
        <DialogBackdrop className='fixed inset-0 bg-gray-900/80' />
        <div className='fixed inset-0 flex items-center justify-center p-4'>
          <DialogPanel className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h2 className='text-lg font-semibold text-gray-900 mb-4'>
              Edit Professor
            </h2>
            <form onSubmit={handleUpdate} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  disabled
                  className='mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                >
                  <option value='PROFESSOR'>PROFESSOR</option>
                  <option value='ADMIN'>ADMIN</option>
                  <option value='STUDENT'>STUDENT</option>
                </select>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  New Password (leave blank to keep current)
                </label>
                <input
                  type='password'
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  minLength={8}
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Assign subjects to this professor (optional)
                </label>
                <div className='mt-2 max-h-40 overflow-auto rounded-lg border border-gray-200 p-2'>
                  {subjects.length === 0 ? (
                    <div className='text-xs text-gray-500'>
                      No subjects found. Create a subject first in Admin →
                      Subjects.
                    </div>
                  ) : (
                    subjects.map((s) => (
                      <label
                        key={s.subjectId}
                        className='flex items-center gap-2 py-1 text-sm'
                      >
                        <input
                          type='checkbox'
                          checked={selectedSubjectIds.includes(s.subjectId)}
                          onChange={() => toggleSubject(s.subjectId)}
                        />
                        <span className='text-gray-900'>
                          {s.subjectCode} — {s.name}
                        </span>
                      </label>
                    ))
                  )}
                </div>
                <p className='mt-2 text-xs text-gray-500'>
                  This will reassign the selected subjects to this professor.
                </p>
              </div>
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
                >
                  Update
                </button>
                <button
                  type='button'
                  onClick={() => setIsEditing(null)}
                  className='flex-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
                >
                  Cancel
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}

export function StudentsListPage() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "STUDENT",
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await adminApi.listStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Failed to load students");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await adminApi.createStudent({
        email: formData.email,
        password: formData.password,
        role: "STUDENT",
      });
      setIsCreating(false);
      setFormData({ email: "", password: "", role: "STUDENT" });
      loadStudents();
    } catch (err) {
      setError(err?.message || "Failed to create student");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {};
      if (formData.role && formData.role !== isEditing.role) {
        payload.role = formData.role;
      }
      if (formData.password && formData.password.trim()) {
        payload.password = formData.password;
      }
      if (Object.keys(payload).length > 0) {
        await adminApi.updateStudent(isEditing.userId, payload);
      }
      setIsEditing(null);
      setFormData({ email: "", password: "", role: "STUDENT" });
      loadStudents();
    } catch (err) {
      setError(err?.message || "Failed to update student");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    setError("");
    try {
      await adminApi.deleteStudent(id);
      loadStudents();
    } catch (err) {
      setError(err?.message || "Failed to delete student");
    }
  };

  const startEdit = (student) => {
    setIsEditing(student);
    setFormData({ email: student.email, password: "", role: student.role });
  };

  return (
    <div className='px-4 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-2xl font-bold text-gray-900'>Students</h1>
        <button
          onClick={() => setIsCreating(true)}
          className='inline-flex items-center gap-x-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
        >
          <PlusIcon className='h-5 w-5' />
          Add Student
        </button>
      </div>

      {error ? (
        <div className='mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className='text-sm text-gray-600'>Loading...</div>
      ) : (
        <div className='mt-8 overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
          <table className='min-w-full divide-y divide-gray-300'>
            <thead className='bg-gray-50'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Email
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Role
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Created
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 bg-white'>
              {students.map((student) => (
                <tr key={student.userId}>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-900'>
                    {student.email}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-500'>
                    {student.role}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-sm text-gray-500'>
                    {student.createdAt
                      ? new Date(student.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className='whitespace-nowrap px-6 py-4 text-right text-sm font-medium'>
                    <div className='flex items-center justify-end gap-2'>
                      <button
                        onClick={() => startEdit(student)}
                        className='text-blue-600 hover:text-blue-900'
                      >
                        <PencilIcon className='h-5 w-5' />
                      </button>
                      <button
                        onClick={() => handleDelete(student.userId)}
                        className='text-red-600 hover:text-red-900'
                      >
                        <TrashIcon className='h-5 w-5' />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {students.length === 0 ? (
            <div className='px-6 py-4 text-sm text-gray-600 text-center'>
              No students yet.
            </div>
          ) : null}
        </div>
      )}

      {/* Create Modal */}
      <Dialog
        open={isCreating}
        onClose={() => setIsCreating(false)}
        className='relative z-50'
      >
        <DialogBackdrop className='fixed inset-0 bg-gray-900/80' />
        <div className='fixed inset-0 flex items-center justify-center p-4'>
          <DialogPanel className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h2 className='text-lg font-semibold text-gray-900 mb-4'>
              Add Student
            </h2>
            <form onSubmit={handleCreate} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  placeholder='name.lastname@e-uvt.ro'
                  required
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Password
                </label>
                <input
                  type='password'
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  minLength={8}
                  required
                />
              </div>
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
                >
                  Create
                </button>
                <button
                  type='button'
                  onClick={() => setIsCreating(false)}
                  className='flex-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
                >
                  Cancel
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={isEditing !== null}
        onClose={() => setIsEditing(null)}
        className='relative z-50'
      >
        <DialogBackdrop className='fixed inset-0 bg-gray-900/80' />
        <div className='fixed inset-0 flex items-center justify-center p-4'>
          <DialogPanel className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h2 className='text-lg font-semibold text-gray-900 mb-4'>
              Edit Student
            </h2>
            <form onSubmit={handleUpdate} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  disabled
                  className='mt-1 block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                >
                  <option value='STUDENT'>STUDENT</option>
                  <option value='PROFESSOR'>PROFESSOR</option>
                  <option value='ADMIN'>ADMIN</option>
                </select>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  New Password (leave blank to keep current)
                </label>
                <input
                  type='password'
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className='mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
                  minLength={8}
                />
              </div>
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500'
                >
                  Update
                </button>
                <button
                  type='button'
                  onClick={() => setIsEditing(null)}
                  className='flex-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
                >
                  Cancel
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}