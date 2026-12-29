// WPS Office 每日签到 Loon 版 v4.1.0（移植自 Python v4.1.0 by Rex）
// 功能：WPS任务中心 / 天天领福利 / WPS挑战计划（办公助手已结束默认关；超级会员小程序依赖YYB协议跳过）
// 账号：开「获取Cookie」打开WPS活动页自动抓取（多账号），或插件设置填 备注#ref#cookie 多账号&分隔
const log=m=>console.log(String(m));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const maskPhone=p=>String(p||'').replace(/^(\d{3})\d{4}(\d{4})$/,'$1****$2');
const qs=o=>Object.keys(o||{}).filter(k=>o[k]!=null).map(k=>encodeURIComponent(k)+'='+encodeURIComponent(String(o[k]))).join('&');
const form=qs;
const randStr=n=>{let s='';const c='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';for(let i=0;i<n;i++)s+=c[Math.floor(Math.random()*c.length)];return s;};
function utf8Bytes(s){const e=unescape(encodeURIComponent(String(s)));const a=new Uint8Array(e.length);for(let i=0;i<e.length;i++)a[i]=e.charCodeAt(i);return a;}
function bytesUtf8(a){let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);try{return decodeURIComponent(escape(s));}catch(e){return s;}}
function hexBytes(h){h=String(h).replace(/\s/g,'');const a=new Uint8Array(h.length/2);for(let i=0;i<a.length;i++)a[i]=parseInt(h.substr(i*2,2),16);return a;}
function bytesHex(a){return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');}
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64encodeBytes(a){let o='';for(let i=0;i<a.length;i+=3){const x=a[i],y=i+1<a.length?a[i+1]:0,z=i+2<a.length?a[i+2]:0;o+=B64[x>>2]+B64[((x&3)<<4)|(y>>4)]+(i+1<a.length?B64[((y&15)<<2)|(z>>6)]:'=')+(i+2<a.length?B64[z&63]:'=');}return o;}
function b64decodeBytes(s){s=String(s).replace(/[^A-Za-z0-9+/=]/g,'');const a=[];for(let i=0;i<s.length;i+=4){const v=[0,1,2,3].map(j=>B64.indexOf(s[i+j]));a.push((v[0]<<2)|(v[1]>>4));if(s[i+2]!=='=')a.push(((v[1]&15)<<4)|(v[2]>>2));if(s[i+3]!=='=')a.push(((v[2]&3)<<6)|v[3]);}return new Uint8Array(a);}
const b64encode = s => b64encodeBytes(utf8Bytes(s));
const b64decode = s => bytesUtf8(b64decodeBytes(s));
// MD5
function md5(input){
  const bytes = typeof input==='string'?utf8Bytes(input):input;
  const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K=[];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
  const len=bytes.length;const total=((len+9+63)>>6)<<6;const m=new Uint8Array(total);m.set(bytes);m[len]=0x80;
  const dv=new DataView(m.buffer);dv.setUint32(total-8,(len*8)>>>0,true);dv.setUint32(total-4,Math.floor(len/536870912),true);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  const rot=(x,c)=>(x<<c)|(x>>>(32-c));
  for(let off=0;off<total;off+=64){
    const M=[];for(let i=0;i<16;i++)M[i]=dv.getUint32(off+i*4,true);
    let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){
      let F,g;
      if(i<16){F=(B&C)|(~B&D);g=i;}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;}
      else if(i<48){F=B^C^D;g=(3*i+5)%16;}else{F=C^(B|~D);g=(7*i)%16;}
      F=(F+A+K[i]+M[g])>>>0;A=D;D=C;C=B;B=(B+rot(F,S[i]))>>>0;
    }
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0;
  }
  const out=new Uint8Array(16);const od=new DataView(out.buffer);
  [a0,b0,c0,d0].forEach((v,i)=>od.setUint32(i*4,v,true));
  return bytesHex(out);
}
// SHA256
function sha256bytes(input){
  const bytes=typeof input==='string'?utf8Bytes(input):input;
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const len=bytes.length;const total=((len+9+63)>>6)<<6;const m=new Uint8Array(total);m.set(bytes);m[len]=0x80;
  const dv=new DataView(m.buffer);dv.setUint32(total-4,(len*8)>>>0);dv.setUint32(total-8,Math.floor(len/536870912));
  const rr=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let off=0;off<total;off+=64){
    const w=new Array(64);
    for(let i=0;i<16;i++)w[i]=dv.getUint32(off+i*4);
    for(let i=16;i<64;i++){const s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3);const s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;}
    let [a,b,c,d,e,f,g,hh]=h;
    for(let i=0;i<64;i++){
      const S1=rr(e,6)^rr(e,11)^rr(e,25),ch=(e&f)^(~e&g),t1=(hh+S1+ch+K[i]+w[i])>>>0;
      const S0=rr(a,2)^rr(a,13)^rr(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)>>>0;
      hh=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    h=[(h[0]+a)>>>0,(h[1]+b)>>>0,(h[2]+c)>>>0,(h[3]+d)>>>0,(h[4]+e)>>>0,(h[5]+f)>>>0,(h[6]+g)>>>0,(h[7]+hh)>>>0];
  }
  const out=new Uint8Array(32);const od=new DataView(out.buffer);h.forEach((v,i)=>od.setUint32(i*4,v));return out;
}
const sha256hex = s => bytesHex(sha256bytes(s));
function hmacSha256hex(key,msg){
  let k=typeof key==='string'?utf8Bytes(key):key;
  if(k.length>64)k=sha256bytes(k);
  const ip=new Uint8Array(64),op=new Uint8Array(64);
  for(let i=0;i<64;i++){const b=i<k.length?k[i]:0;ip[i]=b^0x36;op[i]=b^0x5c;}
  const mb=typeof msg==='string'?utf8Bytes(msg):msg;
  const inner=new Uint8Array(64+mb.length);inner.set(ip);inner.set(mb,64);
  const ih=sha256bytes(inner);const outer=new Uint8Array(96);outer.set(op);outer.set(ih,64);
  return bytesHex(sha256bytes(outer));
}
// AES via Loon $crypto (Build>=988)
function aesKeyBytes(key){return typeof key==='string'?( /^[0-9a-fA-F]+$/.test(key)&&key.length%2===0&&[32,48,64].includes(key.length)?hexBytes(key):utf8Bytes(key)):key;}
function aesCbcEncrypt(key,iv,plain){
  const r=$crypto.aes.encrypt(utf8Bytes(plain),{mode:'cbc',key:aesKeyBytes(key),iv:typeof iv==='string'?utf8Bytes(iv):iv,padding:'pkcs7'});
  return b64encodeBytes(r.ciphertext);
}
function aesCbcDecrypt(key,iv,cipher){
  let data;
  if(typeof cipher==='string'&&/^[0-9a-fA-F]+$/.test(cipher)&&cipher.length%2===0&&cipher.length>=32)data=hexBytes(cipher);
  else data=b64decodeBytes(cipher);
  const ivb=typeof iv==='string'?( /^[0-9a-fA-F]{32}$/.test(iv)?hexBytes(iv):utf8Bytes(iv)):iv;
  return bytesUtf8($crypto.aes.decrypt(data,{mode:'cbc',key:aesKeyBytes(key),iv:ivb,padding:'pkcs7'}));
}
function aesEcbEncrypt(key,plain){
  const r=$crypto.aes.encrypt(utf8Bytes(plain),{mode:'ecb',key:aesKeyBytes(key),padding:'pkcs7'});
  return b64encodeBytes(r.ciphertext);
}
function aesEcbDecrypt(key,cipher){
  return bytesUtf8($crypto.aes.decrypt(b64decodeBytes(cipher),{mode:'ecb',key:aesKeyBytes(key),padding:'pkcs7'}));
}
// RSA PKCS1 v1.5
function rsaEncrypt(pem,text){
  const der=b64decodeBytes(String(pem).replace(/-----[^-]+-----/g,''));
  // parse SubjectPublicKeyInfo: find BIT STRING containing RSAPublicKey SEQ of two INTEGERs
  let i=0;
  const readLen=()=>{let l=der[i++];if(l&0x80){const n=l&0x7f;l=0;for(let j=0;j<n;j++)l=(l<<8)|der[i++];}return l;};
  const readInt=()=>{i++;const l=readLen();let v=0n;for(let j=0;j<l;j++)v=(v<<8n)|BigInt(der[i+j]);i+=l;return v;};
  // outer SEQ
  i++;readLen();
  let n,e;
  if(der[i]===0x02){ // PKCS1 RSAPublicKey: SEQ of n,e directly
    n=readInt();e=readInt();
  }else{ // SPKI
    i++;const al=readLen();i+=al;
    i++;readLen();i++;
    i++;readLen();
    n=readInt();e=readInt();
  }
  const k=Math.ceil(n.toString(16).length/2);
  const msg=utf8Bytes(text);const psLen=k-msg.length-3;
  const em=new Uint8Array(k);em[1]=2;
  for(let j=0;j<psLen;j++){let r=0;while(!r)r=Math.floor(Math.random()*256);em[2+j]=r;}
  em[2+psLen]=0;em.set(msg,3+psLen);
  let m=0n;for(const b of em)m=(m<<8n)|BigInt(b);
  let c=1n,base=m% n,exp=e;
  while(exp>0n){if(exp&1n)c=c*base%n;base=base*base%n;exp>>=1n;}
  const out=new Uint8Array(k);let v=c;
  for(let j=k-1;j>=0;j--){out[j]=Number(v&255n);v>>=8n;}
  return b64encodeBytes(out);
}
// HTTP
function req(method,url,headers,body){
  return new Promise(resolve=>{
    const opts={url,headers:headers||{},timeout:20000,'auto-redirect':false,'auto-cookie':false};
    if(body!=null&&body!=='')opts.body=body;
    const fn=String(method).toUpperCase()==='GET'?$httpClient.get:$httpClient.post;
    fn(opts,(err,resp,data)=>{
      const text=typeof data==='string'?data:'';
      let json=null;try{json=JSON.parse(text);}catch(e){}
      resolve({status:resp?resp.status:0,headers:resp?(resp.headers||{}):{},body:text,text,json,error:err?String(err):null});
    });
  });
}

