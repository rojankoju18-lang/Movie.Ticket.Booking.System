// Converts a backend error response into { field: message } plus a general message
export function getErrors(err) {
  const data = err.response?.data;
  const fields = {};
  data?.errors?.forEach((e) => { fields[e.field] = e.message; });
  return { fields, general: data?.message || "Can't reach the server. Check your connection and try again." };
}