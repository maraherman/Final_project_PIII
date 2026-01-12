package com.university.qa_system.entity;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class EntityConstructorsTest {

    @Test
    void user_constructor_sets_fields() {
        User u = new User("a@e-uvt.ro", "hash", "STUDENT");
        assertEquals("a@e-uvt.ro", u.getEmail());
        assertEquals("hash", u.getPasswordHash());
        assertEquals("STUDENT", u.getRole());
        assertNotNull(u.getCreatedAt());
    }

    @Test
    void question_constructor_sets_defaults() {
        Subject s = new Subject(); // dacă Subject n-are constructor public, creează unul minimal pt test sau folosește mock
        Question q = new Question(s, "Title", "anon");
        assertEquals("Title", q.getTitle());
        assertEquals("anon", q.getAnonymousToken());
        assertEquals("OPEN", q.getStatus());
    }

    @Test
    void post_constructor_sets_fields() {
        Question q = new Question(new Subject(), "T", "anon");
        User u = new User("x@e-uvt.ro", "hash", "PROFESSOR");
        Post p = new Post(q, u, "content");
        assertEquals(q, p.getQuestion());
        assertEquals(u, p.getAuthor());
        assertEquals("content", p.getContent());
    }
}
