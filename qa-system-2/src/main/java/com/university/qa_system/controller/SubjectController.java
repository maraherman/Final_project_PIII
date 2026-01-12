package com.university.qa_system.controller;

import com.university.qa_system.dto.CreateSubjectRequest;
import com.university.qa_system.dto.SubjectResponse;
import com.university.qa_system.dto.UpdateSubjectRequest;
import com.university.qa_system.entity.Subject;
import com.university.qa_system.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/subjects")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping
    public List<SubjectResponse> listSubjects(Authentication auth) {

        boolean isProfessor = auth != null && auth.getAuthorities() != null &&
                auth.getAuthorities().stream().anyMatch(a -> "ROLE_PROFESSOR".equals(a.getAuthority()));
        boolean isStudent = auth != null && auth.getAuthorities() != null &&
                auth.getAuthorities().stream().anyMatch(a -> "ROLE_STUDENT".equals(a.getAuthority()));

        var subjects = isProfessor
                ? subjectService.listForProfessorEmail(auth.getName())
                : isStudent
                ? subjectService.listForStudentEmail(auth.getName())
                : subjectService.listAll();

        return subjects.stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping
    public ResponseEntity<SubjectResponse> createSubject(@Valid @RequestBody CreateSubjectRequest req) {
        Subject created = subjectService.createSubject(req.getSubjectCode(), req.getName(), req.getProfessorId());
        return ResponseEntity.ok(toDto(created));
    }


    @PatchMapping("/{subjectId}")
    public ResponseEntity<SubjectResponse> updateSubject(
            @PathVariable Long subjectId,
            @Valid @RequestBody UpdateSubjectRequest req
    ) {
        Subject updated = subjectService.updateSubject(subjectId, req.getName(), req.getProfessorId());
        return ResponseEntity.ok(toDto(updated));
    }

    @DeleteMapping("/{subjectId}")
    public ResponseEntity<Void> deleteSubject(@PathVariable Long subjectId) {
        subjectService.deleteSubject(subjectId);
        return ResponseEntity.noContent().build();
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