const hmacSha256=hmacSha256hex;

// ===== WPS part1: generate_sign / RNL 初始化 / 签到 / 任务中心 / 天天领福利 =====
// 依赖全局: log, sleep, req, md5, hmacSha256, b64encode, aesCbcEncrypt, rsaEncrypt
// 约定: u = {cookie, ref, mobile, logs:[], log(msg)}; self.xxx 存 u.xxx(原蛇形名)
// 说明: wps_generateSign / wps_init 为同步函数(调用方 await 亦兼容); 其余方法均为 async。

function wps_getUtcString() {
  var weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; // Python weekday(): Mon=0
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var now = new Date();
  // JS getUTCDay(): Sun=0..Sat=6 -> 转 Python Mon=0..Sun=6
  var weekday = weekdays[(now.getUTCDay() + 6) % 7];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  return weekday + ', ' + p2(now.getUTCDate()) + ' ' + months[now.getUTCMonth()] + ' ' +
    now.getUTCFullYear() + ' ' + p2(now.getUTCHours()) + ':' + p2(now.getUTCMinutes()) +
    ':' + p2(now.getUTCSeconds()) + ' GMT';
}

function wps_generateSign(t, i, r) {
  var sortedKeys = Object.keys(t).sort();
  var n = {};
  for (var k = 0; k < sortedKeys.length; k++) n[sortedKeys[k]] = t[sortedKeys[k]];
  var p = JSON.stringify(n);
  var md5P = md5(p);
  var utcTime = wps_getUtcString();
  var f = i + md5P + utcTime;
  var u = hmacSha256(r, f);
  return { date: utcTime, signature: u };
}

// ---------- 内部小工具 ----------
function wps_err(e) { return (e && e.message) ? e.message : String(e); }

function wps_parseCookie(cookieStr) {
  var dict = {};
  if (!cookieStr || typeof cookieStr !== 'string') return dict;
  var parts = cookieStr.split(';');
  for (var idx = 0; idx < parts.length; idx++) {
    var part = parts[idx].trim();
    if (!part) continue;
    var eq = part.indexOf('=');
    if (eq < 0) { dict[part] = ''; continue; }
    dict[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return dict;
}

function wps_defaultUA() {
  return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0';
}
function wps_ua(u) { return u.userAgent || wps_defaultUA(); }
function wps_csrf(u) {
  if (u.act_csrf_token) return u.act_csrf_token;
  return wps_parseCookie(u.cookie).act_csrf_token;
}
// Python self.operation_logs.append(msg) -> u.log(msg) 记录结果行
function wps_opLog(u, msg) { if (u && typeof u.log === 'function') u.log(msg); }

// 合并响应 Set-Cookie 回 u.cookie(原 requests session 行为); 保守解析, 属性名过滤
function wps_mergeSetCookie(u, respHeaders) {
  if (!u || !respHeaders) return;
  var raw = null;
  for (var key in respHeaders) {
    if (key.toLowerCase() === 'set-cookie') { raw = respHeaders[key]; break; }
  }
  if (!raw) return;
  var items = Array.isArray(raw) ? raw : [raw];
  var attrs = { expires: 1, path: 1, domain: 1, 'max-age': 1, secure: 1, httponly: 1, samesite: 1 };
  var dict = wps_parseCookie(u.cookie);
  var changed = false;
  for (var i = 0; i < items.length; i++) {
    var str = String(items[i]);
    var re = /(?:^|,\s*)([^=;,\s]+)=([^;,]*)/g;
    var m;
    while ((m = re.exec(str)) !== null) {
      var name = m[1].trim();
      var value = m[2].trim();
      if (attrs[name.toLowerCase()]) continue;
      if (value === '' || value === 'deleted') delete dict[name];
      else dict[name] = value;
      changed = true;
    }
  }
  if (!changed) return;
  var pairs = [];
  for (var name2 in dict) pairs.push(name2 + '=' + dict[name2]);
  u.cookie = pairs.join('; ');
  if (dict.act_csrf_token) u.act_csrf_token = dict.act_csrf_token;
}

// 组装请求头: 带 Cookie: u.cookie; 无 UA 时补 session 默认 UA(原 RnlRequest headers)
function wps_headers(u, headers) {
  var h = {};
  var hasUA = false;
  headers = headers || {};
  for (var key in headers) {
    h[key] = headers[key];
    if (key.toLowerCase() === 'user-agent') hasUA = true;
  }
  if (!hasUA) h['User-Agent'] = wps_ua(u);
  if (u && u.cookie) h['Cookie'] = u.cookie;
  return h;
}

async function wps_req(u, method, url, headers, body) {
  var resp = await req(method, url, wps_headers(u, headers), body);
  if (resp) wps_mergeSetCookie(u, resp.headers);
  return resp;
}

// base64 -> ASCII 字符串(encryptData 是 base64 编码的 PEM 文本)
function wps_b64ToStr(b64) {
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var str = String(b64).replace(/[^A-Za-z0-9+/=]/g, '');
  var out = '';
  for (var i = 0; i < str.length; i += 4) {
    var a = chars.indexOf(str[i]);
    var b = chars.indexOf(str[i + 1]);
    var c = str[i + 2] === '=' ? -1 : chars.indexOf(str[i + 2]);
    var d = str[i + 3] === '=' ? -1 : chars.indexOf(str[i + 3]);
    out += String.fromCharCode((a << 2) | (b >> 4));
    if (c >= 0) out += String.fromCharCode(((b & 15) << 4) | (c >> 2));
    if (d >= 0) out += String.fromCharCode(((c & 3) << 6) | d);
  }
  return out;
}

// 字符串 -> UTF-8 bytes 数组
function wps_strBytes(s) {
  s = String(s);
  var bytes = [];
  for (var i = 0; i < s.length; i++) {
    var code = s.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < s.length) {
      var cp = 0x10000 + ((code - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00);
      bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return bytes;
}

// ---------- RNL.__init__ ----------
// ref/isApplet 可省略: 分别取 u.ref / u.is_applet; proxies 参数在 Loon 下丢弃
function wps_init(u, ref, isApplet) {
  var newC;
  if (typeof u.cookie === 'string') {
    newC = wps_parseCookie(u.cookie);
  } else if (u.cookie && typeof u.cookie === 'object') {
    newC = u.cookie;
    var pairs = [];
    for (var k in newC) pairs.push(k + '=' + newC[k]);
    u.cookie = pairs.join('; ');
  } else {
    newC = {};
  }
  u.act_csrf_token = newC.act_csrf_token;
  u.user_id = newC.uid;
  if (!u.act_csrf_token || !u.user_id) {
    var errMsg = '[用户' + (u.user_id || '未知') + '] cookie参数不全（缺少act_csrf_token或uid）';
    log(errMsg);
    throw new Error(errMsg);
  }
  if (ref === undefined || ref === null) ref = u.ref;
  if (!ref) {
    log('[用户' + (u.user_id || '未知') + '] ref参数为空跳过小程序任务, 用于小程序任务，ref来源yyb协议');
  }
  u.user_id = parseInt(newC.uid, 10);
  u.ref = ref;
  if (isApplet === undefined || isApplet === null) isApplet = u.is_applet;
  if (isApplet === undefined || isApplet === null) isApplet = '0';
  u.is_applet = String(isApplet);
  u.userAgent = wps_defaultUA();
  u.de = {
    PROMOTIONAL_MATERIAL: 'task_center.promotional_material',
    START_TASK: 'task_center.start',
    FINISH: 'task_center.finish',
    TOKEN_FINISH: 'task_center.token_finish',
    REWARD: 'task_center.reward'
  };
  u.operation_logs = u.logs || (u.logs = []); // 与 u.logs 同一数组, 实际记录走 u.log
  u.global_config = {
    task_center: true,        // WPS任务中心
    fragment_collect: false,  // 办公助手 2026.03.16结束
    lottery3: true,           // 天天领福利
    svip_applet: u.is_applet !== '0', // 超级会员applet
    challenge: true           // WPS挑战计划
  };
  u.skip_keywords = ['邀请', 'PDF转换', 'PDF合并', '语音速记', '关注',
    '消费', '开通会员', '认证', '上喜马拉雅',
    '微博', '苏宁易购', '添加'];
  // 驼峰别名(方便其它模块)
  u.actCsrfToken = u.act_csrf_token;
  u.userId = u.user_id;
  return u;
}

// ---------- get_public_key ----------
async function wps_getPublicKey(u) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'origin': 'https://personal-act.wps.cn',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site'
  };
  var response = await wps_req(u, 'GET', 'https://personal-bus.wps.cn/sign_in/v1/encrypt/key', headers);
  var jsonData = response && response.json;
  if (jsonData && jsonData.code === 1000000) {
    log('[用户' + u.user_id + '] 获取加密密钥成功');
    return jsonData.data;
  }
  log('[用户' + u.user_id + '] 获取加密密钥失败：' + (jsonData ? jsonData.msg : (response && response.body)));
  return null;
}

// ---------- sign_in ----------
// 本地生成 token/extra: key = 22位随机字符 + 10位秒级时间戳;
// token = RSA_PKCS1v15(key); extra = base64(AES-256-CBC(key, iv=key[:16], 明文))
// 注: 假设全局 aesCbcEncrypt 内部做 PKCS7 填充(原 Python 手工 PKCS7 后加密)
async function wps_signIn(u, encryptData) {
  var token, extra;
  try {
    if (!encryptData) {
      log('[用户' + u.user_id + '] 缺少 WPS 公钥，跳过签到');
      return null;
    }
    // 1) 生成 32 位密钥串(字符集与原 Python 一致)
    var charset = '0123456789abcdefghijklmnopqrstuvwxyz';
    var keyStr = '';
    for (var i = 0; i < 22; i++) keyStr += charset[Math.floor(Math.random() * charset.length)];
    keyStr += String(Math.floor(Date.now() / 1000));

    // 2) token = RSA 公钥加密 keyStr(PKCS1 v1.5); encryptData 为 base64(PEM)
    var pem = String(encryptData).indexOf('-----BEGIN') >= 0 ? String(encryptData) : wps_b64ToStr(encryptData);
    token = await rsaEncrypt(pem, keyStr);

    // 3) extra = AES-256-CBC 加密明文 JSON, iv 取 key 前 16 位
    var uid = /^\d+$/.test(String(u.user_id)) ? parseInt(u.user_id, 10) : u.user_id;
    var plain = JSON.stringify({ user_id: uid, platform: 8 });
    // aesCbcEncrypt(key,iv,plain) 入参为字符串、内部转 bytes 并返回 base64 密文
    extra = b64encodeBytes($crypto.aes.encrypt(utf8Bytes(plain),{mode:'cbc',key:utf8Bytes(keyStr),iv:utf8Bytes(keyStr.slice(0,16)),padding:'pkcs7'}).ciphertext);
  } catch (e) {
    var msg = '[用户' + u.user_id + '] 本地生成签到参数失败：' + wps_err(e);
    log(msg);
    wps_opLog(u, msg);
    return null;
  }

  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'token': token
  };
  var reqBody = {
    'encrypt': true,
    'extra': extra,
    'pay_origin': 'ad_ucs_rwzx sign',
    'channel': ''
  };
  var response = await wps_req(u, 'POST', 'https://personal-bus.wps.cn/sign_in/v1/sign_in', headers, reqBody);
  var jsonData = response && response.json;
  if (!jsonData) {
    var respMsg = '[用户' + u.user_id + '] 任务中心签到响应异常：' + String((response && response.body) || '').slice(0, 120);
    log(respMsg);
    wps_opLog(u, respMsg);
    return null;
  }

  if (jsonData.code === 1000000) {
    var signMsg;
    try {
      var rewards = jsonData.data.rewards[0];
      signMsg = '任务中心签到成功：' + rewards.reward_name;
    } catch (e2) {
      signMsg = '任务中心签到成功';
    }
    log('[用户' + u.user_id + '] ' + signMsg);
    wps_opLog(u, signMsg);
    return true;
  }
  if (String(jsonData.msg).indexOf('has sign') >= 0) {
    var doneMsg = '今天已签到';
    log('[用户' + u.user_id + '] ' + doneMsg);
    wps_opLog(u, doneMsg);
    return true;
  }
  var failMsg = '任务中心签到失败：' + (jsonData.msg || '未知错误');
  log('[用户' + u.user_id + '] ' + failMsg);
  wps_opLog(u, failMsg);
  return null;
}

// ---------- common_component_action ----------
async function wps_commonComponentAction(u, task_id, title, component_action) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031821201822/YM2025040908558269?cs_from=web_vipcenter_banner_inpublic&mk_key=4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya&position=pc_aty_ban3_kaixue_test_b',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': wps_ua(u),
    'x-act-csrf-token': wps_csrf(u)
  };
  var reqBody = {
    'component_uniq_number': {
      'activity_number': 'HD2025031821201822',
      'page_number': 'YM2025040908558269',
      'component_number': 'ZJ2025040709458367',
      'component_node_id': 'FN1744160180RthG',
      'filter_params': {
        'cs_from': 'web_vipcenter_banner_inpublic',
        'mk_key': '4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya',
        'position': 'pc_aty_ban3_kaixue_test_b'
      }
    },
    'component_type': 35,
    'component_action': component_action || (u.de && u.de.FINISH) || 'task_center.finish',
    'task_center': {
      'task_id': task_id
    }
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action', headers, reqBody);
    var response = resp && resp.json;
    if (!response) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (response.result === 'ok') {
      var taskCenter = response.data.task_center;
      if (taskCenter.success) {
        var taskMsg = '完成任务 [' + title + '] 成功';
        log('[用户' + u.user_id + '] ' + taskMsg);
        return taskCenter.token || true;
      }
      var failMsg = '完成任务 [' + title + '] 失败：' + taskCenter.reason;
      log('[用户' + u.user_id + '] ' + failMsg);
      wps_opLog(u, failMsg);
      return false;
    }
    var failMsg2 = '完成任务 [' + title + '] 失败：' + JSON.stringify(response);
    log('[用户' + u.user_id + '] ' + failMsg2);
    wps_opLog(u, failMsg2);
    return false;
  } catch (e) {
    var errMsg = '完成任务 [' + title + '] 异常：' + wps_err(e);
    log('[用户' + u.user_id + '] ' + errMsg);
    wps_opLog(u, errMsg);
    return false;
  }
}

