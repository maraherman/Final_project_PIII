package com.university.qa_system.dto;

import jakarta.validation.constraints.Size;

public class UpdateUserRequest {
    private String role; // STUDENT / PROFESSOR / ADMIN
    private String password; // Optional password update

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
