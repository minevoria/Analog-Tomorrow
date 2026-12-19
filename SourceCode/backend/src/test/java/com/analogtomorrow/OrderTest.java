package com.analogtomorrow;

import com.analogtomorrow.dto.CheckoutRequest;
import com.analogtomorrow.dto.CheckoutRequest.Item;
import com.analogtomorrow.dto.SessionUser;
import com.analogtomorrow.exception.ShopException;
import com.analogtomorrow.service.OrderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class OrderTest {
    @Autowired MockMvc api;
    @Autowired JdbcTemplate db;
    @Autowired OrderService orders;
    @Autowired ObjectMapper json;

    private final String buyer = UUID.randomUUID().toString();
    private final String second = UUID.randomUUID().toString();
    private final String product = "fixture-" + UUID.randomUUID();

    // Use committed fixtures so separate requests and concurrent transactions see the same rows.
    @BeforeEach
    void prepare() {
        assertThat(db.queryForObject("select current_database()", String.class)).isEqualTo("analog_tomorrow_test");
        for (String id : List.of(buyer, second)) {
            db.update("insert into accounts values (?, ?, 'CUSTOMER')", id, id + "@example.test");
        }
        db.update("""
                insert into products (id, name, category_id, price_cents, stock, year_label, item_condition, detail, description)
                select ?, 'Last clock', category_id, 1234, 1, year_label, item_condition, detail, description
                from products where id = 'nixie'
                """, product);
    }

    @AfterEach
    void cleanup() {
        db.update("delete from order_items where order_id in (select id from orders where account_id in (?, ?))", buyer, second);
        db.update("delete from orders where account_id in (?, ?)", buyer, second);
        db.update("delete from accounts where id in (?, ?)", buyer, second);
        db.update("delete from products where id = ?", product);
    }

    private int stock() {
        return db.queryForObject("select stock from products where id = ?", Integer.class, product);
    }

    private RequestPostProcessor as(String id) {
        var principal = new SessionUser(id, id + "@example.test", "CUSTOMER");
        return authentication(UsernamePasswordAuthenticationToken.authenticated(
                principal, null, List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER"))));
    }

    private CheckoutRequest cart(long total, Item... items) {
        return new CheckoutRequest(UUID.randomUUID(), List.of(items), total,
                "Test Shopper", "1 Test St", "Testville", "12345", "Testland");
    }

    @Test
    void sensitiveEndpointsCheckSessionRoleAndCsrf() throws Exception {
        api.perform(get("/api/session")).andExpect(status().isOk()).andExpect(jsonPath("$.csrf").isNotEmpty());
        api.perform(get("/api/orders")).andExpect(status().isUnauthorized());
        api.perform(post("/api/orders").with(csrf())).andExpect(status().isUnauthorized());
        api.perform(post("/api/orders").with(as(buyer))).andExpect(status().isForbidden());
        api.perform(post("/api/auth/login")).andExpect(status().isForbidden());
        api.perform(get("/api/admin/overview").with(as(buyer))).andExpect(status().isForbidden());
        api.perform(get("/api/admin/overview").with(user("admin").roles("ADMIN"))).andExpect(status().isOk());
    }

    @Test
    void rejectsClientSuppliedRolesAndInvalidCredentials() throws Exception {
        for (String body : List.of("""
                {"email":"person@example.test","password":"example-long","role":"ADMIN"}
                """, """
                {"email":"person@example.test","password":"short"}
                """)) {
            api.perform(post("/api/auth/register").with(csrf()).contentType(APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest());
        }
    }

    @Test
    void rejectsBlankAddressesBadQuantitiesDuplicatesAndClientPrices() throws Exception {
        String valid = json.writeValueAsString(cart(1234, new Item(product, 1)));
        for (String body : List.of(
                valid.replace("Testville", "   "),
                valid.replace("\"quantity\":1", "\"quantity\":0"),
                valid.replace("\"quantity\":1", "\"quantity\":1.5"),
                valid.replace("\"quantity\":1", "\"quantity\":1,\"price\":1"),
                json.writeValueAsString(cart(2468, new Item(product, 1), new Item(product, 1))))) {
            api.perform(post("/api/orders").with(csrf()).with(as(buyer)).contentType(APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest());
        }
        assertThat(stock()).isOne();
    }

    @Test
    void failureAfterCheckingTheFirstItemRollsBackTheWholeCart() throws Exception {
        for (var request : List.of(cart(1, new Item(product, 1)),
                cart(1234, new Item(product, 1), new Item("thinkpad", 1)),
                cart(1234, new Item(product, 1), new Item("unknown", 1)))) {
            api.perform(post("/api/orders").with(as(buyer)).with(csrf())
                            .contentType(APPLICATION_JSON).content(json.writeValueAsString(request)))
                    .andExpect(status().isConflict());
            assertThat(stock()).isOne();
            assertThat(orders.history(buyer)).isEmpty();
        }
    }

    @Test
    void retryKeepsOnePrivateReceiptWithOriginalPrices() throws Exception {
        var request = cart(1234, new Item(product, 1));
        var receipt = orders.checkout(buyer, request);
        db.update("update products set price_cents = 4567, name = 'Updated' where id = ?", product);
        assertThat(orders.checkout(buyer, request).id()).isEqualTo(receipt.id());
        assertThat(stock()).isZero();
        assertThat(orders.history(buyer)).hasSize(1);
        api.perform(get("/api/orders/{id}", receipt.id()).with(as(buyer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].name").value("Last clock"))
                .andExpect(jsonPath("$.items[0].price").value(1234))
                .andExpect(jsonPath("$.total").value(1234))
                .andExpect(jsonPath("$.street").doesNotExist());
        api.perform(get("/api/orders/{id}", receipt.id()).with(as(second))).andExpect(status().isNotFound());
        api.perform(get("/api/orders").with(as(second))).andExpect(content().json("[]"));
    }

    private HttpStatus buyLastClock(CyclicBarrier start, String id) throws Exception {
        start.await(5, TimeUnit.SECONDS);
        try {
            orders.checkout(id, cart(1234, new Item(product, 1)));
            return HttpStatus.OK;
        } catch (ShopException ex) {
            return ex.getStatus();
        }
    }

    @Test
    void twoBuyersCannotBothPurchaseTheLastClock() throws Exception {
        var start = new CyclicBarrier(2);
        try (var workers = Executors.newFixedThreadPool(2)) {
            var first = workers.submit(() -> buyLastClock(start, buyer));
            var other = workers.submit(() -> buyLastClock(start, second));
            assertThat(List.of(first.get(10, TimeUnit.SECONDS), other.get(10, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(HttpStatus.OK, HttpStatus.CONFLICT);
        }
        assertThat(stock()).isZero();
        assertThat(orders.history(buyer).size() + orders.history(second).size()).isOne();
    }
}
