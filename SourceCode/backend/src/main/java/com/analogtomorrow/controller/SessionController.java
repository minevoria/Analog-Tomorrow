package com.analogtomorrow.controller;

import com.analogtomorrow.dto.Credentials;
import com.analogtomorrow.dto.SessionUser;
import com.analogtomorrow.service.FirebaseService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class SessionController {
    private final FirebaseService firebase;
    private final HttpSessionSecurityContextRepository sessions;

    public SessionController(FirebaseService firebase, HttpSessionSecurityContextRepository sessions) {
        this.firebase = firebase;
        this.sessions = sessions;
    }

    public record SessionInfo(SessionUser user, String csrf, boolean local) {}

    @GetMapping("/session")
    public SessionInfo session(@AuthenticationPrincipal SessionUser user, CsrfToken csrf) {
        return new SessionInfo(user, csrf.getToken(), firebase.isLocal());
    }

    @PostMapping("/auth/{action:register|login}")
    public SessionUser signIn(@PathVariable String action, @Valid @RequestBody Credentials credentials,
                              HttpServletRequest request, HttpServletResponse response) {
        SessionUser user = firebase.authenticate(credentials, action.equals("register"));
        request.getSession().invalidate();
        var context = SecurityContextHolder.createEmptyContext();
        var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.role()));
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, authorities));
        SecurityContextHolder.setContext(context);
        sessions.saveContext(context, request, response);
        return user;
    }
}
