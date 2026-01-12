package com.university.qa_system.service;

import com.university.qa_system.entity.Post;
import com.university.qa_system.entity.Question;
import com.university.qa_system.entity.User;
import com.university.qa_system.repository.PostRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PostServiceTest {

    @AfterEach
    void cleanup() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void addPost_uses_authenticated_user_as_author() {
        PostRepository postRepo = mock(PostRepository.class);
        QuestionService questionService = mock(QuestionService.class);
        UserService userService = mock(UserService.class);

        PostService service = new PostService(postRepo, questionService, userService);

        Question question = mock(Question.class);
        when(questionService.getById(10L)).thenReturn(question);

        User user = new User("ion.profesor@e-uvt.ro", "hash", "PROFESSOR");
        when(userService.getByEmail("ion.profesor@e-uvt.ro")).thenReturn(user);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("ion.profesor@e-uvt.ro", null)
        );

        when(postRepo.save(any(Post.class))).thenAnswer(inv -> inv.getArgument(0));

        Post created = service.addPost(10L, "hello");

        assertEquals("hello", created.getContent());
        assertEquals(user, created.getAuthor());
        assertEquals(question, created.getQuestion());
    }
}
