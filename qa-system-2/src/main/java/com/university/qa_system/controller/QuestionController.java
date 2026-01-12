package com.university.qa_system.controller;

import com.university.qa_system.dto.CreateQuestionRequest;
import com.university.qa_system.dto.QuestionResponse;
import com.university.qa_system.entity.Question;
import com.university.qa_system.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping("/subjects/{subjectId}/questions")
    public List<QuestionResponse> listQuestions(@PathVariable Long subjectId, Authentication auth) {
        return questionService.listBySubjectForUser(subjectId, auth).stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping("/subjects/{subjectId}/questions")
    public ResponseEntity<QuestionResponse> createQuestion(
            @PathVariable Long subjectId,
            @Valid @RequestBody CreateQuestionRequest req,
            Authentication auth
    ) {
        Question created = questionService.createQuestionForUser(subjectId, req.getTitle(), req.getAnonymousToken(), auth);
        return ResponseEntity.ok(toDto(created));
    }

    @PutMapping("/questions/{questionId}/status")
    public ResponseEntity<QuestionResponse> markAnswered(@PathVariable Long questionId) {
        Question updated = questionService.markAnswered(questionId);
        return ResponseEntity.ok(toDto(updated));
    }

    private QuestionResponse toDto(Question q) {
        String status = (q.getStatus() != null) ? q.getStatus() : "OPEN";

        return new QuestionResponse(
                q.getQuestionId(),
                q.getTitle(),
                status,
                q.getCreatedAt()
        );
    }
}