package com.analogtomorrow.entity;

import com.analogtomorrow.dto.CheckoutRequest;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
public class PurchaseOrder {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private UUID requestId;
    private String accountId;
    private Instant placedAt;
    private long totalCents;

    private String fullName;
    private String street;
    private String city;
    private String postalCode;
    private String country;

    @ElementCollection
    @CollectionTable(name = "order_items", joinColumns = @JoinColumn(name = "order_id"))
    @OrderColumn(name = "line_number")
    private List<OrderItem> items = new ArrayList<>();

    protected PurchaseOrder() {}

    public PurchaseOrder(String accountId, CheckoutRequest request, List<OrderItem> items, long total) {
        this.accountId = accountId;
        requestId = request.requestId();
        placedAt = Instant.now();
        fullName = request.fullName().strip();
        street = request.street().strip();
        city = request.city().strip();
        postalCode = request.postalCode().strip();
        country = request.country().strip();
        this.items.addAll(items);
        totalCents = total;
    }

    public UUID getId() { return id; }
    public Instant getPlacedAt() { return placedAt; }
    public long getTotalCents() { return totalCents; }
    public List<OrderItem> getItems() { return items; }
}