// ---------- common_reward_component_action ----------
async function wps_commonRewardComponentAction(u, task_id, title) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031821201822/YM2025040908558269?cs_from=web_vipcenter_banner_inpublic&mk_key=4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya&position=pc_aty_ban3_kaixue_test_b',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'x-act-csrf-token': wps_csrf(u)
  };
  var reqBody = {
    'component_uniq_number': {
      'activity_number': 'HD2025031821201822',
      'page_number': 'YM2025040908558269',
      'component_number': 'ZJ2025040709458367',
      'component_node_id': 'FN1744160180RthG',
      'filter_params': {
        'cs_from': 'web_vipcenter_banner_inpublic',
        'mk_key': '4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya',
        'position': 'pc_aty_ban3_kaixue_test_b'
      }
    },
    'component_type': 35,
    'component_action': (u.de && u.de.REWARD) || 'task_center.reward',
    'task_center': {
      'task_id': task_id
    }
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action', headers, reqBody);
    var response = resp && resp.json;
    if (!response) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (response.result === 'ok') {
      var taskCenter = response.data.task_center;
      if (taskCenter.success) {
        var rewardMsg = '领取 [' + title + '] 奖励成功';
        log('[用户' + u.user_id + '] ' + rewardMsg);
        wps_opLog(u, rewardMsg);
        return true;
      }
      var failMsg = '领取 [' + title + '] 奖励失败：' + taskCenter.reason;
      log('[用户' + u.user_id + '] ' + failMsg);
      wps_opLog(u, failMsg);
      return false;
    }
    var failMsg2 = '领取 [' + title + '] 奖励失败：' + JSON.stringify(response);
    log('[用户' + u.user_id + '] ' + failMsg2);
    wps_opLog(u, failMsg2);
    return false;
  } catch (e) {
    var errMsg = '领取 [' + title + '] 奖励异常：' + wps_err(e);
    log('[用户' + u.user_id + '] ' + errMsg);
    wps_opLog(u, errMsg);
    return false;
  }
}

// ---------- task_info ----------
// 返回 start_time(毫秒) + data.start_at, 失败返回 null
async function wps_taskInfo(u, token) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025091109421588/YM2025091121369865?cs_from=android_ucsty_rwzx&positon=ad_rwzx_task',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': wps_ua(u)
  };
  var startTime = Date.now();
  var url = 'https://personal-act.wps.cn/activity-rubik/user/task_center/task_info' +
    '?batch_tag=' + encodeURIComponent(startTime) +
    '&token=' + encodeURIComponent(token);
  try {
    var resp = await wps_req(u, 'GET', url, headers);
    var response = resp && resp.json;
    if (!response) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (response.result === 'ok') {
      return startTime + response.data.start_at;
    }
    log(JSON.stringify(response));
    return null;
  } catch (e) {
    log(wps_err(e));
    return null;
  }
}

// ---------- lottery_process ----------
async function wps_lotteryProcess(u, task_list) {
  if (!task_list || !task_list.length) return;
  var skipKeywords = u.skip_keywords || ['邀请', 'PDF转换', 'PDF合并', '语音速记', '关注',
    '消费', '开通会员', '认证', '上喜马拉雅', '微博', '苏宁易购', '添加'];
  for (var idx = 0; idx < task_list.length; idx++) {
    var task = task_list[idx];
    var task_id = task.task_id;
    var title = task.title;
    var task_status = task.task_status;
    if (task_status === 2) {
      log('[用户' + u.user_id + '] 任务 [' + title + '] 已完成');
      continue;
    }
    if (String(title).indexOf('浏览') >= 0) {
      var token = await wps_commonComponentAction(u, task_id, title,
        (u.de && u.de.START_TASK) || 'task_center.start');
      if (token) {
        var batch_tag = await wps_taskInfo(u, token);
        if (!batch_tag) {
          log('获取浏览任务信息失败，跳过');
          continue;
        }
        // 原 Utils.r_sleep(10, 11): 服务端校验浏览时长,缩短会报 invalid browse,必须等满
        await sleep(11000 + Math.floor(Math.random() * 1000));
        var is_done1 = await wps_taskFinish(u, token, title, batch_tag);
        if (is_done1) {
          await sleep(800 + Math.floor(Math.random() * 500)); // 原 r_sleep(1)
          await wps_commonRewardComponentAction(u, task_id, title);
        }
        await sleep(800 + Math.floor(Math.random() * 500)); // 原 r_sleep(1)
      }
      continue;
    }
    var skipped = false;
    for (var s = 0; s < skipKeywords.length; s++) {
      if (String(title).indexOf(skipKeywords[s]) >= 0) { skipped = true; break; }
    }
    if (skipped) {
      log('[用户' + u.user_id + '] 跳过任务 [' + title + ']');
      continue;
    }
    var is_done = await wps_commonComponentAction(u, task_id, title);
    if (is_done) {
      await sleep(800 + Math.floor(Math.random() * 500)); // 原 r_sleep(1)
      await wps_commonRewardComponentAction(u, task_id, title);
    }
    await sleep(800 + Math.floor(Math.random() * 500)); // 原 r_sleep(1)
  }
}

