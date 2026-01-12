package com.university.qa_system.dto;

import jakarta.validation.constraints.NotBlank;

public class CreatePostRequest {

    @NotBlank
    private String content;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
