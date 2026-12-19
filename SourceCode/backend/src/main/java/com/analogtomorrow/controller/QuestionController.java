package com.analogtomorrow.controller;

import com.analogtomorrow.dto.QuestionDto;
import com.analogtomorrow.dto.SessionUser;
import com.analogtomorrow.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class QuestionController {
    private final QuestionService questions;

    public QuestionController(QuestionService questions) {
        this.questions = questions;
    }

    @GetMapping("/questions")
    public List<QuestionDto> mine(@AuthenticationPrincipal SessionUser user) {
        return questions.mine(user.id());
    }

    @PostMapping("/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionDto ask(@AuthenticationPrincipal SessionUser user, @Valid @RequestBody QuestionDto.Ask input) {
        return questions.ask(user.id(), input);
    }

    @GetMapping("/admin/questions")
    public List<QuestionDto> inbox() {
        return questions.inbox();
    }

    @PostMapping("/admin/questions/{id}/reply")
    public QuestionDto reply(@PathVariable UUID id, @AuthenticationPrincipal SessionUser admin,
                             @Valid @RequestBody QuestionDto.Reply input) {
        return questions.reply(id, admin.id(), input);
    }
}
