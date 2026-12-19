package com.analogtomorrow.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {
    @Id
    private String id;
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    private int priceCents;
    private int stock;
    private String yearLabel;
    private String itemCondition;
    private String detail;
    private String description;
    private boolean archive;
    private int displayOrder;

    public void removeStock(int quantity) {
        if (quantity <= 0 || quantity > stock) throw new IllegalArgumentException("Invalid quantity.");
        stock -= quantity;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public Category getCategory() { return category; }
    public int getPriceCents() { return priceCents; }
    public int getStock() { return stock; }
    public String getYearLabel() { return yearLabel; }
    public String getItemCondition() { return itemCondition; }
    public String getDetail() { return detail; }
    public String getDescription() { return description; }
    public boolean isArchive() { return archive; }
}
