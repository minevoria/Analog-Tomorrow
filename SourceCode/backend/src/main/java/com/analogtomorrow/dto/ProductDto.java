package com.analogtomorrow.dto;

import com.analogtomorrow.entity.Product;

// The storefront uses integer US cents and a display year that can also be a decade.
public record ProductDto(
        String id,
        String name,
        String category,
        int price,
        int stock,
        String year,
        String condition,
        String detail,
        String description,
        boolean archive,
        String imageUrl
) {
    public static ProductDto from(Product product) {
        return new ProductDto(
                product.getId(), product.getName(), product.getCategory().getName(),
                product.getPriceCents(), product.getStock(), product.getYearLabel(),
                product.getItemCondition(), product.getDetail(), product.getDescription(),
                product.isArchive(), product.getImageUrl()
        );
    }
}
