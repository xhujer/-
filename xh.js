const $ = new Env('三国杀社区签到');

const HOSTS = ['https://wxforum.sanguosha.cn', 'https://api-xh.sanguosha.cn'];
const SIGN_HOME = '/user/sign/home?gameId=2';
const SIGN_CHECKIN = '/user/sign/checkin';
const API_FIRST = ['https://api-xh.sanguosha.cn', 'https://wxforum.sanguosha.cn'];
const PROFILE_PATH = ['/api/profile', '/sgxh/api/profile'];

const TASK_DEFAULT = { share: true, views: 3, claim: true, heat: true, like: true };
const STORE_KEY = 'sgx_xianhua_token_v1';
const cfg = { notify: true, timeout: 15000 };

function storeRead() {
  try {
    let raw = null;
    if (typeof $persistentStore !== 'undefined' && $persistentStore) {
      raw = $persistentStore.read(STORE_KEY);
    }
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function storeWrite(obj) {
  try {
    const raw = JSON.stringify(obj);
    if (typeof $persistentStore !== 'undefined' && $persistentStore) {
      $persistentStore.write(raw, STORE_KEY);
    }
  } catch (e) {}
}

function b64urlDecode(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  if (typeof Buffer !== 'undefined') return Buffer.from(s, 'base64').toString('utf8');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bin = '';
  for (let i = 0; i < s.length; i += 4) {
    const a = chars.indexOf(s[i]), b = chars.indexOf(s[i + 1]);
    const c = s[i + 2] === '=' ? -1 : chars.indexOf(s[i + 2]);
    const d = s[i + 3] === '=' ? -1 : chars.indexOf(s[i + 3]);
    bin += String.fromCharCode((a << 2) | (b >> 4));
    if (c >= 0) bin += String.fromCharCode(((b & 15) << 4) | (c >> 2));
    if (d >= 0) bin += String.fromCharCode(((c & 3) << 6) | d);
  }
  try { return decodeURIComponent(escape(bin)); } catch (e) { return bin; }
}

function jwtPayload(token) {
  try { return JSON.parse(b64urlDecode(String(token).split('.')[1] || '')); } catch (e) { return null; }
}

function jwtExp(token) {
  const p = jwtPayload(token);
  return p && p.exp ? Number(p.exp) * 1000 : 0;
}

function jwtSub(token) {
  const p = jwtPayload(token);
  return p && p.sub != null ? String(p.sub) : '';
}

function maskId(v) {
  const s = String(v || '');
  if (!s) return '';
  return s.length <= 4 ? '***' : s.slice(0, 2) + '***' + s.slice(-2);
}

function headerOf(headers, name) {
  if (!headers) return '';
  const want = String(name).toLowerCase();
  const keys = Object.keys(headers);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === want) return String(headers[keys[i]] || '');
  }
  return '';
}

function fixCode(v) {
  const c = String(v == null ? '' : v).trim();
  return (c === '1' || c === '2') ? c : '2';
}

function wait(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

function parseArgs(raw) {
  let arg = raw || (typeof $argument !== 'undefined' ? $argument : '');
  const out = { auto: true, notify: true, tasks: Object.assign({}, TASK_DEFAULT) };
  let obj = null;

  if (arg && typeof arg === 'object' && !Array.isArray(arg)) {
    obj = arg;
  } else if (typeof arg === 'string' && arg.trim().startsWith('{')) {
    const s = arg.trim();
    try { obj = JSON.parse(s); } catch (e) { obj = looseObj(s); }
  }
  if (obj) {
    out.auto = !(obj.auto === false || obj.auto === 'false' || obj.auto === 0 || obj.auto === '0');
  }
  return out;
}

function looseObj(str) {
  const o = {};
  const body = String(str).replace(/^\s*\{/, '').replace(/\}\s*$/, '');
  body.split(',').forEach((seg) => {
    const i = seg.indexOf(':');
    if (i < 0) return;
    const k = seg.slice(0, i).trim().replace(/^["']|["']$/g, '');
    let v = seg.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    if (v === 'true') v = true;
    else if (v === 'false') v = false;
    if (k) o[k] = v;
  });
  return o;
}

function http(method, url, headers, body) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done) { done = true; resolve(r); } };
    const base = Object.assign({
      'Content-Type': 'application/json',
      'App-System': 'weixin',
      'App-Code': '2',
      'App-Version': '8.2.2',
      'AppVersion-Code': '822',
      platform: 'weixin',
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) MicroMessenger/8.0.63',
    }, headers || {});

    if (typeof $httpClient !== 'undefined' && $httpClient) {
      const opts = { url, headers: base, timeout: cfg.timeout };
      const cb = (err, resp, data) => {
        if (err) return finish({ ok: false, error: String(err), status: 0 });
        finish(handleResp(resp && resp.status, data));
      };
      if (String(method).toUpperCase() === 'POST') $httpClient.post(Object.assign({ body }, opts), cb);
      else $httpClient.get(opts, cb);
    } else if (typeof fetch === 'function') {
      fetch(url, { method, headers: base, body: String(method).toUpperCase() === 'POST' ? (body == null ? '' : body) : undefined })
        .then(async (r) => finish(handleResp(r.status, await r.text())))
        .catch((e) => finish({ ok: false, error: String(e), status: 0 }));
    } else {
      finish({ ok: false, error: '$httpClient 不可用', status: 0 });
    }
  });
}

