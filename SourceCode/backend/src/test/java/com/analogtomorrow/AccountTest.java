package com.analogtomorrow;

import com.analogtomorrow.repository.AccountRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class AccountTest {
    @Autowired AccountRepository accounts;

    @Test
    void simultaneousFirstSignInsShareOneAccountAndLaterSignInsRefreshItsRole() throws Exception {
        String id = "demo:" + UUID.randomUUID();
        String email = "concurrent@example.test";
        var start = new CyclicBarrier(2);
        Callable<Void> signIn = () -> {
            start.await(5, TimeUnit.SECONDS);
            accounts.syncOnSignIn(id, email, "CUSTOMER");
            return null;
        };

        try (var browsers = Executors.newFixedThreadPool(2)) {
            var desktop = browsers.submit(signIn);
            var phone = browsers.submit(signIn);
            desktop.get(10, TimeUnit.SECONDS);
            phone.get(10, TimeUnit.SECONDS);
            assertThat(accounts.findById(id).orElseThrow().getAccountRole()).isEqualTo("CUSTOMER");

            accounts.syncOnSignIn(id, email, "ADMIN");
            var admin = accounts.findById(id).orElseThrow();
            assertThat(admin.getEmail()).isEqualTo(email);
            assertThat(admin.getAccountRole()).isEqualTo("ADMIN");
        } finally {
            accounts.deleteById(id);
        }
    }
}
