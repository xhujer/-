const KEY = 'zj186_acct';
const BASE = 'https://mini.zj186.com/unicomadmin/unicom/app';
const WX = 'https://wechat.zj186.com/wechat-route-rest-1.0';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.63(0x18003f2f) NetType/4G Language/zh_CN miniProgram/wx9969bb6c274c6e55';
const REF = 'https://servicewechat.com/wx9969bb6c274c6e55/529/page-frame.html';
const log = (...a) => console.log(...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };

function loadAll() {
  const o = json($persistentStore.read(KEY));
  if (Array.isArray(o)) {
    const seen = {};
    return o.filter(x => {
      if (!x || !x.token) return false;
      const k = x.phone || x.openid || x.token;
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });
  }
  if (o && typeof o === 'object' && o.token) return [o];
  return [];
}
function saveAll(list) { $persistentStore.write(JSON.stringify(list), KEY); }
function mask(p) { return String(p || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'); }

function req(method, url, headers, body) {
  return new Promise((res, rej) => {
    const o = { url, headers, timeout: 15000 };
    if (body) o.body = body;
    (method === 'GET' ? $httpClient.get : $httpClient.post)(o, (e, r, d) => e ? rej(e) : res(json(d || '')));
  });
}

// ── 抓取（打开小程序时） ──────────────────────────────
async function capture() {
  const u = String($request.url || '');
  const q = {};
  u.replace(/[?&]([^=]+)=([^&]*)/g, (m, k, v) => { try { q[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) {} });
  const h = $request.headers || {};
  const b = String($request.body || '');
  const tk0 = String(q.access_token || h.access_token || '').trim();
  if (!/^[0-9a-f]{16,64}$/i.test(tk0)) { $done({}); return; }
  const list = loadAll().filter(x => x.token);
  const oid0 = String(q.open_id || h.open_id || '').trim();
  const ph0 = q.userNumber || q.userNumberEnc || q.mobile || q.phone || q.userMobile || '';
  let a = list.find(x => (oid0 && x.openid === oid0) || (/^1\d{10}$/.test(ph0) && x.phone === ph0));
  if (!a) { a = {}; list.push(a); }
  const set = (k, v) => { if (v && a[k] !== v) { a[k] = v; return true; } return false; };
  let ch = false;
  const tk = String(q.access_token || h.access_token || '').trim();
  const oid = String(q.open_id || h.open_id || '').trim();
  if (/^[0-9a-f]{16,64}$/i.test(tk)) ch = set('token', tk) || ch;
  if (/^o[A-Za-z0-9_-]{10,}$/.test(oid)) ch = set('openid', oid) || ch;
  const ph = q.userNumber || q.userNumberEnc || q.mobile || q.phone || q.userMobile || '';
  if (/^1\d{10}$/.test(ph)) ch = set('phone', ph) || ch;
  const pm = b.match(/"(?:userNumber|mobile|phone|userMobile)"\s*:\s*"?(1\d{10})"?/);
  if (pm) ch = set('phone', pm[1]) || ch;
  if (/^[0-9A-Fa-f]{16,64}$/.test(q.decodeData || '')) ch = set('decode', q.decodeData) || ch;
  const bm = b.match(/"decodeData"\s*:\s*"([0-9A-Fa-f]{16,64})"/);
  if (bm) ch = set('decode', bm[1]) || ch;
  if (ch) {
    a.ts = Date.now();
    saveAll(list);
    log('浙江联通\n已记录账号 ' + (mask(a.phone) || '') + '\n每天自动签到（通通能量站）');
    if (a.phone && a.notified !== a.phone) { a.notified = a.phone; saveAll(list); $notification.post('浙江联通', '已记录账号 ' + mask(a.phone), '每天自动签到（通通能量站）'); }
  }
  $done({});
}

// ── 接口 ──────────────────────────────────────────────
const qs = o => Object.keys(o).filter(k => o[k] != null && o[k] !== '').map(k => k + '=' + encodeURIComponent(String(o[k]))).join('&');
function mini(path, params, a) {
  const q = qs(Object.assign({ access_token: a.token, open_id: a.openid }, params || {}));
  return req('GET', BASE + path + '?' + q, { 'User-Agent': UA, 'Referer': REF, access_token: a.token, open_id: a.openid, 'content-type': 'application/x-www-form-urlencoded' });
}
function miniPost(path, obj, a) {
  return req('POST', BASE + path + '?' + qs({ access_token: a.token, open_id: a.openid }), { 'User-Agent': UA, 'Referer': REF, access_token: a.token, open_id: a.openid, 'content-type': 'application/json' }, JSON.stringify(obj));
}
function wx(path, decode) {
  return req('POST', WX + path, { 'User-Agent': UA, 'Origin': 'https://wechat.zj186.com', 'Referer': 'https://wechat.zj186.com/', 'content-type': 'application/json; charset=utf-8' },
    JSON.stringify({ oid: null, cul: '/view/energyStation/energyStation', ful: null, lid: null, sce: null, data: { ticket: '', decodeData: decode } }));
}

// ── 签到 + 任务 ────────────────────────────────────────
async function runOne(a) {

  const err = [];
  let decode = a.decode || '';
  if (a.phone) {
    const r = await mini('/number/encrypt', { userNumber: a.phone }, a);
    if (r && r.code === 401) err.push('access_token 已失效，请重新打开「浙江联通」小程序');
    else if (r && r.code === 200 && r.data && r.data.encryptMobile) decode = r.data.encryptMobile;
  }

  const u0 = await mini('/act/task/user', null, a);
  const before = u0 && u0.code === 200 && u0.data ? Number(u0.data.energy || 0) : null;
  if (u0 && u0.code === 401 && !err.length) err.push('access_token 已失效，请重新打开「浙江联通」小程序');

  let signLine = '';
  if (decode) {
    const init = (await wx('/api/powerbean/initPagePowerbean', decode)) || {};
    if (init.code !== 0) signLine = '⚠️ 查询签到状态失败：' + (init.msg || init.code);
    else if (init.todayIsSign) signLine = `⏭️ 今日已签到（连签 ${init.signSize || '?'} 天）`;
    else {
      await sleep(600);
      const s = (await wx('/api/powerbean/powerbeanSign', decode)) || {};
      if (s.code === 0 && !s.isMiniSign && !s.isAppSign) signLine = `✅ 签到成功 +${s.count1 || 0} 能量（连签第 ${(init.signSize || 0) + 1} 天）` + (s.count2 ? `\n　 去联通APP互动再得 +${s.count2}（需手动）` : '');
      else if (s.code === 0) signLine = `⏭️ 今日已签到（连签 ${init.signSize || '?'} 天）`;
      else signLine = '⚠️ 签到失败：' + (s.msg || JSON.stringify(s).slice(0, 100));
    }
  } else signLine = '⚠️ 没有 decodeData：请进一次「通通能量站」页面';

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const done = [];
  const list = await mini('/act/task/user/list', { actId: 'tongtongEnergy' }, a);
  if (list && list.code === 200 && Array.isArray(list.data)) {
    const rec = async () => { const r = await mini('/act/task/user/record', { actId: 'tongtongEnergy', actTimeStart: today.getTime() }, a); return (r && Array.isArray(r.data)) ? r.data : []; };
    const recs = await rec();
    const has = id => recs.some(x => String(x.taskId) === String(id));
    for (const t of list.data) {
      if (Number(t.cycleFlag) !== 1 || t.completeCount != null || has(t.id)) continue;
      if ([6, 7].includes(Number(t.targetType)) || /订购|充值|办理|续约|变更|退订|开通/.test(String(t.name || ''))) continue;
      await sleep(700);
      const r = await miniPost('/act/task/do', { taskId: t.id }, a);
      if (!r || r.code !== 200) continue;
      await sleep(900);
      const got = (await rec()).find(x => String(x.taskId) === String(t.id));
      done.push(`${t.name}${got ? ' +' + got.award : ''}`);
      log('任务完成', t.id, t.name, got && got.award);
    }
  } else if (list && list.code === 401 && !err.length) err.push('access_token 已失效，请重新打开「浙江联通」小程序');

  await sleep(600);
  const u1 = await mini('/act/task/user', null, a);
  const after = u1 && u1.code === 200 && u1.data ? Number(u1.data.energy || 0) : null;

  const lines = [
    a.phone ? '账号：' + mask(a.phone) : '',
    signLine,
    done.length ? '任务：' + done.join('、') : '任务：无新增',
    before != null && after != null ? `能量 ${before} → ${after}（+${after - before}）` : '',
    err.length ? '⚠️ ' + err[0] : '',
  ].filter(Boolean);
  return { lines, err: err.length > 0 };
}

async function run() {
  const list = loadAll().filter(a => a.token);
  if (!list.length) return $notification.post('浙江联通签到', '未记录账号', '打开一次微信「浙江联通」小程序即可自动记录');
  const blocks = [];
  let anyErr = false;
  for (const a of list) {
    try {
      const r = await runOne(a);
      blocks.push(r.lines.join('\n'));
      if (r.err) anyErr = true;
    } catch (e) {
      anyErr = true;
      blocks.push((a.phone ? '账号：' + mask(a.phone) + '\n' : '') + '⚠️ 运行异常：' + String(e && e.message || e).slice(0, 120));
    }
    await sleep(1000);
  }
  const body = blocks.join('\n————\n');
  log(body);
  $notification.post('浙江联通 · 通通能量站签到', anyErr ? '有部分未完成' : '签到完成（' + list.length + ' 个账号）', body);
}

(async () => {
  try {
    if (typeof $request !== 'undefined' && $request) await capture(); else await run();
  } catch (e) {
    log('错误', e && e.stack || e);
    try { $notification.post('浙江联通签到', '运行异常', String(e && e.message || e).slice(0, 150)); } catch (_) {}
  }
  try { $done({}); } catch (_) {}
})();
