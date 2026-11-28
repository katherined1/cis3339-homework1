// Turns request values into trimmed strings.
// Anything that isn't a string or number (e.g. an object like { "$gt": "" }) becomes ''
// so it can't be used to inject MongoDB query operators.
function clean(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).trim();
  }
  return '';
}

// Returns a list of the field labels whose values are empty.
function missingFields(values, labels) {
  return Object.keys(labels).filter((key) => !values[key]).map((key) => labels[key]);
}

// Escapes characters that have special meaning in a regular expression.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { clean, missingFields, escapeRegex };
