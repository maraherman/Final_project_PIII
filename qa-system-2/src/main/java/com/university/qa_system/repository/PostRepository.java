package com.university.qa_system.repository;

import com.university.qa_system.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByQuestion_QuestionIdOrderByCreatedAtAsc(Long questionId);
}
