package com.analogtomorrow.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;

public record CheckoutRequest(
        @NotNull UUID requestId,
        @NotEmpty @Size(max = 100) List<@NotNull @Valid Item> items,
        @Positive long expectedTotal,
        @NotBlank @Size(max = 120) String fullName,
        @NotBlank @Size(max = 200) String street,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 24) String postalCode,
        @NotBlank @Size(max = 100) String country
) {
    public record Item(
            @NotBlank @Size(max = 64) @Pattern(regexp = "[a-z0-9]+(-[a-z0-9]+)*") String id,
            @Min(1) @Max(1000) int quantity
    ) {}
}
