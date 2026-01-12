package com.university.qa_system.controller;

import com.university.qa_system.dto.StudentSubjectAssignmentRequest;
import com.university.qa_system.dto.SubjectResponse;
import com.university.qa_system.entity.Subject;
import com.university.qa_system.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
public class StudentSubjectAssignmentController {

    private final SubjectService subjectService;

    public StudentSubjectAssignmentController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @PostMapping("/student-subjects/assign")
    public ResponseEntity<Void> assign(@Valid @RequestBody StudentSubjectAssignmentRequest req) {
        subjectService.assignSubjectsToStudents(req.getStudentIds(), req.getSubjectIds());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/student-subjects/unassign")
    public ResponseEntity<Void> unassign(@Valid @RequestBody StudentSubjectAssignmentRequest req) {
        subjectService.unassignSubjectsFromStudents(req.getStudentIds(), req.getSubjectIds());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/students/{studentId}/subjects")
    public List<SubjectResponse> listAssignedSubjects(@PathVariable Long studentId) {
        return subjectService.listAssignedSubjectsForStudentId(studentId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private SubjectResponse toDto(Subject s) {
        String profEmail = (s.getProfessor() != null) ? s.getProfessor().getEmail() : null;
        Long professorId = (s.getProfessor() != null) ? s.getProfessor().getUserId() : null;

        return new SubjectResponse(
                s.getSubjectId(),
                s.getSubjectCode(),
                s.getName(),
                professorId,
                profEmail
        );
    }
}

