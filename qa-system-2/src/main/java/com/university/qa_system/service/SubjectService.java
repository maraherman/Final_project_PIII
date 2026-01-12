package com.university.qa_system.service;

import com.university.qa_system.entity.Subject;
import com.university.qa_system.entity.User;
import com.university.qa_system.repository.SubjectRepository;
import com.university.qa_system.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final UserService userService;
    private final UserRepository userRepository;

    public SubjectService(SubjectRepository subjectRepository, UserService userService, UserRepository userRepository) {
        this.subjectRepository = subjectRepository;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Subject> listAll() {
        return subjectRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Subject> listForProfessorEmail(String professorEmail) {
        if (professorEmail == null || professorEmail.isBlank()) {
            throw new IllegalArgumentException("Professor email cannot be empty");
        }
        return subjectRepository.findByProfessor_Email(professorEmail.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public List<Subject> listForStudentEmail(String studentEmail) {
        if (studentEmail == null || studentEmail.isBlank()) {
            throw new IllegalArgumentException("Student email cannot be empty");
        }
        return subjectRepository.findSubjectsForStudentEmail(studentEmail.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public boolean isSubjectAssignedToStudentEmail(Long subjectId, String studentEmail) {
        if (subjectId == null) {
            throw new IllegalArgumentException("subjectId cannot be null");
        }
        if (studentEmail == null || studentEmail.isBlank()) {
            throw new IllegalArgumentException("Student email cannot be empty");
        }
        return subjectRepository.countAssignmentsForStudentEmailAndSubjectId(studentEmail.trim().toLowerCase(), subjectId) > 0;
    }

    @Transactional(readOnly = true)
    public boolean isSubjectOwnedByProfessorEmail(Long subjectId, String professorEmail) {
        if (subjectId == null) {
            throw new IllegalArgumentException("subjectId cannot be null");
        }
        if (professorEmail == null || professorEmail.isBlank()) {
            throw new IllegalArgumentException("Professor email cannot be empty");
        }
        return subjectRepository.existsBySubjectIdAndProfessor_Email(subjectId, professorEmail.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public Subject getById(Long subjectId) {
        return subjectRepository.findById(subjectId)
                .orElseThrow(() -> new IllegalArgumentException("Subject not found: " + subjectId));
    }

    @Transactional
    public Subject createSubject(String subjectCode, String name, Long professorId) {
        if (subjectRepository.findBySubjectCode(subjectCode).isPresent()) {
            throw new IllegalArgumentException("Subject code already exists: " + subjectCode);
        }

        User professor = userService.getById(professorId);
        if (!"PROFESSOR".equals(professor.getRole())) {
            throw new IllegalArgumentException("User is not a professor: " + professorId);
        }

        Subject subject = new Subject(subjectCode, name, professor);
        return subjectRepository.save(subject);
    }

    @Transactional
    public Subject updateSubject(Long subjectId, String newName, Long newProfessorId) {
        Subject subject = getById(subjectId);

        if (newName != null && !newName.isBlank()) {
            subject.setName(newName);
        }

        if (newProfessorId != null) {
            User professor = userService.getById(newProfessorId);
            if (!"PROFESSOR".equals(professor.getRole())) {
                throw new IllegalArgumentException("User is not a professor: " + newProfessorId);
            }
            subject.setProfessor(professor);
        }

        return subjectRepository.save(subject);
    }

    @Transactional
    public void deleteSubject(Long subjectId) {
        Subject subject = getById(subjectId);
        subjectRepository.delete(subject);
    }

    @Transactional
    public void assignSubjectsToStudents(List<Long> studentIds, List<Long> subjectIds) {
        var students = loadStudentsByIds(studentIds);
        var subjects = loadSubjectsByIds(subjectIds);

        for (User student : students) {
            student.getEnrolledSubjects().addAll(subjects);
        }
        userRepository.saveAll(students);
    }

    @Transactional
    public void unassignSubjectsFromStudents(List<Long> studentIds, List<Long> subjectIds) {
        var students = loadStudentsByIds(studentIds);
        var subjects = loadSubjectsByIds(subjectIds);

        for (User student : students) {
            student.getEnrolledSubjects().removeAll(subjects);
        }
        userRepository.saveAll(students);
    }

    @Transactional(readOnly = true)
    public List<Subject> listAssignedSubjectsForStudentId(Long studentId) {
        if (studentId == null) {
            throw new IllegalArgumentException("studentId cannot be null");
        }
        User student = userService.getById(studentId);
        if (!"STUDENT".equals(student.getRole())) {
            throw new IllegalArgumentException("User is not a student: " + studentId);
        }
        return new ArrayList<>(student.getEnrolledSubjects());
    }

    private List<User> loadStudentsByIds(List<Long> studentIds) {
        if (studentIds == null || studentIds.isEmpty()) {
            throw new IllegalArgumentException("studentIds cannot be empty");
        }
        List<Long> uniqueIds = studentIds.stream().filter(id -> id != null).distinct().toList();
        if (uniqueIds.isEmpty()) {
            throw new IllegalArgumentException("studentIds cannot be empty");
        }

        List<User> users = userRepository.findAllById(uniqueIds);
        Map<Long, User> byId = users.stream().collect(Collectors.toMap(User::getUserId, Function.identity()));
        for (Long id : uniqueIds) {
            if (!byId.containsKey(id)) {
                throw new IllegalArgumentException("Student not found: " + id);
            }
            if (!"STUDENT".equals(byId.get(id).getRole())) {
                throw new IllegalArgumentException("User is not a student: " + id);
            }
        }
        return users;
    }

    private List<Subject> loadSubjectsByIds(List<Long> subjectIds) {
        if (subjectIds == null || subjectIds.isEmpty()) {
            throw new IllegalArgumentException("subjectIds cannot be empty");
        }
        List<Long> uniqueIds = subjectIds.stream().filter(id -> id != null).distinct().toList();
        if (uniqueIds.isEmpty()) {
            throw new IllegalArgumentException("subjectIds cannot be empty");
        }

        List<Subject> subjects = subjectRepository.findAllById(uniqueIds);
        Map<Long, Subject> byId = subjects.stream().collect(Collectors.toMap(Subject::getSubjectId, Function.identity()));
        for (Long id : uniqueIds) {
            if (!byId.containsKey(id)) {
                throw new IllegalArgumentException("Subject not found: " + id);
            }
        }
        return subjects;
    }
}