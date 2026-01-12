package com.university.qa_system.dto;

import java.time.LocalDateTime;

public class PostResponse {
    public Long postId;
    public String content;
    public String authorEmail;
    public LocalDateTime createdAt;

    public PostResponse(Long postId, String content, String authorEmail, LocalDateTime createdAt) {
        this.postId = postId;
        this.content = content;
        this.authorEmail = authorEmail;
        this.createdAt = createdAt;
    }
}
