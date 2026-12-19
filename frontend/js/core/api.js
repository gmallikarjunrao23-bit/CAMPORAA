import { t as translate } from "../i18n/en.js";
import { base } from "./config.js";
import { session, logout } from "./auth.js";
/**
 * Call Track A. Writes are never retried automatically.
 * @template T
 * @param {string} path
 * @param {{body?:object, signal?:AbortSignal, file?:boolean, progress?:(n:number)=>void}} options
 * @returns {Promise<T>}
 */
export async function api(path, { body, signal, file = false, progress } = {}) {
  const token = ["/login", "/register", "/classes"].includes(path)
    ? null
    : session()?.token;
  const form = body instanceof FormData;
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    const result = await new Promise((resolve, reject) => {
      const req = new XMLHttpRequest();
      req.open(body ? "POST" : "GET", base + path);
      req.timeout = file || form ? 90000 : 18000;
      if (token) req.setRequestHeader("Authorization", "Bearer " + token);
      if (body && !form)
        req.setRequestHeader("Content-Type", "application/json");
      if (file) req.responseType = "blob";
      if (progress)
        (form ? req.upload : req).onprogress = (e) => {
          if (e.lengthComputable)
            progress(Math.round((e.loaded * 100) / e.total));
        };
      req.onload = () => resolve(req);
      req.onerror = req.ontimeout = () => resolve(null);
      req.onabort = () =>
        reject(new DOMException(translate("app.cancelled"), "AbortError"));
      const cancel = () => req.abort();
      signal?.addEventListener("abort", cancel, { once: true });
      req.onloadend = () => signal?.removeEventListener("abort", cancel);
      req.send(form ? body : body ? JSON.stringify(body) : null);
    });
    signal?.throwIfAborted();
    const code = result?.status || 0;
    if (
      !body &&
      attempt < 2 &&
      navigator.onLine &&
      (!code || [502, 503, 504].includes(code))
    ) {
      await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
      continue;
    }
    if (file && code === 200) {
      const raw = result.getResponseHeader("Content-Disposition") || "";
      let name =
        raw.match(/filename\*=UTF-8''([^;]+)/i)?.[1] ||
        raw.match(/filename="?([^";]+)/i)?.[1] ||
        "download";
      try {
        name = decodeURIComponent(name);
      } catch {
        /* Keep the original filename. */
      }
      return { blob: result.response, name: name.split(/[\\/]/).pop() };
    }
    let data;
    try {
      data = JSON.parse(
        file ? await result.response.text() : result.responseText,
      );
    } catch {
      /* Non-JSON gateway error. */
    }
    if (code === 204) return {};
    if (code >= 200 && code < 300 && data != null) return data;
    if (token && code === 401 && session()?.token === token) logout(true);
    const error = new Error(
      data?.error ||
        (!code
          ? translate(
              "app.cannot.reach.the.campus.server.check.your.connection",
            )
          : translate("app.the.server.could.not.complete.this.request")),
    );
    error.status = code;
    error.requestId = data?.request_id;
    throw error;
  }
}
