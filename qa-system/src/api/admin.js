import { http } from "./http";

// Admin operations (Professors/Students)
// Adjust endpoint paths to match your backend.

// Professors
export async function listProfessors(params) {
  return await http.get("/admin/professors", { params });
}

export async function getProfessor(id) {
  return await http.get(`/admin/professors/${id}`);
}

export async function createProfessor(payload) {
  return await http.post("/admin/professors", payload);
}

export async function updateProfessor(id, payload) {
  return await http.patch(`/admin/professors/${id}`, payload);
}

export async function deleteProfessor(id) {
  return await http.delete(`/admin/professors/${id}`);
}

// Students
export async function listStudents(params) {
  return await http.get("/admin/students", { params });
}

export async function getStudent(id) {
  return await http.get(`/admin/students/${id}`);
}

export async function createStudent(payload) {
  return await http.post("/admin/students", payload);
}

export async function updateStudent(id, payload) {
  return await http.patch(`/admin/students/${id}`, payload);
}

export async function deleteStudent(id) {
  return await http.delete(`/admin/students/${id}`);
}
export async function assignSubjectsToStudents(payload) {
  return await http.post("/admin/student-subjects/assign", payload);
}

export async function unassignSubjectsFromStudents(payload) {
  return await http.post("/admin/student-subjects/unassign", payload);
}

export async function listStudentAssignedSubjects(studentId) {
  return await http.get(`/admin/students/${studentId}/subjects`);
}


