package com.university.qa_system.dto;

import java.time.LocalDateTime;

public class QuestionResponse {
    public Long questionId;
    public String title;
    public String status;
    public LocalDateTime createdAt;

    public QuestionResponse(Long questionId, String title, String status, LocalDateTime createdAt) {
        this.questionId = questionId;
        this.title = title;
        this.status = status;
        this.createdAt = createdAt;
    }
}
