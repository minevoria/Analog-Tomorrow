package com.analogtomorrow.controller;

import com.analogtomorrow.dto.ProductDto;
import com.analogtomorrow.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService products;

    public ProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping
    public List<ProductDto> list() {
        return products.list();
    }

    @GetMapping("/{id}")
    public ProductDto get(@PathVariable String id) {
        return products.get(id);
    }
}
