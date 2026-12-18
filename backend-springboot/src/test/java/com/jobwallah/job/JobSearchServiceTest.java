package com.jobwallah.job;

import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.config.AppProperties;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

class JobSearchServiceTest {

    @Test
    void normalizesGoogleJobsApplyOptionsForTheFrontend() {
        Map<String, Object> source = Map.of(
                "title", "Platform Engineer",
                "company_name", "Example Company",
                "location", "Remote",
                "description", "Build reliable services.",
                "detected_extensions", Map.of(
                        "schedule_type", "Full-time",
                        "posted_at", "2 days ago",
                        "salary", "$120,000 a year"
                ),
                "apply_options", List.of(Map.of(
                        "title", "Company careers",
                        "link", "https://jobs.example.com/platform-engineer"
                ))
        );

        Map<String, Object> job = JobSearchService.normalizeGoogleJob(source);

        assertThat(job)
                .containsEntry("title", "Platform Engineer")
                .containsEntry("company", "Example Company")
                .containsEntry("jobType", "Full-time")
                .containsEntry("postedDate", "2 days ago")
                .containsEntry("salary", "$120,000 a year")
                .containsEntry("applyLink", "https://jobs.example.com/platform-engineer");
    }

    @Test
    void rejectsNonHttpsApplyLinks() {
        Map<String, Object> source = Map.of(
                "title", "Platform Engineer",
                "apply_options", List.of(Map.of(
                        "title", "Unsafe link",
                        "link", "javascript:alert(1)"
                ))
        );

        Map<String, Object> job = JobSearchService.normalizeGoogleJob(source);

        assertThat(job.get("applyLink")).isNull();
    }

    @Test
    void fallsBackToGoogleShareLinkWhenNoApplyOptionIsAvailable() {
        Map<String, Object> source = Map.of(
                "title", "Platform Engineer",
                "share_link", "https://www.google.com/search?jobs=platform-engineer"
        );

        Map<String, Object> job = JobSearchService.normalizeGoogleJob(source);

        assertThat(job.get("applyLink"))
                .isEqualTo("https://www.google.com/search?jobs=platform-engineer");
    }

    @Test
    void missingSerpApiKeyDoesNotConsumeFreeSearchAllowance() {
        User user = new User();
        user.setId("user-1");
        user.setJobSearchCount(2);
        user.setLastJobSearch(Instant.now());
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> new JobSearchService(
                userRepository, new AppProperties(), RestClient.create())
                .search("user-1", new JobSearchRequest("engineer", null, null, null, null, "past Week")))
                .isInstanceOf(ExternalServiceException.class)
                .hasMessageContaining("SERPAPI_API_KEY");

        assertThat(user.getJobSearchCount()).isEqualTo(2);
    }

    @Test
    void failedSerpApiRequestDoesNotConsumeFreeSearchAllowance() {
        User user = new User();
        user.setId("user-1");
        user.setJobSearchCount(2);
        user.setLastJobSearch(Instant.now());
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        AppProperties properties = new AppProperties();
        properties.getJobs().setSerpapiKey("test-serp-key");
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(
                        "https://serpapi.com/search?engine=google_jobs&q=engineer&api_key=test-serp-key"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY)
                        .body("{\"error\":\"provider unavailable\"}"));

        assertThatThrownBy(() -> new JobSearchService(
                userRepository, properties, builder.build())
                .search("user-1", new JobSearchRequest("engineer", null, null, null, null, "past Week")))
                .isInstanceOf(ExternalServiceException.class);

        assertThat(user.getJobSearchCount()).isEqualTo(2);
        server.verify();
    }

    @Test
    void filtersGoogleJobsByTheirPostedAge() {
        Map<String, Object> job = Map.of("postedDate", "2 days ago");

        assertThat(JobSearchService.matchesDatePosted(job, "past Week")).isTrue();
        assertThat(JobSearchService.matchesDatePosted(job, "24hr")).isFalse();
    }
}
