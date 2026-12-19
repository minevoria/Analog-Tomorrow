package com.analogtomorrow.repository;

import com.analogtomorrow.entity.ProductQuestion;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuestionRepository extends JpaRepository<ProductQuestion, UUID> {
    @EntityGraph(attributePaths = "product")
    List<ProductQuestion> findByAccountIdOrderByAskedAtDesc(String accountId);

    @EntityGraph(attributePaths = "product")
    List<ProductQuestion> findAllByOrderByAskedAtDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<ProductQuestion> findForUpdateById(UUID id);
}
