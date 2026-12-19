package com.analogtomorrow;

import com.analogtomorrow.dto.SessionUser;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static org.springframework.http.MediaType.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Transactional
class AdminTest {
    @Autowired MockMvc api;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;

    private static final String PRODUCT = """
            {"name":"Workshop Clock","category":"Clocks","price":12550,"stock":0,
             "year":"1985","condition":"Restored","detail":"LED display","description":"A small clock."}
            """;

    private RequestPostProcessor as(String id) {
        String role = id.equals("owner") ? "ADMIN" : "CUSTOMER";
        var user = new SessionUser(id, id + "@example.test", role);
        return authentication(UsernamePasswordAuthenticationToken.authenticated(
                user, null, List.of(new SimpleGrantedAuthority("ROLE_" + role))));
    }

    @BeforeEach
    void accounts() {
        db.update("""
                insert into accounts values ('owner','owner@example.test','ADMIN'),
                    ('first','first@example.test','CUSTOMER'), ('other','other@example.test','CUSTOMER')
                """);
    }

    private MockMultipartFile listing(String data) {
        return new MockMultipartFile("product", "product.json", "application/json", data.getBytes());
    }

    @Test
    void adminOperationsRejectDirectCustomerRequestsAndMissingCsrf() throws Exception {
        api.perform(get("/api/questions")).andExpect(status().isUnauthorized());
        api.perform(get("/api/admin/questions").with(as("first"))).andExpect(status().isForbidden());
        api.perform(multipart("/api/admin/products").file(listing(PRODUCT)).with(csrf()).with(as("first")))
                .andExpect(status().isForbidden());
        for (String path : List.of("/api/admin/products/nixie/stock", "/api/admin/questions/" + UUID.randomUUID() + "/reply")) {
            api.perform(post(path).with(csrf()).with(as("first"))).andExpect(status().isForbidden());
            api.perform(post(path).with(as("owner"))).andExpect(status().isForbidden());
        }
    }

    @Test
    void addsAProductWithAPlaceholderAndRejectsDuplicateNames() throws Exception {
        api.perform(multipart("/api/admin/products").file(listing(PRODUCT)).with(csrf()).with(as("owner")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.imageUrl").value("/images/standby.svg"))
                .andExpect(jsonPath("$.price").value(12550))
                .andExpect(jsonPath("$.stock").value(0));
        api.perform(multipart("/api/admin/products").file(listing(PRODUCT.replace("Workshop Clock", "workshop clock")))
                        .with(csrf()).with(as("owner")))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsInvalidProductsAndFakePhotoUploads() throws Exception {
        for (var input : List.of(PRODUCT.replace("Clocks", "Unknown"), PRODUCT.replace("12550", "0"),
                PRODUCT.replace("12550", "1.5"), PRODUCT.replace("Workshop Clock", "   "))) {
            api.perform(multipart("/api/admin/products").file(listing(input)).with(csrf()).with(as("owner")))
                    .andExpect(status().isBadRequest());
        }
        var fake = new MockMultipartFile("photo", "picture.png", "image/png", "plain text".getBytes());
        api.perform(multipart("/api/admin/products").file(listing(PRODUCT)).file(fake).with(csrf()).with(as("owner")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void stockCannotBeNegativeFractionalOrStale() throws Exception {
        String path = "/api/admin/products/macintosh/stock";
        for (String invalid : List.of("-1", "2.5", "null")) {
            api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                            .content("{\"expectedStock\":1,\"stock\":" + invalid + "}"))
                    .andExpect(status().isBadRequest());
        }
        api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                        .content("{\"expectedStock\":1,\"stock\":0}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.stock").value(0));
        api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                        .content("{\"expectedStock\":1,\"stock\":5}"))
                .andExpect(status().isConflict());
        api.perform(get("/api/products/macintosh")).andExpect(jsonPath("$.stock").value(0));
    }

    @Test
    void onlyTheSenderAndShopCanReadAConversationAndRepliesCannotBeOverwritten() throws Exception {
        String response = api.perform(post("/api/questions").with(csrf()).with(as("first"))
                        .contentType(APPLICATION_JSON).content("""
                                {"productId":"nixie","question":"Does it include a cable?"}
                                """))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.accountId").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        String path = "/api/admin/questions/" + json.readTree(response).get("id").asText() + "/reply";
        api.perform(get("/api/admin/questions").with(as("owner")))
                .andExpect(jsonPath("$[0].question").value("Does it include a cable?"));
        api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                .content("{\"answer\":\"  \"}")).andExpect(status().isBadRequest());
        api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                .content("{\"answer\":\"Yes, included.\"}")).andExpect(status().isOk());
        api.perform(post(path).with(csrf()).with(as("owner")).contentType(APPLICATION_JSON)
                .content("{\"answer\":\"Change it.\"}")).andExpect(status().isConflict());
        api.perform(get("/api/questions").with(as("first")))
                .andExpect(jsonPath("$[0].answer").value("Yes, included."))
                .andExpect(jsonPath("$[0].answeredAt").isNotEmpty());
        api.perform(get("/api/questions?accountId=first").with(as("other"))).andExpect(content().json("[]"));
    }

    @Test
    void rejectsBlankOrSpoofedQuestionsAndUnknownProducts() throws Exception {
        for (String body : List.of("{\"productId\":\"nixie\",\"question\":\"   \"}",
                "{\"productId\":\"nixie\",\"question\":\"Hi\",\"accountId\":\"other\"}")) {
            api.perform(post("/api/questions").with(csrf()).with(as("first")).contentType(APPLICATION_JSON)
                    .content(body)).andExpect(status().isBadRequest());
        }
        api.perform(post("/api/questions").with(csrf()).with(as("first")).contentType(APPLICATION_JSON)
                .content("{\"productId\":\"missing\",\"question\":\"Hi\"}")).andExpect(status().isNotFound());
    }
}
