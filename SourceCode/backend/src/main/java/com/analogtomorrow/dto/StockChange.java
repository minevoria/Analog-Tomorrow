package com.analogtomorrow.dto;

import jakarta.validation.constraints.*;

public record StockChange(
        @NotNull @Min(0) Integer expectedStock,
        @NotNull @Min(0) @Max(99999) Integer stock
) {}
