import { http } from "./http";

// Spring backend:
//  GET  /subjects
//  POST /subjects  { subjectCode, name, professorId }   (ADMIN only)
//  PATCH /subjects/{subjectId} { name?, professorId? } (ADMIN only)

export async function listSubjects() {
  return await http.get("/subjects");
}

export async function createSubject(payload) {
  return await http.post("/subjects", payload);
}

export async function updateSubject(subjectId, payload) {
  return await http.patch(`/subjects/${subjectId}`, payload);
}