// ---------- task_finish ----------
async function wps_taskFinish(u, token, title, batch_tag) {
  var headers = {
    'User-Agent': wps_ua(u),
    'Accept': 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'sec-ch-ua-platform': '"Windows"',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'origin': 'https://personal-act.wps.cn',
    'sec-fetch-site': 'same-origin',
    'sec-fetch-mode': 'cors',
    'sec-fetch-dest': 'empty',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031721339450/YM2025031721331326?cs_from=ad_ucsty_rwzx&position=ad_ucsty_rwzx',
    'accept-language': 'zh-CN,zh;q=0.9',
    'priority': 'u=1, i'
  };
  var reqBody = {
    'batch_tag': batch_tag,
    'token': token
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/user/task_center/task_finish', headers, reqBody);
    var response = resp && resp.json;
    if (!response) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (response.result === 'ok') {
      var rewardMsg = '完成任务 [' + title + '] 成功';
      log('[用户' + u.user_id + '] ' + rewardMsg);
      return true;
    }
    var failMsg = '任务 ' + title + ' 完成失败：' + JSON.stringify(response);
    log('[用户' + u.user_id + '] ' + failMsg);
    wps_opLog(u, failMsg);
    return false;
  } catch (e) {
    var errMsg = '任务 ' + title + ' 完成失败：' + wps_err(e);
    log('[用户' + u.user_id + '] ' + errMsg);
    wps_opLog(u, errMsg);
    return false;
  }
}

// ---------- fragment_collect_sign_in ----------
async function wps_fragmentCollectSignIn(u) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031721339450/YM2025031721331326?cs_from=ad_ucsty_rwzx&position=ad_ucsty_rwzx',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'x-act-csrf-token': wps_csrf(u)
  };
  var now = new Date(); // 本地日期, 同 Python datetime.now()
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var sign_date = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate());
  var reqBody = {
    'component_uniq_number': {
      'activity_number': 'HD2025031721339450',
      'page_number': 'YM2025031721331326',
      'component_number': 'ZJ2025061815363325',
      'component_node_id': 'FN1750234948dBVL',
      'filter_params': {
        'cs_from': 'ad_ucsty_rwzx',
        'position': 'ad_ucsty_rwzx'
      }
    },
    'component_type': 42,
    'component_action': 'fragment_collect.sign_in',
    'fragment_collect': {
      'sign_date': sign_date,
      'series_id': '',
      'is_new_sign_series': true
    }
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action', headers, reqBody);
    var jsonData = resp && resp.json;
    if (!jsonData) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (jsonData.result === 'ok') {
      var success = jsonData.data.fragment_collect.success;
      var rewards = jsonData.data.fragment_collect.reason;
      if (success) {
        var signMsg = '天天领福利签到成功：' + rewards;
        log('[用户' + u.user_id + '] ' + signMsg);
        wps_opLog(u, signMsg);
        return true;
      }
      var failMsg = '天天领福利签到失败：' + rewards;
      log('[用户' + u.user_id + '] ' + failMsg);
      wps_opLog(u, failMsg);
      return false;
    }
    var _msg = jsonData.msg || '';
    var signMsg2 = String(_msg).indexOf('Duplicate entry') >= 0
      ? '天天领福利-今日已签到'
      : '天天领福利签到失败：' + _msg;
    log('[用户' + u.user_id + '] ' + signMsg2);
    wps_opLog(u, signMsg2);
    return false;
  } catch (e) {
    log(wps_err(e));
    var errMsg = '天天领福利签到失败：' + wps_err(e);
    wps_opLog(u, errMsg);
    return false;
  }
}

// ---------- lottery_v22(天天领福利抽奖, session_id=3001) ----------
async function wps_lotteryV22(u) {
  var headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031721339450/YM2025031721331326?cs_from=ad_ucsty_rwzx&position=ad_ucsty_rwzx',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'x-act-csrf-token': wps_csrf(u)
  };
  var reqBody = {
    'component_uniq_number': {
      'activity_number': 'HD2025031721339450',
      'page_number': 'YM2025031721331326',
      'component_number': 'ZJ2025092916515917',
      'component_node_id': 'FN1761875116m2x8',
      'filter_params': {
        'cs_from': 'ad_ucsty_rwzx',
        'position': 'ad_ucsty_rwzx'
      }
    },
    'component_type': 45,
    'component_action': 'lottery_v2.exec',
    'lottery_v2': {
      'session_id': 3001
    }
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action', headers, reqBody);
    var jsonData = resp && resp.json;
    if (!jsonData) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (jsonData.result === 'ok') {
      var reward_name = jsonData.data.lottery_v2.reward_name;
      var lotteryMsg = '天天领福利抽奖成功：' + reward_name;
      log('[用户' + u.user_id + '] ' + lotteryMsg);
      wps_opLog(u, lotteryMsg);
      return true;
    }
    var failMsg = '天天领福利抽奖失败：' + (jsonData.msg || '未知错误');
    log('[用户' + u.user_id + '] ' + failMsg);
    wps_opLog(u, failMsg);
    return null;
  } catch (e) {
    var errMsg = '天天领福利抽奖异常：' + wps_err(e);
    log('[用户' + u.user_id + '] ' + errMsg);
    wps_opLog(u, errMsg);
    return false;
  }
}

// ---------- lottery_v2(任务中心抽奖, session_id=2) ----------
async function wps_lotteryV2(u) {
  var headers = {
    'sec-ch-ua-platform': '"Windows"',
    'Referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031821201822/YM2025040908558269?cs_from=web_vipcenter_banner_inpublic&mk_key=4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya&position=pc_aty_ban3_kaixue_test_b',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'User-Agent': wps_ua(u),
    'Accept': 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'X-Act-Csrf-Token': wps_csrf(u)
  };
  var reqBody = {
    'component_uniq_number': {
      'activity_number': 'HD2025031821201822',
      'page_number': 'YM2025040908558269',
      'component_number': 'ZJ2025092916516585',
      'component_node_id': 'FN1762345949vdR1',
      'filter_params': {
        'cs_from': 'web_vipcenter_banner_inpublic',
        'mk_key': '4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya',
        'position': 'pc_aty_ban3_kaixue_test_b'
      }
    },
    'component_type': 45,
    'component_action': 'lottery_v2.exec',
    'lottery_v2': {
      'session_id': 2
    }
  };
  try {
    var resp = await wps_req(u, 'POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action', headers, reqBody);
    var jsonData = resp && resp.json;
    if (!jsonData) throw new Error('响应非JSON：' + String((resp && resp.body) || '').slice(0, 120));
    if (jsonData.result === 'ok') {
      var reward_name = jsonData.data.lottery_v2.reward_name;
      var lotteryMsg = '抽奖成功：' + reward_name;
      log('[用户' + u.user_id + '] ' + lotteryMsg);
      wps_opLog(u, lotteryMsg);
      return true;
    }
    var failMsg = '抽奖失败：' + (jsonData.msg || '未知错误');
    log('[用户' + u.user_id + '] ' + failMsg);
    wps_opLog(u, failMsg);
    return null;
  } catch (e) {
    var errMsg = '抽奖异常：' + wps_err(e);
    log('[用户' + u.user_id + '] ' + errMsg);
    wps_opLog(u, errMsg);
    return false;
  }
}

// WPS part2：page_info / page_info2 / page_info3 / components_action2 / lottery_exec / done_task2_handler
// 移植自 part2.py（RNL 类方法）。约定：u={cookie,ref,mobile,logs:[],log(msg)}，
// self.user_id -> u.userId（无则 u.mobile），self.operation_logs -> u.logs，logger -> log()，
// self.de['REWARD'] = 'task_center.reward'（原 __init__ 定义，此处内联）。
// 原 RnlRequest 会话默认带 User-Agent，故每个请求头都补上同一 UA；Cookie 统一取 u.cookie。

async function wps_pageInfo(u) {
  const uid = u.userId != null ? u.userId : (u.mobile || '');
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031821201822/YM2025040908558269?cs_from=web_vipcenter_banner_inpublic&mk_key=4b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya&position=pc_aty_ban3_kaixue_test_b',
    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    'Cookie': u.cookie,
  };
  try {
    const r = await req('GET',
      'https://personal-act.wps.cn/activity-rubik/activity/page_info?activity_number=HD2025031821201822&page_number=YM2025040908558269&filter_params=%7B%22cs_from%22:%22web_vipcenter_banner_inpublic%22,%22mk_key%22:%224b9deqIfqNO3KCZrgH17WPH1kdzMoKUEvya%22,%22position%22:%22pc_aty_ban3_kaixue_test_b%22%7D',
      headers);
    const response = r.json;
    if (!response) throw new Error('响应非JSON: ' + String(r.body || '').slice(0, 120));
    if (response.result === 'ok') {
      let lotteryTimes = null;
      let userIntegral = null;
      let taskList = null;
      for (const item of response.data) {
        if (lotteryTimes === null) {
          if (item.type === 45 && item.lottery_v2) {
            for (const session of (item.lottery_v2.lottery_list || [])) {
              if (session.session_id === 2) {
                lotteryTimes = session.times;
                continue;
              }
            }
          }
        }
        if (userIntegral === null) {
          if (item.task_center_user_info) {
            userIntegral = item.task_center_user_info.integral;
          } else if (item.integral_waterfall) {
            userIntegral = item.integral_waterfall.user_integral;
          }
        }
        if (taskList === null) {
          if (item.task_center) {
            taskList = item.task_center.task_list;
          }
        }
        if (lotteryTimes && userIntegral && taskList) break;
      }
      log('[用户' + uid + '] 积分：' + userIntegral + '，抽奖次数：' + lotteryTimes);
      return {
        lottery_times: lotteryTimes,
        user_integral: userIntegral,
        task_list: taskList,
      };
    }
    return null; // 原版 result!=ok 时隐式返回 None
  } catch (e) {
    log('[用户' + uid + '] 获取用户信息异常：' + (e && e.message ? e.message : e));
    return null;
  }
}

