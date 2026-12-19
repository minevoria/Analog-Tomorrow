package com.analogtomorrow.service;

import com.analogtomorrow.dto.CheckoutRequest;
import com.analogtomorrow.dto.OrderDto;
import com.analogtomorrow.entity.OrderItem;
import com.analogtomorrow.entity.Product;
import com.analogtomorrow.entity.PurchaseOrder;
import com.analogtomorrow.exception.ShopException;
import com.analogtomorrow.repository.AccountRepository;
import com.analogtomorrow.repository.OrderRepository;
import com.analogtomorrow.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@Transactional(readOnly = true)
public class OrderService {
    private final OrderRepository orders;
    private final ProductRepository products;
    private final AccountRepository accounts;

    public OrderService(OrderRepository orders, ProductRepository products, AccountRepository accounts) {
        this.orders = orders;
        this.products = products;
        this.accounts = accounts;
    }

    public List<OrderDto> history(String accountId) {
        return orders.findByAccountIdOrderByPlacedAtDesc(accountId).stream().map(OrderDto::from).toList();
    }

    public OrderDto receipt(String accountId, UUID id) {
        return orders.findByAccountIdAndId(accountId, id).map(OrderDto::from)
                .orElseThrow(() -> new ShopException(HttpStatus.NOT_FOUND, "Order not found."));
    }

    @Transactional
    public OrderDto checkout(String accountId, CheckoutRequest request) {
        // Serialize retries from one account before checking for an existing receipt.
        accounts.findForUpdateById(accountId)
                .orElseThrow(() -> new ShopException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
        var existing = orders.findByAccountIdAndRequestId(accountId, request.requestId());
        if (existing.isPresent()) return OrderDto.from(existing.get());

        Map<String, Integer> quantities = new HashMap<>();
        for (var item : request.items()) {
            if (quantities.put(item.id(), item.quantity()) != null) {
                throw new IllegalArgumentException("Combine duplicate cart items before checkout.");
            }
        }

        // All buyers lock products in the same order. A failed purchase rolls back every line.
        List<Product> locked = products.lockForCheckout(quantities.keySet());
        if (locked.size() != quantities.size()) {
            throw new ShopException(HttpStatus.CONFLICT, "A product is no longer available. Review your cart.");
        }
        List<OrderItem> lines = new ArrayList<>();
        long total = 0;
        for (Product product : locked) {
            int quantity = quantities.get(product.getId());
            if (quantity > product.getStock()) {
                throw new ShopException(HttpStatus.CONFLICT, "Stock changed for " + product.getName() + ". Review your cart.");
            }
            product.removeStock(quantity);
            lines.add(new OrderItem(product, quantity));
            total += (long) product.getPriceCents() * quantity;
        }
        if (total != request.expectedTotal()) {
            throw new ShopException(HttpStatus.CONFLICT, "The price changed. Check your updated total.");
        }
        return OrderDto.from(orders.save(new PurchaseOrder(accountId, request, lines, total)));
    }
}
