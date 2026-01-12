import { createWsClient } from "./wsClient";

// Convention-based event names.
// Match these to whatever your backend emits/listens for.
export const ChatEvents = {
  // client -> server
  JOIN_QUESTION: "chat:join_question",
  LEAVE_QUESTION: "chat:leave_question",
  SEND_MESSAGE: "chat:send_message",
  RESOLVE_QUESTION: "chat:resolve_question",

  // server -> client
  MESSAGE_CREATED: "chat:message_created",
  QUESTION_RESOLVED: "chat:question_resolved",
};

// Minimal helper for chat flows.
// Usage:
//   const chat = createChatSocket();
//   await chat.connect();
//   chat.joinQuestion(questionId);
//   const off = chat.onMessageCreated((msg) => ...)
export function createChatSocket(opts) {
  const client = createWsClient(opts);

  return Object.assign(client, {

    joinQuestion(questionId) {
      return client.send(ChatEvents.JOIN_QUESTION, { questionId });
    },

    leaveQuestion(questionId) {
      return client.send(ChatEvents.LEAVE_QUESTION, { questionId });
    },

    sendMessage(questionId, text) {
      return client.send(ChatEvents.SEND_MESSAGE, { questionId, text });
    },

    resolveQuestion(questionId) {
      return client.send(ChatEvents.RESOLVE_QUESTION, { questionId });
    },

    onMessageCreated(handler) {
      return client.on(ChatEvents.MESSAGE_CREATED, handler);
    },

    onQuestionResolved(handler) {
      return client.on(ChatEvents.QUESTION_RESOLVED, handler);
    },
  });
}