async function wps_pageInfo2(u) {
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031010408781/YM2025061216463517?cs_from=xinchao_activity_lottery&position=xinchao_bgzs_autoreply_2148_cj',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    'Cookie': u.cookie,
  };
  try {
    const r = await req('GET',
      'https://personal-act.wps.cn/activity-rubik/activity/page_info?activity_number=HD2025031010408781&page_number=YM2025061216463517&filter_params=%7B%22cs_from%22:%22xinchao_activity_lottery%22,%22position%22:%22xinchao_bgzs_autoreply_2148_cj%22%7D',
      headers);
    const response = r.json;
    if (!response) throw new Error('响应非JSON: ' + String(r.body || '').slice(0, 120));
    let taskList = null;
    let lotteryTimes = null;
    // 原版不判断 result，直接遍历 data（data 缺失即抛错走 catch 返回 null）
    for (const item of response.data) {
      if ('task_center' in item && item.task_center && 'task_list' in item.task_center) {
        taskList = item.task_center.task_list;
      }
      if ('lottery' in item && item.lottery) {
        const lottery = item.lottery;
        if (Array.isArray(lottery.rewards) && lottery.rewards.length > 0) {
          const firstReward = lottery.rewards[0];
          if ('times' in firstReward) {
            lotteryTimes = firstReward.times;
          }
        }
      }
      if (lotteryTimes != null && taskList != null) break;
    }
    return {
      task_list: taskList,
      lottery_times: lotteryTimes,
    };
  } catch (e) {
    log(String(e && e.message ? e.message : e));
    return null;
  }
}

async function wps_pageInfo3(u) {
  const uid = u.userId != null ? u.userId : (u.mobile || '');
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031721339450/YM2025031721331326?cs_from=ad_ucsty_rwzx&position=ad_ucsty_rwzx',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    'Cookie': u.cookie,
  };
  try {
    const r = await req('GET',
      'https://personal-act.wps.cn/activity-rubik/activity/page_info?activity_number=HD2025031721339450&page_number=YM2025031721331326&filter_params=%7B%22cs_from%22:%22ad_ucsty_rwzx%22,%22position%22:%22ad_ucsty_rwzx%22%7D',
      headers);
    const response = r.json;
    if (!response) throw new Error('响应非JSON: ' + String(r.body || '').slice(0, 120));
    if (response.result === 'ok') {
      let lotteryTimes = null;
      for (const item of response.data) {
        if (item.lottery_v2) {
          for (const session of (item.lottery_v2.lottery_list || [])) {
            if (session.times) {
              lotteryTimes = session.times;
              break; // 只跳出内层，外层后续 item 仍可覆盖（与原版一致）
            }
          }
        }
      }
      return { lottery_times: lotteryTimes };
    }
    return null; // 原版 result!=ok 时隐式返回 None
  } catch (e) {
    log('[用户' + uid + '] 获取用户信息异常：' + (e && e.message ? e.message : e));
    return null;
  }
}

async function wps_componentsAction2(u, taskId, title) {
  const uid = u.userId != null ? u.userId : (u.mobile || '');
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031010408781/YM2025061216463517?cs_from=xinchao_activity_lottery&position=xinchao_bgzs_autoreply_2148_cj',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    'Cookie': u.cookie,
  };
  const jsonData = {
    component_uniq_number: {
      activity_number: 'HD2025031010408781',
      page_number: 'YM2025061216463517',
      component_number: 'ZJ2024083022083755',
      component_node_id: 'FN1740387182DaYX',
    },
    component_type: 14,
    component_action: 'task_center.reward', // self.de['REWARD']
    task_center: { task_id: taskId },
  };
  try {
    const r = await req('POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action',
      headers, jsonData);
    const response = r.json;
    if (!response) throw new Error('响应非JSON: ' + String(r.body || '').slice(0, 120));
    if (response.result === 'ok') {
      const taskCenter = response.data.task_center;
      if (taskCenter.success) {
        const rewardMsg = '领取 [' + title + '] 奖励成功';
        log('[用户' + uid + '] ' + rewardMsg);
        u.logs.push(rewardMsg);
        return true;
      }
      const rewardMsg = '领取 [' + title + '] 奖励失败：' + taskCenter.reason;
      log('[用户' + uid + '] ' + rewardMsg);
      u.logs.push(rewardMsg);
      return false;
    }
    const rewardMsg = '领取 [' + title + '] 奖励失败：' + JSON.stringify(response);
    log('[用户' + uid + '] ' + rewardMsg);
    u.logs.push(rewardMsg);
    return false;
  } catch (e) {
    const rewardMsg = '领取 [' + title + '] 奖励异常：' + (e && e.message ? e.message : e);
    log('[用户' + uid + '] ' + rewardMsg);
    u.logs.push(rewardMsg);
    return false;
  }
}

async function wps_lotteryExec(u) {
  const uid = u.userId != null ? u.userId : (u.mobile || '');
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'pragma': 'no-cache',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025031010408781/YM2025061216463517?cs_from=xinchao_activity_lottery&position=xinchao_bgzs_autoreply_2148_cj',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    'Cookie': u.cookie,
  };
  const jsonData = {
    component_uniq_number: {
      activity_number: 'HD2025031010408781',
      page_number: 'YM2025061216463517',
      component_number: 'ZJ2024083022081230',
      component_node_id: 'FN1741940010rC4c',
    },
    component_type: 2,
    component_action: 'lottery.exec',
    lottery: {
      pay_source: '',
      integral_source: '',
      position: 'bgzs_tasks_cj',
      source: '',
      ids: '1115,1119,1116,1117,1120,1121,1122,1118',
      sign: '',
    },
  };
  try {
    const r = await req('POST',
      'https://personal-act.wps.cn/activity-rubik/activity/component_action',
      headers, jsonData);
    const respJson = r.json;
    if (!respJson) throw new Error('响应非JSON: ' + String(r.body || '').slice(0, 120));
    if (respJson.result === 'ok') {
      const rewardName = respJson.data.lottery.name;
      const lotteryMsg = '抽奖成功：' + rewardName;
      log('[用户' + uid + '] ' + lotteryMsg);
      u.logs.push(lotteryMsg);
      return true;
    }
    const lotteryMsg = '抽奖失败：' + (respJson.msg != null ? respJson.msg : '未知错误');
    log('[用户' + uid + '] ' + lotteryMsg);
    u.logs.push(lotteryMsg);
    return null; // 原版失败返回 None，异常返回 False，调用方需区分
  } catch (e) {
    const lotteryMsg = '抽奖异常：' + (e && e.message ? e.message : e);
    log('[用户' + uid + '] ' + lotteryMsg);
    u.logs.push(lotteryMsg);
    return false;
  }
}

async function wps_doneTask2Handler(u, taskList2, firstTask) {
  if (firstTask === undefined) firstTask = false;
  const uid = u.userId != null ? u.userId : (u.mobile || '');
  for (const t2 of taskList2) {
    const taskId = t2.task_id;
    const title = t2.title;
    const taskStatus = t2.task_status;
    if (taskStatus === 1) {
      log('[用户' + uid + '] 任务 [' + title + '] 已完成');
      continue;
    }
    if (firstTask) {
      if (title.indexOf('每日访问当前活动') !== -1) {
        await wps_componentsAction2(u, taskId, title);
        await sleep(2000 + Math.random() * 1000); // 原 Utils.r_sleep(2) = 随机 2~3s
        return;
      }
    } else {
      if (title.indexOf('每日访问当前活动') !== -1) continue;
      await wps_componentsAction2(u, taskId, title);
      await sleep(2000 + Math.random() * 1000); // 原 Utils.r_sleep(2) = 随机 2~3s
    }
  }
}

// ===== WPS part3：挑战计划 + 单账号主流程（移植自 Python v4.10 challenge_*/main/read_users_from_env）=====
// 约定：全局 log/sleep(ms)/req(method,url,headers,body)->{status,headers,body,json}
// u = {cookie, ref, mobile, logs:[], log(msg)}；其它模块函数 wps_ 前缀驼峰（wps_pageInfo 等）
// 本片段只定义函数，不顶层执行；多账号入口/推送由拼接方负责。
// 跳过：applet_sign（超级会员小程序，依赖 YYB 协议）、代理模块（RnlProxy）。

const WPS_DE = {
  PROMOTIONAL_MATERIAL: 'task_center.promotional_material',
  START_TASK: 'task_center.start',
  FINISH: 'task_center.finish',
  TOKEN_FINISH: 'task_center.token_finish',
  REWARD: 'task_center.reward',
};
const WPS_SKIP_KEYWORDS = ['邀请', 'PDF转换', 'PDF合并', '语音速记', '关注',
  '消费', '开通会员', '认证', '上喜马拉雅', '微博', '苏宁易购', '添加'];
