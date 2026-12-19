package com.analogtomorrow.repository;

import com.analogtomorrow.entity.Account;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, String> {
    // Two browsers can complete the same Firebase account's first sign-in together.
    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO accounts (id, email, account_role) VALUES (:id, :email, :role)
            ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, account_role = EXCLUDED.account_role
            """, nativeQuery = true)
    void syncOnSignIn(String id, String email, String role);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Account> findForUpdateById(String id);
}
