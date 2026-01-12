package com.university.qa_system.controller;

import com.university.qa_system.dto.*;
import com.university.qa_system.entity.User;
import com.university.qa_system.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
public class UserController {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserService userService, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/professors")
    public List<UserResponse> listProfessors() {
        return userService.listByRole("PROFESSOR").stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @GetMapping("/students")
    public List<UserResponse> listStudents() {
        return userService.listByRole("STUDENT").stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @GetMapping("/professors/{id}")
    public ResponseEntity<UserResponse> getProfessor(@PathVariable Long id) {
        User user = userService.getById(id);
        if (!"PROFESSOR".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toDto(user));
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<UserResponse> getStudent(@PathVariable Long id) {
        User user = userService.getById(id);
        if (!"STUDENT".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toDto(user));
    }

    @PostMapping("/professors")
    public ResponseEntity<UserResponse> createProfessor(@Valid @RequestBody CreateUserRequest req) {
        String passwordHash = passwordEncoder.encode(req.getPassword());
        User created = userService.createUser(req.getEmail(), passwordHash, "PROFESSOR");
        return ResponseEntity.ok(toDto(created));
    }

    @PostMapping("/students")
    public ResponseEntity<UserResponse> createStudent(@Valid @RequestBody CreateUserRequest req) {
        String passwordHash = passwordEncoder.encode(req.getPassword());
        User created = userService.createUser(req.getEmail(), passwordHash, "STUDENT");
        return ResponseEntity.ok(toDto(created));
    }

    @PatchMapping("/professors/{id}")
    public ResponseEntity<UserResponse> updateProfessor(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest req
    ) {
        User user = userService.getById(id);
        if (!"PROFESSOR".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }

        if (req.getRole() != null && !req.getRole().isBlank()) {
            user = userService.changeRole(id, req.getRole());
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            String passwordHash = passwordEncoder.encode(req.getPassword());
            user = userService.changePasswordHash(id, passwordHash);
        }

        return ResponseEntity.ok(toDto(user));
    }

    @PatchMapping("/students/{id}")
    public ResponseEntity<UserResponse> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest req
    ) {
        User user = userService.getById(id);
        if (!"STUDENT".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }

        if (req.getRole() != null && !req.getRole().isBlank()) {
            user = userService.changeRole(id, req.getRole());
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            String passwordHash = passwordEncoder.encode(req.getPassword());
            user = userService.changePasswordHash(id, passwordHash);
        }

        return ResponseEntity.ok(toDto(user));
    }

    @DeleteMapping("/professors/{id}")
    public ResponseEntity<Void> deleteProfessor(@PathVariable Long id) {
        User user = userService.getById(id);
        if (!"PROFESSOR".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }
        userService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        User user = userService.getById(id);
        if (!"STUDENT".equals(user.getRole())) {
            return ResponseEntity.notFound().build();
        }
        userService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private UserResponse toDto(User u) {
        return new UserResponse(u.getUserId(), u.getEmail(), u.getRole(), u.getCreatedAt());
    }
}
