package com.university.qa_system.repository;

import com.university.qa_system.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findBySubject_SubjectId(Long subjectId);
}
