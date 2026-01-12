package com.university.qa_system.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class StudentSubjectAssignmentRequest {

    @NotEmpty
    private List<Long> studentIds;

    @NotEmpty
    private List<Long> subjectIds;

    public List<Long> getStudentIds() {
        return studentIds;
    }

    public void setStudentIds(List<Long> studentIds) {
        this.studentIds = studentIds;
    }

    public List<Long> getSubjectIds() {
        return subjectIds;
    }

    public void setSubjectIds(List<Long> subjectIds) {
        this.subjectIds = subjectIds;
    }
}