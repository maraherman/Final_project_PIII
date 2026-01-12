package com.university.qa_system.service;

import com.university.qa_system.repository.QuestionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class QuestionServiceTest {

    @Mock
    QuestionRepository questionRepository;

    @Mock
    SubjectService subjectService;

    @Mock
    AsyncJobService asyncJobService;

    @InjectMocks
    QuestionService questionService;

    @Test
    void contextLoads() {
    }
}
