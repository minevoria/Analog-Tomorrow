package com.analogtomorrow.controller;

import com.analogtomorrow.dto.CheckoutRequest;
import com.analogtomorrow.dto.OrderDto;
import com.analogtomorrow.dto.SessionUser;
import com.analogtomorrow.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping
    public OrderDto checkout(@AuthenticationPrincipal SessionUser user, @Valid @RequestBody CheckoutRequest request) {
        return orders.checkout(user.id(), request);
    }

    @GetMapping
    public List<OrderDto> history(@AuthenticationPrincipal SessionUser user) {
        return orders.history(user.id());
    }

    @GetMapping("/{id}")
    public OrderDto receipt(@AuthenticationPrincipal SessionUser user, @PathVariable UUID id) {
        return orders.receipt(user.id(), id);
    }
}
