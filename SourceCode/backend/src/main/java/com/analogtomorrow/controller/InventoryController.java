package com.analogtomorrow.controller;

import com.analogtomorrow.dto.NewProduct;
import com.analogtomorrow.dto.ProductDto;
import com.analogtomorrow.dto.StockChange;
import com.analogtomorrow.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;

@RestController
@RequestMapping("/api")
public class InventoryController {
    private final InventoryService inventory;

    public InventoryController(InventoryService inventory) {
        this.inventory = inventory;
    }

    @PostMapping(value = "/admin/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDto add(@RequestPart("product") @Valid NewProduct product,
                          @RequestPart(value = "photo", required = false) MultipartFile photo) {
        return inventory.add(product, photo);
    }

    @PostMapping("/admin/products/{id}/stock")
    public ProductDto changeStock(@PathVariable String id, @Valid @RequestBody StockChange change) {
        return inventory.changeStock(id, change);
    }

    @GetMapping(value = "/products/{id}/image", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<byte[]> image(@PathVariable String id) {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofDays(7))).body(inventory.photo(id));
    }
}
