type FormValue = string | number | boolean | File | string[] | null | undefined;

/**
 * Builds a multipart body. Empty values are skipped and arrays become repeated
 * fields. The browser sets the Content-Type header and its boundary.
 */
export const toFormData = (values: Record<string, FormValue>) => {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === undefined) continue;
    for (const entry of Array.isArray(value) ? value : [value]) {
      body.append(key, entry instanceof File ? entry : String(entry));
    }
  }
  return body;
};
