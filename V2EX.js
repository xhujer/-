var COOKIE_KEY = "V2EX_Cookie";
var USER_KEY = "V2EX_Username";
var NOTIFIED_KEY = "V2EX_LastNotifiedAccount";
var READ_COUNT = 50;
var READ_SOURCES = ["/recent", "/recent?p=2", "/?tab=all", "/?tab=hot"];
var MAX_REDIRECT = 3;

var COMMON_HEADERS = {
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  "Referer": "https://www.v2ex.com/"
};

function notify(title, subtitle, body) {
  $notification.post(title, subtitle || "", body || "");
}

function log(msg) { console.log(msg); }

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function readGap() { return 6000 + Math.floor(Math.random() * 6000); }

function isValidPost(html) {
  if (!html || html.length < 1000) return false;
  return !/cf-challenge|just a moment|attention required/i.test(html);
}

/* ---------- Cookie 存取 ---------- */

function getStoredCookie() {
  try { return String($persistentStore.read(COOKIE_KEY) || "").trim(); } catch (e) { return ""; }
}

// 只有 A2 / A2O 才代表登录态。PB3_SESSION 游客也会拿到，不能作为登录依据。
function isLoginCookie(cookie) {
  return /(?:^|;\s*)A2O?=/i.test(String(cookie || ""));
}

function getAccountId(cookie) {
  var m = String(cookie || "").match(/A2O?="?[^;]*\|48:([^|]+)\|/i);
  return m ? m[1] : "";
}

function cookieToMap(cookie) {
  var map = {};
  var parts = String(cookie || "").split(";");
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim();
    if (!p) continue;
    var idx = p.indexOf("=");
    if (idx < 0) continue;
    map[p.slice(0, idx).trim()] = p.slice(idx + 1).trim();
  }
  return map;
}

function mergeSetCookies(currentCookie, setCookieArr) {
  if (!setCookieArr || !setCookieArr.length) return currentCookie;
  var map = cookieToMap(currentCookie);
  for (var j = 0; j < setCookieArr.length; j++) {
    var sc = String(setCookieArr[j] || "");
    var first = sc.split(";")[0];
    var k = first.indexOf("=");
    if (k < 0) continue;
    var name = first.slice(0, k).trim();
    var value = first.slice(k + 1).trim();
    if (!name) continue;
    if (value === "" || /^deleted$/i.test(value) || /Max-Age=0/i.test(sc)) { delete map[name]; continue; }
    map[name] = value;
  }
  var out = [];
  for (var key in map) {
    if (Object.prototype.hasOwnProperty.call(map, key)) out.push(key + "=" + map[key]);
  }
  return out.join("; ");
}

function saveCookie(cookie) {
  cookie = String(cookie || "").trim();
  // 游客 Cookie（只有 PB3_SESSION / V2EX_*）一律丢弃，避免污染已存登录态
  if (!isLoginCookie(cookie)) return { changed: false, reason: "not_login" };
  var current = getStoredCookie();
  var curId = getAccountId(current);
  var inId = getAccountId(cookie);
  // 换账号：以新 Cookie 为准（旧账号残留字段会被带过来，所以整体替换）
  var next = (curId && inId && curId !== inId) ? cookie : mergeSetCookies(current, cookie.split(";"));
  if (current === next) return { changed: false, reason: "same" };
  try { $persistentStore.write(next, COOKIE_KEY); } catch (e) {}
  return { changed: true, account: inId || curId };
}

function rememberUsername(name) {
  name = String(name || "").trim();
  if (!name) return;
  try { $persistentStore.write(name, USER_KEY); } catch (e) {}
}

function getUsername() {
  try { return String($persistentStore.read(USER_KEY) || "").trim(); } catch (e) { return ""; }
}

function notifyCookieOnce(username, cookie) {
  var account = getAccountId(cookie) || username || "";
  var last = "";
  try { last = String($persistentStore.read(NOTIFIED_KEY) || ""); } catch (e) {}
  if (account && last === account) return false;
  try { $persistentStore.write(account, NOTIFIED_KEY); } catch (e) {}
  notify("V2EX", "🍪 Cookie 已保存" + (username ? "（" + username + "）" : ""), "登录态有效期约 1 年，失效后重新打开一次 V2EX 即可");
  return true;
}

/* ---------- 网络：自己处理 301/302 ---------- */

