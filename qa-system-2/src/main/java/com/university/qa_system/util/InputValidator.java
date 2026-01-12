package com.university.qa_system.util;

public class InputValidator {

    public static void requireNonEmpty(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " must not be empty.");
        }
    }

    public static void requireLengthBetween(String value, String fieldName, int min, int max) {
        if (value.length() < min || value.length() > max) {
            throw new IllegalArgumentException(
                    fieldName + " must be between " + min + " and " + max + " characters."
            );
        }
    }
}
