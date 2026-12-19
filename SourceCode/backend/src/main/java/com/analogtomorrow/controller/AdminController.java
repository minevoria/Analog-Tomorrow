package com.analogtomorrow.controller;

import com.analogtomorrow.repository.OrderRepository;
import com.analogtomorrow.repository.ProductRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminController {
    private final ProductRepository products;
    private final OrderRepository orders;

    public AdminController(ProductRepository products, OrderRepository orders) {
        this.products = products;
        this.orders = orders;
    }

    public record Overview(long products, long orders, long soldOut) {}

    @GetMapping("/api/admin/overview")
    public Overview overview() {
        return new Overview(products.count(), orders.count(), products.countByStock(0));
    }
}
