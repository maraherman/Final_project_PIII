package com.university.qa_system.dto;

public class SubjectResponse {
    public Long subjectId;
    public String subjectCode;
    public String name;
    public Long professorId;
    public String professorEmail;

    public SubjectResponse(Long subjectId, String subjectCode, String name, Long professorId, String professorEmail) {
        this.subjectId = subjectId;
        this.subjectCode = subjectCode;
        this.name = name;
        this.professorId = professorId;
        this.professorEmail = professorEmail;
    }
}