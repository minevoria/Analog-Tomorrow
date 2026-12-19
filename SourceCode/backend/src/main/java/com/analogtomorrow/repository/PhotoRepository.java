package com.analogtomorrow.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public class PhotoRepository {
    private final JdbcTemplate db;

    public PhotoRepository(JdbcTemplate db) {
        this.db = db;
    }

    public void save(String id, byte[] jpeg) {
        db.update("INSERT INTO product_photos (product_id, jpeg) VALUES (?, ?)", id, jpeg);
    }

    public Optional<byte[]> find(String id) {
        return db.queryForList("SELECT jpeg FROM product_photos WHERE product_id = ?", byte[].class, id)
                .stream().findFirst();
    }
}
