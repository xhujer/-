(function () {
  "use strict";
  const BASE = "https://m.dian115.com";
  const STORE = { cookie: "dian115_cookie", notified: "dian115_notified" };
  const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  let finished = false;
  function done(v) { if (!finished) { finished = true; typeof v === "undefined" ? $done() : $done(v); } }
  function notify(t, s, b) { const msg = [s, b].filter(Boolean).join("\n"); console.log(t + "\n" + msg); try { $notification.post(t, s || "", b || ""); } catch (_) {} }
  function mask(v) { v = String(v || ""); return v.length <= 4 ? "***" : v.slice(0, 2) + "***" + v.slice(-2); }
  function header(h, name) { const t = name.toLowerCase(); for (const k of Object.keys(h || {})) if (k.toLowerCase() === t) return String(h[k] || ""); return ""; }
  function parseCookies(str) { const o = {}; String(str || "").split(";").forEach(p => { const i = p.indexOf("="); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); return o; }
  function cookieStr(o) { return Object.keys(o).filter(k => o[k]).map(k => k + "=" + o[k]).join("; "); }

  // ---- SHA-256 (pure JS) ----
  const K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256(bytes) {
    let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const msg = bytes.slice(); const bitLen = bytes.length * 8;
    msg.push(0x80); while (msg.length % 64 !== 56) msg.push(0);
    for (let i = 7; i >= 0; i--) msg.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 0xff);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < msg.length; off += 64) {
      const w = new Array(64);
      for (let i = 0; i < 16; i++) w[i] = (msg[off+i*4]<<24)|(msg[off+i*4+1]<<16)|(msg[off+i*4+2]<<8)|msg[off+i*4+3];
      for (let i = 16; i < 64; i++) { const s0 = rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3); const s1 = rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10); w[i] = (w[i-16]+s0+w[i-7]+s1)|0; }
      let [a,b,c,d,e,f,g,hh] = h;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e,6)^rotr(e,11)^rotr(e,25), ch = (e&f)^(~e&g);
        const t1 = (hh+S1+ch+K256[i]+w[i])|0, S0 = rotr(a,2)^rotr(a,13)^rotr(a,22), maj = (a&b)^(a&c)^(b&c);
        const t2 = (S0+maj)|0; hh=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      h = h.map((v, i) => (v + [a,b,c,d,e,f,g,hh][i])|0);
    }
    const out = []; h.forEach(v => { for (let i = 3; i >= 0; i--) out.push((v >>> (i*8)) & 0xff); });
    return out;
  }
  function utf8(s) { const o = []; for (let i = 0; i < s.length; i++) { let c = s.charCodeAt(i); if (c < 0x80) o.push(c); else if (c < 0x800) o.push(0xc0|(c>>6), 0x80|(c&63)); else o.push(0xe0|(c>>12), 0x80|((c>>6)&63), 0x80|(c&63)); } return o; }
  function b64url(bytes) { const t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"; let o = ""; for (let i = 0; i < bytes.length; i += 3) { const a = bytes[i], b = bytes[i+1], c = bytes[i+2]; o += t[a>>2] + t[((a&3)<<4)|((b||0)>>4)]; if (b !== undefined) o += t[((b&15)<<2)|((c||0)>>6)]; if (c !== undefined) o += t[c&63]; } return o; }
  function randBytes(n) { const o = []; for (let i = 0; i < n; i++) o.push(Math.floor(Math.random()*256)); return o; }

  // ---- ECDSA P-256 (BigInt) ----
  const P = BigInt("0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff");
  const A = P - 3n;
  const GX = BigInt("0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296");
  const GY = BigInt("0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5");
  const N = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551");
  const mod = (a, m) => ((a % m) + m) % m;
  function modInv(a, m) { let [or, r] = [mod(a, m), m], [os, s] = [1n, 0n]; while (r) { const q = or / r; [or, r] = [r, or - q*r]; [os, s] = [s, os - q*s]; } return mod(os, m); }
  function ptAdd(p1, p2) {
    if (!p1) return p2; if (!p2) return p1;
    let lam;
    if (p1.x === p2.x) { if (mod(p1.y + p2.y, P) === 0n) return null; lam = mod((3n*p1.x*p1.x + A) * modInv(2n*p1.y, P), P); }
    else lam = mod((p2.y - p1.y) * modInv(p2.x - p1.x, P), P);
    const x = mod(lam*lam - p1.x - p2.x, P);
    return { x, y: mod(lam*(p1.x - x) - p1.y, P) };
  }
  function ptMul(k, pt) { let r = null, add = pt || { x: GX, y: GY }; while (k > 0n) { if (k & 1n) r = ptAdd(r, add); add = ptAdd(add, add); k >>= 1n; } return r; }
  function bytesToBig(b) { let v = 0n; b.forEach(x => v = (v << 8n) | BigInt(x)); return v; }
  function bigTo32(v) { const o = []; for (let i = 31; i >= 0; i--) o.push(Number((v >> BigInt(i*8)) & 255n)); return o; }
  function randScalar() { let v; do { v = bytesToBig(randBytes(32)); } while (v === 0n || v >= N); return v; }
  function ecSign(priv, msgBytes) {
    const z = bytesToBig(sha256(msgBytes));
    while (true) {
      const k = randScalar(), R = ptMul(k), r = mod(R.x, N);
      if (!r) continue;
      const s = mod(modInv(k, N) * (z + r * priv), N);
      if (s) return bigTo32(r).concat(bigTo32(s));
    }
  }

  // ---- capture ----
  function capture() {
    const cookies = parseCookies(header($request.headers, "Cookie"));
    const token = cookies["portal_token"] || cookies["__Host-portal_token"];
    if (!token) return done();
    const prev = $persistentStore.read(STORE.cookie) || "";
    const prevCookies = parseCookies(prev);
    const merged = Object.assign({}, prevCookies, { portal_token: token });
    if (cookies["__Host-portal_token"]) merged["__Host-portal_token"] = cookies["__Host-portal_token"];
    if (cookieStr(merged) !== prev) $persistentStore.write(cookieStr(merged), STORE.cookie);
    const isNew = !(prevCookies["portal_token"] || prevCookies["__Host-portal_token"]);
    if (isNew && !$persistentStore.read(STORE.notified)) {
      $persistentStore.write("1", STORE.notified);
      notify("Dian115签到", "账号获取成功", "账号 " + mask(token));
    }
    done();
  }

  // ---- http ----
  function req(method, path, headers, body) {
    return new Promise(resolve => {
      const opts = { url: BASE + path, headers, timeout: 30000 };
      if (body !== undefined) opts.body = body;
      $httpClient[method.toLowerCase()](opts, (err, resp, data) => {
        let json = null; try { json = JSON.parse(data || ""); } catch (_) {}
        resolve({ err, status: resp ? Number(resp.status || resp.statusCode || 0) : 0, headers: resp ? resp.headers : {}, json, data: data || "" });
      });
    });
  }
  function setCookies(respHeaders, jar) {
    const raw = header(respHeaders, "Set-Cookie");
    if (!raw) return;
    raw.split(/,(?=\s*[A-Za-z0-9_-]+=)/).forEach(part => {
      const first = part.split(";")[0], i = first.indexOf("=");
      if (i > 0) jar[first.slice(0, i).trim()] = first.slice(i + 1).trim();
    });
  }

  async function signin() {
    const saved = $persistentStore.read(STORE.cookie) || "";
    const jar = parseCookies(saved);
    if (!(jar["portal_token"] || jar["__Host-portal_token"])) {
      notify("Dian115签到", "未获取账号", "打开 m.dian115.com 登录一次");
      return done();
    }
    const priv = randScalar(), pub = ptMul(priv);
    const baseHeaders = ref => ({
      "User-Agent": UA, "Accept": "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9", "Referer": BASE + ref,
      "X-Requested-With": "XMLHttpRequest", "Cookie": cookieStr(jar),
    });
    let proof = "", offsetMs = 0, sessionId = "";
    async function handshake() {
      const ch = await req("GET", "/api/portal/auth/browser-challenge", baseHeaders("/me/signin"));
      setCookies(ch.headers, jar);
      if (ch.json && ch.json.enabled === false) { proof = ""; sessionId = ""; return; }
      proof = ch.json && ch.json.proof ? String(ch.json.proof) : "";
      if (!proof) throw new Error("浏览器证明获取失败 HTTP " + ch.status);
      const h = baseHeaders("/me/signin");
      h["Content-Type"] = "application/json"; h["x-portal-browser-proof"] = proof;
      const sess = await req("POST", "/api/portal/auth/browser-session", h,
        JSON.stringify({ public_jwk: { kty: "EC", crv: "P-256", x: b64url(bigTo32(pub.x)), y: b64url(bigTo32(pub.y)) }, signature_version: 2 }));
      setCookies(sess.headers, jar);
      if (sess.json && sess.json.server_time_ms) offsetMs = Number(sess.json.server_time_ms) - Date.now();
      if (sess.json && sess.json.enabled === false) { proof = ""; sessionId = ""; return; }
      if (sess.json && sess.json.session_id) sessionId = String(sess.json.session_id);
      if (sess.status !== 200) throw new Error("浏览器会话失败 HTTP " + sess.status);
    }
    function signed(method, path, ref) {
      const ts = String(Date.now() + offsetMs), nonce = b64url(randBytes(24));
      const canonical = sessionId
        ? "portal-browser-request/v2\n" + sessionId + "\n" + method + "\n" + path + "\n" + ts + "\n" + nonce
        : "portal-browser-request/v1\n" + method + "\n" + path.split("?")[0] + "\n" + ts + "\n" + nonce;
      const h = baseHeaders(ref);
      if (!proof) return h;
      h["x-portal-browser-proof"] = proof;
      if (sessionId) { h["x-portal-browser-version"] = "2"; h["x-portal-browser-session"] = sessionId; }
      h["x-portal-browser-ts"] = ts; h["x-portal-browser-nonce"] = nonce;
      h["x-portal-browser-sig"] = b64url(ecSign(priv, utf8(canonical)));
      return h;
    }
    async function api(method, path, ref, body) {
      let h = signed(method, path, ref);
      if (body !== undefined) h["Content-Type"] = "application/json";
      let r = await req(method, path, h, body);
      setCookies(r.headers, jar);
      const code = r.json ? String(r.json.code || "") : "";
      if (code === "browser_proof_required" || code === "browser_proof_invalid") {
        delete jar["__Host-portal_browser"];
        await handshake();
        h = signed(method, path, ref);
        if (body !== undefined) h["Content-Type"] = "application/json";
        r = await req(method, path, h, body);
        setCookies(r.headers, jar);
      }
      if (r.status === 0 || r.status >= 500) {
        await new Promise(res => setTimeout(res, 2000));
        h = signed(method, path, ref);
        if (body !== undefined) h["Content-Type"] = "application/json";
        r = await req(method, path, h, body);
        setCookies(r.headers, jar);
      }
      return r;
    }
    try {
      await handshake();
      const r = await api("POST", "/api/portal/signin", "/me/signin", JSON.stringify({ mode: "normal" }));
      const j = r.json || {}, code = String(j.code || "");
      let user = {};
      if (code === "already_signed" || (r.status === 200 && (code === "ok" || code === "0" || code === ""))) {
        const me = await api("GET", "/api/portal/me", "/me");
        user = me.json && me.json.user ? me.json.user : {};
      }
      const pad = n => String(n).padStart(2, "0");
      function fmtTime(s) {
        const d = new Date(s);
        if (isNaN(d)) return String(s || "").replace("T", " ").slice(0, 19);
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
      }
      function desc(it) {
        const amt = Number(it.delta !== undefined ? it.delta : it.amount);
        if (it.reason === "signin") return "签到成功，获得 " + amt + " 积分";
        if (it.reason === "signin_lucky") return amt >= 0 ? "运气签到，获得 " + amt + " 积分" : "运气签到，扣除 " + Math.abs(amt) + " 积分";
        return it.note || it.description || it.desc || it.title || it.reason || it.type || "积分变动";
      }
      function amtText(it) {
        const amt = it.delta !== undefined ? it.delta : (it.amount !== undefined ? it.amount : (it.change !== undefined ? it.change : it.points));
        return amt === undefined ? "" : ((Number(amt) > 0 ? "+" : "") + amt + " 积分");
      }
      async function history() {
        try {
          const h = await api("GET", "/api/portal/me/points/ledger?page=1&size=3", "/me/points");
          if (h.status !== 200 || !h.json) return [];
          const d = h.json.data || h.json;
          const arr = Array.isArray(d) ? d : (d.items || d.records || d.list || h.json.items || h.json.records);
          return Array.isArray(arr) ? arr.slice(0, 3) : [];
        } catch (_) { return []; }
      }
      const streak = j.streak_after !== undefined ? j.streak_after : (j.consecutive_signin !== undefined ? j.consecutive_signin : user.consecutive_signin);
      async function report(statusText) {
        const items = await history();
        const lines = ["📌 签到结果", "🎁 " + statusText,
          "签到模式：" + (j.mode === "lucky" ? "运气签到" : "普通签到"),
          "用户昵称：" + (user.nickname || user.username || "账号")];
        if (user.id !== undefined) lines.push("用户ID：" + user.id);
        const points = j.new_balance !== undefined ? j.new_balance : user.points;
        if (points !== undefined) lines.push("当前积分：" + points);
        if (streak !== undefined) lines.push("连签天数：" + streak + " 天");
        if (items.length) {
          const it = items[0];
          lines.push("", "最新变动：" + fmtTime(it.created_at || it.time || it.date),
            "变动数值：" + amtText(it), "内容描述：" + desc(it), "", "📝 积分日志：");
          items.forEach(x => lines.push("- " + fmtTime(x.created_at || x.time || x.date) + "：" + amtText(x) + " " + desc(x)));
        }
        console.log(lines.join("\n"));
        try { $notification.post("Dian115签到", "", lines.join("\n")); } catch (_) {}
      }
      if (code === "already_signed") {
        await report("今天已经签到");
      } else if (r.status === 200 && (code === "ok" || code === "0" || code === "")) {
        await report("签到成功");
      } else if (r.status === 401 || ["unauthorized","auth_required","invalid_token","token_revoked","no_token"].includes(code)) {
        $persistentStore.write("", STORE.notified);
        notify("Dian115签到", "登录失效", "重新打开 m.dian115.com 登录");
      } else {
        notify("Dian115签到", "签到失败", (j.message || j.msg || ("HTTP " + r.status)) + (code ? " (" + code + ")" : ""));
      }
      // persist refreshed cookies silently
      const keep = {};
      ["portal_token", "__Host-portal_token"].forEach(k => { if (jar[k]) keep[k] = jar[k]; });
      if (Object.keys(keep).length) $persistentStore.write(cookieStr(keep), STORE.cookie);
    } catch (e) {
      notify("Dian115签到", "签到失败", String(e && e.message || e).slice(0, 120));
    }
    done();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { sha256, utf8, b64url, ecSign, ptMul, randScalar, bigTo32 };
  } else if (typeof $request !== "undefined" && $request && $request.headers) {
    capture();
  } else {
    signin();
  }
})();
