function rowLabel(index) {
  let label = '';
  let value = index;
  while (value >= 0) {
    label = String.fromCharCode((value % 26) + 65) + label;
    value = Math.floor(value / 26) - 1;
  }
  return label;
}

exports.getSeatLabels = (capacity) =>
  Array.from({ length: capacity }, (_, index) =>
    `${rowLabel(Math.floor(index / 10))}${(index % 10) + 1}`
  );
