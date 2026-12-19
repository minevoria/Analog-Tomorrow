package com.analogtomorrow.service;

import com.analogtomorrow.dto.ProductDto;
import com.analogtomorrow.exception.ProductNotFoundException;
import com.analogtomorrow.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {
    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    public List<ProductDto> list() {
        return products.findAllByOrderByDisplayOrderAscIdAsc().stream()
                .map(ProductDto::from)
                .toList();
    }

    public ProductDto get(String id) {
        if (id.length() > 64 || !id.matches("[a-z0-9]+(-[a-z0-9]+)*")) {
            throw new IllegalArgumentException("Invalid product ID.");
        }
        return products.findById(id)
                .map(ProductDto::from)
                .orElseThrow(ProductNotFoundException::new);
    }
}