const WPS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0';

// Python global_config 默认值；可用 u.config / u.globalConfig 逐项覆盖
function wps_globalConfig(u) {
  const cfg = {
    task_center: true,        // WPS任务中心
    fragment_collect: false,  // 办公助手 2026.03.16结束
    lottery3: true,           // 天天领福利
    svip_applet: !!(u && u.ref), // 超级会员applet（Loon版跳过，见 wps_main）
    challenge: true,          // WPS挑战计划
    welfare_old: true,        // 原版福利中心(限量爆款/会员试用)
    clock_in: true,           // 原版小程序打卡/领奖/抽奖
  };
  const over = (u && (u.config || u.globalConfig)) || {};
  for (const k in over) cfg[k] = over[k];
  return cfg;
}
function wps_cookieVal(u, name) {
  if (!u) return '';
  if (u[name]) return String(u[name]);
  const m = String(u.cookie || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
  return m ? m[1].trim() : '';
}
function wps_uid(u) { return (u && (u.user_id || u.uid || u.mobile)) || wps_cookieVal(u, 'uid') || '未知'; }
// operation_logs：进 u.logs（汇总推送用）+ 控制台；纯 info 只走 log()，与 Python 一致
function wps_op(u, msg) {
  if (u) { if (!Array.isArray(u.logs)) u.logs = []; u.logs.push(msg); }
  log(msg);
}
// Utils.r_sleep(s)：随机 s ~ s+1 秒
function wps_rSleep(s) { return sleep(Math.round(((s == null ? 1 : s) + Math.random()) * 1000)); }
// wps_err 见 part1

// challenge_component_action(title, task_id, component_action=None, action_name=None)
async function wps_challengeComponentAction(u, title, task_id, component_action, action_name) {
  if (!Array.isArray(u.logs)) u.logs = [];
  component_action = component_action || WPS_DE.FINISH;
  if (!action_name) {
    if (component_action === WPS_DE.FINISH) action_name = '完成';
    else if (component_action === WPS_DE.REWARD) action_name = '领取';
  }
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'content-type': 'application/json',
    'origin': 'https://personal-act.wps.cn',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025121517384715/YM2025121517381164?cs_from=pc_ucsty_rwzx_task&position=pc_rwzx_task',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': (u && u.userAgent) || WPS_UA,
    'x-act-csrf-token': wps_cookieVal(u, 'act_csrf_token'),
    'Cookie': (u && u.cookie) || '',
  };
  const json_data = {
    'component_uniq_number': {
      'activity_number': 'HD2025121517384715',
      'page_number': 'YM2025121517381164',
      'component_number': 'ZJ2025031817022062',
      'component_node_id': 'FN17642133971jKe',
      'filter_params': { 'cs_from': 'pc_ucsty_rwzx_task', 'position': 'pc_rwzx_task' },
    },
    'component_type': 35,
    'component_action': component_action,
    'task_center': { 'task_id': task_id },
  };
  try {
    const r = await req('POST', 'https://personal-act.wps.cn/activity-rubik/activity/component_action',
      headers, JSON.stringify(json_data));
    const response = r && r.json;
    if (response && response.result === 'ok') {
      const task_center = (response.data && response.data.task_center) || {};
      if (task_center.success) {
        const task_msg = `${action_name}任务 [${title}] 成功`;
        log(`[用户${wps_uid(u)}] ${task_msg}`);
        if (action_name === '领取') u.logs.push(task_msg);
        return task_center.token || true;
      }
      const task_msg = `${action_name}任务 [${title}] 失败：${task_center.reason}`;
      log(`[用户${wps_uid(u)}] ${task_msg}`); u.logs.push(task_msg);
      return false;
    }
    const task_msg = `${action_name}任务 [${title}] 失败：${JSON.stringify(response)}`;
    log(`[用户${wps_uid(u)}] ${task_msg}`); u.logs.push(task_msg);
    return false;
  } catch (e) {
    const task_msg = `${action_name}任务 [${title}] 异常：${wps_err(e)}`;
    log(`[用户${wps_uid(u)}] ${task_msg}`); u.logs.push(task_msg);
    return false;
  }
}

// challenge_page_info() -> {task_list, lottery_times} | null
// 注：Python 原版 lottery_times 从未赋值恒为 None，此处原样保留 null。
async function wps_challengePageInfo(u) {
  const headers = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'priority': 'u=1, i',
    'referer': 'https://personal-act.wps.cn/rubik2/portal/HD2025121517384715/YM2025121517381164?cs_from=pc_ucsty_rwzx_task&position=pc_rwzx_task',
    'sec-ch-ua': '"Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': (u && u.userAgent) || WPS_UA,
    'Cookie': (u && u.cookie) || '',
  };
  try {
    const r = await req('GET',
      'https://personal-act.wps.cn/activity-rubik/activity/page_info?activity_number=HD2025121517384715&page_number=YM2025121517381164&filter_params=%7B%22cs_from%22:%22pc_ucsty_rwzx_task%22,%22position%22:%22pc_rwzx_task%22%7D',
      headers, null);
    const response = r && r.json;
    if (response && response.result === 'ok') {
      const lottery_times = null;
      let task_list = null;
      for (const item of (Array.isArray(response.data) ? response.data : [])) {
        if (item && item.task_center) {
          const _task_list = item.task_center.task_list || [];
          if (_task_list.length) task_list = _task_list;
        }
        if (task_list && lottery_times) break;
      }
      return { task_list: task_list, lottery_times: lottery_times };
    }
    return null; // Python: result != ok 时隐式返回 None
  } catch (e) {
    log(`[用户${wps_uid(u)}] 获取WPS挑战计划任务列表异常：${wps_err(e)}`);
    return null;
  }
}

// challenge_exec(task_list)
async function wps_challengeExec(u, task_list) {
  if (!task_list || !task_list.length) return;
  const skip = (u && u.skip_keywords) || WPS_SKIP_KEYWORDS;
  for (const task of task_list) {
    const task_id = task.task_id, title = task.title || '', task_status = task.task_status;
    if (task_status === 2) { log(`[用户${wps_uid(u)}] 任务 [${title}] 已完成`); continue; }
    if (skip.some(k => title.indexOf(k) !== -1)) { log(`[用户${wps_uid(u)}] 跳过任务 [${title}]`); continue; }
    const is_done = await wps_challengeComponentAction(u, title, task_id, WPS_DE.FINISH);
    if (is_done) {
      await wps_rSleep(1);
      await wps_challengeComponentAction(u, title, task_id, WPS_DE.REWARD);
    }
    await wps_rSleep(1);
  }
}

// read_users_from_env()：Loon 无环境变量，改为解析传入字符串（每行 备注#ref#cookie，无ref写 备注##cookie）
// 返回 [{username, ref, cookie, is_applet}]；cookie 中若含 # 一并保留（Python 原版会截断，此处不截）。
function wps_readUsersFromEnv(str) {
  const users = [];
  for (const line of String(str || '').trim().split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split('#');
    if (parts.length < 3) {
      log(`忽略格式错误配置行：${line}，格式必须：备注#ref#cookie，无ref写备注##cookie`);
      continue;
    }
    const user_info = {
      username: parts[0].trim(),
      ref: parts[1].trim(),
      cookie: parts.slice(2).join('#').trim(),
    };
    user_info.is_applet = user_info.ref ? '1' : '0';
    users.push(user_info);
  }
  return users;
}

// main() 单账号主流程：按 Python 顺序逐段执行，每段 try/catch 记录后继续下一段。
// 返回 {success, msg}（对应 Python 的 (True/None, final_msg)）；汇总同时在 u.logs。