function handleResp(status, data) {
  let text = data;
  if (typeof text !== 'string') {
    try { text = JSON.stringify(text); } catch (e) { text = String(text); }
  }
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  return { ok: true, status: Number(status) || 0, text: text || '', json };
}

async function callWithFallback(method, paths, headers, body) {
  let last = null;
  for (let i = 0; i < HOSTS.length; i++) {
    const r = await http(method, HOSTS[i] + paths[i], headers, body);
    last = r;
    if (!r.ok) continue;
    if (r.status === 404) continue;
    if (r.json && (r.json.code === 0 || r.json.code === 1000)) return r;
    if (r.status >= 500) continue;
    return r;
  }
  return last;
}

let taskErr = '';

function noteErr(r) {
  if (!r) { taskErr = '无响应'; return; }
  if (!r.ok) { taskErr = '网络错误 ' + (r.error || ''); return; }
  const j = r.json;
  const msg = j ? (j.msg || j.message || j.data || ('code ' + j.code)) : String(r.text || '').slice(0, 40);
  taskErr = 'HTTP ' + r.status + '／' + msg;
}

async function apiCall(method, path, headers, body) {
  let last = null;
  for (let i = 0; i < API_FIRST.length; i++) {
    const r = await http(method, API_FIRST[i] + path, headers, body);
    last = r;
    if (r.ok && r.status !== 404 && r.json && (r.json.code === 0 || r.json.code === 1000)) return r;
  }
  return last;
}

async function taskCall(method, path, headers, body) {
  let last = null;
  for (let i = HOSTS.length - 1; i >= 0; i--) {
    const r = await http(method, HOSTS[i] + path, headers, body);
    last = r;
    if (r.ok && r.status !== 404 && r.json && (r.json.code === 0 || r.json.code === 1000)) return r;
    if (r.ok && r.status !== 404) { noteErr(r); return r; }
  }
  noteErr(last);
  return last;
}

function readProfile(json) {
  const d = (json && json.data) || {};
  const u = d.userinfo || d;
  return {
    nick: u.nick_name || u.nickname || u.nickName || '',
    coin: u.coin,
    isSign: Number(u.is_sign) > 0,
    signCount: u.signCount,
  };
}

async function fetchTasks(headers) {
  const paths = ['/task/channel-task/taskList?channelId=2', '/task/sgxh-task/taskList'];
  for (let i = 0; i < paths.length; i++) {
    const r = await taskCall('GET', paths[i], headers);
    const j = r && r.json;
    if (j && (j.code === 0 || j.code === 1000) && Array.isArray(j.data) && j.data.length) return j.data;
  }
  return null;
}

function pickTask(list, kind) {
  const arr = list || [];
  if (kind === 'share') return arr.find((t) => /分享/.test(t.taskDesc || ''));
  if (kind === 'view') return arr.find((t) => /浏览/.test(t.taskDesc || '') && !/累计/.test(t.taskDesc || ''));
  if (kind === 'like') return arr.find((t) => /点赞/.test(t.taskDesc || '') && !/获赞/.test(t.taskDesc || ''));
  return arr.find((t) => String(t.taskId) === String(kind));
}

function isSocial(t) {
  return /获赞|发表|评论|关注/.test(t.taskDesc || '');
}

const REWARD_NAME = { 2: '咸豆', 9: '冒泡', 3: '热力' };

function rewardText(task) {
  const parts = [];
  (task.rewardInfos || []).forEach((x) => {
    const n = Number(x.amount) || 0;
    if (n) parts.push(n + (REWARD_NAME[Number(x.type)] || ''));
  });
  return parts.join('+') || '无奖励';
}

