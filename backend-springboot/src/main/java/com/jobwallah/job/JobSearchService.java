package com.jobwallah.job;

import com.jobwallah.common.exception.RateLimitExceededException;
import com.jobwallah.config.AppProperties;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.jsoup.Jsoup;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class JobSearchService {
    private final UserRepository userRepository;
    private final AppProperties properties;
    private final RestClient externalApiRestClient;

    @Transactional
    public Map<String, Object> search(String userId, JobSearchRequest request) {
        User user = userRepository.findById(userId).orElseThrow();
        if (!user.isPremium()) {
            Instant now = Instant.now();
            if (user.getLastJobSearch() == null
                    || user.getLastJobSearch().isBefore(now.minus(24, ChronoUnit.HOURS))) {
                user.setJobSearchCount(0);
            }
            if (user.getJobSearchCount() >= properties.getJobs().getFreeDailyLimit()) {
                throw new RateLimitExceededException(
                        "Daily search limit reached. Upgrade to premium for unlimited searches.");
            }
            user.setJobSearchCount(user.getJobSearchCount() + 1);
            user.setLastJobSearch(now);
        }

        List<Map<String, Object>> linkedInJobs = searchLinkedIn(request);
        List<Map<String, Object>> googleJobs = searchSerp(request);
        List<Map<String, Object>> combined = new ArrayList<>();
        combined.addAll(linkedInJobs);
        combined.addAll(googleJobs);
        List<Map<String, Object>> jobs = combined.stream().limit(10).toList();

        Object searchesRemaining = user.isPremium()
                ? "unlimited"
                : Math.max(0, properties.getJobs().getFreeDailyLimit() - user.getJobSearchCount());
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("jobs", jobs);
        data.put("total", jobs.size());
        data.put("sources", Map.of(
                "linkedin", linkedInJobs.size(),
                "google", googleJobs.size()
        ));
        data.put("searchesRemaining", searchesRemaining);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("message", "Jobs fetched successfully");
        response.put("data", data);
        return response;
    }

    private List<Map<String, Object>> searchLinkedIn(JobSearchRequest request) {
        try {
            String html = externalApiRestClient.get()
                    .uri(properties.getJobs().getLinkedinBaseUrl()
                            + "?keywords=" + request.keyword()
                            + "&location=" + (request.location() == null ? "" : request.location())
                            + "&f_JT=" + (request.jobType() == null ? "" : request.jobType())
                            + "&f_WT=" + (request.remoteFilter() == null ? "" : request.remoteFilter()))
                    .header("User-Agent", "Mozilla/5.0")
                    .retrieve()
                    .body(String.class);
            if (html == null) return List.of();
            var document = Jsoup.parse(html);
            return document.select(".base-card").stream().limit(10).map(card -> {
                Map<String, Object> job = new LinkedHashMap<>();
                job.put("title", card.select(".base-search-card__title").text());
                job.put("company", card.select(".base-search-card__subtitle").text());
                job.put("location", card.select(".job-search-card__location").text());
                job.put("url", card.select("a.base-card__full-link").attr("href"));
                job.put("source", "LinkedIn");
                return job;
            }).filter(job -> !job.get("title").toString().isBlank()).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<Map<String, Object>> searchSerp(JobSearchRequest request) {
        if (properties.getJobs().getSerpapiKey().isBlank()) return List.of();
        try {
            Map<?, ?> result = externalApiRestClient.get()
                    .uri(properties.getJobs().getSerpapiBaseUrl()
                            + "?engine=google_jobs"
                            + "&q=" + request.keyword()
                            + "&location=" + (request.location() == null ? "" : request.location())
                            + "&api_key=" + properties.getJobs().getSerpapiKey())
                    .retrieve()
                    .body(Map.class);
            Object jobs = result == null ? null : result.get("jobs_results");
            if (!(jobs instanceof List<?> list)) return List.of();
            return list.stream().limit(10).filter(Map.class::isInstance).map(item -> {
                Map<?, ?> source = (Map<?, ?>) item;
                Map<String, Object> job = new LinkedHashMap<>();
                job.put("title", source.get("title"));
                job.put("company", source.get("company_name"));
                job.put("location", source.get("location"));
                job.put("url", source.get("apply_options"));
                job.put("source", "Google Jobs");
                return job;
            }).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }
}
