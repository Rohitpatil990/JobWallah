package com.jobwallah.config;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.module.SimpleModule;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.boot.jackson2.autoconfigure.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Configuration
public class JacksonConfig {

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jacksonCustomizer() {
        return builder -> {
            SimpleModule flexibleDateModule = new SimpleModule();
            flexibleDateModule.addDeserializer(Instant.class, new FlexibleInstantDeserializer());
            flexibleDateModule.addDeserializer(LocalDate.class, new FlexibleLocalDateDeserializer());

            builder.modules(new JavaTimeModule(), flexibleDateModule);
            builder.featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        };
    }

    /**
     * Parses ISO instants, offset datetimes, and HTML datetime-local strings (yyyy-MM-dd'T'HH:mm).
     */
    static class FlexibleInstantDeserializer extends JsonDeserializer<Instant> {
        private static final DateTimeFormatter LOCAL_DATETIME_NO_SEC =
                DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");

        @Override
        public Instant deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String value = p.getValueAsString();
            if (value == null || value.isBlank()) {
                return null;
            }
            String trimmed = value.trim();
            try {
                return Instant.parse(trimmed);
            } catch (DateTimeParseException ignored) {
            }
            try {
                return OffsetDateTime.parse(trimmed).toInstant();
            } catch (DateTimeParseException ignored) {
            }
            try {
                return LocalDateTime.parse(trimmed, DateTimeFormatter.ISO_LOCAL_DATE_TIME).toInstant(ZoneOffset.UTC);
            } catch (DateTimeParseException ignored) {
            }
            try {
                return LocalDateTime.parse(trimmed, LOCAL_DATETIME_NO_SEC).toInstant(ZoneOffset.UTC);
            } catch (DateTimeParseException ex) {
                throw new IOException("Unparseable date/time value: " + trimmed, ex);
            }
        }
    }

    static class FlexibleLocalDateDeserializer extends JsonDeserializer<LocalDate> {
        @Override
        public LocalDate deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String value = p.getValueAsString();
            if (value == null || value.isBlank()) {
                return null;
            }
            String trimmed = value.trim();
            if (trimmed.length() >= 10) {
                return LocalDate.parse(trimmed.substring(0, 10));
            }
            return LocalDate.parse(trimmed);
        }
    }
}
