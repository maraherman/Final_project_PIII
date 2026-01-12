package com.university.qa_system.socket;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.university.qa_system.dto.PostResponse;
import com.university.qa_system.entity.Post;
import com.university.qa_system.entity.Question;
import com.university.qa_system.entity.User;
import com.university.qa_system.service.PostService;
import com.university.qa_system.service.QuestionService;
import com.university.qa_system.service.UserService;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    private final PostService postService;
    private final QuestionService questionService;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    private final Map<Long, Map<String, WebSocketSession>> questionRooms = new ConcurrentHashMap<>();

    public ChatWebSocketHandler(
            PostService postService,
            QuestionService questionService,
            UserService userService,
            ObjectMapper objectMapper
    ) {
        this.postService = postService;
        this.questionService = questionService;
        this.userService = userService;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String userEmail = (String) session.getAttributes().get("userEmail");
        System.out.println("[ChatWebSocketHandler] Connection established for user: " + userEmail);
        System.out.println("[ChatWebSocketHandler] Session ID: " + session.getId());
        System.out.println("[ChatWebSocketHandler] Session URI: " + session.getUri());
    }

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> msg = objectMapper.readValue(message.getPayload(), Map.class);
            String type = (String) msg.get("type");
            @SuppressWarnings("unchecked")
            Map<String, Object> payload = (Map<String, Object>) msg.get("payload");

            if (payload == null) {
                sendError(session, "Missing payload");
                return;
            }

            String userEmail = (String) session.getAttributes().get("userEmail");
            User user = userService.getByEmail(userEmail);

            switch (type) {
                case "chat:join_question":
                    handleJoinQuestion(session, payload);
                    break;
                case "chat:leave_question":
                    handleLeaveQuestion(session, payload);
                    break;
                case "chat:send_message":
                    handleSendMessage(session, user, payload);
                    break;
                case "chat:resolve_question":
                    handleResolveQuestion(session, user, payload);
                    break;
                default:
                    sendError(session, "Unknown message type: " + type);
            }
        } catch (Exception e) {
            System.err.println("Error handling WebSocket message: " + e.getMessage());
            e.printStackTrace();
            sendError(session, "Error: " + e.getMessage());
        }
    }

    private void handleJoinQuestion(WebSocketSession session, Map<String, Object> payload) {
        Long questionId = getLong(payload, "questionId");
        if (questionId == null) {
            sendError(session, "Missing questionId");
            return;
        }

        questionRooms.computeIfAbsent(questionId, k -> new ConcurrentHashMap<>())
                .put(session.getId(), session);

        System.out.println("User joined question " + questionId + " (session: " + session.getId() + ")");
    }

    private void handleLeaveQuestion(WebSocketSession session, Map<String, Object> payload) {
        Long questionId = getLong(payload, "questionId");
        if (questionId == null) return;

        Map<String, WebSocketSession> room = questionRooms.get(questionId);
        if (room != null) {
            room.remove(session.getId());
            if (room.isEmpty()) {
                questionRooms.remove(questionId);
            }
        }
    }

    private void handleSendMessage(WebSocketSession session, User user, Map<String, Object> payload) throws IOException {
        Long questionId = getLong(payload, "questionId");
        String text = (String) payload.get("text");

        if (questionId == null || text == null || text.trim().isEmpty()) {
            sendError(session, "Missing questionId or text");
            return;
        }

        Post post = postService.addPostForUser(questionId, user.getEmail(), text.trim());

        PostResponse postResponse = toPostResponse(post);

        Map<String, WebSocketSession> room = questionRooms.get(questionId);
        if (room != null) {
            Map<String, Object> broadcast = Map.of(
                    "type", "chat:message_created",
                    "payload", Map.of(
                            "questionId", questionId,
                            "postId", postResponse.postId,
                            "content", postResponse.content,
                            "authorEmail", postResponse.authorEmail,
                            "createdAt", postResponse.createdAt.toString()
                    )
            );
            String json = objectMapper.writeValueAsString(broadcast);
            TextMessage msg = new TextMessage(json);

            for (WebSocketSession s : room.values()) {
                try {
                    if (s.isOpen()) {
                        s.sendMessage(msg);
                    }
                } catch (IOException e) {
                    System.err.println("Failed to send message to session " + s.getId() + ": " + e.getMessage());
                }
            }
        }
    }

    private void handleResolveQuestion(WebSocketSession session, User user, Map<String, Object> payload) throws IOException {
        Long questionId = getLong(payload, "questionId");
        if (questionId == null) {
            sendError(session, "Missing questionId");
            return;
        }

        String role = user.getRole();
        if (!"PROFESSOR".equals(role) && !"ADMIN".equals(role)) {
            sendError(session, "Only professors and admins can resolve questions");
            return;
        }

        Question question = questionService.markAnswered(questionId);

        Map<String, WebSocketSession> room = questionRooms.get(questionId);
        if (room != null) {
            Map<String, Object> broadcast = Map.of(
                    "type", "chat:question_resolved",
                    "payload", Map.of(
                            "questionId", questionId,
                            "status", question.getStatus()
                    )
            );
            String json = objectMapper.writeValueAsString(broadcast);
            TextMessage msg = new TextMessage(json);

            for (WebSocketSession s : room.values()) {
                try {
                    if (s.isOpen()) {
                        s.sendMessage(msg);
                    }
                } catch (IOException e) {
                    System.err.println("Failed to send resolve notification: " + e.getMessage());
                }
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userEmail = (String) session.getAttributes().get("userEmail");
        System.out.println("[ChatWebSocketHandler] Connection closed for user: " + userEmail);
        System.out.println("[ChatWebSocketHandler] Close status: code=" + status.getCode() + ", reason=" + status.getReason());
        for (Map<String, WebSocketSession> room : questionRooms.values()) {
            room.remove(session.getId());
        }
        questionRooms.entrySet().removeIf(entry -> entry.getValue().isEmpty());
    }

    private void sendError(WebSocketSession session, String error) {
        try {
            Map<String, Object> msg = Map.of(
                    "type", "error",
                    "payload", Map.of("message", error)
            );
            String json = objectMapper.writeValueAsString(msg);
            session.sendMessage(new TextMessage(json));
        } catch (IOException e) {
            System.err.println("Failed to send error message: " + e.getMessage());
        }
    }

    private Long getLong(Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val == null) return null;
        if (val instanceof Number) return ((Number) val).longValue();
        if (val instanceof String) {
            try {
                return Long.parseLong((String) val);
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }

    private PostResponse toPostResponse(Post post) {
        String authorEmail = post.getAuthor() != null ? post.getAuthor().getEmail() : null;
        return new PostResponse(
                post.getPostId(),
                post.getContent(),
                authorEmail,
                post.getCreatedAt()
        );
    }
}
