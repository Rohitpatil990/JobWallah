package com.jobwallah.job;

import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.common.exception.RateLimitExceededException;
import com.jobwallah.config.AppProperties;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class JobSearchService {
    private static final Logger log = LoggerFactory.getLogger(JobSearchService.class);
    private static final Pattern POSTED_AGE =
            Pattern.compile("^(\\d+)\\s+(minute|hour|day|week|month)s?\\s+ago$");

    private final UserRepository userRepository;
    private final AppProperties properties;
    private final RestClient externalApiRestClient;

    @Transactional
    public Map<String, Object> search(String userId, JobSearchRequest request) {
        User user = userRepository.findById(userId).orElseThrow();
        boolean freeUser = !user.isPremium();
        Instant now = Instant.now();
        if (freeUser) {
            if (user.getLastJobSearch() == null
                    || user.getLastJobSearch().isBefore(now.minus(24, ChronoUnit.HOURS))) {
                user.setJobSearchCount(0);
            }
            if (user.getJobSearchCount() >= properties.getJobs().getFreeDailyLimit()) {
                throw new RateLimitExceededException(
                        "Daily search limit reached. Upgrade to premium for unlimited searches.");
            }
        }

        List<Map<String, Object>> jobs = searchGoogleJobs(request);
        if (freeUser) {
            user.setJobSearchCount(user.getJobSearchCount() + 1);
            user.setLastJobSearch(now);
        }

        Object searchesRemaining = user.isPremium()
                ? "unlimited"
                : Math.max(0, properties.getJobs().getFreeDailyLimit() - user.getJobSearchCount());
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("jobs", jobs);
        data.put("total", jobs.size());
        data.put("sources", Map.of("google", jobs.size()));
        data.put("warnings", List.of());
        data.put("searchesRemaining", searchesRemaining);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("message", "Jobs fetched successfully");
        response.put("data", data);
        return response;
    }

    private List<Map<String, Object>> searchGoogleJobs(JobSearchRequest request) {
        String apiKey = properties.getJobs().getSerpapiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new ExternalServiceException(
                    "Google Jobs search is not configured. Set SERPAPI_API_KEY on the backend.");
        }

        try {
            String query = Stream.of(
                            request.keyword(),
                            request.jobType(),
                            request.remoteFilter(),
                            request.experienceLevel())
                    .filter(value -> value != null && !value.isBlank())
                    .map(String::trim)
                    .collect(Collectors.joining(" "));

            UriComponentsBuilder uriBuilder = UriComponentsBuilder
                    .fromUriString(properties.getJobs().getSerpapiBaseUrl())
                    .queryParam("engine", "google_jobs")
                    .queryParam("q", query)
                    .queryParam("api_key", apiKey);
            if (request.location() != null && !request.location().isBlank()) {
                uriBuilder.queryParam("location", request.location());
            }

            Map<?, ?> result = externalApiRestClient.get()
                    .uri(uriBuilder.build().encode().toUri())
                    .retrieve()
                    .body(Map.class);
            if (result == null || result.containsKey("error")) {
                log.warn("Google Jobs provider returned an error response.");
                throw new ExternalServiceException("Google Jobs provider rejected the search request.");
            }

            Object rawJobs = result.get("jobs_results");
            if (!(rawJobs instanceof List<?> list)) {
                log.warn("Google Jobs provider returned an unexpected response shape.");
                throw new ExternalServiceException("Google Jobs provider returned an invalid response.");
            }

            return list.stream()
                    .filter(Map.class::isInstance)
                    .map(item -> normalizeGoogleJob((Map<?, ?>) item))
                    .filter(job -> !job.get("title").toString().isBlank())
                    .filter(job -> matchesDatePosted(job, request.dateSincePosted()))
                    .toList();
        } catch (RestClientException ex) {
            log.warn("Google Jobs provider request failed: {}", ex.getClass().getSimpleName());
            throw new ExternalServiceException("Google Jobs provider is temporarily unavailable.");
        }
    }

    static Map<String, Object> normalizeGoogleJob(Map<?, ?> source) {
        Map<String, Object> job = new LinkedHashMap<>();
        job.put("title", text(source.get("title")));
        job.put("company", text(source.get("company_name")));
        job.put("location", text(source.get("location")));
        job.put("jobType", extension(source, "schedule_type"));
        job.put("salary", extension(source, "salary"));
        job.put("postedDate", extension(source, "posted_at"));
        job.put("description", text(source.get("description")));
        job.put("applyLink", googleApplyLink(source));
        job.put("source", "Google Jobs");
        return job;
    }

    private static String googleApplyLink(Map<?, ?> source) {
        Object options = source.get("apply_options");
        if (options instanceof List<?> list) {
            for (Object option : list) {
                if (option instanceof Map<?, ?> optionMap) {
                    String link = safeHttpsUrl(text(optionMap.get("link")));
                    if (link != null) {
                        return link;
                    }
                }
            }
        }
        return safeHttpsUrl(text(source.get("share_link")));
    }

    private static String extension(Map<?, ?> source, String name) {
        Object extensions = source.get("detected_extensions");
        if (extensions instanceof Map<?, ?> values) {
            return text(values.get(name));
        }
        return "";
    }

    static String safeHttpsUrl(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            URI uri = URI.create(value.trim());
            if ("https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null
                    && uri.getUserInfo() == null) {
                return uri.toASCIIString();
            }
        } catch (IllegalArgumentException ex) {
            return null;
        }
        return null;
    }

    static boolean matchesDatePosted(Map<String, Object> job, String dateSincePosted) {
        long maxAgeHours = switch (text(dateSincePosted).toLowerCase(Locale.ROOT)) {
            case "24hr" -> 24;
            case "past week" -> 24 * 7;
            case "past month" -> 24 * 30;
            default -> Long.MAX_VALUE;
        };
        if (maxAgeHours == Long.MAX_VALUE) {
            return true;
        }

        String postedDate = text(job.get("postedDate")).toLowerCase(Locale.ROOT);
        if (postedDate.isBlank()
                || postedDate.equals("today")
                || postedDate.equals("just posted")) {
            return true;
        }
        if (postedDate.equals("yesterday")) {
            return maxAgeHours > 24;
        }

        Matcher matcher = POSTED_AGE.matcher(postedDate);
        if (!matcher.matches()) {
            return true;
        }
        try {
            long amount = Long.parseLong(matcher.group(1));
            long hoursPerUnit = switch (matcher.group(2)) {
                case "minute" -> 1;
                case "hour" -> 1;
                case "day" -> 24;
                case "week" -> 24 * 7;
                case "month" -> 24 * 30;
                default -> Long.MAX_VALUE;
            };
            if (matcher.group(2).equals("minute")) {
                return amount <= maxAgeHours * 60;
            }
            return amount <= maxAgeHours / hoursPerUnit;
        } catch (NumberFormatException ex) {
            return true;
        }
    }

    private static String text(Object value) {
        return value == null ? "" : value.toString().trim();
    }
}
