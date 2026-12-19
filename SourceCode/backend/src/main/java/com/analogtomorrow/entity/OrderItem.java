package com.analogtomorrow.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public class OrderItem {
    private String productId;
    private String productName;
    private String imageUrl;
    private int priceCents;
    private int quantity;

    protected OrderItem() {}

    public OrderItem(Product product, int quantity) {
        this.productId = product.getId();
        this.productName = product.getName();
        this.imageUrl = product.getImageUrl();
        this.priceCents = product.getPriceCents();
        this.quantity = quantity;
    }

    public String getProductId() { return productId; }
    public String getImageUrl() { return imageUrl; }
    public String getProductName() { return productName; }
    public int getPriceCents() { return priceCents; }
    public int getQuantity() { return quantity; }
}