// ===== 原版独有功能合并：福利中心(限量爆款/会员试用) + 小程序打卡/领奖/抽奖 =====
const WPS_OLD_FLZX={activity_number:'HD2025031721339450',page_number:'YM2025060910400185',filter:{cs_from:'',mk_key:'',position:'ios_flzx_grzxsdjg3001'}};
const WPS_OLD_COMPONENTS={
  hot:{component_number:'ZJ2025041115200788',component_node_id:'FN1744358694RbIn',type:31},
  trial:{component_number:'ZJ2025041115207603',component_node_id:'FN1744359116PWbV',type:32},
};
const WPS_OLD_APPLET={activity_number:'HD2024082815116866',page_number:'YM2024082815122017',filter:{virtualPayEnabled:'1'}};
const WPS_MINI_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.49(0x18003123) NetType/WIFI Language/zh_CN miniProgram';
function wps_oldSid(u){return wps_cookieVal(u,'wps_sid');}
function wps_oldClassify(msg,doneLabel){
  const m=String(msg||'');
  if(!m)return '未成功';
  if(/已签|has sign/i.test(m))return '已签到';
  if(/Duplicate entry|已领取|已申领|已参与|已参加|已报名|已完成|重复|repeat|already/i.test(m))return doneLabel||'已完成';
  if(/无.*次数|没有.*次数|次数.*(用完|不足|为0)|上限|reach limit|out of limit/i.test(m))return '已达上限';
  if(/售罄|领完|抢完|发完|抢光|领光|out of stock|库存|no stock|sold out|stock/i.test(m))return '已领完';
  if(/资格|不满足|未满足|不符合|无权限|没有权限|没有资格|not (match|qualified)|不在.*(范围|名单)|未达条件/i.test(m))return '没资格';
  return m.length>60?m.slice(0,60)+'…':m;
}
async function wps_oldHttp(u,method,url,body,mini){
  const headers={'User-Agent':mini?WPS_MINI_UA:wps_ua(u),'Origin':'https://personal-act.wps.cn','Referer':'https://personal-act.wps.cn/'};
  if(u.cookie)headers['Cookie']=u.cookie;
  const csrf=wps_cookieVal(u,'act_csrf_token'); if(csrf)headers['X-Act-CSRFToken']=csrf;
  if(body)headers['Content-Type']='application/json';
  const r=await req(method,url,headers,body);
  return {status:r.status,body:r.body,json:r.json};
}
async function wps_oldPageInfo(u,cfg){
  const url='https://personal-act.wps.cn/activity-rubik/activity/page_info?activity_number='+cfg.activity_number+'&page_number='+cfg.page_number+'&filter_params='+encodeURIComponent(JSON.stringify(cfg.filter));
  const r=await wps_oldHttp(u,'GET',url);
  return (r.json&&r.json.result==='ok'&&Array.isArray(r.json.data))?r.json.data:null;
}
async function wps_oldComponent(u,cfg,comp,action,extra){
  const o={component_uniq_number:{activity_number:cfg.activity_number,page_number:cfg.page_number,component_number:comp.component_number,component_node_id:comp.component_node_id},component_type:comp.type,component_action:action};
  Object.assign(o,extra||{});
  const r=await wps_oldHttp(u,'POST','https://personal-act.wps.cn/activity-rubik/activity/component_action',JSON.stringify(o));
  return r.json;
}
async function wps_oldTaskHot(u){
  const tag='限量爆款',comp=WPS_OLD_COMPONENTS.hot;
  const list=await wps_oldPageInfo(u,WPS_OLD_FLZX);
  if(!list){wps_op(u,'❌ '+tag+':page_info 无响应');return;}
  const node=list.find(c=>c&&c.number===comp.component_number&&c.component_node_id===comp.component_node_id);
  const ps=(node&&node.privilege_select)||{},details=ps.privilege_select_details||[];
  if(!details.length){wps_op(u,'⚠️ '+tag+':未找到爆款组件(可能已换期)');return;}
  if(ps.select_reach_limit){wps_op(u,'✅ '+tag+':已领取(今日已选)');return;}
  const score=d=>(d.privilege_type==='privilege'?10000:0)+(d.hours||0)*100+(d.nums||0);
  let last='';
  for(const d of details.slice().sort((a,b)=>score(b)-score(a))){
    const j=await wps_oldComponent(u,WPS_OLD_FLZX,comp,'privilege_select.exec',{privilege_select:{group_id:d.group_id,privilege_id:d.privilege_id}});
    const inner=((j||{}).data||{}).privilege_select||{};
    if(j&&j.result==='ok'&&inner.success===true){wps_op(u,'✅ '+tag+':成功 '+(d.title||('pid '+d.privilege_id)));return;}
    last=inner.reason||(j&&(j.msg||j.ext_msg))||'';
  }
  wps_op(u,'⚠️ '+tag+':未领到'+(last?'（'+wps_oldClassify(last,'已完成')+'）':''));
}
async function wps_oldTaskTrial(u){
  const tag='会员试用',comp=WPS_OLD_COMPONENTS.trial;
  const pv=await wps_oldComponent(u,WPS_OLD_FLZX,comp,'divide_prize.preview',{});
  const details=(((pv||{}).data||{}).divide_prize||{}).divide_prize_details||[];
  if(!details.length||details.every(d=>d.has_join)){wps_op(u,'✅ '+tag+':全部已申请');return;}
  const d8=new Date(Date.now()+8*3600*1000);
  const today=d8.getUTCFullYear()+'-'+String(d8.getUTCMonth()+1).padStart(2,'0')+'-'+String(d8.getUTCDate()).padStart(2,'0');
  const parts=[];let allGood=true,acted=0;
  for(const d of details){
    const name=String(d.title||'奖品').replace(/超级会员/g,'');
    if(d.has_join){parts.push(name+'已申请');continue;}
    if(d.stock!=null&&d.stock<=0){parts.push(name+'已领完');allGood=false;continue;}
    if(acted>0)await wps_rSleep(5); acted++;
    const su=await wps_oldComponent(u,WPS_OLD_FLZX,comp,'divide_prize.sign_up',{divide_prize:{cycle_id:d.cycle_id,session_id:d.session_id+'_'+today}});
    const inner=((su||{}).data||{}).divide_prize||{};
    if(su&&su.result==='ok'&&inner.success===true)parts.push(name+'✓');
    else{const t=wps_oldClassify(inner.reason||(su&&su.msg),'已申请');parts.push(name+t);if(t!=='已申请')allGood=false;}
  }
  wps_op(u,allGood?'✅ '+tag+':全部已申请':'⚠️ '+tag+':'+parts.join(' '));
}
async function wps_oldRaw(u,method,url,opts){
  opts=opts||{};
  const headers={'User-Agent':WPS_MINI_UA,'Accept':'*/*','X-CSRFToken':'1234567890'};
  const sid=wps_oldSid(u); if(sid)headers['Cookie']='wps_sid='+sid+';csrf=1234567890';
  if(opts.body)headers['Content-Type']='application/json';
  if(opts.signature)headers['Signature']=opts.signature;
  if(opts.date)headers['Date']=opts.date;
  const r=await req(method,url,headers,opts.body);
  return {status:r.status,body:r.body,json:r.json};
}
function wps_oldCanonical(obj){const o={};Object.keys(obj).sort().forEach(k=>o[k]=obj[k]);return JSON.stringify(o);}
async function wps_oldClockIn(u){
  const tag='小程序打卡';
  if(!wps_oldSid(u)){wps_op(u,'⚠️ '+tag+':cookie 里没有 wps_sid，跳过');return;}
  let ss='',cfBody='';
  for(let i=0;i<2&&!ss;i++){
    if(i>0)await sleep(2000);
    const cf=await wps_oldRaw(u,'GET','https://personal-act.wpscdn.cn/srcapi/act/rubik-service/honeycomb-adapter/client/module-info?pid=113&mg_id=47736&id=48312');
    cfBody=cf.body||''; ss=((((cf.json||{}).data||{}).value||{}).ss)||'';
  }
  let s_key='',infBody='',infJson=null;
  for(const wait of [0,3000,6000,9000]){
    if(s_key)break;
    if(wait)await sleep(wait);
    const inf=await wps_oldRaw(u,'GET','https://personal-bus.wps.cn/activity/clock_in/v1/info?client_type=1&page_index=0&page_size=10');
    infBody=inf.body||'';infJson=inf.json;s_key=(((inf.json||{}).data||{}).s_key)||'';
  }
  if(!ss||!s_key){wps_op(u,'⚠️ '+tag+':接口异常(取 '+(!ss?'ss':'s_key')+' 失败)');return;}
  const sign=(bodyStr)=>{const date=new Date().toUTCString();return{date,signature:hmacSha256hex(ss,s_key+md5(bodyStr)+date)};};
  const bodyStr=wps_oldCanonical({client_type:1});
  const sg=sign(bodyStr);
  const r=await wps_oldRaw(u,'POST','https://personal-bus.wps.cn/activity/clock_in/v1/clock_in',{body:bodyStr,date:sg.date,signature:sg.signature});
  if(r.json&&r.json.result==='ok'){
    const d=r.json.data||{};const rw=d.reward_name||(d.prize&&d.prize.name)||(d.reward&&d.reward.name)||'';
    wps_op(u,'✅ '+tag+':成功'+(rw?' '+rw:''));
  }else wps_op(u,'⚠️ '+tag+':'+wps_oldClassify(r.json&&r.json.msg,'已打卡'));
  // 领昨日奖励
  const list=((((infJson||{}).data||{}).reward_list||{}).list)||[];
  const pend=list.filter(rw=>rw&&rw.reward_status===1);
  if(!pend.length){wps_op(u,list.length?'ℹ️ 昨日奖励:暂无可领':'⚠️ 领奖:未取到奖励列表');return;}
  const got=[],fail=[];
  for(const rw of pend){
    const b=wps_oldCanonical({client_type:1,reward_id:rw.reward_id,clock_in_time:rw.clock_in_time});
    const s2=sign(b);
    const rr=await wps_oldRaw(u,'POST','https://personal-bus.wps.cn/activity/clock_in/v1/reward',{body:b,date:s2.date,signature:s2.signature});
    const name=rw.sku_name||rw.mb_name||'奖励';
    if(rr.json&&rr.json.result==='ok'&&(rr.json.data||{}).reward_status===true)got.push(name);else fail.push(name);
    await wps_rSleep(5);
  }
  if(got.length)wps_op(u,'✅ 领昨日奖励:'+got.join('、'));
  if(fail.length)wps_op(u,'⚠️ 待领奖励未领成功(可去小程序手动领):'+fail.join('、'));
}
async function wps_oldAppletLottery(u){
  const tag='小程序抽奖';
  if(!wps_oldSid(u)){wps_op(u,'⚠️ '+tag+':cookie 里没有 wps_sid，跳过');return;}
  const t=await wps_oldRaw(u,'GET','https://personal-bus.wps.cn/activity/clock_in/v1/task/lottery_times?position=wx_xcx_clock_activity');
  if(!t.json||t.json.result!=='ok'){wps_op(u,'⚠️ '+tag+':次数查询失败('+( (t.json&&t.json.msg)||'无响应')+')');return;}
  const times=Number(t.json.data)||0;
  if(times<1){wps_op(u,'✅ '+tag+':无可用次数(次数靠浏览任务获得,需在微信小程序里做)');return;}
  const list=await wps_oldPageInfo(u,WPS_OLD_APPLET);
  const node=(list||[]).find(c=>c&&c.lottery_v2&&Array.isArray(c.lottery_v2.lottery_list));
  if(!node){wps_op(u,'⚠️ '+tag+':未找到抽奖组件(可能已换期)');return;}
  const sess=(node.lottery_v2.lottery_list||[]).find(s=>s&&s.session_id!=null)||{};
  const got=[];
  for(let i=0;i<Math.min(times,20);i++){
    const comp={component_number:node.number,component_node_id:node.component_node_id,type:node.type||45};
    const j=await wps_oldComponent(u,WPS_OLD_APPLET,comp,'lottery_v2.exec',{lottery_v2:{session_id:sess.session_id!=null?sess.session_id:1}});
    const inner=((j||{}).data||{}).lottery_v2||{};
    if(j&&j.result==='ok'&&inner.success===true){got.push(inner.reward_name||'奖品');await wps_rSleep(1);continue;}
    wps_op(u,(got.length?'✅ ':'⚠️ ')+tag+':抽 '+got.length+' 次'+(got.length?' '+got.join('/'):'')+'（'+wps_oldClassify(inner.send_msg||(j&&j.msg),'次数用完')+'）');
    return;
  }
  wps_op(u,'✅ '+tag+':抽 '+got.length+' 次'+(got.length?' '+got.join('/'):''));
}

