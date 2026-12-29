package io.kafbat.ui.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.apache.kafka.clients.admin.TopicDescription;
import org.apache.kafka.common.Node;
import org.apache.kafka.common.TopicPartitionInfo;
import org.junit.jupiter.api.Test;

class InternalClusterStateTest {

  @Test
  void usesPerBrokerRatesWhenPresent() {
    var result = InternalClusterState.sumWithTopicFallback(
        Map.of(1, new BigDecimal("10"), 2, new BigDecimal("5")),
        Map.of("ignored", new BigDecimal("999")));
    assertThat(result).isEqualByComparingTo("15");
  }

  @Test
  void fallsBackToTopicRatesWhenPerBrokerRatesEmpty() {
    // brokers that don't expose the topic-less BrokerTopicMetrics aggregate (e.g. cp-kafka over JMX)
    var result = InternalClusterState.sumWithTopicFallback(
        Map.of(),
        Map.of("topicA", new BigDecimal("3.0"), "topicB", new BigDecimal("4.5")));
    assertThat(result).isEqualByComparingTo("7.5");
  }

  @Test
  void returnsNullWhenNeitherSourceHasRates() {
    assertThat(InternalClusterState.sumWithTopicFallback(Map.of(), Map.of())).isNull();
  }

  @Test
  void findsAnOfflineBrokerThatStillHoldsReplicas() {
    var online = new Node(1, "kafka1", 9092);
    var alsoOnline = new Node(2, "kafka2", 9092);
    var offline = new Node(3, "", -1);
    var topic = new TopicDescription("t", false, List.of(
        new TopicPartitionInfo(0, online, List.of(online, offline), List.of(online)),
        new TopicPartitionInfo(1, null, List.of(offline), List.of())));

    assertThat(InternalClusterState.findOfflineBrokerIds(List.of(online, alsoOnline), Stream.of(topic)))
        .containsExactly(3);
    assertThat(InternalClusterState.findOfflineBrokerIds(List.of(online, alsoOnline), Stream.empty())).isEmpty();
  }
}
