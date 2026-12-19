package com.analogtomorrow.repository;

import com.analogtomorrow.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<PurchaseOrder, UUID> {
    @EntityGraph(attributePaths = "items")
    List<PurchaseOrder> findByAccountIdOrderByPlacedAtDesc(String accountId);
    Optional<PurchaseOrder> findByAccountIdAndId(String accountId, UUID id);
    Optional<PurchaseOrder> findByAccountIdAndRequestId(String accountId, UUID requestId);
}
