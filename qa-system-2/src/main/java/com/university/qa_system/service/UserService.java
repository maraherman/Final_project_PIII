package com.university.qa_system.service;

import com.university.qa_system.entity.User;
import com.university.qa_system.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public User getById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        String normalizedEmail = normalizeEmail(email);
        return userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + normalizedEmail));
    }

    @Transactional(readOnly = true)
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(normalizeEmail(email));
    }

    @Transactional
    public User createUser(String email, String passwordHash, String role) {
        String normalizedEmail = normalizeEmail(email);
        String normalizedRole = normalizeRole(role);

        if (!isValidRole(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role: " + normalizedRole);
        }

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email already used: " + normalizedEmail);
        }

        User user = new User(normalizedEmail, passwordHash, normalizedRole);
        return userRepository.save(user);
    }

    @Transactional
    public User changeRole(Long userId, String newRole) {
        String normalizedRole = normalizeRole(newRole);

        if (!isValidRole(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role: " + normalizedRole);
        }

        User user = getById(userId);
        user.setRole(normalizedRole);
        return userRepository.save(user);
    }

    @Transactional
    public User changePasswordHash(Long userId, String newPasswordHash) {
        if (newPasswordHash == null || newPasswordHash.isBlank()) {
            throw new IllegalArgumentException("Password hash cannot be empty");
        }

        User user = getById(userId);
        user.setPasswordHash(newPasswordHash);
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<User> listByRole(String role) {
        String normalizedRole = normalizeRole(role);
        if (!isValidRole(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role: " + normalizedRole);
        }
        return userRepository.findByRole(normalizedRole);
    }

    @Transactional
    public void deleteById(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found: " + userId);
        }
        userRepository.deleteById(userId);
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be empty");
        }
        return email.trim().toLowerCase();
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException("Role cannot be empty");
        }
        return role.trim().toUpperCase();
    }

    private boolean isValidRole(String role) {
        return "STUDENT".equals(role) || "PROFESSOR".equals(role) || "ADMIN".equals(role);
    }
}
