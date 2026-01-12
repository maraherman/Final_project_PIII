package com.university.qa_system.exception;

public class ThreadNotFound extends Exception {
    public ThreadNotFound(long id) {
        super("Thread with id " + id + " not found.");
    }
}
