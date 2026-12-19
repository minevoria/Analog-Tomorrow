package com.analogtomorrow.repository;

import com.analogtomorrow.entity.Product;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ProductRepository extends JpaRepository<Product, String> {
    long countByStock(int stock);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id in :ids order by p.id")
    List<Product> lockForCheckout(Set<String> ids);

    @EntityGraph(attributePaths = "category")
    List<Product> findAllByOrderByDisplayOrderAscIdAsc();

    @Override
    @EntityGraph(attributePaths = "category")
    Optional<Product> findById(String id);
}
