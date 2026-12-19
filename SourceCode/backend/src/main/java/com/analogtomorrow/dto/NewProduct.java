package com.analogtomorrow.dto;

import jakarta.validation.constraints.*;

public record NewProduct(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 60) String category,
        @NotNull @Positive @Max(99999999) Integer price,
        @NotNull @Min(0) @Max(99999) Integer stock,
        @NotBlank @Size(max = 12) String year,
        @NotBlank @Size(max = 50) String condition,
        @NotBlank @Size(max = 255) String detail,
        @NotBlank @Size(max = 2000) String description,
        boolean archive
) {}
