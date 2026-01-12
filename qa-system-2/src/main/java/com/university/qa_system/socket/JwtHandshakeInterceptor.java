package com.university.qa_system.socket;

import com.university.qa_system.auth.JwtService;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import java.net.URI;
import java.util.Map;

@Component
public class JwtHandshakeInterceptor implements HandshakeInterceptor {

    private final JwtService jwtService;

    public JwtHandshakeInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes
    ) throws Exception {
        URI uri = request.getURI();
        String query = uri.getQuery();
        System.out.println("[WebSocket] Handshake attempt from: " + uri);
        if (query == null) {
            System.out.println("[WebSocket] Rejected: No query string (token missing)");
            return false; // Reject connection without token
        }

        String token = null;
        for (String param : query.split("&")) {
            String[] parts = param.split("=", 2);
            if (parts.length == 2 && "token".equals(parts[0])) {
                token = parts[1];
                break;
            }
        }

        if (token == null || !jwtService.isTokenValid(token)) {
            return false; // Reject invalid or missing token
        }

        String email = jwtService.extractEmail(token);
        attributes.put("userEmail", email);
        attributes.put("token", token);

        return true; // Accept handshake
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception
    ) {
    }
}
