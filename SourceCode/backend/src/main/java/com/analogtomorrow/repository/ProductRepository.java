package com.analogtomorrow.repository;

import com.analogtomorrow.entity.Product;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, String> {
    @EntityGraph(attributePaths = "category")
    List<Product> findAllByOrderByDisplayOrderAscIdAsc();

    @Override
    @EntityGraph(attributePaths = "category")
    Optional<Product> findById(String id);
}
