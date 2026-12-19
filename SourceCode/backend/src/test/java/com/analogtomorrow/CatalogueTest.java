package com.analogtomorrow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Transactional
class CatalogueTest {
    @Autowired MockMvc api;
    @Autowired JdbcTemplate db;

    @Test
    void loadsTheSeedCatalogueInDisplayOrder() throws Exception {
        assertThat(db.queryForObject("select current_database()", String.class))
                .isEqualTo("analog_tomorrow_test");
        api.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(28)))
                .andExpect(jsonPath("$[0].id").value("nixie"))
                .andExpect(jsonPath("$[0].price").value(18900))
                .andExpect(jsonPath("$[0].category").value("Clocks"))
                .andExpect(jsonPath("$[27].id").value("bit"));
    }

    @Test
    void readsFreshStockAndKeepsTheExistingProductUrl() throws Exception {
        db.update("update products set stock = 12 where id = 'vic20'");
        api.perform(get("/api/products/vic20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Commodore VIC-20"))
                .andExpect(jsonPath("$.category").value("Computers"))
                .andExpect(jsonPath("$.stock").value(12))
                .andExpect(jsonPath("$.archive").value(true))
                .andExpect(jsonPath("$.displayOrder").doesNotExist());
    }

    @Test
    void rejectsMalformedIds() throws Exception {
        for (String id : new String[]{"bad_id", "a--b", "a".repeat(65)}) {
            api.perform(get("/api/products/{id}", id))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.detail").value("Invalid product ID."));
        }
    }

    @Test
    void reportsUnknownProducts() throws Exception {
        api.perform(get("/api/products/not-in-the-shop"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Product not found."));
    }

    @Test
    void catalogueDoesNotExposePublicWrites() throws Exception {
        api.perform(post("/api/products")).andExpect(status().isMethodNotAllowed());
    }

    @Test
    void databaseRejectsNegativeStock() {
        assertThatThrownBy(() -> db.update("update products set stock = -1 where id = 'floppy'"))
                .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    }
}
