package com.university.qa_system.service;

import com.university.qa_system.entity.Question;
import com.university.qa_system.entity.Subject;
import com.university.qa_system.repository.QuestionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;

import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final SubjectService subjectService;
    private final AsyncJobService asyncJobService;

    public QuestionService(
            QuestionRepository questionRepository,
            SubjectService subjectService,
            AsyncJobService asyncJobService
    ) {
        this.questionRepository = questionRepository;
        this.subjectService = subjectService;
        this.asyncJobService = asyncJobService;
    }

    @Transactional(readOnly = true)
    public Question getById(Long questionId) {
        return questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found: " + questionId));
    }

    @Transactional(readOnly = true)
    public List<Question> listBySubject(Long subjectId) {
        return questionRepository.findBySubject_SubjectId(subjectId);
    }

    @Transactional(readOnly = true)
    public List<Question> listBySubjectForUser(Long subjectId, Authentication auth) {
        assertCanAccessSubject(subjectId, auth);
        return listBySubject(subjectId);
    }

    @Transactional
    public Question createQuestion(Long subjectId, String title, String anonymousToken) {
        Subject subject = subjectService.getById(subjectId);

        Question q = new Question(subject, title, anonymousToken);

        Question saved = questionRepository.save(q);
        asyncJobService.afterQuestionCreated(saved.getQuestionId());
        return saved;
    }

    @Transactional
    public Question createQuestionForUser(Long subjectId, String title, String anonymousToken, Authentication auth) {
        assertCanAccessSubject(subjectId, auth);
        return createQuestion(subjectId, title, anonymousToken);
    }

    private void assertCanAccessSubject(Long subjectId, Authentication auth) {
        if (auth == null) {
            throw new AccessDeniedException("Unauthorized");
        }
        boolean isAdmin = auth.getAuthorities() != null &&
                auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (isAdmin) {
            return;
        }

        boolean isProfessor = auth.getAuthorities() != null &&
                auth.getAuthorities().stream().anyMatch(a -> "ROLE_PROFESSOR".equals(a.getAuthority()));
        boolean isStudent = auth.getAuthorities() != null &&
                auth.getAuthorities().stream().anyMatch(a -> "ROLE_STUDENT".equals(a.getAuthority()));

        if (isProfessor) {
            if (!subjectService.isSubjectOwnedByProfessorEmail(subjectId, auth.getName())) {
                throw new AccessDeniedException("You don't have access to this subject");
            }
            return;
        }

        if (isStudent) {
            if (!subjectService.isSubjectAssignedToStudentEmail(subjectId, auth.getName())) {
                throw new AccessDeniedException("You don't have access to this subject");
            }
            return;
        }

        throw new AccessDeniedException("You don't have access to this subject");
    }

    @Transactional
    public Question markAnswered(Long questionId) {
        Question q = getById(questionId);
        q.markAnswered();
        return questionRepository.save(q);
    }
}

