package com.university.qa_system.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AsyncJobService {

    @Async
    public void afterQuestionCreated(Long questionId) {
        System.out.println(Thread.currentThread().getName() + " processing question " + questionId);
        try { Thread.sleep(1500); } catch (InterruptedException ignored) {}
    }
}
