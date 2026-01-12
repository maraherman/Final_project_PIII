package com.university.qa_system.repository;

import com.university.qa_system.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    Optional<Subject> findBySubjectCode(String subjectCode);
    List<Subject> findByProfessor_Email(String email);
    boolean existsBySubjectIdAndProfessor_Email(Long subjectId, String email);

    @Query("select distinct s from User u join u.enrolledSubjects s where u.userId = :studentId")
    List<Subject> findSubjectsForStudentId(@Param("studentId") Long studentId);

    @Query("select distinct s from User u join u.enrolledSubjects s where u.email = :email")
    List<Subject> findSubjectsForStudentEmail(@Param("email") String email);

    @Query("select count(s) from User u join u.enrolledSubjects s where u.email = :email and s.subjectId = :subjectId")
    long countAssignmentsForStudentEmailAndSubjectId(
            @Param("email") String email,
            @Param("subjectId") Long subjectId
    );
}