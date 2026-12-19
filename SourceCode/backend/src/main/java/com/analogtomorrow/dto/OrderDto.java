package com.analogtomorrow.dto;

import com.analogtomorrow.entity.PurchaseOrder;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderDto(UUID id, Instant date, List<Item> items, long total) {
    public record Item(String id, String name, int price, int quantity, String imageUrl) {}

    public static OrderDto from(PurchaseOrder order) {
        var lines = order.getItems().stream()
                .map(item -> new Item(item.getProductId(), item.getProductName(),
                        item.getPriceCents(), item.getQuantity(), item.getImageUrl()))
                .toList();
        return new OrderDto(order.getId(), order.getPlacedAt(), lines, order.getTotalCents());
    }
}
