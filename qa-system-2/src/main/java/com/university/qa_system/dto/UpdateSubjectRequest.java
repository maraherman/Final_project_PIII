package com.university.qa_system.dto;

import jakarta.validation.constraints.Size;

public class UpdateSubjectRequest {
    @Size(max = 100)
    private String name;

    private Long professorId;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getProfessorId() { return professorId; }
    public void setProfessorId(Long professorId) { this.professorId = professorId; }
}