async function wps_main(u) {
  if (!Array.isArray(u.logs)) u.logs = [];
  const cfg = wps_globalConfig(u);
  const uid = wps_uid(u);
  // 逐段隔离：一段异常只记录，不中断后续功能（Python 原版无此隔离，任务中心致命错误会直接 return）
  async function section(name, fn) {
    try { await fn(); }
    catch (e) { wps_op(u, `[用户${uid}] ${name}异常：${wps_err(e)}`); }
  }

  if (cfg.task_center) await section('WPS任务中心', async () => {
    wps_op(u, '# 开始执行 WPS任务中心 任务');
    let page_data = await wps_pageInfo(u);
    if (!page_data) { wps_op(u, `[用户${uid}] 获取用户信息失败：活动结束或cookie过期`); return; }
    const task_list = page_data.task_list || [];
    await wps_rSleep(1);
    const public_data = await wps_getPublicKey(u);
    if (!public_data) { wps_op(u, `[用户${uid}] 获取签到密钥失败，终止任务`); return; }
    await wps_signIn(u, public_data);
    await wps_rSleep(1);
    await wps_lotteryProcess(u, task_list);
    await wps_rSleep(1.5);
    page_data = await wps_pageInfo(u) || {};
    await wps_lotteryProcess(u, page_data.task_list || []);
    await wps_rSleep(1.5);
    page_data = await wps_pageInfo(u) || {};
    const lottery_times = page_data.lottery_times || 0;
    if (lottery_times > 0) {
      log(`[用户${uid}] 开始执行抽奖（剩余次数：${lottery_times}）`);
      for (let i = 0; i < lottery_times; i++) {
        const lottery_result = await wps_lotteryV2(u);
        if (!lottery_result) { log(`[用户${uid}] 抽奖第${i + 1}次失败，终止抽奖`); break; }
        await wps_rSleep(1);
      }
    }
    log('# 执行完成 WPS任务中心 任务');
  });

  if (cfg.lottery3) await section('天天领福利', async () => {
    wps_op(u, '# 开始执行 天天领福利 任务');
    await wps_rSleep(1);
    await wps_fragmentCollectSignIn(u);
    await wps_rSleep(1);
    const page_info3 = await wps_pageInfo3(u) || {};
    const lottery_times3 = page_info3.lottery_times || 0;
    if (lottery_times3 > 0) {
      for (let i3 = 0; i3 < lottery_times3; i3++) {
        const lottery_result3 = await wps_lotteryV22(u);
        if (!lottery_result3) { log(`[用户${uid}] 抽奖第${i3 + 1}次失败，终止抽奖`); break; }
        await wps_rSleep(1);
      }
    }
    log('# 执行完成 天天领福利 任务');
  });

  if (cfg.fragment_collect) await section('WPS办公助手', async () => {
    wps_op(u, '# 开始执行 WPS办公助手 任务');
    let page_result = await wps_pageInfo2(u);
    if (page_result) {
      const task_list2 = page_result.task_list || [];
      await wps_doneTask2Handler(u, task_list2, true);
      await wps_doneTask2Handler(u, task_list2);
      page_result = await wps_pageInfo2(u) || {};
      const lottery_times = page_result.lottery_times || 0;
      await wps_rSleep(1);
      if (lottery_times > 0) {
        for (let i2 = 0; i2 < lottery_times; i2++) {
          const lottery_result2 = await wps_lotteryExec(u);
          if (!lottery_result2) { log(`[用户${uid}] 抽奖第${i2 + 1}次失败，终止抽奖`); break; }
          await wps_rSleep(1);
        }
      }
      log('# 执行完成 WPS办公助手 任务');
    } else {
      log('WPS办公助手数据异常，跳过');
    }
  });

  if (cfg.challenge) await section('WPS挑战计划', async () => {
    wps_op(u, '# 开始执行 WPS挑战计划 任务');
    const challenge_data = await wps_challengePageInfo(u) || {};
    const challenge_task_list = challenge_data.task_list || [];
    await wps_challengeExec(u, challenge_task_list);
  });

  if (cfg.welfare_old) await section('福利中心(原版)', async () => {
    wps_op(u, '# 开始执行 福利中心(原版) 任务');
    await wps_oldTaskHot(u);
    await wps_rSleep(5);
    await wps_oldTaskTrial(u);
  });

  if (cfg.clock_in) await section('小程序打卡(原版)', async () => {
    wps_op(u, '# 开始执行 小程序打卡(原版) 任务');
    await wps_oldClockIn(u);
    await wps_rSleep(5);
    await wps_oldAppletLottery(u);
  });

  if (cfg.svip_applet) await section('wps超级会员小程序', async () => {
    wps_op(u, '# 开始执行 wps超级会员小程序 任务(签到+浏览任务)');
    // applet_sign() 跳过：依赖 YYB 协议（getCode/operateWxData），Loon 版不移植
    wps_op(u, '超级会员小程序：依赖YYB协议，Loon版跳过');
    log('# 执行完成 wps超级会员小程序 任务');
  });

  const final_msg = `用户ID：${uid}\n` + u.logs.join('\n');
  return { success: true, msg: final_msg };
}

// ===== 入口：抓取 / 定时 =====
const WPS_STORE_KEY='wps_accounts';
function wps_loadAccounts(){try{return JSON.parse($persistentStore.read(WPS_STORE_KEY)||'[]');}catch(e){return[];}}
function wps_saveAccounts(l){$persistentStore.write(JSON.stringify(l),WPS_STORE_KEY);}
function wps_arg(i){const a=(typeof $argument!=='undefined')?$argument:null;if(Array.isArray(a))return a[i];if(a&&typeof a==='object')return Object.values(a)[i];return undefined;}
function wps_maskUid(uid){uid=String(uid||'');return uid.length>6?uid.slice(0,3)+'***'+uid.slice(-3):uid;}
function capture(){
  const clear=wps_arg(0), debug=wps_arg(1);
  if(clear===true||clear==='true'){wps_saveAccounts([]);log('WPS：已清空全部账号');$notification.post('WPS签到','已清空全部账号','记得关掉「清空全部账号」开关');$done({});return;}
  const h=$request.headers||{};
  const cookie=h.Cookie||h.cookie||'';
  const m=String(cookie).match(/(?:^|;\s*)uid=([^;]+)/);
  if(!cookie||!m||!/act_csrf_token=/.test(cookie)){$done({});return;}
  const uid=m[1];
  const list=wps_loadAccounts();
  let a=list.find(x=>String(x.uid)===String(uid));
  const isNew=!a;
  if(!a){a={uid};list.push(a);}
  a.cookie=cookie;a.ts=Date.now();
  wps_saveAccounts(list);
  if(debug===true||debug==='true')log('WPS抓取 uid='+uid+' cookie长度='+cookie.length);
  if(isNew){
    const msg='已记录账号 '+wps_maskUid(uid)+'（共'+list.length+'个）';
    log('WPS签到\n'+msg+'\n每天自动签到');
    $notification.post('WPS签到',msg,'每天自动签到');
  }
  $done({});
}
async function runAll(){
  let accounts=[];
  const manual=String(wps_arg(0)||'').trim();
  if(manual){
    accounts=wps_readUsersFromEnv(manual.replace(/&/g,'\n')).map(x=>({cookie:x.cookie,ref:x.ref,username:x.username}));
  }
  if(!accounts.length)accounts=wps_loadAccounts();
  if(!accounts.length){$notification.post('WPS签到','未记录账号','打开一次WPS活动页自动抓取，或在插件设置填账号Cookie');return;}
  const blocks=[];let anyErr=false;
  for(const acc of accounts){
    const u={cookie:acc.cookie,ref:acc.ref||'',username:acc.username||'',logs:[]};
    u.log=m=>{u.logs.push(String(m));log(String(m));};
    try{
      wps_init(u,u.ref,u.ref?'1':'0');
      await wps_main(u);
    }catch(e){anyErr=true;u.log('运行异常：'+wps_err(e));}
    const head='账号：'+(u.username||wps_maskUid(u.user_id||acc.uid||''));
    blocks.push(head+'\n'+u.logs.join('\n'));
    await sleep(1000);
  }
  const body=blocks.join('\n————\n');
  log(body);
  $notification.post('WPS签到',anyErr?'有部分未完成':'签到完成（'+accounts.length+'个账号）',body.slice(0,4000));
}
(async()=>{
  try{
    if(typeof $request!=='undefined'&&$request)capture();else await runAll();
  }catch(e){
    log('错误 '+(e&&e.stack||e));
    try{$notification.post('WPS签到','运行异常',String(e&&e.message||e).slice(0,150));}catch(_){}
  }
  try{$done({});}catch(_){}
})();
