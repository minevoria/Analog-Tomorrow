package com.analogtomorrow.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public class OrderItem {
    private String productId;
    private String productName;
    private int priceCents;
    private int quantity;

    protected OrderItem() {}

    public OrderItem(Product product, int quantity) {
        this.productId = product.getId();
        this.productName = product.getName();
        this.priceCents = product.getPriceCents();
        this.quantity = quantity;
    }

    public String getProductId() { return productId; }
    public String getProductName() { return productName; }
    public int getPriceCents() { return priceCents; }
    public int getQuantity() { return quantity; }
}
