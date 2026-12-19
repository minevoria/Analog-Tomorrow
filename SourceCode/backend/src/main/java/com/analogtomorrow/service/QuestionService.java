package com.analogtomorrow.service;

import com.analogtomorrow.dto.QuestionDto;
import com.analogtomorrow.entity.ProductQuestion;
import com.analogtomorrow.exception.ProductNotFoundException;
import com.analogtomorrow.exception.ShopException;
import com.analogtomorrow.repository.ProductRepository;
import com.analogtomorrow.repository.QuestionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class QuestionService {
    private final QuestionRepository questions;
    private final ProductRepository products;

    public QuestionService(QuestionRepository questions, ProductRepository products) {
        this.questions = questions;
        this.products = products;
    }

    @Transactional
    public QuestionDto ask(String accountId, QuestionDto.Ask input) {
        var product = products.findById(input.productId()).orElseThrow(ProductNotFoundException::new);
        var question = new ProductQuestion(product, accountId, input.question());
        return QuestionDto.from(questions.save(question));
    }

    public List<QuestionDto> mine(String accountId) {
        return questions.findByAccountIdOrderByAskedAtDesc(accountId).stream().map(QuestionDto::from).toList();
    }

    public List<QuestionDto> inbox() {
        return questions.findAllByOrderByAskedAtDesc().stream().map(QuestionDto::from).toList();
    }

    @Transactional
    public QuestionDto reply(UUID id, String adminId, QuestionDto.Reply input) {
        var message = questions.findForUpdateById(id)
                .orElseThrow(() -> new ShopException(HttpStatus.NOT_FOUND, "Question not found."));
        if (message.getAnswer() != null) {
            throw new ShopException(HttpStatus.CONFLICT, "This question has already been answered.");
        }
        message.reply(adminId, input.answer());
        return QuestionDto.from(message);
    }
}
