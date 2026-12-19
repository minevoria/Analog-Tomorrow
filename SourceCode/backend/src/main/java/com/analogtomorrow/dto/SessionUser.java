package com.analogtomorrow.dto;

import com.analogtomorrow.entity.Account;

public record SessionUser(String id, String email, String role) {
    public static SessionUser from(Account account) {
        return new SessionUser(account.getId(), account.getEmail(), account.getAccountRole());
    }
}