async function feedPosts(headers, selfId) {
  const r = await taskCall('POST', '/postings/list/v2', headers,
    JSON.stringify({ page: 1, gameId: 2, pageSize: 20, labelId: 1, type: 1 }));
  const j = r && r.json;
  if (!j || !Array.isArray(j.data)) return [];
  const out = [];
  j.data.forEach((x) => {
    const vo = (x && x.postListVO) || {};
    const pi = vo.postListInfo || {};
    if (!pi.id) return;
    if (pi.ifLike) return;
    if (selfId && String(pi.userId) === String(selfId)) return;
    out.push(pi.id);
  });
  return out;
}

async function likeOnce(headers, postId) {
  const r = await taskCall('POST', '/postings/sgxh/post/upvote', headers,
    JSON.stringify({ postId, isUpvote: 1, gameId: 2 }));
  return !!(r && r.ok && r.json && (r.json.code === 0 || r.json.code === 1000));
}

async function viewOnce(headers) {
  const r = await taskCall('POST', '/task/sgxh-task/updateTaskProgress', headers, JSON.stringify({ operateType: 1, gameId: 2 }));
  return !!(r && r.ok && r.json && (r.json.code === 0 || r.json.code === 1000));
}

async function runTasks(headers, opts, logs, acc) {
  let claimedBeans = 0;
  let claimedNames = [];

  if (opts.share) {
    const cur = pickTask(await fetchTasks(headers), 'share');
    const done = cur && (Number(cur.progressStatus) === 1 || Number(cur.progressStatus) === 2 ||
      Number(cur.currentProgressValue) >= Number(cur.targetProgressValue));
    if (done) {
      logs.push('分享任务：今日已完成');
    } else {
      const r = await taskCall('POST', '/task/sgxh-task/updateTaskProgress', headers, JSON.stringify({ operateType: 2, gameId: 2 }));
      const ok = !!(r && r.ok && r.json && (r.json.code === 0 || r.json.code === 1000));
      if (!ok) {
        logs.push('分享任务：上报失败（' + taskErr + '）');
      } else {
        const now = pickTask(await fetchTasks(headers), 'share');
        const c = now ? Number(now.currentProgressValue) || 0 : 1;
        const t = now ? Number(now.targetProgressValue) || 1 : 1;
        logs.push(c >= t ? `分享任务：已完成（${c}/${t}）` : `分享任务：已上报（${c}/${t}）`);
      }
    }
  }

  if (opts.views > 0) {
    const before = pickTask(await fetchTasks(headers), 'view');
    if (before && (Number(before.progressStatus) === 1 || Number(before.progressStatus) === 2)) {
      logs.push(`浏览任务：今日已完成（${before.currentProgressValue}/${before.targetProgressValue}）`);
    } else {
      let added = 0;
      let done = false;
      for (let i = 0; i < opts.views && !done; i++) {
        if (await viewOnce(headers)) added++;
        await wait(600);
        const t = pickTask(await fetchTasks(headers), 'view');
        if (t && Number(t.progressStatus) >= 1) done = true;
      }
      const after = pickTask(await fetchTasks(headers), 'view');
      const now = after ? after.currentProgressValue : '?';
      const tgt = after ? after.targetProgressValue : '?';
      if (added === 0) logs.push(`浏览任务：上报失败（${taskErr || '无响应'}）`);
      else logs.push(`浏览任务：+${added} 次（${now}/${tgt}${done ? '，已完成' : ''}）`);
    }
  }

  if (opts.like) {
    const lt = pickTask(await fetchTasks(headers), 'like');
    if (!lt) {
      logs.push('点赞任务：今日无此任务');
    } else if (Number(lt.progressStatus) >= 1) {
      logs.push(`点赞任务：今日已完成（${lt.currentProgressValue}/${lt.targetProgressValue}）`);
    } else {
      const need = Math.max(0, (Number(lt.targetProgressValue) || 5) - (Number(lt.currentProgressValue) || 0));
      const ids = await feedPosts(headers, acc && acc.sub);
      let done = 0;
      for (let i = 0; i < ids.length && done < need; i++) {
        if (await likeOnce(headers, ids[i])) done++;
        await wait(600);
      }
      const after = pickTask(await fetchTasks(headers), 'like');
      const now = after ? after.currentProgressValue : '?';
      const tgt = after ? after.targetProgressValue : '?';
      if (!ids.length) logs.push('点赞任务：没取到可赞的帖子');
      else if (!done) logs.push(`点赞任务：上报失败（${taskErr || '无响应'}）`);
      else logs.push(`点赞任务：+${done} 次（${now}/${tgt}）`);
    }
  }

  if (opts.heat) {
    const hp = await taskCall('GET', '/task/heatValue/progress', headers);
    const hd = hp && hp.json && hp.json.data;
    if (hd) {
      const hv = parseFloat(hd.heatValue) || 0;
      const ok = (hd.rewards || []).filter((r) => !r.received && Number(r.rewardType) === 1 &&
        parseFloat(r.heatThreshold) > 0 && parseFloat(r.heatThreshold) <= hv);
      for (let i = 0; i < ok.length; i++) {
                await taskCall('POST', '/task/heatValue/rewardReceive', headers, JSON.stringify({ id: ok[i].id, rewardType: 1 }));
        claimedBeans += Number(ok[i].rewardContent) || 0;
        await wait(500);
      }
      if (ok.length) logs.push(`热力奖励：领取 ${ok.length} 档（热力 ${hv}）`);
    }
  }

    if (opts.claim) {
    const list = await fetchTasks(headers);
    const claimable = (list || []).filter((t) => Number(t.progressStatus) === 1 && t.taskProgressId && !isSocial(t));
    for (let i = 0; i < claimable.length; i++) {
      const t = claimable[i];
      const r = await taskCall('POST', '/task/sgxh-task/getReward', headers, JSON.stringify({ taskProgressId: t.taskProgressId }));
      const j = r && r.json;
      if (j && (j.code === 0 || j.code === 1000)) {
        claimedNames.push(`${t.taskDesc}(${rewardText(t)})`);
        (t.rewardInfos || []).forEach((x) => { if (Number(x.type) === 2) claimedBeans += Number(x.amount) || 0; });
      }
      await wait(500);
    }
    if (claimedNames.length) logs.push(`领取奖励：${claimedNames.join('、')}`);
    else logs.push(list ? '领取奖励：暂无可领' : `领取奖励：读取任务失败（${taskErr || '无响应'}）`);
  }

  return claimedBeans;
}

