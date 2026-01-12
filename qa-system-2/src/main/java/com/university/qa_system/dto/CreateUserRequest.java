package com.university.qa_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CreateUserRequest {
    @NotBlank
    @Pattern(
            regexp = "^[a-z]+\\.[a-z]+\\d{0,2}@e-uvt\\.ro$",
            message = "Email must be of the form name.lastname[0-9][0-9](optional)@e-uvt.ro"
    )
    private String email;

    @NotBlank
    @Size(min = 8, max = 72)
    private String password;

    @NotBlank
    private String role; // STUDENT / PROFESSOR / ADMIN

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
