package io.kafbat.ui.service.index;

import io.kafbat.ui.model.InternalTopic;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Stream;

public class FilterTopicIndex implements TopicsIndex {
  private Collection<InternalTopic> topics;

  public FilterTopicIndex(Collection<InternalTopic> topics) {
    this.topics = topics;
  }

  @Override
  public List<InternalTopic> find(String search, Boolean showInternal, String sort,
                                  boolean fts, Integer count) {
    if (search == null || search.isBlank()) {
      return new ArrayList<>(this.topics);
    }
    Predicate<String> matcher = SearchMatcher.of(search);
    Stream<InternalTopic> stream = topics.stream().filter(topic -> !topic.isInternal()
            || showInternal != null && showInternal)
        .filter(topic -> matcher.test(topic.getName()));

    return stream.toList();
  }

  @Override
  public void close() throws Exception {

  }
}