function handleCapture() {
  const conf = parseArgs();
  if (conf.auto === false) { $.done({}); return; }
  const req = (typeof $request !== 'undefined' && $request) || {};
  const auth = headerOf(req.headers, 'Authorization');
  const token = auth.replace(/^Bearer\s+/i, '').trim();

  if (!token || token.split('.').length !== 3) { $.done({}); return; }

  const exp = jwtExp(token);
  if (exp && exp < Date.now()) {
    console.log('[抓取] token 已过期，忽略');
    $.done({});
    return;
  }

  const prev = storeRead();
  const sub = jwtSub(token);
  const appCode = fixCode(headerOf(req.headers, 'App-Code'));
  const isNew = !prev || !prev.token || (sub && prev.sub !== sub);
  const notified = isNew ? '' : (prev.notified || prev.sub || '');

  storeWrite({ token, appCode, sub, ts: Date.now(), exp: exp || 0, notified: notified || sub });

  if (isNew && notified !== sub) {
    console.log(`三国杀签到\n已记录账号 ${maskId(sub)}\n每天自动签到`);
    if (typeof $notification !== 'undefined' && $notification) {
      $notification.post('三国杀签到', '已记录账号 ' + maskId(sub), '每天自动签到');
    }
  }
  $.done({});
}

function loadAccount(conf) {
  if (conf.auto === false) return null;
  const st = storeRead();
  if (!st || !st.token) return null;
  if (st.exp && st.exp < Date.now()) return null;
  return { token: st.token, appCode: fixCode(st.appCode), sub: st.sub || jwtSub(st.token) };
}

async function doSign(headers, logs) {
  const bind = await apiCall('GET', '/user/gameRoleInfo?gameId=2', headers);
  if (bind && bind.json && (bind.json.code === 0 || bind.json.code === 1000) &&
      bind.json.data && bind.json.data.isBind === false) {
    logs.push('签到：已跳过（未绑定游戏角色）');
    return;
  }

  const home = await apiCall('GET', SIGN_HOME, headers);
  const hj = home && home.json;

  if (hj && (hj.code === 0 || hj.code === 1000) && hj.data) {
    if (hj.data.todaySigned) {
      logs.push(`签到：今日已签到（周 ${hj.data.weekDays || 0} 天 / 月 ${hj.data.monthDays || 0} 天）`);
      return;
    }
    const r = await apiCall('POST', SIGN_CHECKIN, headers, JSON.stringify({ gameId: 2 }));
    const rj = r && r.json;
    if (!r || !r.ok) { logs.push('签到失败：网络错误'); return; }
    if (!rj) { logs.push('签到失败：响应异常'); return; }

    const d = (rj.data && typeof rj.data === 'object') ? rj.data : {};
    if (rj.code !== 0 && rj.code !== 1000) {
      logs.push('签到失败：' + (rj.msg || rj.message || rj.data));
      return;
    }
    if (d.bindGame === null || d.bindGame === false) {
      logs.push('签到：已跳过（未绑定游戏角色）');
      return;
    }
    if (Array.isArray(d.rewards) && d.rewards.length) {
      const names = d.rewards.map((x) => `${x.rewardName || x.name || ''}${x.rewardNum || x.num || ''}`).join('、');
      logs.push(`签到成功：${names}`);
    } else {
      logs.push('签到成功');
    }
    return;
  }
}

