package com.analogtomorrow.dto;

import com.analogtomorrow.entity.ProductQuestion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;

public record QuestionDto(UUID id, String productId, String productName, String imageUrl,
                          String question, Instant askedAt, String answer, Instant answeredAt) {
    public record Ask(@NotBlank @Size(max = 64) String productId,
                      @NotBlank @Size(max = 500) String question) {}

    public record Reply(@NotBlank @Size(max = 1000) String answer) {}

    public static QuestionDto from(ProductQuestion message) {
        var product = message.getProduct();
        return new QuestionDto(message.getId(), product.getId(), product.getName(), product.getImageUrl(),
                message.getQuestion(), message.getAskedAt(), message.getAnswer(), message.getAnsweredAt());
    }
}
