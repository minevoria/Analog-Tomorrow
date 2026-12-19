package com.analogtomorrow.service;

import com.analogtomorrow.dto.NewProduct;
import com.analogtomorrow.dto.ProductDto;
import com.analogtomorrow.dto.StockChange;
import com.analogtomorrow.entity.Product;
import com.analogtomorrow.exception.ProductNotFoundException;
import com.analogtomorrow.exception.ShopException;
import com.analogtomorrow.repository.CategoryRepository;
import com.analogtomorrow.repository.PhotoRepository;
import com.analogtomorrow.repository.ProductRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;
import java.util.UUID;

@Service
public class InventoryService {
    private final ProductRepository products;
    private final CategoryRepository categories;
    private final PhotoRepository photos;

    public InventoryService(ProductRepository products, CategoryRepository categories, PhotoRepository photos) {
        this.products = products;
        this.categories = categories;
        this.photos = photos;
    }

    @Transactional
    public ProductDto add(NewProduct input, MultipartFile photo) {
        var category = categories.findByName(input.category())
                .orElseThrow(() -> new IllegalArgumentException("Choose a catalogue category."));
        String id = "item-" + UUID.randomUUID();
        byte[] jpeg = photo == null ? null : ProductPhoto.prepare(photo);
        String imageUrl = jpeg == null ? "/images/standby.svg" : "/api/products/" + id + "/image";
        Product saved;
        try {
            saved = products.saveAndFlush(new Product(id, input, category, imageUrl));
        } catch (DataIntegrityViolationException duplicate) {
            throw new ShopException(HttpStatus.CONFLICT, "A product with that name already exists.");
        }
        if (jpeg != null) photos.save(id, jpeg);
        return ProductDto.from(saved);
    }

    @Transactional
    public ProductDto changeStock(String id, StockChange change) {
        // Checkout takes the same row lock. Never undo a purchase made while the form was open.
        Product product = products.lockByIds(Set.of(id)).stream().findFirst()
                .orElseThrow(ProductNotFoundException::new);
        if (product.getStock() != change.expectedStock()) {
            throw new ShopException(HttpStatus.CONFLICT, "Stock has changed. Check the latest count before saving.");
        }
        product.setStock(change.stock());
        return ProductDto.from(product);
    }

    public byte[] photo(String id) {
        return photos.find(id).orElseThrow(ProductNotFoundException::new);
    }
}
