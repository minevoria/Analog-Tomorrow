package com.analogtomorrow.entity;

import com.analogtomorrow.dto.NewProduct;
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
    private String imageUrl;

    protected Product() {}

    public Product(String id, NewProduct input, Category category, String imageUrl) {
        this.id = id;
        this.name = input.name().strip();
        this.category = category;
        this.priceCents = input.price();
        this.stock = input.stock();
        this.yearLabel = input.year().strip();
        this.itemCondition = input.condition().strip();
        this.detail = input.detail().strip();
        this.description = input.description().strip();
        this.archive = input.archive();
        this.displayOrder = 1000;
        this.imageUrl = imageUrl;
    }

    public void setStock(int stock) {
        if (stock < 0) throw new IllegalArgumentException("Stock cannot be negative.");
        this.stock = stock;
    }

    public String getImageUrl() { return imageUrl; }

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
