package com.analogtomorrow.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "product_questions")
public class ProductQuestion {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;
    private String accountId;
    private String question;
    private Instant askedAt;
    private String answer;
    private Instant answeredAt;
    private String answeredBy;

    protected ProductQuestion() {}

    public ProductQuestion(Product product, String accountId, String question) {
        this.product = product;
        this.accountId = accountId;
        this.question = question.strip();
        this.askedAt = Instant.now();
    }

    public void reply(String adminId, String answer) {
        this.answer = answer.strip();
        this.answeredAt = Instant.now();
        this.answeredBy = adminId;
    }

    public UUID getId() { return id; }
    public Product getProduct() { return product; }
    public String getQuestion() { return question; }
    public Instant getAskedAt() { return askedAt; }
    public String getAnswer() { return answer; }
    public Instant getAnsweredAt() { return answeredAt; }
}
