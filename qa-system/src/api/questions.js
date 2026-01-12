import { http } from "./http";

// Spring backend:
//  GET  /subjects/{subjectId}/questions
//  POST /subjects/{subjectId}/questions   { title, anonymousToken }   (STUDENT)
//  PUT  /questions/{questionId}/status    (PROFESSOR, ADMIN)

export async function listQuestionsBySubject(subjectId) {
  return await http.get(`/subjects/${subjectId}/questions`);
}

export async function createQuestion(subjectId, payload) {
  return await http.post(`/subjects/${subjectId}/questions`, payload);
}

export async function markQuestionAnswered(questionId) {
  return await http.put(`/questions/${questionId}/status`);
}


