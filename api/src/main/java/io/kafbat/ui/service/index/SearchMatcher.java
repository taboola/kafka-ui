package io.kafbat.ui.service.index;

import static org.apache.commons.lang3.Strings.CI;

import com.google.re2j.Pattern;
import com.google.re2j.PatternSyntaxException;
import java.util.function.Predicate;

/**
 * Case-insensitive search in names. A name matches if it contains the query, or if the query is a valid
 * regular expression that finds something in the name (e.g. {@code ^orders\.}, {@code v[12]$}).
 */
final class SearchMatcher {
  // RE2 copies the pattern for each counted repeat: x{1000} costs 1000 times x, and nested repeats multiply.
  private static final int MAX_REGEX_SIZE = 2000;
  private static final Pattern COUNTED_REPEAT = Pattern.compile("\\{(\\d+)(?:,(\\d*))?\\}");

  private SearchMatcher() {
  }

  static Predicate<String> of(String query) {
    Predicate<String> contains = name -> CI.contains(name, query);
    if (sizeOf(query) > MAX_REGEX_SIZE) {
      return contains;
    }
    try {
      // RE2 runs in linear time, so a query from a user cannot block the server.
      Pattern pattern = Pattern.compile(query, Pattern.CASE_INSENSITIVE);
      return contains.or(name -> name != null && pattern.matcher(name).find());
    } catch (PatternSyntaxException e) {
      return contains;
    }
  }

  // Upper bound: takes every repeat as if it was nested in the others.
  private static double sizeOf(String regex) {
    double size = regex.length();
    var repeats = COUNTED_REPEAT.matcher(regex);
    while (repeats.find()) {
      String max = repeats.group(2);
      size *= Math.max(1, Double.parseDouble(max == null || max.isEmpty() ? repeats.group(1) : max));
    }
    return size;
  }
}
