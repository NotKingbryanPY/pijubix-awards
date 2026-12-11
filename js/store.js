/* Capa de datos: Firebase Realtime Database (REST) o localStorage en modo demo. */
(function () {
  const C = window.AWARDS_CONFIG;
  const base = (C.firebaseDbUrl || "").trim().replace(/\/+$/, "");
  const ns = (C.dbNamespace || "premios").replace(/^\/+|\/+$/g, "");
  const remote = !!base;
  const LS = "premios-db::" + ns;

  const parts = (p) => p.split("/").filter(Boolean);
  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; }
  };
  const writeLocal = (d) => localStorage.setItem(LS, JSON.stringify(d));
  const url = (path) => `${base}/${ns}/${path}.json`;

  async function get(path) {
    if (remote) {
      const r = await fetch(url(path), { cache: "no-store" });
      if (!r.ok) throw new Error("Error al leer (" + r.status + ")");
      return r.json();
    }
    let cur = readLocal();
    for (const k of parts(path)) {
      if (cur == null || typeof cur !== "object") return null;
      cur = cur[k];
    }
    return cur === undefined ? null : cur;
  }

  async function put(path, val) {
    if (remote) {
      const r = await fetch(url(path), {
        method: val === null ? "DELETE" : "PUT",
        body: val === null ? undefined : JSON.stringify(val)
      });
      if (!r.ok) throw new Error("Error al guardar (" + r.status + ")");
      return;
    }
    const d = readLocal();
    const ks = parts(path);
    let cur = d;
    ks.slice(0, -1).forEach((k) => {
      if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
      cur = cur[k];
    });
    const last = ks[ks.length - 1];
    if (val === null) delete cur[last]; else cur[last] = val;
    writeLocal(d);
  }

  window.Store = { get, put, del: (p) => put(p, null), remote };
})();
