package com.analogtomorrow.service;

import com.analogtomorrow.dto.Credentials;
import com.analogtomorrow.dto.SessionUser;
import com.analogtomorrow.entity.Account;
import com.analogtomorrow.exception.ShopException;
import com.analogtomorrow.repository.AccountRepository;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.*;

import java.util.Map;

@Service
public class FirebaseService {
    private final RestClient client;
    private final AccountRepository accounts;
    private final String apiKey;
    private final String adminUid;
    private final boolean local;

    public FirebaseService(AccountRepository accounts,
                           @Value("${shop.firebase.api-key}") String key,
                           @Value("${shop.firebase.admin-uid}") String adminUid,
                           @Value("${shop.firebase.emulator-port}") int port) {
        this.accounts = accounts;
        this.adminUid = adminUid;
        local = port > 0;
        if (local && !key.isBlank()) {
            throw new IllegalStateException("Choose either Firebase or the local emulator.");
        }
        apiKey = local ? "demo-key" : key;
        String base = local ? "http://127.0.0.1:" + port + "/identitytoolkit.googleapis.com"
                            : "https://identitytoolkit.googleapis.com";
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        client = RestClient.builder().baseUrl(base).requestFactory(factory).build();
    }

    public boolean isLocal() { return local; }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Identity(String localId, String email) {}

    public SessionUser authenticate(Credentials credentials, boolean register) {
        if (apiKey.isBlank()) throw unavailable();
        String action = register ? "signUp" : "signInWithPassword";
        Identity identity;
        try {
            // Only the server talks to Firebase. No client-supplied UID or role is trusted.
            identity = client.post().uri("/v1/accounts:" + action + "?key={key}", apiKey)
                    .body(Map.of("email", credentials.email(), "password", credentials.password(),
                            "returnSecureToken", true))
                    .retrieve().body(Identity.class);
        } catch (HttpClientErrorException ex) {
            String error = ex.getResponseBodyAsString();
            if (error.contains("TOO_MANY_ATTEMPTS") || ex.getStatusCode().value() == 429)
                throw new ShopException(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Try again later.");
            if (error.contains("EMAIL_EXISTS"))
                throw new ShopException(HttpStatus.CONFLICT, "This email is already registered. Try signing in.");
            if (error.contains("INVALID_PASSWORD") || error.contains("EMAIL_NOT_FOUND")
                    || error.contains("INVALID_LOGIN_CREDENTIALS") || error.contains("USER_DISABLED"))
                throw new ShopException(HttpStatus.UNAUTHORIZED, "Check your email and password.");
            if (error.contains("WEAK_PASSWORD") || error.contains("PASSWORD_DOES_NOT_MEET_REQUIREMENTS"))
                throw new ShopException(HttpStatus.BAD_REQUEST, "Choose a stronger password.");
            if (error.contains("INVALID_EMAIL"))
                throw new ShopException(HttpStatus.BAD_REQUEST, "Enter a valid email address.");
            throw unavailable();
        } catch (RestClientException ex) {
            throw unavailable();
        }
        if (identity == null || identity.localId() == null || identity.localId().isBlank()
                || identity.email() == null) throw unavailable();

        String id = (local ? "demo:" : "firebase:") + identity.localId();
        String role = identity.localId().equals(adminUid) ? "ADMIN" : "CUSTOMER";
        return SessionUser.from(accounts.save(new Account(id, identity.email(), role)));
    }

    private ShopException unavailable() {
        return new ShopException(HttpStatus.SERVICE_UNAVAILABLE, "Sign-in is unavailable. Please try again later.");
    }
}
