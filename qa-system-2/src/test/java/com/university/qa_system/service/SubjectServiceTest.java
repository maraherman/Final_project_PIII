package com.university.qa_system.service;

import com.university.qa_system.entity.Subject;
import com.university.qa_system.repository.SubjectRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubjectServiceTest {

    @Mock
    SubjectRepository subjectRepository;

    @InjectMocks
    SubjectService subjectService;

    @Test
    void listAll_returns_subjects_from_repository() {
        Subject s1 = mock(Subject.class);
        Subject s2 = mock(Subject.class);

        when(subjectRepository.findAll()).thenReturn(List.of(s1, s2));

        List<Subject> result = subjectService.listAll();

        assertNotNull(result);
        assertEquals(2, result.size());
        assertSame(s1, result.get(0));
        assertSame(s2, result.get(1));

        verify(subjectRepository, times(1)).findAll();
        verifyNoMoreInteractions(subjectRepository);
    }
}
