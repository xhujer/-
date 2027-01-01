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
  function mask(s) { s = String(s || ""); return s.length <= 2 ? s : s[0] + "***" + s[s.length - 1]; }
  function header(h, name) {
    const t = name.toLowerCase();
    for (const k of Object.keys(h || {})) if (k.toLowerCase() === t) return h[k];
    return "";
  }
  function cookieVal(cookie, name) {
    const m = String(cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
    return m ? m[1] : "";
  }
  // UID 在 jkf-ap-pot 的 JWT payload 里（扩展版同法），取不到返回 ""
  function uidOf(cookie) {
    try {
      let pot = cookieVal(cookie, "jkf-ap-pot");
      try { pot = decodeURIComponent(pot); } catch (_) {}
      const seg = pot.split(".")[1];
      if (!seg) return "";
      const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      let bits = 0, val = 0, out = "";
      for (const ch of seg.replace(/=+$/, "")) {
        const i = c.indexOf(ch); if (i < 0) return "";
        val = (val << 6) | i; bits += 6;
        if (bits >= 8) { bits -= 8; out += String.fromCharCode((val >> bits) & 255); }
      }
      const j = JSON.parse(decodeURIComponent(escape(out)));
      return j && j.uid != null ? String(j.uid) : "";
    } catch (_) { return ""; }
  }
  const tagOf = (id, cookie) => { const u = uidOf(cookie); return "账号 " + mask(id) + (u ? "（UID " + u + "）" : ""); };
  const APP_VER = "1.0.0.1797925920";
  const rnd10 = () => { const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"; let r = ""; for (let i = 0; i < 10; i++) r += c[Math.floor(Math.random() * c.length)]; return r; };
  const b64 = (str) => { const bin = unescape(encodeURIComponent(str)); const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; let o = ""; for (let i = 0; i < bin.length; i += 3) { const a = bin.charCodeAt(i), b = i + 1 < bin.length ? bin.charCodeAt(i + 1) : 0, d = i + 2 < bin.length ? bin.charCodeAt(i + 2) : 0; o += c[a >> 2] + c[((a & 3) << 4) | (b >> 4)] + (i + 1 < bin.length ? c[((b & 15) << 2) | (d >> 6)] : "=") + (i + 2 < bin.length ? c[d & 63] : "="); } return o; };
  function req(method, url, cookie, body, appVer) {
    return new Promise((resolve) => {
      const headers = {
        "accept": method === "GET" ? "*/*" : "application/json", "content-type": "application/json",
        "user-agent": UA, "referer": BASE + "/", "origin": BASE,
        "accept-language": "zh-CN,zh-Hans;q=0.9",
        "sec-fetch-site": "same-origin", "sec-fetch-mode": "cors", "sec-fetch-dest": "empty",
        "x-app-version": appVer || APP_VER,
        "x-signature": rnd10(), "x-signature-date": new Date().toISOString(),
        "cookie": cookie
      };
      if (body) headers["x-signature-body"] = rnd10();
      const opt = { url, headers, timeout: 30000 };
      if (body) opt.body = body;
      const fn = method === "PUT" ? $httpClient.put : method === "POST" ? $httpClient.post : $httpClient.get;
      fn(opt, (err, resp, data) => resolve({ err, status: resp ? resp.status : 0, data: data || "" }));
    });
  }
  function parse(data) { try { return JSON.parse(data); } catch (_) { return null; } }



  async function signPut(cookie, appVer) {
    const mood = 1 + Math.floor(Math.random() * 9);
    const variants = [
      b64(JSON.stringify({ moodStickerId: mood, message: "簽" })),
      b64(JSON.stringify({ moodStickerId: mood, message: "簽到" })),
      JSON.stringify({ moodStickerId: mood, message: "簽到" })
    ];
    const errs = [];
    for (const body of variants) {
      const r = await req("PUT", API, cookie, body, appVer);
      if (r.status === 204 || r.status === 200) return { ok: true, errs };
      const j = parse(r.data);
      if (r.status === 406 && j && (String(j.code) === "406000" || /already sign/i.test(j.message || ""))) return { ok: true, already: true, errs };
      errs.push("HTTP " + r.status + (r.data ? " " + String(r.data).slice(0, 500) : ""));
      await sleep(1000);
    }
    return { ok: false, errs };
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = (path) => BASE + "/api" + path;
  async function call(method, path, cookie, body, appVer) {
    let payload = body ? JSON.stringify(body) : undefined;
    if (method === "PUT" && path.indexOf("DailySign") >= 0 && payload) payload = b64(payload);
    const r = await req(method, api(path), cookie, payload, appVer);
    const rj = parse(r.data);
    if (method === "PUT" && path.indexOf("DailySign") >= 0 && r.status === 406 && rj && (String(rj.code) === "406000" || /already sign/i.test(rj.message || ""))) return {};
    if (r.err || r.status < 200 || r.status >= 300) throw new Error(method + " " + path + " HTTP " + r.status + (r.data ? " " + String(r.data).slice(0, 500) : ""));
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
    for (const acct of list) {
      const tag = tagOf(acct.id, acct.cookie);
      try {
        let r = await req("GET", API, acct.cookie, undefined, acct.appVer);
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
        lines.push(tag + (signed ? " 今日已签到" : " 签到成功") +
          "\n本月签到 " + (c.signMonthlyCount ?? "-") + " 天，累计 " + (c.signTotalCount ?? "-") + " 天" +
          "\n本次金币 " + (c.lastAwardGoldAmount ?? "-") + "，累计金币 " + (c.totalAwardGoldAmount ?? "-"));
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
