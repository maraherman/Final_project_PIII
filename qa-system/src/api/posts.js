import { http } from "./http";

// Spring backend:
//  GET  /questions/{questionId}/posts
//  POST /questions/{questionId}/posts   { content }   (PROFESSOR, ADMIN)

export async function listPosts(questionId) {
  return await http.get(`/questions/${questionId}/posts`);
}

export async function createPost(questionId, payload) {
  return await http.post(`/questions/${questionId}/posts`, payload);
}