function request(url, headers, referer, redirectLeft) {
  if (redirectLeft === undefined) redirectLeft = MAX_REDIRECT;
  var h = {};
  for (var k in headers) h[k] = headers[k];
  if (referer) h["Referer"] = referer;
  return new Promise(function (resolve, reject) {
    $httpClient.get({ url: url, headers: h }, function (err, resp, data) {
      if (err && !resp) { reject(err); return; }
      var status = Number((resp && (resp.statusCode || resp.status)) || 0);
      var rh = (resp && resp.headers) || {};
      var location = rh.Location || rh.location || "";
      var setCookie = rh["Set-Cookie"] || rh["set-cookie"] || [];
      if (!Array.isArray(setCookie)) setCookie = [setCookie];

      // 3xx：跟着 Location 走，而不是当成失败
      if (status >= 300 && status < 400 && location) {
        if (/\/signin/i.test(location)) { reject(new AuthError("被重定向到登录页")); return; }
        if (redirectLeft <= 0) { reject(new Error("重定向次数过多")); return; }
        var nextUrl = /^https?:\/\//i.test(location) ? location : "https://www.v2ex.com" + location;
        var h2 = {};
        for (var k2 in h) h2[k2] = h[k2];
        if (setCookie.length) h2["Cookie"] = mergeSetCookies(h2["Cookie"], setCookie);
        request(nextUrl, h2, url, redirectLeft - 1).then(resolve, reject);
        return;
      }
      if (status < 200 || status >= 300) {
        var e = new Error("HTTP " + (status || "unknown"));
        e.status = status;
        reject(e);
        return;
      }
      // 吸收响应里刷新的 Cookie
      if (setCookie.length && headers && headers["Cookie"]) {
        var merged = mergeSetCookies(headers["Cookie"], setCookie);
        if (merged !== headers["Cookie"] && isLoginCookie(merged)) {
          headers["Cookie"] = merged;
          try { $persistentStore.write(merged, COOKIE_KEY); } catch (e2) {}
        }
      }
      resolve({ body: data || "", headers: rh });
    });
  });
}

function AuthError(msg) { this.name = "AuthError"; this.message = msg || "auth required"; }
AuthError.prototype = Object.create(Error.prototype);

// 3 次重试（429/5xx/超时），登录失效直接抛 AuthError 不重试
function fetchPage(url, headers, referer, attempt) {
  if (attempt === undefined) attempt = 0;
  return request(url, headers, referer).then(function (r) { return r.body; }, function (e) {
    if (e instanceof AuthError) throw e;
    var status = e && e.status;
    var retryable = !status || status === 408 || status === 425 || status === 429 || status >= 500;
    if (retryable && attempt < 2) {
      return sleep((status === 429 ? 20000 : 4000) + Math.floor(Math.random() * 3000)).then(function () {
        return fetchPage(url, headers, referer, attempt + 1);
      });
    }
    throw e;
  });
}

/* ---------- 页面解析 ---------- */

