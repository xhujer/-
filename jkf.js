(function () {
  "use strict";
  const BASE = "https://jkforum.net";
  const API = BASE + "/api/jkf-dailysign/v1/DailySign";
  const KEY = "jkf_accounts_v1";
  const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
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
  function rand10() {
    const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let s = "";
    for (let i = 0; i < 10; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function b64(str) {
    const bytes = unescape(encodeURIComponent(str));
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes.charCodeAt(i), b = bytes.charCodeAt(i + 1), d = bytes.charCodeAt(i + 2);
      out += chars[a >> 2] + chars[((a & 3) << 4) | (b >> 4)] +
        (isNaN(b) ? "=" : chars[((b & 15) << 2) | (d >> 6)]) +
        (isNaN(d) ? "=" : chars[d & 63]);
    }
    return out;
  }
  function req(method, url, cookie, body) {
    return new Promise((resolve) => {
      const headers = {
        "accept": "application/json", "content-type": "application/json",
        "user-agent": UA, "referer": BASE + "/daily-sign",
        "x-app-version": "1.0.0", "x-signature": rand10(),
        "x-signature-date": new Date().toISOString(), "cookie": cookie
      };
      const opt = { url, headers, timeout: 30000 };
      if (body) { headers["x-signature-body"] = rand10(); opt.body = body; }
      const fn = method === "PUT" ? $httpClient.put : $httpClient.get;
      fn(opt, (err, resp, data) => resolve({ err, status: resp ? resp.status : 0, data: data || "" }));
    });
  }
  function parse(data) { try { return JSON.parse(data); } catch (_) { return null; } }

  // 抓取模式
  if (typeof $request !== "undefined" && $request && $request.headers) {
    const cookie = header($request.headers, "cookie");
    const pot = cookieVal(cookie, "jkf-ap-pot");
    if (cookie && pot) {
      const id = pot.slice(-8);
      const list = load();
      const found = list.find((a) => a.id === id);
      if (found) {
        if (found.cookie !== cookie) { found.cookie = cookie; save(list); }
      } else {
        list.push({ id, cookie });
        save(list);
        const msg = "账号 " + mask(id) + " 已记录";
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
      const tag = "账号 " + mask(acct.id);
      try {
        let r = await req("GET", API, acct.cookie);
        let j = parse(r.data);
        let c = j && j.content ? j.content : {};
        const today = new Date().toISOString().slice(0, 10);
        const signed = c.signDate && String(c.signDate).slice(0, 10) >= today;
        if (!signed) {
          // 学扩展版：失败重试、签后复查，未确认签上不算成功
          let ok = false, lastErr = "";
          for (let i = 0; i < 3 && !ok; i++) {
            if (i) await new Promise((res) => setTimeout(res, 2000));
            const body = b64(JSON.stringify({ moodStickerId: 3, message: "簽到" }));
            r = await req("PUT", API, acct.cookie, body);
            if (r.status !== 204 && r.status !== 200) { lastErr = "签到接口 HTTP " + r.status; continue; }
            r = await req("GET", API, acct.cookie);
            j = parse(r.data); c = j && j.content ? j.content : {};
            ok = c.signDate && String(c.signDate).slice(0, 10) >= today;
            if (!ok) lastErr = "签到后复查未签上";
          }
          if (!ok) throw new Error(lastErr || "签到失败");
        }
        lines.push(tag + (signed ? " 今日已签到" : " 签到成功") +
          "\n本月签到 " + (c.signMonthlyCount ?? "-") + " 天，累计 " + (c.signTotalCount ?? "-") + " 天" +
          "\n本次金币 " + (c.lastAwardGoldAmount ?? "-") + "，累计金币 " + (c.totalAwardGoldAmount ?? "-"));
      } catch (e) {
        lines.push(tag + " 签到失败：" + (e.message || e));
      }
    }
    const body = lines.join("\n\n");
    console.log(body);
    notify("捷克论坛签到", "每日签到", body);
    done();
  })();
})();
