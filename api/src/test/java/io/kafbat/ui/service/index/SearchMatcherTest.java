package io.kafbat.ui.service.index;

import static java.time.Duration.ofSeconds;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

import io.kafbat.ui.model.InternalTopic;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class SearchMatcherTest {

  @ParameterizedTest
  @CsvSource({
      "^orders\\.,        orders.v1,      true",
      "^orders\\.,        old.orders.v1,  false",
      "V[12]$,            orders.v2,      true",
      "V[12]$,            orders.v3,      false",
      "orders|payments,   payments.dlq,   true",
      "ORDERS,            orders.v1,      true",
      "logs-\\d{4}$,       logs-2026,      true",
      "logs-\\d{4}$,       logs-26,        false",
      "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}, app-0a1b2c3d-0a1b-0a1b-0a1b-0a1b2c3d4e5f, true",
      "(ab){2}$,          abab,           true",
      // plain text with regex characters is still found
      "a+b,               User:a+b,       true",
      // not a valid regex: plain text
      "foo[,              foo[1],         true",
      "foo[,              foo1,           false",
  })
  void matches(String query, String name, boolean expected) {
    assertThat(SearchMatcher.of(query).test(name)).isEqualTo(expected);
  }

  @Test
  void slowOrHugePatternDoesNotBlock() {
    assertTimeoutPreemptively(ofSeconds(5), () -> {
      assertThat(SearchMatcher.of("(a+)+$").test("a".repeat(249) + "!")).isFalse();
      assertThat(SearchMatcher.of("((a{1000}){1000}){1000}").test("a")).isFalse();
      assertThat(SearchMatcher.of("(a{1,99999999999999999999}){9,}").test("a")).isFalse();
      assertThat(SearchMatcher.of("(".repeat(100_000)).test("a")).isFalse();
      assertThat(SearchMatcher.of("(?:(?:a{99}){99}){99}").test("a".repeat(249))).isFalse();
    });
  }

  @ParameterizedTest
  @ValueSource(strings = {"a{0,40}\\Q\\E{0,40}", "(a?a?)\\Q\\E{0,400}"})
  void repeatAfterEmptyQuoteCountsAsNested(String query) {
    // too big for a regex, so only the plain text is found
    assertThat(SearchMatcher.of(query).test("a")).isFalse();
    assertThat(SearchMatcher.of(query).test(query)).isTrue();
  }

  @Test
  void ignoresSpacesAroundTheQuery() {
    assertThat(SearchMatcher.of(" ^orders ").test("orders.v1")).isTrue();
  }

  @Test
  void topicSearchUsesRegexAndHidesInternalTopics() {
    var index = new FilterTopicIndex(List.of(
        topic("orders.v1", false), topic("old.orders.v1", false), topic("orders.changelog", true)));

    assertThat(index.find("^orders", false, false, null))
        .extracting(InternalTopic::getName).containsExactly("orders.v1");
    assertThat(index.find("^orders", true, false, null))
        .extracting(InternalTopic::getName).containsExactly("orders.v1", "orders.changelog");
  }

  private static InternalTopic topic(String name, boolean internal) {
    return InternalTopic.builder().name(name).internal(internal).partitions(Map.of()).build();
  }
}
