(function () {
  "use strict";
  const BASE = "https://jkforum.net";
  const API = BASE + "/api/jkf-dailysign/v1/DailySign";
  const KEY = "jkf_accounts_v1";
  const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3 Mobile/15E148 Safari/604.1";
  let finished = false;
  function done(v) { if (!finished) { finished = true; typeof v === "undefined" ? $done() : $done(v); } }
  function notify(t, s, b) { try { $notification.post(t, s || "", b || ""); } catch (_) {} }
  function load() { try { return JSON.parse($persistentStore.read(KEY) || "[]"); } catch (_) { return []; } }
  function save(a) { $persistentStore.write(JSON.stringify(a), KEY); }
  function header(h, name) {
    const t = name.toLowerCase();
    for (const k of Object.keys(h || {})) if (k.toLowerCase() === t) return h[k];
    return "";
  }
  function cookieVal(cookie, name) {
    const m = String(cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
    return m ? m[1] : "";
  }
  // jkf-ap-pot 是 JWT，payload 里有 uid/expire（扩展版同法），取不到返回 null
  function jwtPayload(jwt) {
    try {
      const seg = String(jwt || "").split(".")[1];
      if (!seg) return null;
      const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      let bits = 0, val = 0, out = "";
      for (const ch of seg.replace(/=+$/, "")) {
        const i = c.indexOf(ch); if (i < 0) return null;
        val = (val << 6) | i; bits += 6;
        if (bits >= 8) { bits -= 8; out += String.fromCharCode((val >> bits) & 255); }
      }
      return JSON.parse(decodeURIComponent(escape(out)));
    } catch (_) { return null; }
  }
  function potOf(cookie) {
    let pot = cookieVal(cookie, "jkf-ap-pot");
    try { pot = decodeURIComponent(pot); } catch (_) {}
    return pot;
  }
  function uidOf(cookie) {
    const j = jwtPayload(potOf(cookie));
    return j && j.uid != null ? String(j.uid) : "";
  }
  // JWT 到期时间（毫秒），expire/exp 秒或毫秒都认，取不到返回 0
  function expireOf(cookie) {
    const j = jwtPayload(potOf(cookie));
    const v = j ? Number(j.expire != null ? j.expire : j.exp) : 0;
    if (!v || !isFinite(v)) return 0;
    return v > 1e12 ? v : v * 1000;
  }
  const tagOf = (id, cookie) => { const u = uidOf(cookie); return u ? "UID " + u : "账号"; };
  const APP_VER = "1.0.0.1797925920";
  // 签名（扒自主包）：Ml=ohash v1 objectHash 序列化；tu=SHA256(Ml(v)) 后 62 字母表 Base64 式编码截 10
  function Ml(v) {
    if (v === null) return "Null";
    if (v === undefined) return "Undefined";
    const t = typeof v;
    if (t === "string") return "string:" + v.length + ":" + v;
    if (t === "number") return "number:" + String(v);
    if (t === "boolean") return "bool:" + String(v);
    if (Array.isArray(v)) return "array:" + v.length + ":" + v.map(Ml).join("");
    const ks = Object.keys(v).sort();
    return "object:" + ks.length + ":" + ks.map((k) => Ml(k) + ":" + Ml(v[k]) + ",").join("");
  }
  function sha256Bytes(str) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bin = unescape(encodeURIComponent(str));
    const bytes = [];
    for (let i = 0; i < bin.length; i++) bytes.push(bin.charCodeAt(i));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 255);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < bytes.length; off += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + b) | 0, (H[2] + c) | 0, (H[3] + d) | 0, (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    const out = [];
    for (const x of H) for (let i = 3; i >= 0; i--) out.push((x >>> (i * 8)) & 255);
    return out;
  }
  function tu(v) {
    const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const digest = sha256Bytes(Ml(v));
    let bits = 0, val = 0, out = "";
    for (const byte of digest) {
      val = (val << 8) | byte; bits += 8;
      while (bits >= 6 && out.length < 10) { bits -= 6; out += alpha[((val >> bits) & 63) % 62]; }
      if (out.length >= 10) break;
    }
    return out;
  }
  // expandedSalt：commitShortSha 展开 32 字符（seed=31 倍加 charCode，step=seed%len 或 1，步长循环取字）
  function expandSalt(sha) {
    if (!sha) return "";
    let seed = 0;
    for (let i = 0; i < sha.length; i++) seed = seed * 31 + sha.charCodeAt(i);
    const step = (seed % sha.length) || 1;
    let out = "", idx = 0;
    while (out.length < 32) { out += sha[idx % sha.length]; idx += step; }
    return out.slice(0, 32);
  }
  let SALT = "";
  // err 原文（HTTP 0 时 resp 为空，原因只在 err 里）
  function errText(err) {
    if (!err) return "";
    if (typeof err === "string") return err;
    return err.message || err.error || err.code || JSON.stringify(err);
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // 整体超时兜底：salt/续命卡住不拖死签到
  function withTimeout(p, ms, fallback) {
    return Promise.race([Promise.resolve(p).catch(() => fallback), sleep(ms).then(() => fallback)]);
  }
  function fetchSalt(cookie) {
    return new Promise((resolve) => {
      try {
        $httpClient.get({ url: BASE + "/", headers: { "user-agent": UA, "cookie": cookie || "" }, timeout: 8000 }, (err, resp, data) => {
          const m = String(data || "").match(/commitShortSha\\?["']?\s*[:=]\s*\\?["']([A-Za-z0-9_-]+)\\?["']/);
          SALT = m ? expandSalt(m[1]) : "";
          resolve(SALT);
        });
      } catch (_) { resolve(""); }
    });
  }
  function bodyObj(body) {
    try { return JSON.parse(body); } catch (_) {}
    try {
      const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      let bits = 0, val = 0, out = "";
      for (const ch of String(body).replace(/=+$/, "")) {
        const i = c.indexOf(ch); if (i < 0) return body;
        val = (val << 6) | i; bits += 6;
        if (bits >= 8) { bits -= 8; out += String.fromCharCode((val >> bits) & 255); }
      }
      return JSON.parse(decodeURIComponent(escape(out)));
    } catch (_) { return body; }
  }
  function req(method, url, cookie, body, appVer) {
    return new Promise((resolve) => {
      const date = new Date().toISOString();
      const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
      const bodySig = body ? tu(bodyObj(body)) : "";
      const headers = {
        "accept": method === "GET" ? "*/*" : "application/json", "content-type": "application/json",
        "user-agent": UA, "referer": BASE + "/", "origin": BASE,
        "accept-language": "zh-CN,zh-Hans;q=0.9",
        "sec-fetch-site": "same-origin", "sec-fetch-mode": "cors", "sec-fetch-dest": "empty",
        "x-app-version": appVer || APP_VER,
        "x-signature": tu([path, method, bodySig, date, SALT]), "x-signature-date": date,
        "cookie": cookie
      };
      if (body) headers["x-signature-body"] = bodySig;
      const opt = { url, headers, timeout: 20000 };
      if (body) opt.body = body;
      const fn = method === "PUT" ? $httpClient.put : method === "POST" ? $httpClient.post : $httpClient.get;
      try {
        fn(opt, (err, resp, data) => resolve({ err, status: resp ? resp.status : 0, data: data || "" }));
      } catch (e) { resolve({ err: e, status: 0, data: "" }); }
    });
  }
  function parse(data) { try { return JSON.parse(data); } catch (_) { return null; } }

  // cookie 静默续命：gRPC-Web AccessToken 换新 JWT，失败静默走原 cookie
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function b64EncodeBytes(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
      out += B64[a >> 2] + B64[((a & 3) << 4) | ((b || 0) >> 4)] +
        (b == null ? "=" : B64[((b & 15) << 2) | ((c || 0) >> 6)]) +
        (c == null ? "=" : B64[c & 63]);
    }
    return out;
  }
  function b64DecodeBytes(str) {
    const s = String(str || "").replace(/[^A-Za-z0-9+/=]/g, "");
    const out = [];
    let bits = 0, val = 0;
    for (const ch of s.replace(/=+$/, "")) {
      const i = B64.indexOf(ch); if (i < 0) break;
      val = (val << 6) | i; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((val >> bits) & 255); }
    }
    return out;
  }
  function varintBytes(n) {
    const out = [];
    let v = n;
    do { let b = v % 128; v = Math.floor(v / 128); if (v) b |= 128; out.push(b); } while (v);
    return out;
  }
  // 解析 gRPC-Web 帧，取 protobuf field2 的新 JWT
  function parseAccessTokenResp(data) {
    const bytes = b64DecodeBytes(data);
    let off = 0;
    while (off + 5 <= bytes.length) {
      const flag = bytes[off];
      const len = bytes[off + 1] * 16777216 + bytes[off + 2] * 65536 + bytes[off + 3] * 256 + bytes[off + 4];
      off += 5;
      if (off + len > bytes.length) break;
      const payload = bytes.slice(off, off + len);
      off += len;
      if (flag & 128) continue; // trailer 帧
      let p = 0;
      while (p < payload.length) {
        let tag = 0, shift = 0;
        while (p < payload.length) { const b = payload[p++]; tag += (b & 127) * Math.pow(2, shift); shift += 7; if (!(b & 128)) break; }
        const field = Math.floor(tag / 8), wire = tag % 8;
        if (wire === 2) {
          let flen = 0; shift = 0;
          while (p < payload.length) { const b = payload[p++]; flen += (b & 127) * Math.pow(2, shift); shift += 7; if (!(b & 128)) break; }
          const val = payload.slice(p, p + flen); p += flen;
          if (field === 2) return val.map((b) => String.fromCharCode(b)).join("");
        } else if (wire === 0) {
          while (p < payload.length && (payload[p++] & 128)) {}
        } else if (wire === 1) p += 8;
        else if (wire === 5) p += 4;
        else break;
      }
    }
    return "";
  }
  function refreshToken(acct, list) {
    return new Promise((resolve) => {
      try {
        const pot = potOf(acct.cookie);
        const exp = expireOf(acct.cookie);
        if (!pot || !exp || exp <= Date.now()) return resolve(false); // 已过期换不了
        const jwtBytes = [];
        for (let i = 0; i < pot.length; i++) jwtBytes.push(pot.charCodeAt(i) & 255);
        const proto = [0x0a].concat(varintBytes(jwtBytes.length), jwtBytes); // field1 = JWT
        const frame = [0, (proto.length >>> 24) & 255, (proto.length >>> 16) & 255, (proto.length >>> 8) & 255, proto.length & 255].concat(proto);
        $httpClient.post({
          url: "https://gapi-web.pan-legacy.hare200.com/pan.general.member.MemberServiceV2/AccessToken",
          headers: {
            "content-type": "application/grpc-web-text", "accept": "application/grpc-web-text",
            "x-grpc-web": "1", "x-user-agent": "grpc-web-javascript/0.1",
            "user-agent": UA, "origin": BASE, "referer": BASE + "/"
          },
          body: b64EncodeBytes(frame), timeout: 10000
        }, (err, resp, data) => {
          try {
            if (err || !resp || resp.status < 200 || resp.status >= 300) return resolve(false);
            const newJwt = parseAccessTokenResp(data);
            if (!newJwt) return resolve(false);
            const oldUid = uidOf(acct.cookie);
            const newPayload = jwtPayload(newJwt);
            if (!oldUid || !newPayload || String(newPayload.uid) !== oldUid) return resolve(false);
            acct.cookie = String(acct.cookie).replace(/(jkf-ap-pot=)[^;]*/, "$1" + newJwt);
            acct.id = newJwt.slice(-8);
            save(list);
            resolve(true);
          } catch (_) { resolve(false); }
        });
      } catch (_) { resolve(false); }
    });
  }



  async function signPut(cookie, appVer) {
    const mood = 1 + Math.floor(Math.random() * 9);
    const body = JSON.stringify({ moodStickerId: mood, message: "簽到" });
    const errs = [];
    const delays = [5000, 15000, 30000]; // SSL/HTTP0 退避重试最多 3 次
    for (let i = 0; i <= 3; i++) {
      const r = await req("PUT", API, cookie, body, appVer);
      if (r.status === 204 || r.status === 200) return { ok: true, errs };
      const j = parse(r.data);
      if (r.status === 406 && j && (String(j.code) === "406000" || /already sign/i.test(j.message || ""))) return { ok: true, already: true, errs };
      // HTTP 0 = 网络层无响应，原因在 err 原文里，必须带上
      errs.push("HTTP " + r.status + (errText(r.err) ? " " + errText(r.err) : "") + (r.data ? " " + String(r.data).slice(0, 500) : ""));
      if (r.status !== 0 && i >= 2) break;
      if (i < 3) await sleep(r.status === 0 ? delays[i] : 2000 * (i + 1));
    }
    return { ok: false, errs };
  }
  const api = (path) => BASE + "/api" + path;
  async function call(method, path, cookie, body, appVer) {
    const payload = body ? JSON.stringify(body) : undefined;
    const r = await req(method, api(path), cookie, payload, appVer);
    const rj = parse(r.data);
    if (method === "PUT" && path.indexOf("DailySign") >= 0 && r.status === 406 && rj && (String(rj.code) === "406000" || /already sign/i.test(rj.message || ""))) return {};
    if (r.err || r.status < 200 || r.status >= 300) throw new Error(method + " " + path + " HTTP " + r.status + (errText(r.err) ? " " + errText(r.err) : "") + (r.data ? " " + String(r.data).slice(0, 500) : ""));
    return parse(r.data) || {};
  }
  const detail = (t) => (t.details && t.details[0]) || {};
  const remain = (t) => t.isCompleted ? 0 : Math.max(0, (detail(t).goalScore || 0) - (detail(t).progressScore || 0));
  const isSign = (t) => /簽到|签到/i.test(t.name || "");
  const isBoard = (t) => detail(t).type === 4 || /逛逛版區|逛逛版区|瀏覽.*版區|浏览.*版区/i.test(t.name || "");
  const isView = (t) => detail(t).type === 5 || /觀看.*文章|观看.*文章/i.test(t.name || "");
  const isArtLike = (t) => detail(t).type === 3 || /文章.*點讚|文章.*点赞|點讚.*文章|点赞.*文章/i.test(t.name || "");
  const isCmtLike = (t) => detail(t).type === 2 || /留言.*點讚|留言.*点赞|點讚.*留言|点赞.*留言/i.test(t.name || "");

  // 每日任务（学扩展版）：逛版区/看文章/文章点赞/留言点赞，跳过置顶/付费权限/自己帖/已点赞
  async function dailyTasks(cookie, appVer) {
    const lines = [];
    let list = (await call("GET", "/jkf-dailyTask-api/v1/DailyTask", cookie, undefined, appVer)).content || {};
    let tasks = list.tasks || [];
    if (!tasks.length) return ["每日任务：无任务"];
    const todo = tasks.filter((t) => remain(t) > 0);
    // 文章池：任务指定版区优先，否则热门版区（扩展版兜底清单取前几个）
    const boards = [...new Set(tasks.flatMap((t) => (t.details || []).map((d) => d.boardId).filter((b) => b > 0 && b !== 1128)))];
    const pool = [], seen = new Set(), visited = new Set();
    const needPool = todo.some((t) => isView(t) || isArtLike(t) || isCmtLike(t));
    const srcBoards = boards.length ? boards : [506, 520, 393, 522, 555, 374];
    for (const fid of srcBoards) {
      try { await call("GET", "/jkf-forum/v1/Board/" + fid, cookie, undefined, appVer); visited.add(fid); } catch (_) {}
      if (!needPool) continue;
      for (let off = 0; off < 120 && pool.length < 60; off += 40) {
        try {
          const j = await call("GET", "/jkf-forum/v1/Article/" + fid + "?tab=0&sortingType=1&isQueryPin=true&Offset=" + off + "&Limit=40", cookie, undefined, appVer);
          const arts = (j.content && j.content.articles) || [];
          for (const a of arts) {
            if (a.pinType !== 0 || !a.id || (typeof a.readPermission === "number" && a.readPermission > 0)) continue;
            const key = fid + "-" + a.id;
            if (!seen.has(key)) { seen.add(key); pool.push({ fid: String(a.boardId || fid), tid: String(a.id) }); }
          }
          if (arts.length < 40) break;
        } catch (_) { break; }
      }
    }
    const likeKnown = new Map(), triedLike = new Set();
    async function viewOne(a) {
      const j = await call("GET", "/jkf-forum/v1/ArticleThread/" + a.tid, cookie, undefined, appVer);
      const c = j.content || {};
      if (typeof c.like === "boolean") likeKnown.set(a.tid, c.like);
      if (c.reader && c.reader.isAuthor) triedLike.add(a.tid);
      return c;
    }
    for (const t of todo) {
      try {
        if (isBoard(t)) {
          const bid = detail(t).boardId;
          if (bid && !visited.has(bid)) await call("GET", "/jkf-forum/v1/Board/" + bid, cookie, undefined, appVer);
          if (!visited.size && !bid) throw new Error("没有可用版区");
        } else if (isSign(t)) {
          await call("PUT", "/jkf-dailysign/v1/DailySign", cookie, { moodStickerId: 1 + Math.floor(Math.random() * 9), message: "簽到" }, appVer);
        } else if (isView(t)) {
          let n = 0; const goal = remain(t);
          for (const a of pool) { if (n >= goal) break; try { await viewOne(a); n++; } catch (_) {} await sleep(200); }
          if (n < goal) throw new Error("可浏览文章不足 " + n + "/" + goal);
        } else if (isArtLike(t)) {
          let n = 0; const goal = remain(t);
          for (const a of pool) {
            if (n >= goal) break;
            if (triedLike.has(a.tid) || likeKnown.get(a.tid) === true) continue;
            triedLike.add(a.tid);
            try {
              if (likeKnown.get(a.tid) === undefined) { const c = await viewOne(a); if (c.like === true || (c.reader && c.reader.isAuthor)) continue; }
              await call("PUT", "/jkf-forum/v1/ArticleLike/" + a.fid + "/" + a.tid, cookie, undefined, appVer);
              likeKnown.set(a.tid, true); n++;
            } catch (_) {}
            await sleep(200);
          }
          if (n < goal) throw new Error("可点赞文章不足 " + n + "/" + goal);
        } else if (isCmtLike(t)) {
          let n = 0; const goal = remain(t);
          for (const a of pool) {
            if (n >= goal) break;
            try {
              const j = await call("GET", "/jkf-forum/v1/CommentThread/" + a.tid + "?authorOnly=false&sortingType=1&commentSortingColumn=0&Offset=0&Limit=20", cookie, undefined, appVer);
              const cmts = Array.isArray(j.content) ? j.content : (j.content && j.content.comments) || [];
              for (const c of cmts) {
                if (n >= goal) break;
                if (c.likeStatus === 0 && c.id) { await call("PUT", "/jkf-forum/v1/CommentLike/" + a.fid + "/" + c.id, cookie, undefined, appVer); n++; await sleep(200); }
              }
            } catch (_) {}
          }
          if (n < goal) throw new Error("可点赞留言不足 " + n + "/" + goal);
        } else {
          lines.push("⚠️ " + t.name + "：暂不支持的任务类型"); continue;
        }
      } catch (e) { lines.push("❌ " + t.name + "：" + (e.message || e)); }
    }
    // 刷新进度，领任务奖励
    try { const j = await call("GET", "/jkf-dailyTask-api/v1/DailyTask", cookie, undefined, appVer); if (j.content && j.content.tasks) tasks = j.content.tasks; } catch (_) {}
    for (const t of tasks) {
      const d = detail(t);
      if (!t.isCompleted && (d.progressScore || 0) >= (d.goalScore || 0) && (d.goalScore || 0) > 0) {
        try { await call("POST", "/jkf-dailyTask-api/v1/DailyTask/CompleteTask", cookie, { taskId: t.id }, appVer); t.isCompleted = true; }
        catch (e) { lines.push("❌ " + t.name + " 领奖失败：" + (e.message || e)); }
      }
    }
    for (const t of tasks) {
      const d = detail(t);
      lines.push((t.isCompleted ? "✅ " : "⬜ ") + t.name + " " + (d.progressScore || 0) + "/" + (d.goalScore || 0) + (t.dailyStageScore ? "（+" + t.dailyStageScore + "分）" : ""));
    }
    // 阶段奖励（宝箱）
    try {
      let st = (await call("GET", "/jkf-dailyTask-api/v1/DailyStage", cookie, undefined, appVer)).content || {};
      let score = st.progressScore || 0, stages = st.stages || [], claimed = 0;
      for (const sg of stages) {
        if (!sg.isCompleted && score >= (sg.goalScore || 0)) {
          try { await call("POST", "/jkf-dailyTask-api/v1/DailyStage/CompleteStage", cookie, { stageId: sg.id }, appVer); sg.isCompleted = true; claimed++; } catch (_) {}
        }
      }
      lines.push("阶段积分 " + score + "，宝箱 " + stages.filter((x) => x.isCompleted).length + "/" + stages.length + (claimed ? "，本次领 " + claimed + " 个" : ""));
    } catch (_) {}
    return lines;
  }

  // 抓取模式
  if (typeof $request !== "undefined" && $request && $request.headers) {
    const cookie = header($request.headers, "cookie");
    const appVer = header($request.headers, "x-app-version");
    const pot = cookieVal(cookie, "jkf-ap-pot");
    if (cookie && pot) {
      const id = pot.slice(-8);
      const list = load();
      const found = list.find((a) => a.id === id);
      if (found) {
        if (found.cookie !== cookie || (appVer && found.appVer !== appVer)) { found.cookie = cookie; if (appVer) found.appVer = appVer; save(list); }
      } else {
        list.push({ id, cookie, appVer: appVer || APP_VER });
        save(list);
        const msg = tagOf(id, cookie) + " 已记录";
        console.log(msg);
        notify("捷克论坛签到", "获取Cookie成功", msg);
      }
    }
    done({});
    return;
  }

  // 签到模式
  (async () => {
    const list = load();
    if (!list.length) {
      const msg = "未获取到Cookie，请先打开捷克论坛每日签到页";
      console.log(msg); notify("捷克论坛签到", "签到失败", msg); done(); return;
    }
    const lines = [];
    await withTimeout(fetchSalt(list[0] && list[0].cookie), 9000, "");
    for (const acct of list) {
      let tag = tagOf(acct.id, acct.cookie);
      try {
        // expire 不足 2 天先静默续命，失败走原 cookie
        const exp = expireOf(acct.cookie);
        if (exp && exp - Date.now() < 2 * 86400000) await withTimeout(refreshToken(acct, list), 11000, false);
        tag = tagOf(acct.id, acct.cookie);
        let r = await req("GET", API, acct.cookie, undefined, acct.appVer);
        for (const d of [5000, 15000, 30000]) { if (r.status !== 0) break; await sleep(d); r = await req("GET", API, acct.cookie, undefined, acct.appVer); }
        if (r.status === 0) throw new Error("网络无响应 HTTP 0" + (errText(r.err) ? " " + errText(r.err) : "") + "（检查代理节点/网络后重跑）");
        if (r.status === 401 && await withTimeout(refreshToken(acct, list), 11000, false)) {
          tag = tagOf(acct.id, acct.cookie);
          r = await req("GET", API, acct.cookie, undefined, acct.appVer);
        }
        let j = parse(r.data);
        let c = j && j.content ? j.content : {};
        if (r.status === 401 || r.status === 403) throw new Error("Cookie已失效(HTTP " + r.status + ")，请打开捷克论坛重新抓取");
        const now = new Date();
        const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        let signed = !!(c.signDate && String(c.signDate).slice(0, 10) >= today);
        if (!signed) {
          // 学扩展版：失败重试、签后复查，未确认签上不算成功
          const sp = await signPut(acct.cookie, acct.appVer);
          let ok = false;
          if (sp.ok) {
            r = await req("GET", API, acct.cookie, undefined, acct.appVer);
            j = parse(r.data); c = j && j.content ? j.content : {};
            ok = sp.already || (c.signDate && String(c.signDate).slice(0, 10) >= today);
            if (sp.already) signed = true;
          }
          if (!ok) throw new Error("签到接口 " + sp.errs.join(" / "));
        }
        let head = tag, goldLine = "";
        try {
          const info = (await call("GET", "/legoin/v1/SignInInformation", acct.cookie, undefined, acct.appVer)).content || {};
          const nm=(info.name||"").replace(/[\u200b-\u200f\ufeff\s]/g,""); if (nm) head = nm + "（" + tag + "）";
          const credits = (info.wallet && info.wallet.credits) || [];
          const gold = credits.find((x) => /金幣|金币|gold/i.test(x.name || ""));
          if (gold) goldLine = "\n金币余额 " + (gold.point ?? "-");
        } catch (_) {}
        let statLine = "";
        try {
          const rank = (await call("GET", "/jkf-dailysign/v1/DailySign/RankingList", acct.cookie, undefined, acct.appVer)).content || {};
          const stats = (await call("GET", "/jkf-dailysign/v1/DailySign/SignStatistics", acct.cookie, undefined, acct.appVer)).content || {};
          const parts = [];
          const personal = rank.personal || {};
          const mine = (rank.topRankings || []).find((x) => x.memberName && x.memberName === personal.memberName && x.rowNumber);
          if (mine) parts.push("今日签到排名第 " + mine.rowNumber + " 名");
          else if (personal.signRankingRate != null) parts.push("签到排名超越 " + personal.signRankingRate + "% 用户");
          if (stats.todayTotalCount != null) parts.push("今日全站签到 " + stats.todayTotalCount + " 人");
          if (c.nextLevelDays != null && c.nextTaskName) parts.push("距" + c.nextTaskName + "还差 " + c.nextLevelDays + " 天");
          if (parts.length) statLine = "\n" + parts.join(" · ");
        } catch (_) {}
        lines.push(head + (signed ? " 今日已签到" : " 签到成功") +
          "\n本月签到 " + (c.signMonthlyCount ?? "-") + " 天，累计 " + (c.signTotalCount ?? "-") + " 天" +
          "\n本次金币 " + (c.lastAwardGoldAmount ?? "-") + "，累计金币 " + (c.totalAwardGoldAmount ?? "-") + goldLine + statLine);
        try { lines.push("每日任务：\n" + (await dailyTasks(acct.cookie, acct.appVer)).join("\n")); }
        catch (e) { lines.push("每日任务失败：" + (e.message || e)); }
      } catch (e) {
        lines.push(tag + " 签到失败：" + (e.message || e));
      }
    }
    const body = lines.join("\n\n");
    console.log(body);
    notify("捷克论坛签到", "签到+每日任务", body);
    done();
  })();
})();
