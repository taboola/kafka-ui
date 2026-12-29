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
  // The time grows with this size: the slowest pattern of size 500 takes about 1 s for 5000 names.
  private static final int MAX_REGEX_SIZE = 500;
  private static final Pattern COUNTED_REPEAT = Pattern.compile("\\{(\\d+)(?:,(\\d*))?\\}");

  private SearchMatcher() {
  }

  static Predicate<String> of(String search) {
    String query = search.trim();
    Predicate<String> contains = name -> CI.contains(name, query);
    if (sizeOf(query) > MAX_REGEX_SIZE) {
      return contains;
    }
    try {
      // RE2 runs in linear time: no pattern can hang the server.
      Pattern pattern = Pattern.compile(query, Pattern.CASE_INSENSITIVE);
      return contains.or(name -> name != null && pattern.matcher(name).find());
    } catch (PatternSyntaxException e) {
      return contains;
    }
  }

  // Upper bound: a repeat of one character adds its count, a repeat of a group multiplies the whole pattern.
  private static double sizeOf(String regex) {
    double size = regex.length();
    double factor = 1;
    var repeats = COUNTED_REPEAT.matcher(regex);
    while (repeats.find()) {
      String max = repeats.group(2);
      double count = Double.parseDouble(max == null || max.isEmpty() ? repeats.group(1) : max);
      if (repeats.start() > 0 && regex.charAt(repeats.start() - 1) == ')') {
        factor *= Math.max(1, count);
      } else {
        size += count;
      }
    }
    return size * factor;
  }
}
