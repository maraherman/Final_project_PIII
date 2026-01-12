package com.university.qa_system.service;

import com.university.qa_system.entity.Post;
import com.university.qa_system.entity.Question;
import com.university.qa_system.entity.User;
import com.university.qa_system.repository.PostRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final QuestionService questionService;
    private final UserService userService;

    public PostService(PostRepository postRepository, QuestionService questionService, UserService userService) {
        this.postRepository = postRepository;
        this.questionService = questionService;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<Post> listPostsForQuestion(Long questionId) {
        return postRepository.findByQuestion_QuestionIdOrderByCreatedAtAsc(questionId);
    }

    @Transactional
    public Post addPost(Long questionId, String content) {
        Question question = questionService.getById(questionId);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new IllegalStateException("Not authenticated");
        }

        String email = auth.getName();
        User author = userService.getByEmail(email);

        Post post = new Post(question, author, content);
        question.addPost(post);
        return postRepository.save(post);
    }
    @Transactional
    public Post addPostForUser(Long questionId, String authorEmail, String content) {
        if (authorEmail == null || authorEmail.isBlank()) {
            throw new IllegalArgumentException("authorEmail is required");}
        Question question = questionService.getById(questionId);
        User author = userService.getByEmail(authorEmail);
        Post post = new Post(question, author, content);
        question.addPost(post);
        return postRepository.save(post);
    }
    @Transactional
    public void deletePost(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found: " + postId));
        postRepository.delete(post);
    }
}
