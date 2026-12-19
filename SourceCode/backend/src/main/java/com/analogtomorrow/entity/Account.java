package com.analogtomorrow.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "accounts")
public class Account {
    @Id
    private String id;
    private String email;
    private String accountRole;

    protected Account() {}

    public Account(String id, String email, String role) {
        this.id = id;
        this.email = email;
        this.accountRole = role;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public String getAccountRole() { return accountRole; }
}