function stripHtml(str) {
  return String(str || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractUsername(html) {
  var m = String(html || "").match(/<a\b(?=[^>]*\bclass=["'][^"']*\btop\b[^"']*["'])(?=[^>]*\bhref=["']\/member\/([^"'/?#]+)["'])[^>]*>/i);
  return m ? m[1] : "";
}

function isSigninPage(html) {
  if (!html) return false;
  if (/<form[^>]+action=["']\/signin/i.test(html)) return true;
  return /\/signin\?next=/.test(html) && !/href=["']\/signout/i.test(html);
}

function parseBalance(html) {
  var result = { gold: 0, silver: 0, bronze: 0, balance: "", transactions: [] };
  try {
    if (!html) return result;
    var nick = extractUsername(html);
    if (nick) result.nickname = nick;

    var area = "";
    var anchor = html.indexOf("当前账户余额");
    if (anchor >= 0) {
      var seg = html.slice(anchor, anchor + 2000);
      var bm = seg.match(/class="balance_area[^"]*"[\s\S]*?<\/div>/);
      if (bm) area = bm[0];
    }
    if (!area) {
      var bm2 = html.match(/class="balance_area bigger[^"]*"[\s\S]*?<\/div>/);
      if (bm2) area = bm2[0];
    }
    if (area) {
      var re = /(\d+)\s*<img[^>]+alt="([GSB])"/g, m;
      while ((m = re.exec(area)) !== null) {
        var n = parseInt(m[1], 10);
        if (m[2] === "G") result.gold = n;
        if (m[2] === "S") result.silver = n;
        if (m[2] === "B") result.bronze = n;
      }
    }
    var parts = [];
    if (result.gold > 0) parts.push(result.gold + " 金币");
    if (result.silver > 0) parts.push(result.silver + " 银币");
    if (result.bronze > 0) parts.push(result.bronze + " 铜币");
    result.balance = parts.join(", ") || "0 铜币";

    // 流水表格：移动版 4 列（类型/数额/余额/描述），桌面版 5 列（时间/类型/数额/余额/描述）
    var rowRe = /<tr>[\s\S]*?<\/tr>/g, rm;
    while ((rm = rowRe.exec(html)) !== null) {
      var row = rm[0];
      if (row.indexOf('class="d"') === -1) continue;
      var cells = [], cm;
      var cellRe = /<td[^>]*>([\s\S]*?)<\/td>/g;
      while ((cm = cellRe.exec(row)) !== null) cells.push(cm[1]);
      if (cells.length < 3) continue;

      var typeIdx = /^\d{4}[-./]\d{1,2}[-./]\d{1,2}/.test(stripHtml(cells[0])) ? 1 : 0;
      var typeCell = stripHtml(String(cells[typeIdx] || "").replace(/<small[\s\S]*?<\/small>/g, ""));
      var amountCell = stripHtml(cells[typeIdx + 1] || "");
      var descCell = stripHtml(cells[cells.length - 1] || "");
      if (!typeCell || /^\d{4}[-./]/.test(typeCell)) continue;

      var dateSrc = stripHtml(cells[typeIdx] || "") + " " + stripHtml(cells[0] || "");
      var dm = dateSrc.match(/(\d{4})[-./]?(\d{2})[-./]?(\d{2})/);
      if (!dm) { var d2 = descCell.match(/(\d{4})[-./]?(\d{2})[-./]?(\d{2})/); if (d2) dm = d2; }
      var date = dm ? dm[1] + dm[2] + dm[3] : "";

      result.transactions.push({ type: typeCell, amount: amountCell, date: date });
    }
    return result;
  } catch (e) { return result; }
}

/* ---------- 签到 ---------- */

function getDailyState(headers) {
  return fetchPage("https://www.v2ex.com/mission/daily", headers).then(function (html) {
    var days = "";
    var dm = html ? html.match(/已连续登录\s*(\d+)\s*天/) : null;
    if (dm) days = dm[1];
    var nick = extractUsername(html);
    if (nick) rememberUsername(nick);

    if (isSigninPage(html)) return { state: "auth_required", days: days };
    if (/验证码|captcha-image|你是机器人吗|cf-challenge|attention required/i.test(html)) {
      return { state: "blocked", days: days };
    }
    if (html.indexOf("每日登录奖励已领取") !== -1) return { state: "already_done", days: days };

    var om = html.match(/redeem\?once=(\d+)/);
    if (om) return { state: "claimable", once: om[1], days: days, nickname: nick };
    // 既没有按钮也没有已领取文案：可能页面结构变化
    return { state: "unknown", days: days };
  });
}

function getBalance(headers) {
  return fetchPage("https://www.v2ex.com/balance", headers).then(function (html) {
    var q = parseBalance(html);
    if (!q.nickname) q.nickname = getUsername();
    if (q.nickname) rememberUsername(q.nickname);
    return q;
  }).catch(function (e) { return { gold: 0, silver: 0, bronze: 0, balance: "", transactions: [], error: String(e) }; });
}

function formatDate(d) {
  if (!d || d.length !== 8) return d || "";
  return d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6, 8);
}

function formatCard(info, q) {
  var lines = [
    "用户昵称：" + (q.nickname || getUsername() || "未知"),
    "连续登录：" + (info.days || "?") + " 天",
    "当前余额：" + (q.balance || "未知"),
    ""
  ];
  var txns = q.transactions || [];
  if (txns.length) {
    lines.push("📝 最近流水：");
    for (var i = 0; i < txns.length && i < 3; i++) {
      lines.push("- " + formatDate(txns[i].date) + "：" + txns[i].amount + "（" + txns[i].type + "）");
    }
  }
  return lines.join("\n");
}

function todayReward(q) {
  var txns = q.transactions || [];
  for (var i = 0; i < txns.length; i++) {
    if (String(txns[i].type).indexOf("每日登录奖励") === -1) continue;
    var m = String(txns[i].amount).match(/(-?\d+(?:\.\d+)?)/);
    if (!m) return "";
    var n = parseFloat(m[1]);
    if (isNaN(n)) return "";
    return "今日签到：" + (n > 0 ? "+" : "") + n + " 铜币";
  }
  return "";
}

function authFailed() {
  log("❌ Cookie 已失效（请求被跳转到登录页）");
  notify("V2EX", "❌ Cookie 已失效", "请重新打开一次 V2EX 首页（保持「获取Cookie」开启）");
}

function doCheckin(attempt, maxRetry, headers) {
  if (attempt === undefined) attempt = 0;
  if (maxRetry === undefined) maxRetry = 3;
  return getDailyState(headers).then(function (info) {
    if (info.state === "auth_required") { authFailed(); return false; }
    if (info.state === "blocked") {
      log("⚠️ 触发验证码/风控");
      notify("V2EX", "⚠️ 需要人工验证", "V2EX 出现验证码，请手动打开一次");
      return false;
    }
    if (info.state === "already_done") {
      return getBalance(headers).then(function (q) {
        var body = formatCard(info, q);
        log("📌 今天已完成签到\n" + body);
        notify("📌 V2EX 每日签到", "今天已完成签到", body);
        return true;
      });
    }
    if (info.state !== "claimable") {
      log("❌ 无法解析签到页");
      notify("V2EX", "❌ 签到失败", "无法解析签到页，页面结构可能已变");
      return false;
    }
    // 领取：V2EX 一定返回 302 → /mission/daily，由 request() 自动跟随
    return fetchPage("https://www.v2ex.com/mission/daily/redeem?once=" + info.once, headers, "https://www.v2ex.com/mission/daily")
      .then(function () { return getDailyState(headers); })
      .then(function (check) {
        if (check.state !== "already_done") {
          if (attempt + 1 < maxRetry) return sleep(4000).then(function () { return doCheckin(attempt + 1, maxRetry, headers); });
          log("❌ 签到未生效（状态 " + check.state + "）");
          notify("V2EX", "❌ 签到失败", "签到未生效，请稍后重试");
          return false;
        }
        return getBalance(headers).then(function (q) {
          var body = formatCard(check, q);
          var reward = todayReward(q);
          if (reward) body = reward + "\n" + body;
          log("📌 今天签到成功\n" + body);
          notify("📌 V2EX 每日签到", "今天签到成功", body);
          return true;
        });
      });
  }).catch(function (e) {
    if (e instanceof AuthError) { authFailed(); return false; }
    if (attempt + 1 < maxRetry) {
      return sleep(5000).then(function () { return doCheckin(attempt + 1, maxRetry, headers); });
    }
    log("❌ 请求失败：" + e);
    notify("V2EX", "❌ 请求失败", String(e && e.message || e));
    return false;
  });
}

/* ---------- 阅读 ---------- */

function extractCopper(q) {
  if (!q) return null;
  if (typeof q === "object") {
    if (typeof q.gold === "number" && typeof q.silver === "number" && typeof q.bronze === "number") {
      if (q.gold === 0 && q.silver === 0 && q.bronze === 0 && !q.balance) return null;
      return q.gold * 10000 + q.silver * 100 + q.bronze;
    }
  }
  return null;
}

function fetchTopics(headers) {
  var all = [], seen = {};
  var sources = READ_SOURCES.slice().sort(function () { return Math.random() - 0.5; });
  var chain = Promise.resolve();
  for (var s = 0; s < sources.length; s++) {
    (function (path) {
      chain = chain.then(function () {
        return fetchPage("https://www.v2ex.com" + path, headers).then(function (html) {
          var re = /href="\/t\/(\d+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g, m;
          while ((m = re.exec(html)) !== null) {
            if (seen[m[1]]) continue;
            var title = stripHtml(m[2]);
            if (!title || title.length > 80) continue;
            seen[m[1]] = true;
            all.push({ id: m[1], title: title });
          }
        }).catch(function (e) {
          if (e instanceof AuthError) throw e;
          log("⏭️ 列表失败 " + path + "：" + e);
        });
      });
    })(sources[s]);
  }
  return chain.then(function () { return all; });
}

function doRead(headers) {
  return getBalance(headers).then(function (base) {
    var baseCopper = extractCopper(base);
    return fetchTopics(headers).then(function (topics) {
      if (!topics.length) {
        notify("V2EX", "❌ 阅读失败", "未获取到帖子列表");
        return;
      }
      topics.sort(function () { return Math.random() - 0.5; });
      var count = Math.min(topics.length, READ_COUNT);
      var done = 0, skipped = 0;
      var chain = Promise.resolve();
      log("📖 开始阅读 " + count + " 篇");
      for (var i = 0; i < count; i++) {
        (function (topic, idx) {
          chain = chain.then(function () {
            return fetchPage("https://www.v2ex.com/t/" + topic.id, headers).then(function (html) {
              if (isValidPost(html)) { done++; log(done + "/" + count + " " + topic.title); }
              else { skipped++; }
            }).catch(function (e) {
              if (e instanceof AuthError) throw e;
              skipped++;
              log("⏭️ 失败 " + topic.id + "：" + e);
            });
          }).then(function () {
            if (idx + 1 >= count) return;
            var extra = 0;
            if ((idx + 1) % 5 === 0) extra = 8000 + Math.floor(Math.random() * 7000);
            return sleep(readGap() + extra);
          });
        })(topics[i], i);
      }
      return chain.then(function () {
        return getBalance(headers).then(function (final) {
          var finalCopper = extractCopper(final);
          var delta = (baseCopper !== null && finalCopper !== null) ? finalCopper - baseCopper : null;
          var msg = "已读 " + done + " 篇，跳过 " + skipped + " 篇";
          if (delta !== null) msg += "，铜币 " + (delta >= 0 ? "+" : "") + delta;
          log("📖 阅读完成：" + msg);
          notify("V2EX", "📖 阅读完成", msg);
        });
      });
    });
  }).catch(function (e) {
    if (e instanceof AuthError) { authFailed(); return; }
    log("❌ 阅读失败：" + e);
    notify("V2EX", "❌ 阅读失败", String(e && e.message || e));
  });
}

/* ---------- 入口 ---------- */

function handleResponse() {
  // 可选：响应模式下学习用户名（插件里配置了 http-response 才会走到）
  try {
    var html = $response.body || "";
    var nick = extractUsername(html);
    if (nick && isLoginCookie(getStoredCookie())) {
      rememberUsername(nick);
      notifyCookieOnce(nick, getStoredCookie());
    }
  } catch (e) {}
  $done({});
}

function handleRequest() {
  var h = $request.headers || {};
  var cookie = h.Cookie || h.cookie || "";
  if (!isLoginCookie(cookie)) {
    // 游客请求：不保存
    $done({});
    return;
  }
  var r = saveCookie(cookie);
  var nick = "";
  try { nick = getUsername(); } catch (e) {}
  log("已捕获登录 Cookie（长度 " + cookie.length + "）" + (r.changed ? "，已更新" : "，无变化"));
  if (r.changed) notifyCookieOnce(nick, cookie);
  $done({});
}

function handleCron() {
  var stored = getStoredCookie();
  if (!isLoginCookie(stored)) {
    log("⚠️ 还没有登录 Cookie");
    notify("V2EX", "⚠️ 还没有 Cookie", "打开「获取Cookie」开关后，用浏览器登录一次 V2EX");
    $done({});
    return;
  }
  var headers = {};
  for (var k in COMMON_HEADERS) headers[k] = COMMON_HEADERS[k];
  headers["Cookie"] = stored;

  var name = (typeof $script !== "undefined" && $script.name) || "";
  if (/阅读|read/i.test(name)) {
    doRead(headers).then(function () { $done({}); });
    return;
  }
  doCheckin(0, 3, headers).then(function (ok) {
    if (ok) return doRead(headers);
  }).then(function () { $done({}); }, function () { $done({}); });
}

(function main() {
  if (typeof $response !== "undefined" && $response && typeof $response.body !== "undefined") {
    handleResponse();
  } else if (typeof $request !== "undefined" && $request && $request.headers) {
    handleRequest();
  } else {
    handleCron();
  }
})();