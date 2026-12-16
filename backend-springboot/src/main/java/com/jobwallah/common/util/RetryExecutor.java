package com.jobwallah.common.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Predicate;
import java.util.function.Supplier;

/**
 * Executes external calls with bounded exponential backoff and full jitter on transient failures.
 */
@Component
public class RetryExecutor {

    private static final Logger log = LoggerFactory.getLogger(RetryExecutor.class);

    public <T> T executeWithRetry(
            String operationName,
            int maxRetries,
            long initialDelayMs,
            Predicate<Throwable> retryablePredicate,
            Supplier<T> action
    ) {
        int attempt = 0;
        while (true) {
            try {
                return action.get();
            } catch (RuntimeException ex) {
                if (attempt >= maxRetries || !retryablePredicate.test(ex)) {
                    throw ex;
                }
                attempt++;
                long backoff = initialDelayMs * (1L << (attempt - 1));
                long jitteredDelay = ThreadLocalRandom.current().nextLong(backoff / 2, backoff + 1);
                log.warn("Transient failure in {} (attempt {}/{}). Retrying in {} ms: {}",
                        operationName, attempt, maxRetries, jitteredDelay, ex.getMessage());
                sleepQuietly(jitteredDelay);
            }
        }
    }

    private void sleepQuietly(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }
}
