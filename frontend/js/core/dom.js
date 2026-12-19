const trusted = new WeakSet();
function escape(value) {
  if (Array.isArray(value)) return value.map(escape).join("");
  if (trusted.has(value)) return String(value);
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
/** Compose markup with escaped text and quoted attribute values. */
export function html(strings, ...values) {
  const result = new String(
    String.raw({ raw: strings }, ...values.map(escape)),
  );
  trusted.add(result);
  return result;
}
/** Replace the contents of a host using trusted templates only. */
export function render(host, markup) {
  host.innerHTML = escape(markup);
}
