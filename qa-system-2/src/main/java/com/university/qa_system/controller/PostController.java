package com.university.qa_system.controller;

import com.university.qa_system.dto.CreatePostRequest;
import com.university.qa_system.dto.PostResponse;
import com.university.qa_system.entity.Post;
import com.university.qa_system.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping("/questions/{questionId}/posts")
    public List<PostResponse> listPosts(@PathVariable Long questionId) {
        return postService.listPostsForQuestion(questionId).stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping("/questions/{questionId}/posts")
    public ResponseEntity<PostResponse> addPost(
            @PathVariable Long questionId,
            @Valid @RequestBody CreatePostRequest req
    ) {
        Post created = postService.addPost(questionId, req.getContent());
        return ResponseEntity.ok(toDto(created));
    }

    private PostResponse toDto(Post p) {
        String authorEmail = (p.getAuthor() != null) ? p.getAuthor().getEmail() : null;
        return new PostResponse(
                p.getPostId(),
                p.getContent(),
                authorEmail,
                p.getCreatedAt()
        );
    }
}
