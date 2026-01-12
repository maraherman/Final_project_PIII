package com.university.qa_system.dto;

import java.util.List;

public class MeResponse {
    public boolean authenticated;
    public String email;
    public List<String> roles;

    public MeResponse(boolean authenticated, String email, List<String> roles) {
        this.authenticated = authenticated;
        this.email = email;
        this.roles = roles;
    }
}