async function runCron() {
  const conf = parseArgs();
  const acc = loadAccount(conf);

  if (!acc) {
    const why = conf.auto === false ? '自动获取已关闭（请在插件里打开）' : '暂无登录态：请先打开一次小程序「三国咸话」';
    console.log(why);
    if (conf.notify && typeof $notification !== 'undefined' && $notification) {
      $notification.post('三国咸话签到', '暂无登录态',
        conf.auto === false ? '请在插件里打开「获取Cookie」开关' : '打开一次小程序「三国咸话」即可自动获取');
    }
    $.done();
    return;
  }
  if (!conf.tasks) conf.tasks = Object.assign({}, TASK_DEFAULT);

  const logs = [];
  const headers = { 'App-Code': String(acc.appCode), Authorization: 'Bearer ' + acc.token };

  try {
    const prof = await callWithFallback('GET', PROFILE_PATH, headers);
    if (!prof || !prof.ok) {
      logs.push('网络错误：' + ((prof && prof.error) || 'unknown'));
      return finish(logs, conf, false);
    }
    const pj = prof.json;
    if (!pj) { logs.push('响应异常'); return finish(logs, conf, false); }
    if (pj.code !== 0 && pj.code !== 1000) {
      const m = pj.msg || pj.message || pj.data;
      logs.push(/token|登录|1003|401/i.test(String(m) + prof.status) ? '鉴权失败，登录态可能已失效（重新打开一次小程序即可）' : '查询状态失败：' + m);
      return finish(logs, conf, false);
    }

    const before = readProfile(pj);
    logs.push(`状态：${before.nick || '已登录'}${acc.sub ? '（' + maskId(acc.sub) + '）' : ''}｜咸豆 ${before.coin != null ? before.coin : '?'}｜本月已签 ${before.signCount != null ? before.signCount : '?'} 天`);

    await doSign(headers, logs);

    await runTasks(headers, conf.tasks, logs, acc);

    let coin = before.coin;
    const after = await callWithFallback('GET', PROFILE_PATH, headers);
    if (after && after.json && (after.json.code === 0 || after.json.code === 1000)) coin = readProfile(after.json).coin;
    const delta = before.coin != null && coin != null ? coin - before.coin : null;
    logs.push(`咸豆余额：${coin != null ? coin : '?'}${delta != null && delta > 0 ? `（本次 +${delta}）` : ''}`);

    return finish(logs, conf, true, coin, delta);
  } catch (e) {
    logs.push('异常：' + (e && e.message ? e.message : e));
    return finish(logs, conf, false);
  }
}

function finish(logs, conf, ok, coin, delta) {
  logs.forEach((l) => console.log(l));
  console.log(ok ? '== 完成 ==' : '== 失败 ==');

  if (conf.notify && typeof $notification !== 'undefined' && $notification) {
    const head = logs.filter((l) => /^签到/.test(l))[0] || (ok ? '完成' : '失败');
    const tasks = logs.filter((l) => /^(分享任务|浏览任务|点赞任务|热力奖励|领取奖励|网络|响应|鉴权|异常)/.test(l));
    const body = [head, ...tasks].join('\n');
    const failed = logs.some((l) => /失败/.test(l));
    const title = !ok || failed
      ? (delta != null && delta > 0 ? `部分失败（+${delta}）` : '未完成')
      : (delta != null && delta > 0 ? `+${delta} 咸豆` : '已完成');
    $notification.post('三国咸话签到', title, body);
  }
  $.done();
}

if (typeof $request !== 'undefined' && $request) {
  handleCapture();
} else {
  runCron();
}

function Env(name) {
  this.name = name;
  this.log = (...a) => console.log(...a);
  this.done = () => { if (typeof $done === 'function') $done({}); };
  return this;
}
