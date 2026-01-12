package com.university.qa_system.dto;

import java.time.LocalDateTime;

public class UserResponse {
    public Long userId;
    public String email;
    public String role;
    public LocalDateTime createdAt;

    public UserResponse(Long userId, String email, String role, LocalDateTime createdAt) {
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.createdAt = createdAt;
    }
}
