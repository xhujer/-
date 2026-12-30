// 中国联通 Loon 版 v1.0.0（移植自 Python v1.2.1）
// 账号：插件设置填 Token#AppId，多账号 & 分隔；或开「获取Cookie」打开联通 App 自动抓取
const CFG = {
  enable_sign:true, enable_ltzf:true, enable_ttlxj:true, enable_ttxc:true,
  enable_market:true, enable_jfmall:true, enable_security:true, enable_ltyp:true,
  enable_aiting:true, enable_wostore:true, enable_regional:true, enable_kcard:true,
  enable_customer_day:true, enable_woread:false,
  sign_config:{run_grab_coupon:false}, grabAmount:'5',
  market_config:{run_task:true,run_draw:true,run_claim:true},
  jfmall_config:{run_claim:true,run_draw:true,run_points:true},
  regional_config:{run_ah_friday:true},
  ttxcBaseUrl:'https://epay.10010.com/cu-ca-game-front',
  ttxcAppBaseUrl:'https://epay.10010.com/cu-ca-app-front',
  woreadKey:'woreadst^&*12345',
  WOSTORE_POINTS_ACT_CODE:'Points_Exchange_2507',
  WOSTORE_POINTS_GOODS_ID_10:'2026031010', WOSTORE_POINTS_GOODS_ID_1:'2026031001',
  WOSTORE_POINTS_STOP_PRIZE:'7天', WOSTORE_POINTS_MAX_DRAW:1,
  YUNNAN_LIFE_TO_URL:'https://wsm.wx.yn10010.com/micropage/orderPages/newYear/2025newYearsDay?channelId=1001010',
  YUNNAN_LIFE_SIGN_SALT:'ltynsh@sd23kjkgj2mbnfa0', YUNNAN_LIFE_ACCESS_KEY:'ltynsh',
  YUNNAN_LIFE_ACT_ID:'47191519589909',
  YUNNAN_LIFE_TASKS:[{taskName:'每日签到',taskCode:'DAILY_SIGN'},{taskName:'浏览年终大回馈,好礼多多',taskCode:'BROWSE_5TOWNS'}],
  AH_FRIDAY_BASE_URL:'http://123.138.11.116:8080', AH_FRIDAY_AMOUNT:'', AH_FRIDAY_SECKILL_TIMES:50, AH_FRIDAY_INTERVAL:0.3,
  hometownEnable:true, hometownMobileKey:'CBWGjFHjZdhTf7h8',
};
const log = m => console.log(String(m));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const maskPhone = p => String(p||'').replace(/^(\d{3})\d{4}(\d{4})$/,'$1****$2');
const qs = o => Object.keys(o||{}).filter(k=>o[k]!=null).map(k=>encodeURIComponent(k)+'='+encodeURIComponent(String(o[k]))).join('&');
const form = qs;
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
  // alg SEQ skip
  i++;const al=readLen();i+=al;
  // BIT STRING
  i++;readLen();i++; // unused bits
  i++;readLen(); // inner SEQ
  const n=readInt(),e=readInt();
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
    if(body!=null)opts.body=body;
    const m=String(method).toUpperCase();
    const fn=m==='GET'?$httpClient.get:(m==='HEAD'&&$httpClient.head?$httpClient.head:$httpClient.post);
    fn(opts,(err,resp,data)=>{
      const text=typeof data==='string'?data:'';
      let json=null;try{json=JSON.parse(text);}catch(e){}
      resolve({status:resp?resp.status:0,headers:resp?(resp.headers||{}):{},body:text,text,json,error:err?String(err):null});
    });
  });
}
// ===== part-core.js =====
// ============================================================
// part-core.js —— 中国联通脚本核心移植（登录 / 资产查询 / 首页签到）
// 源: ~/workspace/user/files/1.py 行 100-245 常量、行 344-1181
//     (UserService.__init__/init_account/ensure_login/onLine/queryRemain/
//      gettaskip/sign_* 全部/抢券 sign_grabCoupon+sign_grab_execute)
// 注: 源 sign_task_main 编排在行 7413，不在指定行段内，未读；
//     signTaskMain 按行段内组件的自然顺序组装:
//     话费红包(运行前) -> 连续签到 -> 任务列表 -> 月签礼 -> 抢券 -> 话费红包(运行后)
//
// 主文件需提供的全局（本文件不重复定义）:
//   log(msg), sleep(ms), form(obj), qs(obj), md5, sha256hex,
//   aesEcbEncrypt/aesCbcEncrypt/aesCbcDecrypt, rsaEncrypt(pubKeyPem,text)->base64,
//   CFG, maskPhone(p)
//   req(method,url,headers,body) -> Promise<{status,headers,body,text,json}>
//     本文件对 json 做兼容: 函数则调用、对象直接用、缺失则解析 text/body。
//     headers 兼容普通对象（键大小写不敏感读取 set-cookie，值为 string 或 array）。
//   aesCbcDecrypt 约定（合并时请按此实现或改 coreDecodeOnlinePhone 一处）:
//     aesCbcDecrypt(keyHex, ivHex, cipherHex) -> 明文 utf8 字符串（PKCS7 去填充）
//   rsaEncrypt 约定: PKCS#1 v1.5 填充，返回 base64（源 rsa_encrypt 用法）。
//
// 账号对象 u（约定字段 + 本文件在 u 上附加的字段）:
//   u.index, u.token(=token_online), u.appId, u.mobile, u.cookies(对象),
//   u.headers(基础头), u.log(msg)=记录通知日志, u.notifyLogs[]
//   附加: u.uuid(imei), u.valid, u.loginTokenInvalid, u.loginError,
//         u.ecs_token/u.t3_token/u.private_token/u.tokenRefresh,
//         u.cityInfo, u.signInitialAmount
// CFG 用到的键（均可缺省）:
//   CFG.enable_sign (默认 true), CFG.sign_config.run_grab_coupon (默认 false),
//   CFG.runGrabCoupon (同上别名), CFG.grabAmount/CFG.GRAB_AMOUNT (默认 '5'),
//   CFG.uuid/CFG.chinaUnicomUuid (默认随机), CFG.refreshDeviceId (默认 false)
// 纯 JS，无 Node 模块。内部符号统一 core 前缀，避免与其它 part 合并冲突。
// ============================================================

// ---------- 常量（源行 100-245 中与本部分相关者） ----------
const CORE_ONLINE_URL = "https://loginxx.10010.com/mobileService/onLine.htm";
const CORE_ONLINE_VERSION = "iphone_c@13.0100";
const CORE_ONLINE_UA = "ChinaUnicom4.x/13.1 (com.chinaunicom.mobilebusiness; build:14; iOS 16.6.0) Alamofire/4.7.3 unicom{version:iphone_c@13.0100}";
const CORE_UA = "Dalvik/2.1.0 (Linux; U; Android 12; Mi 10 Pro MIUI/21.11.3);unicom{version:android@11.0802}";
const CORE_MARKET_UA = CORE_UA;
const CORE_MARKET_H5_UA = "Mozilla/5.0 (Linux; Android 10; MI 8 Build/QKQ1.190828.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36; unicom{version:android@11.0802,desmobile:0};devicetype{deviceBrand:Xiaomi,deviceModel:MI 8}";
const CORE_APP_VERSION = "android@11.0802";
const CORE_LOGIN_PUB_KEY = "-----BEGIN PUBLIC KEY-----\n" +
  "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDc+CZK9bBA9IU+gZUOc6FUGu7yO9WpTNB0PzmgFBh96Mg1WrovD1oqZ+eIF4LjvxKXGOdI79JRdve9NPhQo07+uqGQgE4imwNnRx7PFtCRryiIEcUoavuNtuRVoBAm6qdB0SrctgaqGfLgKvZHOnwTjyNqjBUxzMeQlEC2czEMSwIDAQAB\n" +
  "-----END PUBLIC KEY-----";
// enc_ 加密手机号解密（源 decode_online_phone，AES-128-CBC，key/iv 为 hex）
const CORE_ENC_PHONE_KEY_HEX = "89a3e9f728b84385b76479d1e6918502";
const CORE_ENC_PHONE_IV_HEX = "577a14314c6d4760b645694e1aa2580a";

// ---------- 基础工具 ----------
function coreCfg() { return (typeof CFG !== "undefined" && CFG) || {}; }
function coreLog(u, msg, notify) {
  if (notify) {
    if (u && typeof u.log === "function") { u.log(String(msg)); return; }
    if (u && Array.isArray(u.notifyLogs)) u.notifyLogs.push(String(msg));
  }
  log("账号[" + (u ? u.index : "?") + "]" + msg);
}
function coreRandomString(len, chars) {
  chars = chars || "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s;
}
function coreUuidNoDash() {
  // 等价源 str(uuid.uuid4()).replace('-','')
  return coreRandomString(32, "0123456789abcdef");
}
function coreJson(res) {
  if (!res) return null;
  try {
    if (typeof res.json === "function") return res.json();
    if (res.json && typeof res.json === "object") return res.json;
  } catch (e) { /* 落到文本解析 */ }
  const t = res.text != null ? res.text : res.body;
  if (typeof t === "string" && t) { try { return JSON.parse(t); } catch (e) { return null; } }
  if (t && typeof t === "object") return t;
  return null;
}
function coreHeaderGet(headers, name) {
  if (!headers || typeof headers !== "object") return undefined;
  const lower = name.toLowerCase();
  for (const k in headers) if (k.toLowerCase() === lower) return headers[k];
  return undefined;
}
// 把响应 Set-Cookie 合并进 u.cookies（源 requests Session 自动维护 cookie jar）
function coreAbsorbCookies(u, res) {
  if (!res || !u.cookies) return;
  let sc = coreHeaderGet(res.headers, "set-cookie");
  if (!sc) return;
  if (!Array.isArray(sc)) sc = String(sc).split(/,(?=\s*[A-Za-z0-9_\-.]+=[^;,]*?(?:;|$))/);
  for (const line of sc) {
    const first = String(line).split(";")[0];
    const eq = first.indexOf("=");
    if (eq > 0) u.cookies[first.slice(0, eq).trim()] = first.slice(eq + 1).trim();
  }
}
// 统一请求：合并 u.headers + u.cookies 生成 Cookie 头（源 UserService.request）
// opts: {params, headers, data}  data!==undefined 时表单编码发送（{} 发空表单体）
async function coreReq(u, method, url, opts) {
  opts = opts || {};
  coreInitAccount(u);
  let fullUrl = url;
  if (opts.params) {
    const q = qs(opts.params);
    if (q) fullUrl += (url.indexOf("?") >= 0 ? "&" : "?") + q;
  }
  const headers = {};
  for (const k in (u.headers || {})) headers[k] = u.headers[k];
  if (opts.headers) for (const k in opts.headers) headers[k] = opts.headers[k];
  // Cookie: u.cookies 为准；调用方显式 Cookie 里的键并入（源实现是整体覆盖，
  // 会把 queryRemain 的 ecs_token 冲掉，此处改为合并以保留 ecs_token）
  const jar = {};
  for (const k in (u.cookies || {})) jar[k] = u.cookies[k];
  const explicit = coreHeaderGet(headers, "cookie");
  if (explicit) {
    for (const item of String(explicit).split(";")) {
      const eq = item.indexOf("=");
      if (eq > 0) jar[item.slice(0, eq).trim()] = item.slice(eq + 1).trim();
    }
    for (const k in headers) if (k.toLowerCase() === "cookie") delete headers[k];
  }
  const cookieHeader = Object.keys(jar).map(k => k + "=" + jar[k]).join("; ");
  if (cookieHeader) headers["Cookie"] = cookieHeader;
  let body;
  if (opts.data !== undefined) {
    body = form(opts.data);
    if (!coreHeaderGet(headers, "content-type"))
      headers["Content-Type"] = "application/x-www-form-urlencoded";
  }
  let res;
  try {
    res = await req(method, fullUrl, headers, body);
  } catch (e) {
    coreLog(u, "请求 " + fullUrl + " 异常: " + (e && e.message || e));
    return null;
  }
  if (!res) { coreLog(u, "请求 " + fullUrl + " 无响应"); return null; }
  coreAbsorbCookies(u, res);
  if (res.status >= 400) coreLog(u, "请求 " + fullUrl + " 返回状态码 " + res.status);
  return res;
}

// ---------- 账号初始化（源 __init__/init_account/update_session_cookies） ----------
function coreInitAccount(u) {
  if (u._coreInited) return;
  u._coreInited = true;
  const cfg = coreCfg();
  if (!u.cookies || typeof u.cookies !== "object") u.cookies = {};
  if (!u.headers || typeof u.headers !== "object") u.headers = {};
  if (!coreHeaderGet(u.headers, "user-agent")) u.headers["User-Agent"] = CORE_UA;
  if (!coreHeaderGet(u.headers, "connection")) u.headers["Connection"] = "keep-alive";
  if (!u.uuid) {
    u.uuid = (!cfg.refreshDeviceId && (cfg.uuid || cfg.chinaUnicomUuid)) || coreUuidNoDash();
  }
  // 源 init_account: unicomTokenId/tokenId_cookie 每次构造随机生成并写入 cookie
  const unicomTokenId = coreUuidNoDash();
  if (!u.cookies["TOKENID_COOKIE"])
    u.cookies["TOKENID_COOKIE"] = "chinaunicom-" + coreUuidNoDash().toUpperCase();
  if (!u.cookies["UNICOM_TOKENID"]) u.cookies["UNICOM_TOKENID"] = unicomTokenId;
  if (!u.cookies["sdkuuid"]) u.cookies["sdkuuid"] = unicomTokenId;
  coreSyncAuthCookies(u);
}
function coreSyncAuthCookies(u) {
  if (u.token) u.cookies["token_online"] = u.token;
  if (u.appId) u.cookies["appId"] = u.appId;
  if (u.ecs_token) u.cookies["ecs_token"] = u.ecs_token;
}

// 源 rsa_encrypt: 明文后拼 6 位随机数字，RSA PKCS1_v1_5 加密后 base64。
// 账号密码登录在源中已失效（unicom_login 直接返回 False），此函数仅保留备查/他用。
function coreRsaEncrypt(u, val) {
  coreLog(u, "正在进行 RSA 加密...");
  try {
    let rnd = "";
    for (let i = 0; i < 6; i++) rnd += String(Math.floor(Math.random() * 10));
    return rsaEncrypt(CORE_LOGIN_PUB_KEY, String(val) + rnd);
  } catch (e) {
    coreLog(u, "RSA加密失败: " + (e && e.message || e));
    return "";
  }
}
// 源 generate_appid
function coreGenerateAppId() {
  const rnd = () => String(Math.floor(Math.random() * 10));
  return (rnd() + "f" + rnd() + "af" +
    rnd() + rnd() + "ad" +
    rnd() + "912d306b5053abf90c7ebbb695887bc" +
    "870ae0706d573c348539c26c5c0a878641fcc0d3e90acb9be1e6ef858a" +
    "59af546f3c826988332376b7d18c8ea2398ee3a9c3db947e2471d32a49") + rnd() + rnd();
}

// ---------- 登录（源 ensure_login/onLine/decode_online_phone） ----------
// 源 load/save_token_from_cache 读写本地 JSON 文件，Loon 无文件系统：跳过。
// 主文件应在调用前把持久化缓存（如 $persistentStore）的 token 填入 u.token/u.appId；
// 登录成功后 u.token 可能被服务端轮换，主文件需自行回写持久化。
async function ensureLogin(u, maxAttempts) {
  coreInitAccount(u);
  maxAttempts = maxAttempts || 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (attempt > 1) coreLog(u, "🔄 登录重试 " + attempt + "/" + maxAttempts);
    if (u.token && await coreOnLine(u)) return true;
    if (u.loginTokenInvalid) return false;
    if (!u.token) {
      coreLog(u, "账号密码登录已失效，未找到可用 Token，跳过" +
        (u.mobile ? "（" + maskPhone(u.mobile) + "，Loon 无本地 token 缓存文件，请主文件预填 u.token）" : ""));
      return false;
    }
    if (attempt < maxAttempts) await sleep(2000);
  }
  return false;
}

async function coreOnLine(u) {
  u.valid = false;
  u.loginTokenInvalid = false;
  if (!u.token) { coreLog(u, "❌ 缺少 token_online，无法执行 onLine"); return false; }
  try {
    const data = {
      isFirstInstall: "1",
      netWay: "Wifi",
      version: CORE_ONLINE_VERSION,
      token_online: u.token,
      provinceChanel: "general",
      deviceModel: "iPhone",
      step: "dingshi",
      reqtime: Date.now()
    };
    if (u.appId) data.appId = u.appId;
    const res = await coreReq(u, "POST", CORE_ONLINE_URL,
      { data: data, headers: { "User-Agent": CORE_ONLINE_UA } });
    if (!res) return false;
    const result = coreJson(res) || {};
    const code = result.code;
    if (String(code) === "0" || String(code) === "200") {
      u.valid = true;
      const candidates = [result.desmobile || ""];
      for (const item of (result.list || []))
        if (item && typeof item === "object") candidates.push(item.num || "");
      candidates.push(u.cookies["u_account"] || "", u.cookies["c_mobile"] || "");
      let desmobile = "";
      for (const v of candidates) {
        const d = coreDecodeOnlinePhone(v);
        if (d) { desmobile = d; break; }
      }
      if (desmobile.length === 11 && /^\d+$/.test(desmobile)) {
        u.mobile = desmobile;
      } else if (String(result.desmobile || "").indexOf("enc_") === 0 && !u.mobile) {
        coreLog(u, "⚠️ 注意: 服务端返回了加密手机号且未配置本地手机号");
      }
      coreLog(u, "登录成功");
      u.cityInfo = result.list || [];
      u.ecs_token = result.ecs_token;
      u.t3_token = result.t3_token || "";
      u.private_token = result.private_token || "";
      u.token = result.token_online || u.token;
      u.tokenRefresh = result.token_refresh || u.tokenRefresh || "";
      coreSyncAuthCookies(u);
      return true;
    }
    u.loginError = coreResponseSummary(result);
    u.loginTokenInvalid = ["凭证已失效", "重新登录", "token已失效"]
      .some(w => u.loginError.indexOf(w) >= 0);
    coreLog(u, "登录失败[" + code + "]: " + u.loginError);
    return false;
  } catch (e) {
    coreLog(u, "onLine 异常: " + (e && e.message || e));
    return false;
  }
}

function coreResponseSummary(result) {
  // 源 response_summary 在指定行段外，此为等价兜底：优先取常见错误字段
  if (!result || typeof result !== "object") return String(result || "");
  return String(result.desc || result.msg || result.message || result.errorMsg ||
    JSON.stringify(result).slice(0, 200));
}

function coreDecodeOnlinePhone(value) {
  value = String(value || "").trim();
  if (value.toLowerCase().indexOf("enc_") === 0) {
    try {
      // aesCbcDecrypt(keyHex, ivHex, cipherHex) -> utf8 明文（见文件头约定）
      value = String(aesCbcDecrypt(CORE_ENC_PHONE_KEY_HEX, CORE_ENC_PHONE_IV_HEX,
        value.slice(4)) || "").trim();
    } catch (e) { return ""; }
  }
  return (value.length === 11 && /^\d+$/.test(value)) ? value : "";
}

// 源 get_city_info（本部分未直接用，保留备查）
async function coreGetCityInfo(u) {
  try {
    const res = await coreReq(u, "POST",
      "https://m.client.10010.com/mobileService/business/get/getCity", { data: {} });
    const result = coreJson(res) || {};
    if (result.code === "200" && result.list) { u.cityInfo = result.list; return true; }
    return false;
  } catch (e) { return false; }
}

// ---------- 资产查询（源 queryRemain） ----------
async function queryRemain(u) {
  coreInitAccount(u);
  try {
    if (!u.ecs_token) {
      if (!await coreOnLine(u)) {
        coreLog(u, "❌ 无法获取 ecs_token，跳过查询");
        return;
      }
    }
    coreLog(u, "==== 资产查询 ====");
    coreLog(u, "正在查询套餐余量...");
    const url = "https://m.client.10010.com/servicequerybusiness/balancenew/accountBalancenew.htm";
    const headers = {
      "User-Agent": CORE_MARKET_UA,
      "Cookie": "ecs_token=" + u.ecs_token
    };
    const res = await coreReq(u, "GET", url, { headers: headers });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code === "0000") {
      const currentBalance = result.curntbalancecust ? String(result.curntbalancecust) : "0.00";
      const realTimeFee = result.realfeecust ? String(result.realfeecust) : "0.00";
      coreLog(u, "💰 [资产-话费] 当前余额: " + currentBalance + "元, 实时话费: " + realTimeFee + "元", true);
      const pkgList = result.realTimeFeeSpecialFlagThree || [];
      if (Array.isArray(pkgList) && pkgList.length) {
        coreLog(u, "    📋 [套餐详情]:", true);
        for (const item of pkgList) {
          for (const sub of (item.subItems || [])) {
            const bill = sub.bill || {};
            if (Object.keys(bill).length) {
              coreLog(u, "       - " + (bill.integrateitem || "未知项") + ": " +
                (bill.realfee || "0.00") + "元", true);
            }
          }
        }
      }
    } else {
      coreLog(u, "套餐余量查询失败: " + (result.desc || result.msg || "未知错误"));
    }
  } catch (e) {
    coreLog(u, "queryRemain 异常: " + (e && e.message || e));
  }
}

// ---------- 首页签到 sign_* ----------
async function coreGetTaskIp(u) {
  const orderId = coreRandomString(32).toUpperCase();
  try {
    await coreReq(u, "POST", "https://m.client.10010.com/taskcallback/topstories/gettaskip",
      { data: { mobile: u.mobile || "", orderId: orderId } });
  } catch (e) { /* 源实现忽略异常 */ }
  return orderId;
}

async function coreSignGetContinuous(u, isQueryOnly) {
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/signin/getContinuous";
    const res = await coreReq(u, "GET", url,
      { params: { taskId: "", channel: "wode", imei: u.uuid } });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code === "0000") {
      const todayIsSignIn = (result.data || {}).todayIsSignIn || "n";
      coreLog(u, "签到区今天" + (todayIsSignIn === "y" ? "已" : "未") + "签到", true);
      if (todayIsSignIn !== "y") {
        if (!isQueryOnly) {
          await sleep(1000);
          await coreSignDaySign(u);
        } else {
          coreLog(u, "签到区: [查询模式] 跳过自动打卡");
        }
      }
    } else {
      coreLog(u, "签到区查询签到状态失败[" + result.code + "]: " + (result.desc || ""));
    }
  } catch (e) {
    coreLog(u, "sign_getContinuous 异常: " + (e && e.message || e));
  }
}

async function coreSignDaySign(u) {
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/signin/daySign";
    const res = await coreReq(u, "POST", url, { data: {} });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code === "0000") {
      const data = result.data || {};
      coreLog(u, "签到区签到成功: [" + (data.statusDesc || "") + "]" + (data.redSignMessage || ""));
    } else if (result.code === "0002" && (result.desc || "").indexOf("已经签到") >= 0) {
      coreLog(u, "签到区签到成功: 今日已完成签到！");
    } else {
      coreLog(u, "签到区签到失败[" + result.code + "]: " + (result.desc || ""));
    }
  } catch (e) {
    coreLog(u, "sign_daySign 异常: " + (e && e.message || e));
  }
}

async function coreSignGetTelephone(u, isInitial, silent) {
  try {
    const url = "https://act.10010.com/SigninApp/convert/getTelephone";
    const res = await coreReq(u, "POST", url, { data: {} });
    if (!res) return null;
    const result = coreJson(res) || {};
    if (result.status === "0000" && result.data) {
      let currentAmount = parseFloat(result.data.telephone);
      if (isNaN(currentAmount)) currentAmount = 0;
      if (silent) return currentAmount;
      let msg;
      if (isInitial) {
        msg = "签到区-话费红包: 运行前总额 " + currentAmount.toFixed(2) + "元";
        u.signInitialAmount = currentAmount;
      } else {
        if (u.signInitialAmount !== undefined) {
          coreLog(u, "签到区-话费红包: 本次运行增加 " +
            (currentAmount - u.signInitialAmount).toFixed(2) + "元", true);
        }
        msg = "签到区-话费红包: 总额 " + currentAmount.toFixed(2) + "元";
        const expNum = parseFloat(result.data.needexpNumber) || 0;
        if (expNum > 0) {
          msg += "，其中 " + (result.data.needexpNumber || "0") + "元 将于 " +
            (result.data.month || "") + "月底到期";
        }
      }
      coreLog(u, msg, !isInitial);
      return currentAmount;
    }
    if (!silent)
      coreLog(u, "签到区查询话费红包失败[" + result.status + "]: " + (result.msg || ""));
    return null;
  } catch (e) {
    if (!silent) coreLog(u, "sign_getTelephone 异常: " + (e && e.message || e));
    return null;
  }
}

async function coreSignGetTaskList(u) {
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/task/taskList";
    const headers = { "Referer": "https://img.client.10010.com/" };
    for (let i = 0; i < 30; i++) {
      const res = await coreReq(u, "GET", url, { params: { type: "2" }, headers: headers });
      if (!res) return;
      const result = coreJson(res) || {};
      if (result.code === "0329" || (result.desc || "").indexOf("火爆") >= 0) {
        coreLog(u, "签到区: 系统繁忙(0329)，停止后续尝试");
        break;
      }
      if (result.code !== "0000") {
        coreLog(u, "签到区-任务中心: 获取任务列表失败[" + result.code + "]: " + (result.desc || ""));
        return;
      }
      const data = result.data || {};
      let allTasks = (data.taskList || []).slice();
      for (const tag of (data.tagList || []))
        allTasks = allTasks.concat(tag.taskDTOList || []);
      allTasks = allTasks.filter(t => t);
      if (!allTasks.length) {
        if (i === 0) coreLog(u, "签到区-任务中心: 当前无任何任务。");
        break;
      }
      const doTask = allTasks.find(t => t.taskState === "1" && t.taskType === "5");
      if (doTask) {
        coreLog(u, "签到区-任务中心: 开始执行任务 [" + doTask.taskName + "]");
        await coreSignDoTaskFromList(u, doTask);
        await sleep(3000);
        continue;
      }
      const claimTask = allTasks.find(t => t.taskState === "0");
      if (claimTask) {
        coreLog(u, "签到区-任务中心: 发现可领取奖励的任务 [" + claimTask.taskName + "]");
        await coreSignGetTaskReward(u, claimTask.id);
        await sleep(2000);
        continue;
      }
      coreLog(u, i === 0
        ? "签到区-任务中心: 没有可执行或可领取的任务。"
        : "签到区-任务中心: 所有任务处理完毕。");
      break;
    }
  } catch (e) {
    coreLog(u, "sign_getTaskList 异常: " + (e && e.message || e));
  }
}

async function coreSignDoTaskFromList(u, task) {
  try {
    if (task.url && task.url !== "1" && String(task.url).indexOf("http") === 0) {
      await coreReq(u, "GET", task.url, { headers: { "Referer": "https://img.client.10010.com/" } });
      coreLog(u, "签到区-任务中心: 浏览页面 [" + task.taskName + "]");
      await sleep(5000 + Math.random() * 2000); // 源 random.uniform(5,7) 秒
    }
    const orderId = await coreGetTaskIp(u);
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/task/completeTask";
    const res = await coreReq(u, "GET", url,
      { params: { taskId: task.id, orderId: orderId, systemCode: "QDQD" } });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code === "0000") {
      coreLog(u, "签到区-任务中心: ✅ 任务 [" + task.taskName + "] 已完成");
    } else {
      coreLog(u, "签到区-任务中心: ❌ 任务 [" + task.taskName + "] 完成失败[" +
        result.code + "]: " + (result.desc || "未知错误"));
    }
  } catch (e) {
    coreLog(u, "sign_doTaskFromList 异常: " + (e && e.message || e));
  }
}

async function coreSignGetTaskReward(u, taskId) {
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/task/getTaskReward";
    const res = await coreReq(u, "GET", url, { params: { taskId: taskId } });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code === "0000") {
      const data = result.data || {};
      if (data.code === "0000") {
        coreLog(u, "签到区-领取奖励: [" + (data.prizeName || "") + "] " + (data.prizeNameRed || ""));
      } else {
        coreLog(u, "签到区-领取奖励失败[" + data.code + "]: " + (result.desc || data.desc || ""));
      }
    } else {
      coreLog(u, "签到区-领取奖励失败[" + result.code + "]: " + (result.desc || ""));
    }
  } catch (e) {
    coreLog(u, "sign_getTaskReward 异常: " + (e && e.message || e));
  }
}

async function coreSignMonthSignGift(u, isQueryOnly) {
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/floor/getMonthSign";
    const headers = { "Referer": "https://img.client.10010.com/" };
    const res = await coreReq(u, "GET", url, { headers: headers });
    if (!res) return;
    const result = coreJson(res) || {};
    if (result.code !== "0000") {
      coreLog(u, "签到区-月签有礼: 查询失败[" + result.code + "]: " + (result.desc || ""));
      return;
    }
    const taskList = (result.data || {}).taskList || [];
    if (!taskList.length) {
      coreLog(u, "签到区-月签有礼: 暂无月签任务");
      return;
    }
    const claimTasks = taskList.filter(t =>
      String(t.taskStatus) === "1" && t.taskId && t.id);
    const claimedCount = taskList.filter(t => String(t.taskStatus) === "2").length;
    if (isQueryOnly) {
      coreLog(u, "签到区-月签有礼: 可领取 " + claimTasks.length + " 个，已领取 " + claimedCount + " 个");
      return;
    }
    if (!claimTasks.length) {
      coreLog(u, "签到区-月签有礼: 暂无可领取奖励，已领取 " + claimedCount + "/" + taskList.length);
      return;
    }
    for (const task of claimTasks) {
      await coreSignGetMonthSignReward(u, task);
      await sleep(1000);
    }
  } catch (e) {
    coreLog(u, "sign_month_sign_gift 异常: " + (e && e.message || e));
  }
}

async function coreSignGetMonthSignReward(u, task) {
  const taskName = task.taskName || "月签奖励";
  try {
    const url = "https://activity.10010.com/sixPalaceGridTurntableLottery/task/getTaskReward";
    const params = { taskId: task.taskId, taskType: "30", id: task.id };
    const headers = { "Referer": "https://img.client.10010.com/" };
    const res = await coreReq(u, "GET", url, { params: params, headers: headers });
    if (!res) return;
    const result = coreJson(res) || {};
    const data = result.data || {};
    if (result.code === "0000" && data.code === "0000") {
      const prizeName = data.prizeName || "";
      const prizeRed = data.prizeNameRed || "";
      const reward = (prizeName || prizeRed)
        ? ("[" + prizeName + "] " + prizeRed).trim()
        : (data.statusDesc || "领取成功");
      coreLog(u, "签到区-月签有礼: [" + taskName + "] " + reward, true);
      return;
    }
    const msg = data.desc || result.desc || result.msg || "未知错误";
    coreLog(u, "签到区-月签有礼: [" + taskName + "] 领取失败[" + (data.code || result.code) + "]: " + msg);
  } catch (e) {
    coreLog(u, "sign_get_month_sign_reward 异常: " + (e && e.message || e));
  }
}

// ---------- 抢话费券（源 sign_grabCoupon/sign_grab_execute） ----------
// Loon 适配: 精准等待（源 while 忙等到开抢时刻）跳过——Loon 脚本有运行时长限制，
// 不做秒级对时等待。未到开抢时间直接 log 跳过（请用 cron 卡点触发）；
// 已过场次时间则立即按源逻辑冲击 5 次。
async function coreSignGrabCoupon(u) {
  const cfg = coreCfg();
  const runGrab = (cfg.sign_config && cfg.sign_config.run_grab_coupon) || cfg.runGrabCoupon;
  if (!runGrab) return;
  const grabAmount = String(cfg.grabAmount != null ? cfg.grabAmount
    : (cfg.GRAB_AMOUNT != null ? cfg.GRAB_AMOUNT : "5"));
  coreLog(u, "⚔️ [抢兑阶段] 正在检查目标: " + grabAmount + "元 话费券...");
  const candidates = [];
  try {
    const url = "https://act.10010.com/SigninApp/new_convert/prizeList";
    const res = await coreReq(u, "POST", url,
      { headers: { "Origin": "https://img.client.10010.com" } });
    if (res) {
      const listRes = coreJson(res) || {};
      if (listRes.status === "0000") {
        const details = (listRes.data || {}).datails || {}; // 源字段名即 datails（拼写如此）
        const tabItems = details.tabItems || [];
        coreLog(u, "📋 [调试] 共获取到 " + tabItems.length + " 个场次数据");
        for (const tab of tabItems) {
          const products = tab.timeLimitQuanListData || [];
          const roundTimeStr = tab.time || "";
          const roundDate = coreParseRoundTime(roundTimeStr);
          for (const item of products) {
            const pName = item.product_name || "";
            if (pName.indexOf(grabAmount) >= 0 &&
                (pName.indexOf("元") >= 0 || pName.indexOf("话费") >= 0)) {
              coreLog(u, "      ✅ 发现目标: " + pName + " (ID: " + item.product_id + ")");
              candidates.push({
                id: item.product_id,
                name: pName,
                typeCode: item.type_code || "0",
                timeStr: roundTimeStr,
                startTime: roundDate,
                itemData: item
              });
            }
          }
        }
      }
    }
  } catch (e) {
    coreLog(u, "❌ 获取奖品列表失败: " + (e && e.message || e));
  }
  if (!candidates.length) {
    coreLog(u, "⚠️ 未在任何场次中匹配到名为 '" + grabAmount + "元' 的奖品。");
    return;
  }
  const now = Date.now();
  let best = null, minScore = Infinity;
  for (const cand of candidates) {
    if (!cand.startTime) continue;
    const diff = (cand.startTime - now) / 1000;
    let score;
    if (diff > 0) score = diff;
    else if (diff > -600) score = Math.abs(diff) + 10000;
    else score = Math.abs(diff) + 90000;
    if (score < minScore) { minScore = score; best = cand; }
  }
  if (!best) best = candidates[0];
  coreLog(u, "🎯 最终锁定场次: [" + best.timeStr + "] " + best.name);
  if (best.startTime) {
    const waitSeconds = (best.startTime - Date.now()) / 1000;
    if (waitSeconds > 0) {
      coreLog(u, "⏳ 距离开抢还有 " + waitSeconds.toFixed(1) +
        " 秒，Loon 跳过精准等待，本次不抢兑（请用 cron 卡点在开抢时刻触发）。");
      return;
    }
    coreLog(u, "⚡ 当前时间已超过场次时间 " + Math.abs(waitSeconds).toFixed(1) + "s，直接抢兑！");
  }
  await coreSignGrabExecute(u, best);
}

function coreParseRoundTime(roundTimeStr) {
  // 源: "HH:MM"(len<=8) 按今天该时刻；否则按 "%Y-%m-%d %H:%M:%S"
  if (!roundTimeStr || roundTimeStr.indexOf(":") < 0) return null;
  let m = /^(\d{1,2}):(\d{2})$/.exec(roundTimeStr.trim());
  if (m) {
    const d = new Date();
    d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
    return d.getTime();
  }
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ ](\d{1,2}):(\d{2}):(\d{2})$/.exec(roundTimeStr.trim());
  if (m) {
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
  }
  return null;
}

async function coreSignGrabExecute(u, candidate) {
  for (let i = 1; i <= 5; i++) {
    coreLog(u, "🔥 [第" + i + "次冲击] 发起兑换请求...");
    try {
      const headers = {
        "Origin": "https://img.client.10010.com",
        "Referer": "https://img.client.10010.com/",
        "X-Requested-With": "com.sinovatech.unicom.ui"
      };
      const res = await coreReq(u, "POST",
        "https://act.10010.com/SigninApp/convert/prizeConvert",
        { data: { product_id: candidate.id, typeCode: candidate.typeCode }, headers: headers });
      if (!res) continue;
      const result = coreJson(res) || {};
      const uuidVal = (result.data || {}).uuid;
      if (result.status === "0000" && uuidVal) {
        coreLog(u, "📝 [提交成功] 获取到工单号: " + uuidVal + "，正在查询最终结果...");
        const checkRes = await coreReq(u, "POST",
          "https://act.10010.com/SigninApp/convert/prizeConvertResult",
          { data: { uuid: uuidVal }, headers: headers });
        if (!checkRes) continue;
        const finalRes = coreJson(checkRes) || {};
        if (finalRes.status === "0000") {
          coreLog(u, "🎉🎉🎉 [抢兑成功] 恭喜！已成功抢到目标奖品！ 🎉🎉🎉", true);
          return;
        }
        const fdata = finalRes.data || {};
        let logMsg = "💔 [抢兑失败] 状态: " + finalRes.status;
        if (fdata.errorCode) logMsg += " | 错误码: " + fdata.errorCode;
        const detailMsg = (fdata.rightBtn || {}).name || "";
        if (detailMsg) logMsg += " | 详情: " + detailMsg;
        logMsg += " | 提示: " + (finalRes.msg || finalRes.message || "未知原因");
        coreLog(u, logMsg, true);
      } else {
        coreLog(u, "📝 提交结果: " + (result.msg || result.message || JSON.stringify(result)));
      }
      await sleep(200);
    } catch (e) {
      coreLog(u, "❌ 抢兑异常: " + (e && e.message || e));
    }
  }
}

// ---------- 首页签到主流程 ----------
async function signTaskMain(u) {
  coreInitAccount(u);
  if (coreCfg().enable_sign === false) {
    coreLog(u, "首页签到总开关 enable_sign 关闭，跳过");
    return;
  }
  await coreSignGetTelephone(u, true, false);   // 运行前话费红包
  await coreSignGetContinuous(u, false);        // 连续签到（含日签 daySign）
  await coreSignGetTaskList(u);                 // 任务列表（做任务/领奖励循环）
  await coreSignMonthSignGift(u, false);        // 月签礼
  await coreSignGrabCoupon(u);                  // 抢券（默认关；精准等待 Loon 跳过）
  await coreSignGetTelephone(u, false, false);  // 运行后话费红包（含本次增加）
}

// ===== part-market.js =====
// part-market.js — 联通祝福(wocare) / 权益超市(market) / 积分商城(jfmall)
// 移植自 1.py 行 1182-2010（常量/openPlatLineNew/ltzf 入口/领奖记录查询取自同文件相应定义）。
// 依赖主文件: log, sleep, req, form, qs, md5, hmacSha256hex, CFG, maskPhone
// 账号 u: u.index, u.token, u.appId, u.mobile, u.cookies, u.log(msg), u.notifyLogs

var MK_MARKET_UA = "Dalvik/2.1.0 (Linux; U; Android 12; Mi 10 Pro MIUI/21.11.3);unicom{version:android@11.0802}";
var MK_MARKET_H5_UA = "Mozilla/5.0 (Linux; Android 10; MI 8 Build/QKQ1.190828.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36; unicom{version:android@11.0802,desmobile:0};devicetype{deviceBrand:Xiaomi,deviceModel:MI 8}";
var MK_APP_VERSION = "android@11.0802";
var MK_WOCARE = {
  serviceLife: "wocareMBHServiceLife1",
  anotherApiKey: "beea1c7edf7c4989b2d3621c4255132f",
  anotherEncryptionKey: "f4cd4ffeb5554586acf65ba7110534f5",
  minRetries: "1"
};

// ---------- 通用小工具（mk_ 前缀避免与主文件/其它 part 冲突） ----------
function mk_log(u, msg, notify) {
  if (u && typeof u.log === "function") u.log(msg); else log(msg);
  if (notify && u && u.notifyLogs) u.notifyLogs.push(msg);
}
function mk_json(r) {
  if (!r) return null;
  if (typeof r.json === "function") { try { return r.json(); } catch (e) { return null; } }
  if (r.json && typeof r.json === "object") return r.json;
  var t = r.text != null ? r.text : r.body;
  if (typeof t === "string" && t) { try { return JSON.parse(t); } catch (e) { return null; } }
  return null;
}
function mk_header(r, name) {
  var h = (r && r.headers) || {};
  if (h[name] != null) return h[name];
  var ln = name.toLowerCase();
  for (var k in h) if (String(k).toLowerCase() === ln) return h[k];
  return "";
}
function mk_cookieStr(u) {
  var c = u && u.cookies;
  if (!c) return "";
  if (typeof c === "string") return c;
  var parts = [];
  for (var k in c) if (c[k] != null && c[k] !== "") parts.push(k + "=" + c[k]);
  return parts.join("; ");
}
function mk_cookieVal(u, name) {
  var c = u && u.cookies;
  if (c && typeof c === "object" && c[name]) return c[name];
  var s = mk_cookieStr(u), m = s.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return m ? m[1] : "";
}
function mk_withCookie(u, headers, extra) {
  var h = {}, k;
  for (k in headers) h[k] = headers[k];
  if (!h["User-Agent"] && !h["user-agent"])
    h["User-Agent"] = (typeof CORE_UA !== "undefined" && CORE_UA) || "Dalvik/2.1.0 (Linux; U; Android 11; MI 8 Build/RKQ1.200826.002);unicom{version:android@11.0802}";
  if (!h.Accept && !h.accept) h.Accept = "*/*";
  var ck = mk_cookieStr(u);
  if (extra) ck = ck ? ck + "; " + extra : extra;
  if (ck && !h.Cookie && !h.cookie) h.Cookie = ck;
  return h;
}
function mk_absorb(u, r) { try { coreAbsorbCookies(u, r); } catch (e) {} }
function mk_safeInt(v, dflt) {
  var n = parseInt(String(v == null ? "" : v).trim(), 10);
  return isNaN(n) ? (dflt || 0) : n;
}
function mk_summary(data) { // response_summary
  if (!data || typeof data !== "object") return String(data);
  var src = (data.meta && typeof data.meta === "object") ? data.meta : data;
  var msg = src.message || src.msg || src.dsc || src.desc || src.resultMsg || src.rsp_desc;
  return msg ? String(msg) : "接口返回异常";
}
function mk_randStr(len, chars) {
  chars = chars || "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var s = "";
  for (var i = 0; i < len; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s;
}
function mk_uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = Math.random() * 16 | 0, v = c === "x" ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
function mk_ts17() { // %Y%m%d%H%M%S + 毫秒3位
  var d = new Date(), p = function (n, l) { return String(n).padStart(l || 2, "0"); };
  return "" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) +
    p(d.getMinutes()) + p(d.getSeconds()) + p(d.getMilliseconds(), 3);
}
function mk_today() {
  var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
var MK_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function mk_utf8Bytes(str) {
  var bytes = [], i, c;
  str = String(str);
  for (i = 0; i < str.length; i++) {
    c = str.charCodeAt(i);
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      var cp = 0x10000 + ((c - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00);
      bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return bytes;
}
function mk_b64EncodeBytes(bytes) {
  var out = "", i;
  for (i = 0; i < bytes.length; i += 3) {
    var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += MK_B64.charAt(a >> 2) + MK_B64.charAt(((a & 3) << 4) | (b >> 4)) +
      (i + 1 < bytes.length ? MK_B64.charAt(((b & 15) << 2) | (c >> 6)) : "=") +
      (i + 2 < bytes.length ? MK_B64.charAt(c & 63) : "=");
  }
  return out;
}
function mk_b64Encode(str) { return mk_b64EncodeBytes(mk_utf8Bytes(str)); }
function mk_b64DecodeToStr(s) {
  s = String(s).replace(/[^A-Za-z0-9+/=]/g, "");
  var bytes = [], i, vals;
  for (i = 0; i < s.length; i += 4) {
    vals = [0, 1, 2, 3].map(function (j) {
      var ch = s.charAt(i + j);
      return ch === "=" || ch === "" ? -1 : MK_B64.indexOf(ch);
    });
    bytes.push((vals[0] << 2) | (vals[1] >> 4));
    if (vals[2] >= 0) bytes.push(((vals[1] & 15) << 4) | (vals[2] >> 2));
    if (vals[3] >= 0) bytes.push(((vals[2] & 3) << 6) | vals[3]);
  }
  var out = "";
  for (i = 0; i < bytes.length;) {
    var b = bytes[i++];
    if (b < 0x80) out += String.fromCharCode(b);
    else if (b >= 0xc0 && b < 0xe0) out += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i++] & 0x3f));
    else if (b >= 0xe0 && b < 0xf0) out += String.fromCharCode(((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f));
    else {
      var cp = ((b & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
      cp -= 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
    }
  }
  return out;
}
function mk_hmacB64(key, msg) { // base64(hmac_sha256_digest) via 主文件 hmacSha256hex
  var hex = hmacSha256hex(key, msg), bytes = [];
  for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
  return mk_b64EncodeBytes(bytes);
}
function mk_parseQuery(url) {
  var out = {}, q = String(url).split("?")[1] || "";
  q.split("#")[0].split("&").forEach(function (kv) {
    if (!kv) return;
    var i = kv.indexOf("=");
    out[decodeURIComponent(i < 0 ? kv : kv.slice(0, i))] = i < 0 ? "" : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " "));
  });
  return out;
}
// openPlatLineNew: 用账号 cookie 换 ticket（302 Location 里的 ticket）
async function mk_openPlatLineNew(u, toUrl) {
  var url = "https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?" + qs({ to_url: toUrl });
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var r = await req("GET", url, mk_withCookie(u, {}), null);
      mk_absorb(u, r);
      if (r && r.status === 302 && mk_header(r, "Location")) {
        var q = mk_parseQuery(mk_header(r, "Location"));
        if (q.ticket) return { ticket: q.ticket, type: q.type || "", loc: mk_header(r, "Location") };
        mk_log(u, "openPlatLineNew: 重定向URL中无ticket");
      } else {
        mk_log(u, "openPlatLineNew: 状态码" + (r && r.status) + " (期望302)" + (r && r.error ? " error=" + r.error : ""));
      }
      if (attempt < 3 && (!r || !r.status)) { await sleep(2000); continue; }
      return null;
    } catch (e) {
      mk_log(u, "openPlatLineNew 第" + attempt + "次重试 - 异常: " + e);
      if (attempt === 3) return null;
      await sleep(2000);
    }
  }
  return null;
}

// ================= 联通祝福 wocare =================
function mk_wocareBody(apiCode, requestData) {
  var ts = mk_ts17();
  var body = {
    version: MK_WOCARE.minRetries,
    apiCode: apiCode,
    channelId: MK_WOCARE.anotherApiKey,
    transactionId: ts + mk_randStr(6, "0123456789"),
    timeStamp: ts,
    messageContent: mk_b64Encode(JSON.stringify(requestData || {}))
  };
  var arr = Object.keys(body).sort().map(function (k) { return k + "=" + body[k]; });
  arr.push("sign=" + MK_WOCARE.anotherEncryptionKey);
  body.sign = md5(arr.join("&"));
  return body;
}
async function mk_wocareApi(u, apiCode, requestData) {
  try {
    var r = await req("POST", "https://wocare.unisk.cn/api/v1/" + apiCode,
      mk_withCookie(u, { "Content-Type": "application/x-www-form-urlencoded" }),
      form(mk_wocareBody(apiCode, requestData)));
    mk_absorb(u, r);
    var result = mk_json(r);
    if (!result) return null;
    if (result.messageContent) {
      try {
        var content = String(result.messageContent).replace(/[\n\r ]/g, "").replace(/-/g, "+").replace(/_/g, "/");
        var miss = content.length % 4;
        if (miss) content += "====".slice(0, 4 - miss);
        var decodedStr;
        try { decodedStr = mk_b64DecodeToStr(content); } catch (e) { decodedStr = "{}"; }
        var decoded;
        try { decoded = JSON.parse(decodedStr); }
        catch (e) {
          try { decoded = JSON.parse(decodedStr.replace(/[\x00-\x1f\x7f]/g, "")); }
          catch (e2) { decoded = {}; }
        }
        if (decoded && typeof decoded === "object" && !Array.isArray(decoded)) {
          result.data = ("data" in decoded) ? decoded.data : decoded;
          if ("resultMsg" in decoded) result.resultMsg = decoded.resultMsg;
          if ("resultCode" in decoded) result.resultCode = decoded.resultCode;
        }
      } catch (e) {
        mk_log(u, "联通祝福: 解析返回失败: " + e);
      }
    }
    return result;
  } catch (e) {
    mk_log(u, "wocare_api 异常: " + e);
    return null;
  }
}
async function mk_wocareLoginmbh(u, sid) {
  try {
    var result = await mk_wocareApi(u, "loginmbh",
      { sid: sid, channelType: MK_WOCARE.serviceLife, apiCode: "loginmbh" });
    if (!result) return null;
    if (String(result.resultCode || "-1") === "0000") {
      mk_log(u, "联通祝福: 登录成功");
      return (result.data || {}).token;
    }
    mk_log(u, "联通祝福: 登录失败[" + (result.resultCode || "-1") + "]: " + (result.resultMsg || result.resultDesc || ""));
  } catch (e) { mk_log(u, "wocare_loginmbh 异常: " + e); }
  return null;
}
async function mk_wocareGetToken(u, ticket) {
  try {
    var params = {
      channelType: MK_WOCARE.serviceLife, type: "02", ticket: ticket,
      version: MK_APP_VERSION, timestamp: mk_ts17(), desmobile: u.mobile,
      num: "0", postage: mk_randStr(32), homePage: "home",
      duanlianjieabc: "qAz2m", userNumber: u.mobile
    };
    // 需 req 不跟随重定向才能拿到 302 Location（Python allow_redirects=False）
    // unisk.cn 只发必要 cookie，避免全量 10010 cookie 跨域导致连接被拒(status=0)
    var wc = [];
    ["TOKENID_COOKIE", "UNICOM_TOKENID", "sdkuuid"].forEach(function (n) {
      var v = mk_cookieVal(u, n); if (v) wc.push(n + "=" + v);
    });
    var wh = mk_withCookie(u, {}); if (wc.length) wh.Cookie = wc.join("; "); else delete wh.Cookie;
    var r = await req("GET", "https://wocare.unisk.cn/mbh/getToken?" + qs(params), wh, null);
    if ((!r || !r.status) && r && r.error) {
      mk_log(u, "联通祝福: getToken 无响应(" + r.error + ")，无Cookie重试");
      var wh2 = mk_withCookie(u, {}); delete wh2.Cookie;
      r = await req("GET", "https://wocare.unisk.cn/mbh/getToken?" + qs(params), wh2, null);
    }
    mk_absorb(u, r);
    if (r && r.status === 302) {
      var location = mk_header(r, "Location");
      if (location) {
        var q = mk_parseQuery(location), sid = q.sid;
        if (!sid && q.uuid) { sid = q.uuid; mk_log(u, "联通祝福: 未找到sid，使用uuid替代: " + sid); }
        if (sid) return await mk_wocareLoginmbh(u, sid);
        mk_log(u, "联通祝福: 没有获取到sid或uuid, Location: " + location);
      } else mk_log(u, "联通祝福: 没有获取到location");
    } else mk_log(u, "联通祝福: 获取sid失败[" + (r && r.status) + "]" + (r && r.error ? " error=" + r.error : ""));
  } catch (e) { mk_log(u, "wocare_getToken 异常: " + e); }
  return null;
}
async function mk_wocareCompleteTask(u, token, activity, task, taskStep) {
  taskStep = taskStep || "1";
  try {
    var action = taskStep === "1" ? "领取任务" : "完成任务";
    var result = await mk_wocareApi(u, "completeTask", {
      token: token, channelType: MK_WOCARE.serviceLife, task: task.id,
      taskStep: taskStep, type: activity.id, apiCode: "completeTask"
    }) || {};
    if (String(result.resultCode || "-1") === "0000") {
      mk_log(u, "联通祝福: " + action + "[" + (task.title || "") + "]成功");
      if (taskStep === "1") { await sleep(1000); await mk_wocareCompleteTask(u, token, activity, task, "4"); }
    } else {
      mk_log(u, "联通祝福: [" + activity.name + "]" + action + "[" + (task.title || "") + "]失败[" +
        (result.resultCode || "-1") + "]: " + (result.resultMsg || result.resultDesc || ""));
    }
  } catch (e) { mk_log(u, "wocare_completeTask 异常: " + e); }
}
async function mk_wocareGetDrawTask(u, token, activity) {
  try {
    var result = await mk_wocareApi(u, "getDrawTask", {
      token: token, channelType: MK_WOCARE.serviceLife, type: activity.id, apiCode: "getDrawTask"
    }) || {};
    if (String(result.resultCode || "-1") === "0000") {
      var taskList = (result.data || {}).taskList || [];
      if (taskList.length) {
        mk_log(u, "联通祝福: [" + activity.name + "] 查询到 " + taskList.length + " 个任务");
        for (var i = 0; i < taskList.length; i++) {
          var ts = taskList[i].taskStatus;
          if (String(ts) === "0" || !ts) await mk_wocareCompleteTask(u, token, activity, taskList[i]);
        }
      }
    } else {
      mk_log(u, "联通祝福: [" + activity.name + "]查询任务失败[" + (result.resultCode || "-1") + "]: " +
        (result.resultMsg || result.resultDesc || ""));
    }
  } catch (e) { mk_log(u, "wocare_getDrawTask 异常: " + e); }
}
async function mk_wocareLuckDraw(u, token, activity, activeModuleGroupId) {
  try {
    var result = await mk_wocareApi(u, "luckDraw", {
      token: token, channelType: MK_WOCARE.serviceLife,
      zActiveModuleGroupId: activeModuleGroupId, type: activity.id, apiCode: "luckDraw"
    }) || {};
    var msg = result.resultMsg || result.resultDesc || "";
    if (String(result.resultCode || "-1") === "0000") {
      var data = result.data || {};
      if (String(data.resultCode || "-1") === "0000") {
        var prize = (data.data || {}).prize || {};
        mk_log(u, "联通祝福: [" + activity.name + "]抽奖: " + (prize.prizeName || "") + "[" + (prize.prizeDesc || "") + "]", true);
      } else if (String(msg).toLowerCase() === "success") {
        mk_log(u, "联通祝福: [" + activity.name + "] 未中奖 (继续努力)");
      } else mk_log(u, "联通祝福: [" + activity.name + "] 抽奖并未中奖: " + msg);
    } else if (String(msg).toLowerCase() === "success") {
      mk_log(u, "联通祝福: [" + activity.name + "] 未中奖 (继续努力)");
    } else {
      mk_log(u, "联通祝福: [" + activity.name + "] 抽奖异常[" + (result.resultCode || "-1") + "]: " + msg);
    }
  } catch (e) { mk_log(u, "wocare_luckDraw 异常: " + e); }
}
async function mk_wocareLoadInit(u, token, activity) {
  try {
    var result = await mk_wocareApi(u, "loadInit", {
      token: token, channelType: MK_WOCARE.serviceLife, type: activity.id, apiCode: "loadInit"
    }) || {};
    if (String(result.resultCode || "-1") === "0000") {
      var data = result.data || {}, drawCount = 0;
      if (activity.id === 2) { if (!((data.data || {}).isPartake || 0)) drawCount = 1; }
      else if (activity.id === 3) drawCount = mk_safeInt(data.raffleCountValue, 0);
      else if (activity.id === 4) drawCount = mk_safeInt(data.mhRaffleCountValue, 0);
      mk_log(u, drawCount > 0
        ? "联通祝福: [" + activity.name + "] 可抽奖次数 " + drawCount
        : "联通祝福: [" + activity.name + "] 今日已无抽奖机会");
      while (drawCount > 0) {
        await sleep(2000);
        await mk_wocareLuckDraw(u, token, activity, data.zActiveModuleGroupId);
        drawCount--;
      }
    } else {
      mk_log(u, "联通祝福: [" + activity.name + "]查询活动失败[" + (result.resultCode || "-1") + "]: " +
        (result.resultMsg || result.resultDesc || ""));
    }
  } catch (e) { mk_log(u, "wocare_loadInit 异常: " + e); }
}
async function ltzfTask(u) {
  mk_log(u, "==== 联通祝福 ====");
  try { await req("HEAD", "https://wocare.unisk.cn", {}, null); }
  catch (e) { mk_log(u, "联通祝福: 沃关怀请求超时或连接失败，本轮跳过"); return; }
  var targetUrl = "https://wocare.unisk.cn/mbh/getToken?" + qs({
    channelType: MK_WOCARE.serviceLife, homePage: "home", duanlianjieabc: "qAz2m"
  });
  var res = await mk_openPlatLineNew(u, targetUrl);
  if (!res || !res.ticket) { mk_log(u, "联通祝福: 获取Ticket失败"); return; }
  var token = await mk_wocareGetToken(u, res.ticket);
  if (!token) { mk_log(u, "联通祝福: 获取Wocare Token失败"); return; }
  // getSpecificityBanner: 动态活动先跑一遍
  try {
    var bannerRes = await mk_wocareApi(u, "getSpecificityBanner", { token: token, apiCode: "getSpecificityBanner" }) || {};
    if (String(bannerRes.resultCode || "-1") === "0000") {
      var bannerList = Array.isArray(bannerRes.data) ? bannerRes.data : [];
      if (!bannerList.length) mk_log(u, "联通祝福: 获取动态 Banner 列表为空，接口明细: " + JSON.stringify(bannerRes));
      for (var i = 0; i < bannerList.length; i++) {
        var b = bannerList[i];
        if (String(b.activityStatus) === "0" && String(b.isDeleted) === "0") {
          await mk_wocareGetDrawTask(u, token, b);
          await mk_wocareLoadInit(u, token, b);
        }
      }
    } else {
      mk_log(u, "联通祝福: 进入活动失败[" + (bannerRes.resultCode || "-1") + "]: " + (bannerRes.resultMsg || bannerRes.resultDesc || ""));
    }
  } catch (e) { mk_log(u, "wocare_getSpecificityBanner 异常: " + e); }
  // 固定三活动再跑一遍（与 Python ltzf_task 一致，可能与 banner 重复）
  var activities = [{ name: "星座配对", id: 2 }, { name: "大转盘", id: 3 }, { name: "盲盒抽奖", id: 4 }];
  for (var j = 0; j < activities.length; j++) {
    await mk_wocareGetDrawTask(u, token, activities[j]);
    await mk_wocareLoadInit(u, token, activities[j]);
  }
}

// ================= 权益超市 market =================
function mk_parseJwt(token) {
  try {
    var payload = String(token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    var miss = payload.length % 4;
    if (miss) payload += "====".slice(0, 4 - miss);
    return JSON.parse(mk_b64DecodeToStr(payload));
  } catch (e) { return {}; }
}
function mk_marketSigHeaders(u, userToken, queryString, jsonBody) {
  try {
    var loginId = mk_parseJwt(String(userToken).replace("Bearer ", "")).loginId || "";
    var appSecret = md5("al:ak:" + loginId);
    var nonce = mk_uuid();
    var message = "" + loginId + appSecret + nonce + (queryString || "") + (jsonBody || "");
    return {
      "X-User-Id": loginId, "X-Nonce": nonce,
      "X-Timestamp": String(Date.now()),
      "X-Signature": mk_hmacB64(appSecret, message),
      "Content-Type": "application/json"
    };
  } catch (e) { mk_log(u, "Signature Generation Error: " + e); return {}; }
}
function mk_marketHeaders(userToken) {
  return {
    "User-Agent": MK_MARKET_UA,
    "Authorization": "Bearer " + userToken,
    "Content-Type": "application/json",
    "X-Requested-With": "com.sinovatech.unicom.ui"
  };
}
async function mk_marketUserToken(u, ticket) {
  var url = "https://backward.bol.wo.cn/prod-api/auth/marketUnicomLogin?ticket=" + encodeURIComponent(ticket);
  var headers = { "User-Agent": MK_MARKET_UA, "Connection": "Keep-Alive", "Accept-Encoding": "gzip" };
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      mk_log(u, "权益超市: 正在获取 userToken..." + (attempt > 1 ? " (第" + attempt + "次重试)" : ""));
      var res = mk_json(await req("POST", url, mk_withCookie(u, headers), null)) || {};
      if (res.code === 200 && res.data && res.data.token) {
        mk_log(u, "权益超市: 获取userToken成功");
        return res.data.token;
      }
      mk_log(u, "权益超市: 获取userToken失败: " + res.msg);
    } catch (e) { mk_log(u, "权益超市: 获取userToken异常: " + e); }
    if (attempt < 3) { mk_log(u, "权益超市: 等待5秒后重试..."); await sleep(5000); }
  }
  return null;
}
async function mk_marketRafflePool(u, userToken) { // 监测高价值奖品放水
  mk_log(u, "权益超市: 正在查询奖品池...");
  try {
    var queryString = "id=12&timeVerRan=" + Date.now(), jsonBody = "{}";
    var headers = mk_marketHeaders(userToken);
    Object.assign(headers, mk_marketSigHeaders(u, userToken, queryString, jsonBody));
    headers.Referer = "https://contact.bol.wo.cn/market";
    headers.Origin = "https://contact.bol.wo.cn";
    var res = mk_json(await req("POST",
      "https://backward.bol.wo.cn/prod-api/promotion/home/raffleActivity/prizeList?" + queryString,
      mk_withCookie(u, headers), jsonBody)) || {};
    if (res.code === 200 && Array.isArray(res.data)) {
      var keywords = ["月卡", "月会员", "月度", "VIP月", "一个月", "周卡"];
      var exclude = ["5G宽视界", "沃视频"], live = false;
      res.data.forEach(function (p) {
        var vipProb = parseFloat(p.probabilityVip || p.newVipProbability || 0) || 0;
        var normProb = parseFloat(p.probability || 0) || 0;
        var name = p.name || "", dailyLimit = mk_safeInt(p.dailyPrizeLimit, 0);
        if (keywords.some(function (k) { return name.indexOf(k) >= 0; }) &&
            !exclude.some(function (e) { return name.indexOf(e) >= 0; }) &&
            dailyLimit > 0 && (normProb > 0 || vipProb > 0)) {
          live = true;
          mk_log(u, "权益超市: 【" + name + "】监测到放水 (日库存:" + dailyLimit + ", 总库存:" +
            mk_safeInt(p.quantity, 0) + ", 普通概率:" + (normProb * 100).toFixed(4) +
            "%, VIP概率:" + (vipProb * 100).toFixed(4) + "%)");
        }
      });
      if (live) return true;
    }
    mk_log(u, "权益超市: 📢 未监测到高价值权益放水");
    return false;
  } catch (e) { mk_log(u, "权益超市: 查询奖品池异常: " + e); return false; }
}
async function mk_marketUserRaffle(u, userToken) {
  try {
    var queryString = "id=12&channel=unicomTab&timeVerRan=" + Date.now(), jsonBody = "{}";
    var headers = mk_marketHeaders(userToken);
    Object.assign(headers, mk_marketSigHeaders(u, userToken, queryString, jsonBody));
    headers.Referer = "https://contact.bol.wo.cn/market";
    var res = mk_json(await req("POST",
      "https://backward.bol.wo.cn/prod-api/promotion/home/raffleActivity/userRaffle?" + queryString,
      mk_withCookie(u, headers), jsonBody)) || {};
    if (res.code === 200) {
      var data = res.data || {}, prizeName = data.prizesName || "";
      if (prizeName && prizeName.indexOf("谢谢参与") < 0) {
        mk_log(u, "权益超市: 🎉 抽奖成功: " + prizeName, true);
      } else {
        mk_log(u, "权益超市: 💨 未中奖: " + (data.message || res.msg || ""), true);
      }
      return true;
    }
    mk_log(u, "权益超市: 抽奖失败: " + res.msg);
    return false;
  } catch (e) { mk_log(u, "权益超市: 抽奖异常: " + e); return false; }
}
async function mk_marketRaffleCount(u, userToken) {
  try {
    var queryString = "id=12&channel=unicomTab&timeVerRan=" + Date.now(), jsonBody = "{}";
    var headers = mk_marketHeaders(userToken);
    Object.assign(headers, mk_marketSigHeaders(u, userToken, queryString, jsonBody));
    headers.Referer = "https://contact.bol.wo.cn/market";
    headers.Origin = "https://contact.bol.wo.cn";
    var res = mk_json(await req("POST",
      "https://backward.bol.wo.cn/prod-api/promotion/home/raffleActivity/getUserRaffleCountExt?" + queryString,
      mk_withCookie(u, headers), jsonBody)) || {};
    var count = 0;
    if (res.code === 200) {
      count = (res.data && typeof res.data === "object")
        ? mk_safeInt(res.data.raffleCount, 0) : mk_safeInt(res.data, 0);
    }
    if (count > 0) {
      mk_log(u, "权益超市: ✅ 当前抽奖次数: " + count);
      for (var i = 0; i < count; i++) {
        mk_log(u, "权益超市: 🎯 第 " + (i + 1) + " 次抽奖...");
        if (!await mk_marketUserRaffle(u, userToken)) break;
        await sleep(3000 + Math.random() * 2000);
      }
    } else mk_log(u, "权益超市: 当前无抽奖次数");
  } catch (e) { mk_log(u, "权益超市: 查询抽奖次数异常: " + e); }
}
async function mk_marketAllTasks(u, ecsToken, userToken) {
  var url = "https://backward.bol.wo.cn/prod-api/promotion/activityTask/getAllActivityTasks?activityId=12";
  var headers = {
    "Authorization": "Bearer " + userToken, "User-Agent": MK_MARKET_UA,
    "Origin": "https://contact.bol.wo.cn", "Referer": "https://contact.bol.wo.cn/",
    "Cookie": "ecs_token=" + ecsToken
  };
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      mk_log(u, "权益超市: 正在获取任务列表..." + (attempt > 1 ? " (第" + attempt + "次重试)" : ""));
      var res = mk_json(await req("GET", url, headers, null)) || {};
      if (res.code === 200) {
        var tasks = (res.data || {}).activityTaskUserDetailVOList || [];
        mk_log(u, "权益超市: 成功获取到 " + tasks.length + " 个任务");
        return tasks;
      }
      mk_log(u, "权益超市: 查询任务列表失败: " + res.msg);
    } catch (e) { mk_log(u, "权益超市: 获取任务列表异常: " + e); }
    if (attempt < 3) { mk_log(u, "权益超市: 等待5秒后重试..."); await sleep(5000); }
  }
  return [];
}
async function mk_marketDoShareList(u, shareList, userToken) {
  mk_log(u, "权益超市: 开始执行任务...");
  for (var i = 0; i < shareList.length; i++) {
    var task = shareList[i], name = task.name || "", param = task.param1 || "";
    if (["购买", "秒杀"].some(function (k) { return name.indexOf(k) >= 0; })) {
      mk_log(u, "权益超市: 🚫 " + name + " [跳过]"); continue;
    }
    if ((task.triggeredTime || 0) >= (task.triggerTime || 0)) {
      mk_log(u, "权益超市: ✅ " + name + " [已完成]"); continue;
    }
    var url = "";
    if (["浏览", "查看"].some(function (k) { return name.indexOf(k) >= 0; }))
      url = "https://backward.bol.wo.cn/prod-api/promotion/activityTaskShare/checkView?checkKey=" + encodeURIComponent(param);
    else if (name.indexOf("分享") >= 0)
      url = "https://backward.bol.wo.cn/prod-api/promotion/activityTaskShare/checkShare?checkKey=" + encodeURIComponent(param);
    if (url) {
      try {
        var res = mk_json(await req("POST", url, mk_withCookie(u, {
          "Authorization": "Bearer " + userToken, "User-Agent": MK_MARKET_UA,
          "Origin": "https://contact.bol.wo.cn", "Referer": "https://contact.bol.wo.cn/",
          "Content-Type": "application/json"
        }), "{}")) || {};
        mk_log(u, res.code === 200
          ? "权益超市: ✅ " + name + " [执行成功]"
          : "权益超市: ❌ " + name + " [执行失败]: " + res.msg);
      } catch (e) { mk_log(u, "权益超市: ❌ " + name + " [执行异常]: " + e); }
    }
    await sleep(2000);
  }
}
async function mk_marketWatering(u, userToken, queryOnly) {
  var base = "https://backward.bol.wo.cn/prod-api/";
  var headers = mk_marketHeaders(userToken);
  headers.Origin = "https://contact.bol.wo.cn";
  headers.Referer = "https://contact.bol.wo.cn/";
  try {
    var status = mk_json(await req("GET",
      base + "promotion/activityTask/getMultiCycleProcess?" + qs({ activityId: 13 }),
      mk_withCookie(u, headers), null)) || {};
    if (status.code !== 200) { mk_log(u, "权益超市浇花: " + mk_summary(status)); return; }
    var data = status.data || {};
    var done = mk_safeInt(data.triggeredTime, 0), total = mk_safeInt(data.triggerTime, 0);
    mk_log(u, "权益超市浇花: " + done + "/" + total);
    if (queryOnly || total <= 0 || done >= total ||
        String(data.createDate || "").split(" ")[0] === mk_today()) return;
    var loginId = String(mk_parseJwt(userToken).loginId || "");
    if (!loginId) return;
    for (var attempt = 0; attempt < 5; attempt++) {
      var stamp = String(Date.now()), checkKey = "Y1mN8fNYktY0";
      var message = "td:433:tp" + checkKey + "td:334:et" + loginId + "td:334:et" + stamp + "td:334:et";
      headers["X-Signature"] = mk_hmacB64(loginId, message);
      var result = mk_json(await req("POST",
        base + "promotion/activityTaskShare/checkWatering?" +
          qs({ xbsosjl: checkKey, timeVerRan: stamp, diceid: loginId }),
        mk_withCookie(u, headers), "{}")) || {};
      if (result.code === 200) { mk_log(u, "权益超市: 浇花成功"); return; }
      mk_log(u, "权益超市浇花: " + mk_summary(result));
      if (attempt < 4) await sleep(3000);
    }
  } catch (e) { mk_log(u, "权益超市浇花异常: " + (e && e.name || e)); }
}
async function mk_marketPoints(u, userToken, queryOnly) {
  var base = "https://backward.bol.wo.cn/prod-api/";
  var jf = "https://m.jf.10010.com/jf-external-application/";
  var headers = mk_marketHeaders(userToken);
  try {
    var resp = mk_json(await req("GET", base + "auth/getTicket?" + qs({ channel: "pointsPlatform" }),
      mk_withCookie(u, headers), null)) || {};
    var ticket = resp.code === 200 ? resp.data : null;
    if (!ticket) { mk_log(u, "权益超市积分: 获取ticket失败 " + mk_summary(resp)); return; }
    var jfHeaders = {
      "User-Agent": MK_MARKET_UA, "Accept": "application/json, text/plain, */*",
      "pageid": "s782351687947921408", "content-type": "application/json;charset=UTF-8",
      "partnersid": "1703", "ticket": ticket, "clienttype": "marketUnicom",
      "origin": "https://m.jf.10010.com"
    };
    resp = mk_json(await req("POST", jf + "jftask/taskDetail", jfHeaders, "{}")) || {};
    if (String(resp.code) !== "0000") { mk_log(u, "权益超市积分: " + mk_summary(resp)); return; }
    var tasks = (((resp.data || {}).taskDetail) || {}).taskList || [];
    mk_log(u, "权益超市积分: 获取到 " + tasks.length + " 个任务");
    if (!tasks.length) return;
    if (queryOnly) {
      tasks.forEach(function (t) { mk_log(u, "权益超市积分: " + t.taskName + " finish=" + t.finish); });
      return;
    }
    var keyResp = mk_json(await req("GET", jf + "jftask/getSecretKey", jfHeaders, null)) || {};
    var secret = String(keyResp.code) === "0000" ? (keyResp.data || {}).secretKey : null;
    if (!secret) { mk_log(u, "权益超市积分: 缺少签名密钥"); return; }
    var seen = {};
    for (var i = 0; i < tasks.length; i++) {
      var task = tasks[i], name = task.taskName || "";
      var match = String(task.jumpUrl || "").match(/taskFixId=(\d+)/);
      if (task.finish === 1 || name.indexOf("权益超市") >= 0 ||
          ["购买", "秒杀"].some(function (k) { return name.indexOf(k) >= 0; })) continue;
      if (!match || !task.taskCode || seen[match[1]]) continue;
      seen[match[1]] = true;
      var detail = mk_json(await req("GET",
        base + "promotion/activityTask/getActivityTaskDetailByFixId?" + qs({ taskFixId: match[1] }),
        mk_withCookie(u, headers), null)) || {};
      var checkKey = detail.code === 200 ? (detail.data || {}).param1 : null;
      if (!checkKey) continue;
      await sleep(2000);
      var action = (["浏览", "查看"].some(function (k) { return name.indexOf(k) >= 0; }) &&
        name.indexOf("分享") < 0) ? "checkView" : "checkShare";
      var finished = mk_json(await req("POST",
        base + "promotion/activityTaskShare/" + action + "?" + qs({ checkKey: checkKey }),
        mk_withCookie(u, headers), "{}")) || {};
      if (finished.code !== 200 || finished.data !== true) {
        mk_log(u, "权益超市积分: " + name + " 操作失败，跳过领奖"); continue;
      }
      await sleep(2000);
      var stamp = String(Date.now());
      var nonce = mk_randStr(8, "0123456789abcdefghijklmnopqrstuvwxyz");
      var signed = Object.assign({}, jfHeaders, {
        "x-request-timestamp": stamp, "x-request-nonce": nonce,
        "x-request-signature": hmacSha256hex(secret, nonce + stamp)
      });
      var received = mk_json(await req("POST", jf + "jfmarkettask/receive", signed,
        JSON.stringify({ taskCode: task.taskCode }))) || {};
      if (String(received.code) === "0000") {
        mk_log(u, "权益超市积分: " + name + " +" + ((received.data || {}).score || 0), true);
      } else mk_log(u, "权益超市积分: " + name + " " + mk_summary(received));
      await sleep(3000);
    }
  } catch (e) { mk_log(u, "权益超市积分异常: " + (e && e.name || e)); }
}
// 领奖/记录: 源脚本无自动领取接口, run_claim 实际只查话费记录（忠实移植）
async function mk_marketRecords(u, userToken, phoneOnly) {
  mk_log(u, phoneOnly ? "权益超市: 正在查询本月话费抢购记录..." : "权益超市: 正在查询抽奖记录...");
  try {
    var payload = {
      isReceive: null, receiveStatus: null, limit: phoneOnly ? 50 : 20, page: 1,
      mobile: u.mobile, businessSources: ["3", "4", "5", "6", "99"],
      isPromotion: 1, returnFormatType: 1
    };
    var res = mk_json(await req("POST",
      "https://backward.bol.wo.cn/prod-api/market/contactReceive/queryReceiveRecord",
      mk_withCookie(u, {
        "Authorization": "Bearer " + userToken, "User-Agent": MK_MARKET_UA,
        "Origin": "https://contact.bol.wo.cn", "Referer": "https://contact.bol.wo.cn/",
        "Content-Type": "application/json"
      }), JSON.stringify(payload))) || {};
    if (res.code !== 200) {
      mk_log(u, (phoneOnly ? "权益超市: 查询话费记录失败: " : "权益超市: 查询抽奖记录失败: ") + res.msg);
      return;
    }
    var records = (res.data || {}).recordObjs || [];
    if (!phoneOnly) {
      if (records.length) {
        var shown = records.slice(0, 10);
        mk_log(u, "权益超市: 最近 " + shown.length + " 条抽奖记录:", true);
        shown.forEach(function (item) {
          mk_log(u, "    - [" + (item.receiveTime || "") + "] " + item.recordName, true);
        });
      } else mk_log(u, "权益超市: 无近期抽奖记录。");
      return;
    }
    var totalAmount = 0, count = 0, month = mk_today().slice(0, 7);
    records.forEach(function (item) {
      var t = item.receiveTime || "", name = item.recordName || "";
      if (!t || t.indexOf(month) < 0) return;
      if (["话费", "充值", "红包"].some(function (k) { return name.indexOf(k) >= 0; })) {
        var m = name.match(/(\d+(\.\d+)?)元/);
        if (m) { totalAmount += parseFloat(m[1]); count++; }
      }
    });
    if (count > 0) mk_log(u, "💰 [资产-抢购] 本月权益超市话费累计: " + totalAmount.toFixed(2) + "元", true);
    else mk_log(u, "权益超市: 本月暂无话费抢购记录");
  } catch (e) { mk_log(u, "query_market_records error: " + e); }
}
async function marketTask(u) {
  mk_log(u, "==== 权益超市 ====");
  mk_log(u, "权益超市: 正在获取 ticket...");
  var ticketRes = await mk_openPlatLineNew(u, "https://contact.bol.wo.cn/market");
  if (!ticketRes || !ticketRes.ticket) { mk_log(u, "权益超市: 获取ticket失败"); return; }
  mk_log(u, "权益超市: 获取ticket成功");
  var userToken = await mk_marketUserToken(u, ticketRes.ticket);
  if (!userToken) return;
  var mc = (typeof CFG !== "undefined" && CFG && CFG.market_config) || {};
  var runTask = mc.run_task !== false, runDraw = mc.run_draw !== false, runClaim = mc.run_claim !== false;
  if (runTask) {
    await mk_marketWatering(u, userToken, false);
    await mk_marketPoints(u, userToken, false);
    var ecsToken = u.ecs_token || u.ecsToken || mk_cookieVal(u, "ecs_token");
    if (ecsToken) {
      var shareList = await mk_marketAllTasks(u, ecsToken, userToken);
      if (shareList.length) await mk_marketDoShareList(u, shareList, userToken);
    } else mk_log(u, "权益超市: 缺 ecs_token, 跳过通用任务列表");
  } else mk_log(u, "权益超市-做任务: ⏭️ 已被总开关关闭，跳过");
  if (runDraw) {
    if (await mk_marketRafflePool(u, userToken)) await mk_marketRaffleCount(u, userToken);
  } else mk_log(u, "权益超市-抽奖: ⏭️ 已被总开关关闭，跳过");
  if (runClaim) {
    mk_log(u, "权益超市-领奖: 自动领奖已开启（源脚本无领取接口，仅查记录）");
    await mk_marketRecords(u, userToken, true);
  } else mk_log(u, "权益超市-领奖: ⏭️ 未开启自动领奖");
  await mk_marketRecords(u, userToken, false);
  await mk_marketRecords(u, userToken, true);
}

// ================= 积分商城 jfmall =================
function mk_jfHeaders() {
  return {
    "User-Agent": MK_MARKET_H5_UA,
    "Content-Type": "application/x-www-form-urlencoded",
    "Accept": "application/json, text/plain, */*",
    "Origin": "https://img.client.10010.com",
    "Referer": "https://img.client.10010.com/"
  };
}
function mk_jfData(response) {
  if (!response || typeof response !== "object" || ["0", "0000"].indexOf(String(response.code)) < 0) return null;
  return response.data != null ? response.data : response.resdata;
}
async function mk_jfCall(u, action, version, activity, extra) {
  var payload = Object.assign({}, activity, extra || {});
  var r = await req("POST",
    "https://activity.10010.com/welfare-mall-front/ninePalaceGrid/" + action + "/" + version,
    mk_withCookie(u, mk_jfHeaders()),
    form({ params: JSON.stringify(payload) }));
  if (!r) return {};
  var j = mk_json(r);
  if (!j) { mk_log(u, "积分商城: " + action + " 非JSON响应 HTTP " + r.status); return {}; }
  return j;
}
async function mk_jfPoints(u) {
  var r = await req("POST", "https://activity.10010.com/welfare-mall-front/mobile/show/bj2205/v2/1",
    mk_withCookie(u, mk_jfHeaders()), form({ position: "123", isTermShow: "1" }));
  if (!r) return null;
  var data = mk_jfData(mk_json(r));
  if (data && typeof data === "object") {
    var items = data.data || [];
    for (var i = 0; i < items.length; i++)
      if (items[i].name === "总可用积分") return mk_safeInt(items[i].number, -1);
  }
  return null;
}
async function mk_jfClaim(u, activity) {
  var response = await mk_jfCall(u, "queryTaskInfo", "v2", activity);
  var data = mk_jfData(response);
  if (!data || typeof data !== "object") {
    mk_log(u, "积分商城领取: 查询失败 " + mk_summary(response)); return;
  }
  if (String(data.acState) !== "2") {
    mk_log(u, "积分商城领取: 活动状态 " + data.acState + "，跳过"); return;
  }
  var acted = false, tasks = data.tasks || [];
  for (var i = 0; i < tasks.length; i++) {
    var task = tasks[i], name = task.taskName || "积分领取";
    var stock = ["true", "1"].indexOf(String(task.isStock).toLowerCase()) >= 0;
    if (String(task.isClaimed) === "3" || !stock || !task.taskId) {
      mk_log(u, "积分商城: " + name + " 已领取或无库存"); continue;
    }
    var result = await mk_jfCall(u, "doTaskInfo", "v1", activity, { taskId: task.taskId });
    if (["0", "0000"].indexOf(String(result.code)) >= 0) {
      acted = true;
      mk_log(u, "积分商城: " + name + " 领取成功", true);
    } else {
      mk_log(u, "积分商城: " + name + " 领取失败 " + mk_summary(result));
      if (!result || ["1120", "1129"].indexOf(String(result.code)) >= 0) break;
    }
  }
  if (acted) {
    await sleep(1000);
    var fresh = mk_jfData(await mk_jfCall(u, "queryTaskInfo", "v2", activity)) || {};
    (fresh.tasks || []).forEach(function (t) {
      mk_log(u, "积分商城回查: " + t.taskName + " isClaimed=" + t.isClaimed);
    });
  }
}
async function mk_jfDraw(u, activity, paid) {
  var label = paid ? "积分抽奖" : "九宫格";
  var response = await mk_jfCall(u, "findActivity", "v1", activity);
  var info = mk_jfData(response);
  if (!info || typeof info !== "object") {
    mk_log(u, "积分商城" + label + ": 活动查询失败 " + mk_summary(response)); return;
  }
  if (String(info.acState) !== "2" || String(info.isTarget).toLowerCase() !== "true") {
    mk_log(u, "积分商城" + label + ": 状态 " + info.acState + "，目标资格 " + info.isTarget + "，跳过"); return;
  }
  var consumes = String(info.luckType) === "1";
  if (consumes !== !!paid) { mk_log(u, "积分商城" + label + ": 活动消耗类型已变化，跳过"); return; }
  var countData = mk_jfData(await mk_jfCall(u, "findLotteryCount", "v1", activity));
  if (!countData || typeof countData !== "object") {
    mk_log(u, "积分商城" + label + ": 次数查询失败"); return;
  }
  var count = Math.max(0, mk_safeInt(countData.drawCount, 0));
  var cfg = (typeof CFG !== "undefined" && CFG) || {};
  var limit = paid ? Math.max(0, mk_safeInt(cfg.jfPointMax != null ? cfg.jfPointMax : 3, 3)) : 3;
  var todo = Math.min(count, limit);
  var cost = paid ? mk_safeInt(info.consumptionIntegral, 10) : 0;
  if (paid) {
    var points = await mk_jfPoints(u);
    if (points == null || points < 0 || cost <= 0) {
      mk_log(u, "积分商城: 积分余额或消耗查询失败，跳过积分抽奖"); return;
    }
    var reserve = Math.max(0, mk_safeInt(cfg.jfPointKeep, 0));
    todo = Math.min(todo, Math.max(0, Math.floor((points - reserve) / cost)));
    mk_log(u, "积分商城: 可用积分 " + points + "，单次消耗 " + cost + "，本轮最多 " + todo + " 次");
  } else mk_log(u, "积分商城九宫格: 剩余 " + count + " 次，本轮最多 " + todo + " 次");
  var imei = mk_cookieVal(u, "devicedId") || mk_cookieVal(u, "d_deviceCode") ||
    u.unicomTokenId || mk_randStr(32);
  for (var index = 0; index < todo; index++) {
    var seq = mk_uuid().replace(/-/g, "");
    var params = { reqSeq: seq, imei: imei };
    var result = await mk_jfCall(u, "luckyDraw", "v1", activity, params);
    var code = String(result.code == null ? "" : result.code);
    if (code === "0" || code === "0000") {
      var prize = "", pollOk = true;
      for (var poll = 0; poll < 4; poll++) {
        var polled = await mk_jfCall(u, "findWinInfo", "v1", activity, params);
        if (String(polled.code) === "1123") break;
        var winner = mk_jfData(polled);
        if (!winner || typeof winner !== "object") {
          pollOk = false;
          mk_log(u, "积分商城" + label + ": 结果查询未确认 [" + (polled.code || "") + "] " +
            mk_summary(polled) + "，reqSeq=" + seq);
          break;
        }
        if (["true", "1"].indexOf(String(winner.isWin).toLowerCase()) >= 0) {
          prize = winner.prizeName || "未知奖品"; break;
        }
        if (["false", "0"].indexOf(String(winner.isWin).toLowerCase()) < 0) {
          pollOk = false;
          mk_log(u, "积分商城" + label + ": 结果缺少中奖状态，reqSeq=" + seq);
          break;
        }
        if (poll < 3) await sleep(1000);
      }
      mk_log(u, "积分商城" + label + ": 第" + (index + 1) + "次 " +
        (prize || (pollOk ? "未中奖" : "结果待确认")), !!prize);
      if (!pollOk) break;
    } else if (code === "1123") {
      mk_log(u, "积分商城" + label + ": 未中奖");
    } else {
      mk_log(u, "积分商城" + label + ": 停止 [" + code + "] " + mk_summary(result) + "，reqSeq=" + seq);
      break;
    }
    if (index + 1 < todo) {
      var fresh = mk_jfData(await mk_jfCall(u, "findLotteryCount", "v1", activity));
      if (!fresh || typeof fresh !== "object" || mk_safeInt(fresh.drawCount, 0) <= 0) break;
      await sleep(paid ? 10000 + Math.random() * 5000 : 5000 + Math.random() * 4000);
    }
  }
}
async function jfmallTask(u) {
  mk_log(u, "==== 联通积分商城 ====");
  var cfg = (typeof CFG !== "undefined" && CFG) || {};
  var config = cfg.jfmall_config || {};
  var activities = [
    ["run_claim", cfg.jfClaimAcId || "AC20261026163502", cfg.jfClaimFrom || "ZXGS97000020397"],
    ["run_draw", cfg.nineGridAcId || "AC20260920094443", cfg.nineGridFrom || "ZXGS97000020362"],
    ["run_points", cfg.jfPointAcId || "AC20261111142835", cfg.jfPointFrom || "ZXGS97000020414"]
  ];
  for (var i = 0; i < activities.length; i++) {
    var sw = activities[i][0];
    if (config[sw] === false) continue;
    var activity = { acId: activities[i][1], from: activities[i][2] };
    try {
      if (sw === "run_claim") await mk_jfClaim(u, activity);
      else await mk_jfDraw(u, activity, sw === "run_points");
    } catch (e) { mk_log(u, "积分商城异常: " + (e && e.name || e)); }
  }
}

// ===== part-cloud.js =====
// part-cloud.js — 联通云盘(ltyp/成长/电影/海岛/家乡/重复清理) + 王卡(kcard) + 客户日(customer_day)
// 移植自 1.py 行 2011-3271。依赖主文件接口:
//   log(msg), sleep(ms), req(method,url,headers,body)->Promise<{status,headers,body,text,json}>,
//   form(obj), qs(obj), md5(str), sha256hex(str), hmacSha256hex(key,msg),
//   aesEcbEncrypt/aesCbcEncrypt/aesCbcDecrypt, rsaEncrypt(pubKeyPem,text), CFG, maskPhone(p), b64encode(str)
// 约定(主文件需与此一致): aesCbcEncrypt(key,iv,plainText)->base64; aesCbcDecrypt(key,iv,base64)->plainText
//   req 的 body 传字符串(JSON 已 stringify / form() 结果 / multipart 原始串); json 为解析后的对象或 null;
//   req 不自动跟随重定向(需读 Location 头取 ticket); u.token=ecs_token, u.cookies=Cookie 串(可空)
// 无法实现: 个人成长季会话密钥交换(RSA-OAEP-SHA256 + AES-GCM)不在接口内 -> 跳过邀请绑定与抽奖签名,其余照常;
//   代理故障转移(failover_proxy)无对应接口 -> 仅重试。

var CLOUD_MARKET_H5_UA = "Mozilla/5.0 (Linux; Android 10; MI 8 Build/QKQ1.190828.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36; unicom{version:android@11.0802,desmobile:0};devicetype{deviceBrand:Xiaomi,deviceModel:MI 8}";
var CLOUD_ONLINE_UA = "ChinaUnicom4.x/13.1 (com.chinaunicom.mobilebusiness; build:14; iOS 16.6.0) Alamofire/4.7.3 unicom{version:iphone_c@13.0100}";
var HOMETOWN_MOBILE_KEY = "CBWGjFHjZdhTf7h8";
var HOMETOWN_AES_IV = "wNSOYIB1k1DjY5lA";
var HOMETOWN_LOTTERY_SECRET = "s8Hf3LqP9xN2vM5bR7tY1wZ4cA6eG0K";
var HOMETOWN_OPEN_ACTIVITY_ID = "MjU=";
var HOMETOWN_LOTTERY_ACTIVITY_ID = "Mzg=";
var ISLAND_ACTIVITY_ID = "NDA=";
// 内置 1x1 白点 JPEG(服务端不校验图片内容/大小)
var HOMETOWN_JPEG_B64 =
  "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAP//////////////////////////////////////" +
  "////////////////////////////////////////////////////wgALCAABAAEBAREA/8QA" +
  "FBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxD/2Q==";

function cloudSafeInt(v, d) {
  var n = parseInt(String(v == null ? "" : v).trim(), 10);
  return isNaN(n) ? (d || 0) : n;
}
function cloudSummary(data) {
  if (!data || typeof data !== "object") return String(data);
  var meta = data.meta && typeof data.meta === "object" ? data.meta : null;
  var src = meta || data;
  var msg = src.message || src.msg || src.dsc || src.desc || src.resultMsg || src.rsp_desc;
  if (msg) return String(msg);
  return "接口返回异常";
}
function cloudCfg(key, dflt) {
  try { if (typeof CFG !== "undefined" && CFG && CFG[key] !== undefined && CFG[key] !== null && CFG[key] !== "") return CFG[key]; } catch (e) {}
  return dflt;
}
function cloudRandInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function cloudHeader(headers, name) {
  if (!headers) return "";
  if (headers[name]) return headers[name];
  var lower = name.toLowerCase();
  for (var k in headers) if (String(k).toLowerCase() === lower) return headers[k];
  return "";
}
// u.cookies 是对象（主文件维护），发请求前序列化；兼容字符串
function cloudCookieStr(u, extra) {
  var jar = {}, k;
  var c = u && u.cookies;
  if (c && typeof c === "object") for (k in c) if (c[k] != null && c[k] !== "") jar[k] = c[k];
  else if (typeof c === "string" && c) c.split(";").forEach(function (pair) {
    var i = pair.indexOf("="); if (i > 0) jar[pair.slice(0, i).trim()] = pair.slice(i + 1).trim();
  });
  if (extra) for (k in extra) if (extra[k] != null && extra[k] !== "") jar[k] = extra[k];
  return Object.keys(jar).map(function (k) { return k + "=" + jar[k]; }).join("; ");
}
function cloudAbsorbSetCookie(jar, headers) {
  var sc = cloudHeader(headers, "set-cookie");
  if (!sc) return;
  (Array.isArray(sc) ? sc : [sc]).forEach(function (line) {
    String(line).split(/,(?=\s*[A-Za-z0-9_\-]+=)/).forEach(function (one) {
      var first = one.split(";")[0], i = first.indexOf("=");
      if (i > 0) {
        var name = first.slice(0, i).trim(), value = first.slice(i + 1).trim();
        if (value) jar[name] = value; else delete jar[name];
      }
    });
  });
}
function cloudNotify(u, msg) {
  u.log(msg);
  try { if (Array.isArray(u.notifyLogs)) u.notifyLogs.push(msg); } catch (e) {}
}
function cloudB64ToBinary(b64) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = "", buf = 0, bits = 0;
  for (var i = 0; i < b64.length; i++) {
    var c = b64.charAt(i);
    if (c === "=") break;
    var v = chars.indexOf(c);
    if (v < 0) continue;
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out += String.fromCharCode((buf >> bits) & 0xff); }
  }
  return out;
}
function cloudUuid(u) {
  if (u.uuid) return u.uuid;
  var s = "";
  for (var i = 0; i < 32; i++) s += "0123456789abcdef".charAt(Math.floor(Math.random() * 16));
  u.uuid = s;
  return s;
}
function cloudDateStr(d) {
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

// openPlatLineNew(源行4437,成长/电影取 ticket 用): 不跟随重定向,从 Location 取 ticket
async function cloudOpenPlatLineNew(u, toUrl) {
  var url = "https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?to_url=" + encodeURIComponent(toUrl);
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var headers = { "User-Agent": CORE_UA };
      var cookieStr = cloudCookieStr(u);
      if (cookieStr) headers["Cookie"] = cookieStr;
      var res = await req("GET", url, headers, null);
      var loc = cloudHeader(res.headers, "Location");
      if (loc) {
        var m = /[?&]ticket=([^&]*)/.exec(loc);
        var t = /[?&]type=([^&]*)/.exec(loc);
        if (m && m[1]) return { ticket: decodeURIComponent(m[1]), type: t ? decodeURIComponent(t[1]) : "", loc: loc };
        u.log("openPlatLineNew: 重定向URL中无ticket");
      } else {
        u.log("openPlatLineNew: 状态码" + res.status + " (期望302)");
      }
      return null;
    } catch (e) {
      u.log("openPlatLineNew 第" + attempt + "次重试 - 异常: " + e);
      if (attempt === 3) return null;
      await sleep(2000);
    }
  }
  return null;
}

// hometown_sign_payload: 排序 k=v 拼接 + &secret=, HMAC-SHA256(secret, raw)
function cloudSignPayload(payload, secret) {
  secret = secret || cloudCfg("hometownSecret", HOMETOWN_LOTTERY_SECRET);
  var parts = [];
  Object.keys(payload).sort().forEach(function (k) {
    if (k === "sign") return;
    var v = payload[k];
    if (v === null || v === undefined) return;
    var trimmed = String(v).trim();
    if (trimmed === "") return;
    parts.push(k + "=" + trimmed);
  });
  var raw = parts.join("&") + "&secret=" + secret;
  return hmacSha256hex(secret, raw);
}
function cloudAesEncrypt(text, key, iv) {
  return aesCbcEncrypt(key, iv || HOMETOWN_AES_IV, String(text));
}

// ================= 云盘基础 =================
var CLOUD_URLS = {
  getTicketByNative: "https://m.client.10010.com/edop_ng/getTicketByNative",
  ltypDispatcher: "https://panservice.mail.wo.cn/wohome/dispatcher",
  wohomeDispatcher: "https://s.pan.wo.cn/wohome/dispatcher",
  getScanState: "https://s.pan.wo.cn/wohome/intelligentClean/getScanStateAndResult",
  getCleanData: "https://s.pan.wo.cn/wohome/intelligentClean/getCleanData",
  batchClean: "https://s.pan.wo.cn/wohome/intelligentClean/batchClean"
};

async function cloudGetTicket(u) {
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var url = CLOUD_URLS.getTicketByNative + "?appId=edop_unicom_d67b3e30&token=" + encodeURIComponent(u.ecs_token || (u.cookies && u.cookies.ecs_token) || "");
      var res = await req("GET", url, {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@12.0301}",
        "Connection": "Keep-Alive", "Accept-Encoding": "gzip"
      }, null);
      var j = res.json || {};
      if (j.ticket) return j.ticket;
      if (String(j.code) === "9999") u.log("getTicketByNative_cloud 票据失效或被拦截: " + JSON.stringify(j));
    } catch (e) {
      u.log("getTicketByNative_cloud 第" + attempt + "次重试 - 异常: " + e);
      await sleep(2000);
    }
  }
  return null;
}

async function cloudDispatcherLogin(u, ticket) {
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var ts = String(Date.now());
      var rnd = String(cloudRandInt(123456, 199999));
      var sign = md5("HandheldHallAutoLoginV2" + ts + rnd + "wohome");
      var payload = {
        header: { key: "HandheldHallAutoLoginV2", resTime: ts, reqSeq: rnd, channel: "wohome", version: "", sign: sign },
        body: { clientId: "1001000003", ticket: ticket }
      };
      var res = await req("POST", CLOUD_URLS.ltypDispatcher, {
        "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 12; leijun Pro Build/SKQ1.22013.001);unicom{version:android@11.0702}",
        "Content-Type": "application/json"
      }, JSON.stringify(payload));
      var token = res.json && res.json.RSP && res.json.RSP.DATA && res.json.RSP.DATA.token;
      if (token) return token;
    } catch (e) {
      u.log("get_ltypDispatcher_cloud 第" + attempt + "次重试 - 异常: " + e);
      await sleep(2000);
    }
  }
  return null;
}

function cloudUploadName() {
  var n = String(cloudCfg("cloudUploadFilename", "8648")).trim();
  return n || "8648";
}
function cloudEncryptData(text, token) {
  var key = String(token).padEnd(16, " ").slice(0, 16);
  return aesCbcEncrypt(key, "wNSOYIB1k1DjY5lA", String(text));
}

async function cloudWohomeDispatcher(u, state, key, param) {
  if (!state.userToken) return {};
  var ts = String(Date.now());
  var seq = String(cloudRandInt(10000, 99999));
  var payload = {
    header: {
      key: key, resTime: ts, reqSeq: seq, channel: "wohome", version: "",
      sign: md5(key + ts + seq + "wohome").toUpperCase()
    },
    body: { param: cloudEncryptData(JSON.stringify(param), state.userToken) }
  };
  var headers = {
    "X-YP-Device-Id": "kQ+77Ax9QjhBHAFAAVbCoTTly6IDtegY",
    "accesstoken": state.userToken, "appversion": "5.5.0",
    "bundleid": "com.chinaunicom.bol.cloudapp", "platfomr": "1",
    "width": "900", "height": "1600", "appchannel": "yyb",
    "app-type": "liantongyunpanapp", "User-Agent": "LianTongYunPan/5.5.0 (Android 9)",
    "network-type": "mobile", "oaid": "00000000",
    "Access-Token": state.userToken, "App-Version": "yp-app/5.5.0",
    "platform": "1", "sys-version": "Android/9", "Sys-Version": "Android/9",
    "Client-Id": "1001000035", "Content-Type": "application/json; charset=utf-8"
  };
  try {
    var res = await req("POST", CLOUD_URLS.wohomeDispatcher, headers, JSON.stringify(payload));
    return res.json || {};
  } catch (e) {
    u.log("云盘任务: [" + key + "] 请求失败: " + e);
    return {};
  }
}

async function cloudQueryAllFiles(u, state, spaceType, parentId, pageNum, pageSize) {
  if (!state.userToken) return {};
  var res = await cloudWohomeDispatcher(u, state, "QueryAllFiles", {
    clientId: "1001000035", spaceType: String(spaceType), sortRule: "0",
    parentDirectoryId: String(parentId), pageNum: String(pageNum), pageSize: pageSize
  });
  var rsp = res.RSP || {};
  if (String(rsp.RSP_CODE) !== "0000" || !rsp.DATA) return {};
  try {
    var key = state.userToken.padEnd(16, " ").slice(0, 16);
    var plain = aesCbcDecrypt(key, "wNSOYIB1k1DjY5lA", rsp.DATA);
    return JSON.parse(plain);
  } catch (e) {
    u.log("云盘任务: 查询根目录文件失败: " + e);
    return {};
  }
}

async function cloudListUploadNamed(u, state) {
  var name = cloudUploadName().trim();
  if (!name) return [];
  var esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  var pattern = new RegExp("^" + esc + "(?:\\(\\d+\\))?(?:\\.[^.]+)?$");
  var matched = [], seen = {};
  for (var page = 0; page < 4; page++) {
    var data = await cloudQueryAllFiles(u, state, "0", "0", page, 500);
    var files = data.files || [];
    if (!files.length) break;
    files.forEach(function (item) {
      var id = item.id, fn = String(item.name || "").trim();
      if (id && !seen[id] && pattern.test(fn)) { seen[id] = 1; matched.push(item); }
    });
    if (files.length < 500) break;
  }
  return matched;
}

async function cloudDeleteRootFiles(u, state, items, spaceType) {
  var targets = [];
  (items || []).forEach(function (item) {
    var id = String(item.id || "").trim();
    if (id) targets.push({ id: id, isDir: String(item.type == null ? "1" : item.type) === "0" });
  });
  var deleted = 0;
  for (var off = 0; off < targets.length; off += 100) {
    var batch = targets.slice(off, off + 100);
    var dirList = batch.filter(function (t) { return t.isDir; }).map(function (t) { return t.id; });
    var fileList = batch.filter(function (t) { return !t.isDir; }).map(function (t) { return t.id; });
    if (!dirList.length && !fileList.length) continue;
    var res = await cloudWohomeDispatcher(u, state, "DeleteFile", {
      spaceType: String(spaceType || "0"), vipLevel: "0",
      dirList: dirList, fileList: fileList, clientId: "1001000035"
    });
    var rsp = res.RSP || {};
    var idx = Math.floor(off / 100) + 1;
    if (String(rsp.RSP_CODE) === "0000") {
      deleted += batch.length;
      u.log("云盘任务: 第" + idx + "批根目录删除成功，共" + batch.length + "个文件");
    } else {
      u.log("云盘任务: 第" + idx + "批根目录删除失败: " + (rsp.RSP_DESC || JSON.stringify(res)));
    }
    await sleep(1000);
  }
  return deleted;
}

async function cloudCleanDuplicates(u, state) {
  var token = state.userToken;
  if (!token) return;
  u.log("云盘任务: 开始清理云盘重复文件");
  var headers = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) LianTongYunPan/5.1.0 (iPhone; iOS 16.6)",
    "Accept": "application/json, text/plain, */*", "Content-Type": "application/json",
    "Accept-Encoding": "br;q=1.0, gzip;q=0.9, deflate;q=0.8",
    "Access-Token": token, "X-YP-Access-Token": token,
    "Client-Id": "1001000035", "X-YP-Client-Id": "1001000035",
    "App-Version": "yp-app/5.1.0", "app-type": "liantongyunpanapp", "Sys-Version": "iOS/16.6"
  };
  var uploaded = state.uploadedFileCount || 0;
  var retryCount = uploaded > 0 ? 6 : 1;
  var taskId = "", fileIds = [];
  for (var attempt = 1; attempt <= retryCount; attempt++) {
    var res;
    try {
      var r = await req("POST", CLOUD_URLS.getScanState, headers,
        JSON.stringify({ pathLevelList: [{ levelType: "space", levelName: "个人云", busId: "0" }] }));
      res = r.json || {};
    } catch (e) { u.log("云盘任务: 获取扫描状态失败: " + e); return; }
    if (!res.meta || res.meta.code !== "200") { u.log("云盘任务: 获取扫描状态失败"); return; }
    taskId = "";
    var subs = (res.result && res.result.subTaskList) || [];
    for (var i = 0; i < subs.length; i++) if (subs[i].taskId) { taskId = subs[i].taskId; break; }
    if (taskId) {
      fileIds = [];
      var page = 1, maxPage = 1;
      while (page <= maxPage) {
        var pageRes;
        try {
          var pr = await req("POST", CLOUD_URLS.getCleanData, headers,
            JSON.stringify({ pageNum: page, taskId: taskId, type: 3, pageSize: 50 }));
          pageRes = pr.json || {};
        } catch (e) { u.log("云盘任务: 获取第" + page + "页清理数据失败: " + e); return; }
        if (!pageRes.meta || pageRes.meta.code !== "200") break;
        maxPage = (pageRes.result && pageRes.result.maxPageNum) || 1;
        ((pageRes.result && pageRes.result.fileGroupList) || []).forEach(function (group) {
          (group.fileList || []).forEach(function (fi, idx) {
            if (idx <= 0 || !fi.fileId) return;
            fileIds.push({ fileId: fi.fileId, spaceType: fi.spaceType || "0" });
          });
        });
        page++;
      }
    }
    if (fileIds.length) {
      u.log("云盘任务: 第" + attempt + "次重复扫描完成，共" + fileIds.length + "个重复文件");
      break;
    }
    if (attempt < retryCount) {
      var wait = Math.min(5 + (attempt - 1) * 2, 12);
      u.log("云盘任务: 第" + attempt + "次重复扫描未发现可清理文件，" + wait + "秒后重试");
      await sleep(wait * 1000);
    }
  }
  async function namedCleanup(prefix) {
    var named = uploaded > 0 ? await cloudListUploadNamed(u, state) : [];
    if (!named.length) return false;
    var preview = named.slice(0, 6).map(function (x) { return x.name || ""; }).join("、");
    u.log("云盘任务: " + prefix + "根目录检测到" + named.length + "个[" + cloudUploadName() + "]系列文件: " + preview + (named.length > 6 ? "..." : ""));
    var deleted = await cloudDeleteRootFiles(u, state, named);
    if (deleted) u.log("云盘任务: 已通过官方删除接口" + (prefix.indexOf("后") >= 0 ? "补充" : "") + "清理" + deleted + "个[" + cloudUploadName() + "]系列文件");
    else if (prefix.indexOf("后") < 0) u.log("云盘任务: [" + cloudUploadName() + "]系列文件删除失败");
    return true;
  }
  if (!fileIds.length) {
    var had = await namedCleanup("智能清理未识别到重复项，但");
    state.uploadedFileCount = 0;
    if (!had) u.log("云盘任务: 无重复文件");
    return;
  }
  for (var off = 0; off < fileIds.length; off += 100) {
    var batch = fileIds.slice(off, off + 100);
    var idx = Math.floor(off / 100) + 1;
    try {
      var br = await req("POST", CLOUD_URLS.batchClean, headers,
        JSON.stringify({ fileList: batch, taskType: 3, taskId: taskId }));
      var code = br.json && br.json.meta && br.json.meta.code;
      u.log("云盘任务: 第" + idx + "批清理: " + (code === "200" ? "成功" : "失败"));
    } catch (e) { u.log("云盘任务: 第" + idx + "批清理失败: " + e); }
    await sleep(2000);
  }
  await namedCleanup("智能清理后");
  state.uploadedFileCount = 0;
  u.log("云盘任务: 云盘重复文件清理完成");
}

// ================= 个人成长季 =================
function growthHeaders(g) {
  var stamp = String(Date.now());
  var h = {
    "User-Agent": CLOUD_MARKET_H5_UA,
    "Accept": "application/json, text/plain, */*", "Content-Type": "application/json",
    "clientId": "1001000035", "X-YP-Client-Id": "1001000035",
    "Access-Token": g.token, "X-YP-Access-Token": g.token, "token": g.token,
    "X-SH-Access-Token": "", "source-type": "woapi", "X-YP-GRAY-FLAG": "undefined",
    "requestTime": stamp, "X-Timestamp": stamp,
    "Origin": "https://panservice.mail.wo.cn",
    "Referer": "https://panservice.mail.wo.cn/h5/activitymobile/aligrowth/receive?activityId=NDI%3D&touchpoint=300300010032"
  };
  if (g.sessionId) h["X-Session-Id"] = g.sessionId;
  return h;
}
async function growthRequest(u, g, path, payload, method) {
  var body = Object.assign({}, payload || {});
  var url = "https://panservice.mail.wo.cn" + path;
  if ((method || "post") === "get") {
    var q = qs(body);
    var r = await req("GET", url + (q ? "?" + q : ""), growthHeaders(g), null);
    return r.json || {};
  }
  var r2 = await req("POST", url, growthHeaders(g), JSON.stringify(body));
  return r2.json || {};
}
async function growthLogin(u, g) {
  var entry = await cloudOpenPlatLineNew(u, "https://contact.bol.wo.cn/market");
  if (!entry || !entry.ticket) return false;
  var stamp = Date.now(), seq = cloudRandInt(100000, 189999);
  var payload = {
    header: {
      key: "HandheldHallAutoLogin", resTime: stamp, reqSeq: seq, channel: "100002", version: "",
      sign: md5("HandheldHallAutoLogin" + stamp + seq + "100002")
    },
    body: { clientId: "1001000035", ticket: entry.ticket }
  };
  var res = await req("POST", "https://panservice.mail.wo.cn/wohome/dispatcher", {
    "User-Agent": CLOUD_MARKET_H5_UA, "client-id": "1001001000", "x-yp-client-id": "1001001000",
    "Origin": "https://panservice.mail.wo.cn", "Content-Type": "application/json"
  }, JSON.stringify(payload));
  var result = res.json || {};
  g.token = (result.RSP && result.RSP.DATA && result.RSP.DATA.token) || "";
  if (!g.token) { u.log("个人成长季: 云盘登录失败 " + cloudSummary(result)); return false; }
  // 源: /api-user/v2/key/public 取 RSA 公钥 -> OAEP-SHA256 加密随机 AES 密钥 -> /key/exchange
  //     -> AES-GCM 解会话密钥。接口无 OAEP/GCM,跳过;无 sessionKey 时签名请求(邀请/抽奖)一并跳过。
  g.sessionId = ""; g.sessionKey = "";
  u.log("个人成长季: 会话密钥交换(RSA-OAEP/AES-GCM)接口不支持，跳过邀请绑定与抽奖");
  return true;
}
async function growthAiTask(u, g, name, modelId, tag, count, doneBefore) {
  var payload = {
    input: "帮我整理学习笔记", platform: 2, modelId: modelId, tag: tag,
    conversationId: "", knowledgeId: "", referFileInfo: [], questionType: ""
  };
  var page;
  if (modelId === 2) {
    payload.input = "帮我总结一下知识库里的内容";
    page = "knowledgeChat?activityId=NDI%3D&touchpoint=300300010032&fromActivity=true";
  } else if (tag) {
    payload.input = tag === 4 ? "总结这篇文章的内容" : "按照简洁风格润色下这篇文档";
    page = "intelligentAgent/AgentChat?type=" + tag + "&activityId=NDI%3D&touchpoint=300300010032&fromActivity=true";
  } else page = "workFlow?needBackBtn=true";
  var headers = growthHeaders(g);
  headers["Accept"] = "text/event-stream";
  headers["X-YP-App-Version"] = "6.0.0";
  headers["Referer"] = "https://panservice.mail.wo.cn/h5/wocloud_ai_1/" + page + "&token=" + g.token;
  for (var index = 0; index < count; index++) {
    var res;
    try {
      res = await req("POST", "https://panservice.mail.wo.cn/wohome/ai/assistant/query", headers, JSON.stringify(payload));
    } catch (e) { u.log("个人成长季: " + name + " 无响应，停止此项"); break; }
    if (!res) { u.log("个人成长季: " + name + " 无响应，停止此项"); break; }
    if (res.status !== 200) { u.log("个人成长季: " + name + " HTTP " + res.status + "，停止此项"); break; }
    var error = "", errorCode = "";
    String(res.text || res.body || "").split("\n").forEach(function (line) {
      if (!line || error) return;
      var text = line.replace(/^data:/, "").trim();
      if (!text || text === "[DONE]") return;
      var item;
      try { item = JSON.parse(text); } catch (e) { return; }
      if (item && typeof item === "object") {
        var meta = item.meta || {};
        var code = String(meta.code != null ? meta.code : (item.code != null ? item.code : ""));
        if (code && ["0", "0000", "200", "000000"].indexOf(code) < 0) {
          errorCode = code;
          error = String(meta.message || item.message || code);
        }
      }
    });
    u.log("个人成长季: " + name + " " + (index + 1) + "/" + count + " " + (error ? "返回 " + error : "已提交，稍后回查进度"));
    if (error) {
      if (modelId !== 2 || errorCode !== "0101005") break;
      var progress = await growthRequest(u, g, "/activity/aliai/growth/task/progress", { activityId: "NDI=" });
      var tasks = (progress.result && progress.result.tasks) || [];
      if (String(progress.meta && progress.meta.code) !== "200" || tasks.length <= 3) {
        u.log("个人成长季: 知识库进度回查失败，停止此项"); break;
      }
      var done = cloudSafeInt(tasks[3].doneCount), limit = cloudSafeInt(tasks[3].dailyLimit);
      u.log("个人成长季: 知识库未生成回答，活动进度 " + done + "/" + limit);
      if (done <= doneBefore || done >= limit) break;
      doneBefore = done;
    }
    if (index + 1 < count) await sleep(2000);
  }
}
async function growthTask(u) {
  u.log("==== 云盘个人成长季 ====");
  var activityId = "NDI=";
  var activityCode = "ACT2026110214163743097c3ee33f4a1698197985eca90ad6";
  var g = { token: "", sessionId: "", sessionKey: "" };
  try {
    if (!(await growthLogin(u, g))) return;
    var status = await growthRequest(u, g, "/activity/activity-status", { activityId: activityId }, "get");
    if (String(status.meta && status.meta.code) !== "200") {
      u.log("个人成长季: 活动状态查询失败 " + cloudSummary(status)); return;
    }
    if (status.result && status.result.activityStatus === 2) { u.log("个人成长季: 活动已结束"); return; }
    var opened = await growthRequest(u, g, "/activity/checkActivityStatus", { activityId: activityId }, "get");
    if (!opened.result || opened.result.state !== 1) {
      var activated = await growthRequest(u, g, "/activity/task/activate",
        { activityId: activityId, activityCode: activityCode });
      if (String(activated.meta && activated.meta.code) !== "200") {
        u.log("个人成长季: 开启失败 " + cloudSummary(activated)); return;
      }
    }
    var inviter = String(cloudCfg("aligrowthInviter", "")).trim();
    if (inviter) u.log("个人成长季: 邀请绑定需会话签名，跳过");
    var progress = await growthRequest(u, g, "/activity/aliai/growth/task/progress", { activityId: activityId });
    var tasks = (progress.result && progress.result.tasks) || [];
    if (String(progress.meta && progress.meta.code) !== "200" || !tasks.length) {
      u.log("个人成长季: 任务进度获取失败，停止任务 " + cloudSummary(progress)); return;
    }
    var operations = [["AI对话", 0, 0], ["文档总结", 0, 4], ["文档润色", 0, 5], ["知识库提问", 2, 0]];
    for (var i = 0; i < operations.length && i < tasks.length; i++) {
      var done = cloudSafeInt(tasks[i].doneCount), limit = cloudSafeInt(tasks[i].dailyLimit);
      u.log("个人成长季: " + operations[i][0] + " " + done + "/" + limit);
      if (limit > done) await growthAiTask(u, g, operations[i][0], operations[i][1], operations[i][2], Math.min(limit - done, 5), done);
    }
    var fresh = await growthRequest(u, g, "/activity/aliai/growth/task/progress", { activityId: activityId });
    ((fresh.result && fresh.result.tasks) || []).forEach(function (task, idx) {
      if (idx < operations.length)
        u.log("个人成长季回查: " + operations[idx][0] + " " + (task.doneCount || 0) + "/" + (task.dailyLimit || 0));
    });
    var counts = await growthRequest(u, g, "/activity/lottery/lottery-times", { activityId: activityId }, "get");
    var count = Math.max(0, cloudSafeInt(counts.result));
    u.log("个人成长季: 剩余抽奖次数 " + count);
    if (count > 0) u.log("个人成长季: 抽奖需会话签名(sessionKey)，跳过");
  } catch (e) {
    u.log("个人成长季异常: " + (e && e.name ? e.name : e));
  }
}

// ================= 海岛逐浪 =================
function islandHeaders(token) {
  return {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) LianTongYunPan/6.0.0 (iPhone; iOS 16.6)",
    "Accept": "application/json, text/plain, */*", "Content-Type": "application/json",
    "X-YP-GRAY-FLAG": "undefined", "requestTime": String(Date.now()),
    "clientId": "1001000165", "X-YP-Client-Id": "1001000165",
    "Access-Token": token, "X-YP-Access-Token": token, "token": token,
    "X-SH-Access-Token": "", "source-type": "woapi",
    "Origin": "https://panservice.mail.wo.cn",
    "Referer": "https://panservice.mail.wo.cn/h5/activitymobile/cmf2026/home?activityId=NDA%3D&touchpoint=300300010005&token=" + token
  };
}
async function islandRequest(u, token, path, payload, key, method) {
  var headers = islandHeaders(token);
  var body = Object.assign({}, payload || {});
  if (key) {
    var r = await req("POST", "https://panservice.mail.wo.cn/activity/getTimestamp", headers, JSON.stringify({ key: key }));
    var stamp = (r.json && r.json.result) || {};
    if (!stamp.nonce || stamp.timestamp == null) {
      u.log("海岛逐浪: 获取签名时间戳失败");
      return {};
    }
    body.activityId = ISLAND_ACTIVITY_ID;
    body.nonce = stamp.nonce;
    body.timestamp = stamp.timestamp;
    body.sign = cloudSignPayload(body);
  }
  var url = "https://panservice.mail.wo.cn" + path;
  if (method === "get") {
    var q = qs(body);
    var gr = await req("GET", url + (q ? "?" + q : ""), headers, null);
    return gr.json || {};
  }
  var pr = await req("POST", url, headers, JSON.stringify(body));
  return pr.json || {};
}
async function islandAiVideo(u, token) {
  var result = await islandRequest(u, token, "/api-user/api/user/ticket");
  var ticket = result.result && result.result.ticket;
  if (!ticket) { u.log("海岛逐浪: AI入戏未获取到登录凭据"); return; }
  var base = "https://mgcact.api.mgtv.com";
  var headers = {
    "User-Agent": islandHeaders(token)["User-Agent"],
    "Accept": "application/json, text/plain, */*", "Content-Type": "application/json",
    "Origin": "https://pop.mgtv.com", "Referer": "https://pop.mgtv.com/",
    "sec-fetch-site": "same-site", "sec-fetch-dest": "empty", "sec-fetch-mode": "cors",
    "accept-language": "zh-CN,zh-Hans;q=0.9"
  };
  var loginR = await req("GET", base + "/api/cu/login?ticket=" + encodeURIComponent(ticket) + "&t=" + Date.now(), headers, null);
  var login = loginR.json || {};
  var mgtvTicket = login.data && login.data.ticket;
  if (!mgtvTicket) { u.log("海岛逐浪: AI入戏登录失败 " + cloudSummary(login)); return; }
  await req("GET", base + "/api/cu/popup/check?ticket=" + encodeURIComponent(mgtvTicket) + "&t=" + Date.now(), headers, null);
  async function submit() {
    var r = await req("POST", base + "/api/cu/video/template/submit", headers, JSON.stringify({
      ticket: mgtvTicket, t: Date.now(),
      templateId: "2097593536866250752", index: 0,
      imgUrl: "pKPC6_6Z2fplLfkZ/vMTfjpZKo/VOKdkYe5CIZtnnkh1R1BrpUdK+X6YenhkNURCorNuZf"
    }));
    return r.json || {};
  }
  result = await submit();
  if (!(result.data && result.data.taskId) && String(result.msg || "").indexOf("权益扣减失败") >= 0) {
    var grantR = await req("GET", base + "/api/cu/offlineSubscribe?ticket=" + encodeURIComponent(mgtvTicket) + "&t=" + Date.now(), headers, null);
    var grant = grantR.json || {};
    if (grant.data && grant.data.success === 1) {
      await sleep(10000);
      result = await submit();
    } else {
      u.log("海岛逐浪: AI入戏权益未满足 " + cloudSummary(grant));
      return;
    }
  }
  if (result.data && result.data.taskId) u.log("海岛逐浪: AI入戏制作已提交");
  else u.log("海岛逐浪: AI入戏未完成 " + cloudSummary(result));
}
async function islandTask(u, token) {
  u.log("==== 云盘海岛逐浪应援 ====");
  var activity = { activityId: ISLAND_ACTIVITY_ID };
  try {
    var status = await islandRequest(u, token, "/activity/activity-status", activity, null, "get");
    if (!status.result || status.result.activityStatus !== 1) {
      u.log("海岛逐浪: 活动未开放，跳过"); return;
    }
    var activated = await islandRequest(u, token, "/activity/task/activate", activity);
    if (String(activated.meta && activated.meta.code) !== "200") {
      u.log("海岛逐浪: 激活失败 " + cloudSummary(activated.meta || activated)); return;
    }
    var progress = await islandRequest(u, token, "/activity/user/levelProgress", activity);
    var level = progress.result && progress.result.maxPassLevel;
    if (level == null || cloudSafeInt(level) < 2) {
      var bind = await islandRequest(u, token, "/activity/user/bindInfo", activity, null, "get");
      var poster = bind.result || {};
      if (!poster.fid) {
        var posters = (await islandRequest(u, token, "/activity/poster/list", activity, null, "get")).result || [];
        poster = posters[0] || {};
      }
      if (poster.fid) {
        var moved = await islandRequest(u, token, "/wohome/open/v1/ai/moveFile2Person", {
          activityId: ISLAND_ACTIVITY_ID, fids: [poster.fid], taskType: 10, fileType: 2,
          fileName: poster.fileName || ("披荆斩棘2026-" + (poster.targetName || "哥哥") + ".jpg"),
          directoryId: 0, additionalParams: { aiHeaderSubType: 0 }
        });
        u.log("海岛逐浪: 海报转存 " + cloudSummary(moved.meta || moved));
      }
    }
    var now = new Date();
    var month = now.getFullYear() + "-" + (now.getMonth() + 1 < 10 ? "0" : "") + (now.getMonth() + 1);
    var panel = await islandRequest(u, token, "/activity/islandWaves/task2/checkin/panel", { month: month }, "activity:island:activate");
    if (String(panel.meta && panel.meta.code) === "200") {
      if (panel.result && panel.result.canCheckinToday) {
        var signed = await islandRequest(u, token, "/activity/islandWaves/task2/checkin/submit", null, "activity:island:activate");
        cloudNotify(u, "海岛逐浪: 签到 " + cloudSummary(signed.meta || signed));
      } else u.log("海岛逐浪: 今日已签到");
    }
    try { await islandAiVideo(u, token); }
    catch (e) { u.log("海岛逐浪: AI入戏异常 " + (e && e.name ? e.name : e)); }
    var times = await islandRequest(u, token, "/activity/lottery/lottery-times", activity, null, "get");
    var count = cloudSafeInt(times.result);
    u.log("海岛逐浪: 剩余抽奖次数 " + count);
    for (var i = 0; i < count; i++) {
      var result = await islandRequest(u, token, "/activity/lottery", null, "activity:lottery");
      if (String(result.meta && result.meta.code) !== "200") {
        u.log("海岛逐浪: 抽奖失败 " + cloudSummary(result.meta || result)); break;
      }
      cloudNotify(u, "海岛逐浪: 抽奖获得 " + ((result.result && result.result.prizeName) || "未知奖品"));
      await sleep(1500);
    }
  } catch (e) {
    u.log("海岛逐浪: 请求异常 " + (e && e.name ? e.name : e));
  }
}

// ================= 电影活动 =================
async function movieRequest(u, token, path, payload, key, method) {
  var headers = islandHeaders(token);
  headers["Referer"] = "https://panservice.mail.wo.cn/h5/activitymobile/movieInvitation?activityId=MzQ%3D&touchpoint=300500030001&token=" + token;
  var body = Object.assign({}, payload || {});
  if (key) {
    var r = await req("POST", "https://panservice.mail.wo.cn/activity/getTimestamp", headers, JSON.stringify({ key: key }));
    var stamp = (r.json && r.json.result) || {};
    if (!stamp.nonce || stamp.timestamp == null) {
      u.log("电影活动: 获取签名时间戳失败");
      return {};
    }
    body.activityId = "MzQ=";
    body.nonce = stamp.nonce;
    body.timestamp = stamp.timestamp;
    body.sign = cloudSignPayload(body);
  }
  var url = "https://panservice.mail.wo.cn" + path;
  if (method === "get") {
    var q = qs(body);
    var gr = await req("GET", url + (q ? "?" + q : ""), headers, null);
    return gr.json || {};
  }
  var pr = await req("POST", url, headers, JSON.stringify(body));
  return pr.json || {};
}
async function movieTask(u) {
  u.log("==== 联通请您看电影 ====");
  try {
    var entry = await cloudOpenPlatLineNew(u, "https://contact.bol.wo.cn/market");
    if (!entry || !entry.ticket) return;
    var stamp = Date.now(), seq = cloudRandInt(100000, 189999);
    var body = {
      header: {
        key: "HandheldHallAutoLogin", resTime: stamp, reqSeq: seq, channel: "100002", version: "",
        sign: md5("HandheldHallAutoLogin" + stamp + seq + "100002")
      },
      body: { clientId: "1001000165", ticket: entry.ticket }
    };
    var headers = {
      "User-Agent": CLOUD_ONLINE_UA, "Content-Type": "application/json",
      "client-id": "1001001000", "x-yp-client-id": "1001001000",
      "origin": "https://panservice.mail.wo.cn", "x-requested-with": "com.sinovatech.unicom.ui"
    };
    var response = await req("POST", "https://panservice.mail.wo.cn/wohome/dispatcher", headers, JSON.stringify(body));
    var token = response.json && response.json.RSP && response.json.RSP.DATA && response.json.RSP.DATA.token;
    if (!token) { u.log("电影活动: 云盘登录失败"); return; }
    var status = await movieRequest(u, token, "/activity/movie/claim/status", null, "activity:movie:activate");
    if (String(status.meta && status.meta.code) === "200" && status.result === true) {
      u.log("电影活动: 会员卡已领取");
    } else {
      var claimed = await movieRequest(u, token, "/activity/movie/claim", null, "activity:movie:activate");
      u.log("电影活动: 领取会员卡 " + (String(claimed.meta && claimed.meta.code) === "200" ? "成功" : cloudSummary(claimed)));
    }
    await sleep(1000);
    var result = await movieRequest(u, token, "/wohome/open/v1/queryCardContent", { pageNo: 1, pageSize: 3 });
    var videos = (result.result && result.result.data && result.result.data.videos) || [];
    for (var i = 0; i < videos.length; i++) {
      var video = videos[i];
      await movieRequest(u, token, "/wohome/open/v1/judgeFileTransferStatus",
        { fileUniqueValue: video.fileUniqueValue || "" });
      var mvBody = {};
      ["icron", "fileSize", "fileUniqueValue", "fileDetailLink", "subtitle", "title"].forEach(function (k) {
        mvBody[k] = video[k] == null ? "" : video[k];
      });
      mvBody.clientId = "1001000221";
      mvBody.activityId = "MzQ=";
      mvBody.fileName = video.title || "影视内容";
      var moved = await movieRequest(u, token, "/wohome/open/v1/woFileTransfer", mvBody);
      var message = String(moved.meta && moved.meta.code) === "200" ? "成功" : cloudSummary(moved);
      u.log("电影活动: 转存 " + String(video.title || "").slice(0, 30) + " " + message);
      await sleep(2000);
    }
    if (videos.length) await sleep(5000);
    var counts = await movieRequest(u, token, "/activity/lottery/lottery-times", { activityId: "MzQ=" }, null, "get");
    var count = cloudSafeInt(counts.result, 0);
    u.log("电影活动: 剩余抽奖次数 " + count);
    for (var j = 0; j < count; j++) {
      var draw = await movieRequest(u, token, "/activity/lottery", null, "activity:lottery");
      if (String(draw.meta && draw.meta.code) !== "200") {
        u.log("电影活动: 抽奖失败 " + cloudSummary(draw)); break;
      }
      var prize = draw.result || {};
      cloudNotify(u, "电影活动: 抽奖 " + (prize.prizeName || "未中奖"));
      await sleep(1500);
    }
  } catch (e) {
    u.log("电影活动异常: " + (e && e.name ? e.name : e));
  }
}

// ================= 家乡打卡 =================
function hometownHeaders(token, extra) {
  var h = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) LianTongYunPan/5.1.0 (iPhone; iOS 16.6)",
    "source-type": "woapi", "sec-fetch-site": "same-origin", "sec-fetch-mode": "cors", "sec-fetch-dest": "empty",
    "clientId": "1001000165", "X-YP-Client-Id": "1001000165",
    "X-YP-Access-Token": token, "token": token, "X-SH-Access-Token": "",
    "X-YP-GRAY-FLAG": "undefined", "requestTime": String(Date.now()),
    "Accept-Language": "zh-CN,zh-Hans;q=0.9", "Content-Type": "application/json"
  };
  if (extra) Object.assign(h, extra);
  return h;
}
async function hometownQueryLocation(u, token) {
  var mobile = u.mobile;
  if (!token || !mobile) {
    u.log("家乡打卡: 查询归属地失败，Token或手机号为空");
    return null;
  }
  try {
    var encrypted = cloudAesEncrypt(String(mobile), cloudCfg("hometownMobileKey", HOMETOWN_MOBILE_KEY));
    var r = await req("POST", "https://panservice.mail.wo.cn/api-user/user/info/query",
      hometownHeaders(token, { "X-SH-Access-Token": "" }), JSON.stringify({ mobile: encrypted }));
    var res = r.json || {};
    if (res.meta && res.meta.code === "200") {
      var result = res.result || {};
      if (result.provinceCode) {
        u.log("家乡打卡: 归属地 " + result.provinceName + "(" + result.provinceCode + ")");
        return { code: result.provinceCode, name: result.provinceName || "" };
      }
      u.log("家乡打卡: 归属地查询失败，无省份信息");
    } else {
      u.log("家乡打卡: 归属地查询失败 " + ((res.meta && res.meta.message) || "未知"));
    }
  } catch (e) { u.log("家乡打卡: 查询归属地出错 " + e); }
  return null;
}
async function hometownBaseTicket(u, token) {
  try {
    var r = await req("POST", "https://panservice.mail.wo.cn/api-user/api/user/ticket",
      hometownHeaders(token, {
        "accesstoken": token, "access-token": token, "app-type": "unicom",
        "X-CM-SERVICE": "PHONE", "X-YP-Open-Version": "v1.0", "Accept": "*"
      }), JSON.stringify({}));
    var res = r.json || {};
    var ticket = res.result && res.result.ticket;
    if (!ticket) u.log("家乡打卡: 获取云盘基础Ticket失败 " + cloudSummary(res));
    return ticket || "";
  } catch (e) {
    u.log("家乡打卡: 获取Ticket异常 " + e);
    return "";
  }
}
async function hometownOpenActivity(u, token, ticket, province) {
  if (!token || !province.code || !province.name) {
    u.log("家乡打卡: 开启活动失败，Token或归属地信息不完整");
    return false;
  }
  var mobile = u.mobile;
  var referer = "https://panservice.mail.wo.cn/h5/activitymobile/fileUploadActive?touchpoint=300200030001&type=06" +
    "&ticket=" + ticket + "&version=iphone_c%4012.0801&timestamp=" + Date.now() +
    "&desmobile=" + mobile + "&num=0&postage=01addda9786dc7eb5ca0eacd9acd664a" +
    "&activityId=" + HOMETOWN_OPEN_ACTIVITY_ID + "&clientid=1001000003&userNumber=" + mobile;
  try {
    var r = await req("POST", "https://panservice.mail.wo.cn/activity/openActivity",
      hometownHeaders(token, { "Referer": referer }),
      JSON.stringify({
        activityId: HOMETOWN_LOTTERY_ACTIVITY_ID,
        provinceCode: province.code, provinceName: province.name
      }));
    var res = r.json || {};
    var msg = res.msg || (res.meta && res.meta.message) || "响应未包含业务状态";
    u.log("家乡打卡: 开启结果 " + msg);
    return String(res.meta && res.meta.code) === "200";
  } catch (e) {
    u.log("家乡打卡: 开启活动出错 " + e);
    return false;
  }
}
async function hometownUpload(u, state, token) {
  state.hometownUploadedFiles = [];
  if (!token) { u.log("家乡打卡: 上传失败，Token为空"); return false; }
  try {
    var jpeg = cloudB64ToBinary(HOMETOWN_JPEG_B64);
    var fsize = jpeg.length;
    var batchNo = cloudDateStr(new Date());
    var fileInfoPlain = '{"spaceType":"0","directoryId":"0","batchNo":"' + batchNo +
      '","fileName":"8648","fileSize":' + fsize + ',"fileType":"1"}';
    var fileInfo = cloudAesEncrypt(fileInfoPlain, token.slice(0, 16).padEnd(16, " ").slice(0, 16));
    var rs = "";
    for (var i = 0; i < 6; i++) rs += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36));
    var uniqueId = Date.now() + "_" + rs;
    var boundary = "----WebKitFormBoundary" + rs + Date.now();
    var fields = [
      ["uniqueId", uniqueId], ["accessToken", token], ["fileName", "8648"],
      ["psToken", "undefined"], ["fileSize", String(fsize)], ["totalPart", "1"],
      ["partSize", String(fsize)], ["partIndex", "1"], ["channel", "wocloud"],
      ["directoryId", "0"], ["fileInfo", fileInfo]
    ];
    var body = "";
    fields.forEach(function (f) {
      body += "--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + f[0] + "\"\r\n\r\n" + f[1] + "\r\n";
    });
    body += "--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"8648\"\r\n" +
      "Content-Type: image/jpeg\r\n\r\n" + jpeg + "\r\n--" + boundary + "--\r\n";
    var r = await req("POST", "https://du.smartont.net:8443/openapi/client/upload2C", {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36 Edg/135.0.0.0",
      "Accept-Encoding": "gzip, deflate, br, zstd",
      "origin": "https://pan.wo.cn", "referer": "https://pan.wo.cn/",
      "accept-language": "zh-CN,zh;q=0.9",
      "sec-fetch-site": "same-site", "sec-fetch-mode": "cors", "sec-fetch-dest": "empty",
      "Content-Type": "multipart/form-data; boundary=" + boundary
    }, body);
    var result = r.json;
    if (!result) {
      u.log("家乡打卡: 文件上传 HTTP " + r.status + "，返回非JSON");
      return false;
    }
    var code = String(result.code != null ? result.code : ((result.meta && result.meta.code) || ""));
    var success = r.status === 200 && ["0000", "0", "200"].indexOf(code) >= 0;
    var fid = result.data && result.data.fid;
    if (success && fid) state.hometownUploadedFiles.push({ id: fid, type: "1" });
    if (success) state.uploadedFileCount = (state.uploadedFileCount || 0) + 1;
    u.log("家乡打卡: 文件上传 " + (success ? "成功" : "失败") + " " + cloudSummary(result));
    return success;
  } catch (e) {
    u.log("家乡打卡: 文件上传失败 " + e);
    return false;
  }
}
async function hometownLottery(u, token) {
  if (!token) return;
  var tsInfo = null;
  try {
    var r = await req("POST", "https://panservice.mail.wo.cn/activity/getTimestamp",
      hometownHeaders(token), JSON.stringify({ key: "activity:lottery" }));
    var res0 = r.json || {};
    if (res0.meta && res0.meta.code === "200") tsInfo = res0.result || {};
    else u.log("家乡打卡: 获取时间戳失败 " + ((res0.meta && res0.meta.message) || "未知"));
  } catch (e) { u.log("家乡打卡: 获取时间戳异常 " + e); }
  if (!tsInfo) { u.log("家乡打卡: 抽奖失败，无法获取时间戳"); return; }
  var payload = {
    activityId: HOMETOWN_LOTTERY_ACTIVITY_ID,
    nonce: tsInfo.nonce || "", timestamp: tsInfo.timestamp || 0
  };
  payload.sign = cloudSignPayload(payload);
  try {
    var r2 = await req("POST", "https://panservice.mail.wo.cn/activity/lottery",
      hometownHeaders(token), JSON.stringify(payload));
    var res = r2.json || {};
    if (res.meta && res.meta.code === "200") {
      var result = res.result || {};
      cloudNotify(u, "家乡打卡: 抽奖结果 " + (result.prizeName || "未获取到奖品信息"));
      var times = result.lotteryTimes || 0;
      if (times && parseInt(times, 10) > 0) u.log("家乡打卡: 剩余抽奖次数 " + times);
    } else {
      u.log("家乡打卡: 抽奖失败 " + ((res.meta && res.meta.message) || "未知错误"));
    }
  } catch (e) { u.log("家乡打卡: 抽奖出错 " + e); }
}
async function hometownTask(u, state, token) {
  u.log("==== 云盘家乡打卡 ====");
  var province = await hometownQueryLocation(u, token);
  if (!province) return;
  var ticket = await hometownBaseTicket(u, token);
  if (!(await hometownOpenActivity(u, token, ticket, province))) return;
  u.log("家乡打卡: 开始文件上传...");
  var uploaded = await hometownUpload(u, state, token);
  await sleep(5000);
  await hometownLottery(u, token);
  if (uploaded) {
    try {
      var matched = state.hometownUploadedFiles || [];
      if (matched.length) {
        var deleted = await cloudDeleteRootFiles(u, state, matched, "0");
        u.log("家乡打卡: 已清理本次上传文件 " + deleted + " 个");
        state.hometownUploadedFiles = [];
      }
    } catch (e) { u.log("家乡打卡: 清理上传文件异常 " + e); }
  }
}

// ================= ltyp 主任务 =================
async function ltypTask(u) {
  u.log("==== 联通云盘任务 ====");
  await growthTask(u);
  await movieTask(u);
  var state = { userToken: "", uploadedFileCount: 0, hometownUploadedFiles: [] };
  if (!u.ecs_token && !(u.cookies && u.cookies.ecs_token)) {
    u.log("云盘任务: 缺少 ecs_token，跳过。");
    return;
  }
  var ticket = await cloudGetTicket(u);
  if (!ticket) return;
  var token = await cloudDispatcherLogin(u, ticket);
  if (!token) return;
  state.userToken = token;
  var hometownEnable = cloudCfg("hometownEnable", true);
  if (hometownEnable !== false && hometownEnable !== "0" && hometownEnable !== "false") {
    await hometownTask(u, state, token);
  }
  await islandTask(u, token);
  await cloudCleanDuplicates(u, state);
}

// ================= 王卡十周年 =================
async function kcardRequest(u, cookie, path, data) {
  var r = await req("POST", "https://kapi.10010.com/kcard-anniversary/10th/lottery/act10684" + path, {
    "Content-Type": "application/x-www-form-urlencoded",
    "Origin": "https://txwk.10010.com", "Referer": "https://txwk.10010.com/",
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@13.0200};ltst;OSVersion/16.6",
    "Accept": "application/json, text/plain, */*",
    "Cookie": cookie
  }, form(data || {}));
  var result = r.json || {};
  if (String(result.code) !== "00000") {
    u.log("王卡周年: " + path + " " + cloudSummary(result));
    return null;
  }
  return result.data || {};
}
async function kcardTask(u) {
  u.log("==== 王卡十周年 ====");
  try {
    var city = "1";
    if (Array.isArray(u.cityInfo)) {
      for (var ci = 0; ci < u.cityInfo.length; ci++)
        if (u.cityInfo[ci] && u.cityInfo[ci].cityCode) { city = String(u.cityInfo[ci].cityCode); break; }
    }
    if (city === "1" && u.cityCode) city = String(u.cityCode);
    var uuid = cloudUuid(u).toUpperCase();
    var jar = {};
    cloudCookieStr(u).split("; ").forEach(function (pair) {
      var i = pair.indexOf("="); if (i > 0) jar[pair.slice(0, i)] = pair.slice(i + 1);
    });
    var cookies = {
      PvSessionId: cloudDateStr(new Date()) + uuid,
      devicedId: uuid, c_mobile: u.mobile || "", u_account: u.mobile || "",
      c_version: "iphone_c@13.0200", city: "036|" + city + "|90063345|-99",
      ecs_token: u.ecs_token || "", t3_token: u.t3_token || "", login_type: "01"
    };
    for (var ck in cookies) if (cookies[ck]) jar[ck] = cookies[ck];
    var jarStr = function () {
      return Object.keys(jar).map(function (k) { return k + "=" + jar[k]; }).join("; ");
    };
    var target = "https://txwk.10010.com/KCard/wxCommon/goto_direct?state=KCARD_TENTH_ANNIVERSARY_INDEX&channel=st1&ADTAG=st1";
    // 源 requests Session 自动跟随重定向并保存 Set-Cookie；Loon 需手动跟随+吸收
    try {
      var nextUrl = "https://txwk.10010.com/KCardAuth/redirect?redirectUrl=" + encodeURIComponent(target);
      for (var hop = 0; hop < 6 && nextUrl; hop++) {
        var rr = await req("GET", nextUrl, {
          "Referer": "https://txwk.10010.com/", "Origin": "https://txwk.10010.com",
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@13.0200};ltst;OSVersion/16.6",
          "Accept": "application/json, text/plain, */*",
          "Cookie": jarStr()
        }, null);
        cloudAbsorbSetCookie(jar, rr && rr.headers);
        var loc = cloudHeader(rr && rr.headers, "Location");
        if (!loc || !(rr.status >= 300 && rr.status < 400)) break;
        nextUrl = loc.indexOf("http") === 0 ? loc : "https://txwk.10010.com" + loc;
      }
    } catch (e) { /* 源脚本忽略此步结果 */ }
    var cookie = jarStr();
    var user = await kcardRequest(u, cookie, "/user");
    if (user === null) return;
    u.log("王卡周年: 拾光豆 " + (user.leftBean || 0));
    var calendar = await kcardRequest(u, cookie, "/task/sign-calendar");
    if (calendar !== null && !calendar.todaySigned) {
      var sign = await kcardRequest(u, cookie, "/task/complete", { taskId: "TASK_ID_SIGN", type: 1 });
      if (sign !== null) u.log("王卡周年: 签到 +" + (sign.beanCount || 0) + " 豆");
    }
    var tasks = await kcardRequest(u, cookie, "/task/detail");
    var taskList = (tasks && tasks.taskList) || [];
    for (var i = 0; i < taskList.length; i++) {
      var task = taskList[i];
      if (["TASK_ID_BROWSE_RENEWAL", "TASK_ID_BROWSE_ECOLOGY", "TASK_ID_DOWNLOAD_APP"].indexOf(task.taskId) < 0) continue;
      var status = cloudSafeInt(task.status, 0);
      for (var k = 0; k < 2; k++) {
        if (status === 2) break;
        var done = await kcardRequest(u, cookie, "/task/complete",
          { taskId: task.taskId, type: status === 0 ? 1 : 2 });
        if (done === null) break;
        if (done.beanCount) {
          u.log("王卡周年: " + (task.taskName || task.taskId) + " +" + done.beanCount + " 豆");
          break;
        }
        var refreshed = await kcardRequest(u, cookie, "/task/detail");
        var found = ((refreshed && refreshed.taskList) || []).filter(function (t) { return t.taskId === task.taskId; })[0];
        if (found) status = cloudSafeInt(found.status, status);
      }
    }
    if (cloudCfg("runDraw", true) === false) return;
    user = await kcardRequest(u, cookie, "/user");
    var left = cloudSafeInt(user && user.leftBean, 0);
    var drawMax = Math.max(0, cloudSafeInt(cloudCfg("drawMax", 25), 25));
    for (var d = 0; d < drawMax; d++) {
      if (left < 10) break;
      var draw = await kcardRequest(u, cookie, "/go");
      if (draw === null) break;
      var before = left;
      left = cloudSafeInt(draw.leftBean, 0);
      (draw.detail || []).forEach(function (prize) {
        cloudNotify(u, "王卡周年: " + (prize.prizeName || "未中奖") + "，余 " + left + " 豆");
      });
      if (left === before) {
        u.log("王卡周年: 余豆未变化，停止抽奖");
        break;
      }
    }
  } catch (e) {
    u.log("王卡周年异常: " + (e && e.name ? e.name : e));
  }
}

// ================= 11月客户日 =================
function customerDayHeaders(token, path) {
  var headers = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@13.0100};ltst;OSVersion/16.6",
    "Accept": "application/json, text/plain, */*",
    "Content-Type": "application/x-www-form-urlencoded",
    "Origin": "https://c.10010.com", "Referer": "https://c.10010.com/",
    "client_id": "webApp", "client_secret": "webApp", "member_code": token
  };
  if (path) {
    var stamp = String(Date.now());
    var parts = path.replace(/\/$/, "").split("/");
    var prefix = parts[parts.length - 2].indexOf("api-") >= 0 ? "" : parts[parts.length - 2];
    headers["Content-Type"] = "application/json";
    headers["Authorization"] = "bearer " + token;
    headers["teatime"] = stamp;
    headers["tea"] = sha256hex(prefix + parts[parts.length - 1] + stamp + token);
  }
  return headers;
}
async function customerDayPost(u, token, path, payload) {
  try {
    var r = await req("POST", "https://c.10010.com/ocp" + path,
      customerDayHeaders(token, path), JSON.stringify(payload));
    return r.json && typeof r.json === "object" ? r.json : null;
  } catch (e) {
    u.log("客户日: " + path.split("/").pop() + " 请求失败 " + (e && e.name ? e.name : e));
    return null;
  }
}
async function customerDayLogin(u) {
  var city = String(u.cityCode || cloudCfg("cityCode", "1"));
  var uuid = cloudUuid(u);
  var cookie = "PvSessionId=" + cloudDateStr(new Date()) + uuid +
    ";c_mobile=" + (u.mobile || "") + ";c_version=iphone_c@13.0100" +
    ";city=036|" + city + "|90063345|-99;devicedId=" + uuid +
    ";ecs_token=" + (u.token || "") + ";t3_token=" + (u.t3Token || "");
  var r = await req("GET",
    "https://m.client.10010.com/mobileService/openPlatform/openPlatLine.htm?to_url=" +
      encodeURIComponent("https://club.10010.com/index.html"),
    { "User-Agent": customerDayHeaders("")["User-Agent"], "Cookie": cookie }, null);
  var location = cloudHeader(r.headers, "Location");
  var m = /[?&]ticket=([^&]*)/.exec(location || "");
  var ticket = m ? decodeURIComponent(m[1]) : "";
  if (!ticket) {
    u.log("客户日: 未取得活动票据");
    return "";
  }
  var r2 = await req("POST", "https://c.10010.com/ocp/api-auth/oauth/woapp/login",
    customerDayHeaders(""), form({ ticket: ticket, channel: "woapp" }));
  var result = r2.json || {};
  var token = (result.data && result.data.accesstoken) || "";
  if (!token) u.log("客户日: 活动登录失败");
  return token;
}
async function customerDayPlay(u, token, playDay) {
  var result = await customerDayPost(u, token, "/api-lucky/activity/11/playStart",
    { act_id: 784, ap_id: "2120723737648041984" });
  if (!result || String(result.code) !== "0") {
    u.log("客户日: 开始翻牌失败 " + ((result && result.msg) || "响应未知"));
    return false;
  }
  var data = result.data || {};
  var venue = data.venue || {};
  var cards = data.cardList || venue.cardList;
  var sessionId = data.playSessionId || venue.playSessionId;
  if (!Array.isArray(cards) || !cards.length || !sessionId) {
    u.log("客户日: 缺少卡牌或游戏会话，停止结算");
    return false;
  }
  var groups = {};
  for (var i = 0; i < cards.length; i++) {
    if (!cards[i] || typeof cards[i] !== "object" || !cards[i].key) {
      u.log("客户日: 卡牌数据不完整，停止结算");
      return false;
    }
    var key = String(cards[i].key);
    if (!groups[key]) groups[key] = [];
    groups[key].push(i);
  }
  var keys = Object.keys(groups);
  for (var g = 0; g < keys.length; g++) {
    if (groups[keys[g]].length % 2) {
      u.log("客户日: 卡牌无法完整配对，停止结算");
      return false;
    }
  }
  var flipTimes = [];
  for (var a = 0; a < keys.length; a++) {
    for (var b = 0; b < groups[keys[a]].length; b++) {
      flipTimes.push(Date.now());
      await sleep(400 + Math.random() * 400);
    }
  }
  flipTimes.sort(function (x, y) { return x - y; });
  result = await customerDayPost(u, token, "/api-lucky/activity/11/playSubmit", {
    act_id: 784, ap_id: "2120723737648041984", playDay: playDay,
    playSessionId: sessionId, flipTimes: flipTimes
  });
  if (result && String(result.code) === "0") {
    u.log("客户日: 翻牌通关，用时 " + ((result.data && result.data.playCostTime) || "?") + " 秒");
    return true;
  }
  u.log("客户日: 翻牌结算未确认 " + ((result && result.msg) || "响应未知"));
  return false;
}
async function customerDayKey(u, token) {
  var result = await customerDayPost(u, token, "/api-lucky/activity/createKey",
    { apId: "2120723737648041984", code: token });
  return result && String(result.code) === "0" ? (result.msg || "") : "";
}
async function customerDayDrawCount(u, token) {
  var key = await customerDayKey(u, token);
  if (!key) return -1;
  var result = await customerDayPost(u, token, "/api-lucky/winAward/getLeaveDrawLottery",
    { act_id: "784", ap_id: "2120723737648041984", code: key });
  if (!result || String(result.code) !== "0") return -1;
  return cloudSafeInt(result.data && result.data.leaveCount, -1);
}
async function customerDayTask(u) {
  var now = new Date();
  var ym = now.getFullYear() + (now.getMonth() + 1 < 10 ? "0" : "") + (now.getMonth() + 1);
  if (ym !== "202611") return;
  u.log("==== 11月客户日 ====");
  try {
    var token = await customerDayLogin(u);
    if (!token) return;
    var result = await customerDayPost(u, token, "/api-lucky/activity/11/init",
      { act_id: "784", ap_id: "2120723737648041984" });
    if (!result || String(result.code) !== "0") {
      u.log("客户日: 活动不可用 " + ((result && result.msg) || "响应未知"));
      return;
    }
    var data = result.data || {};
    var venue = data.venue || data;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    var playDay = venue.playDay || (now.getFullYear() + "-" + p(now.getMonth() + 1) + "-" + p(now.getDate()));
    var attempts = venue.first === true
      ? (venue.uvipInfo && venue.uvipInfo.playNum)
      : venue.playNumLeft;
    var count = await customerDayDrawCount(u, token);
    u.log("客户日: 挑战次数 " + (attempts != null ? attempts : "未知") +
      "，抽奖次数 " + (count >= 0 ? count : "查询失败"));
    if (attempts == null || cloudSafeInt(attempts, 0) > 0) {
      await customerDayPlay(u, token, playDay);
    }
    result = await customerDayPost(u, token, "/api-lucky/activity/11/invitation",
      { act_id: "784", ap_id: "2120723737648041984", playDay: playDay });
    u.log(result && String(result.code) === "0" && result.msg === "成功"
      ? "客户日: 分享次数领取成功" : "客户日: 分享次数未增加或已达上限");
    var story = String(cloudCfg("customerStory", "")).trim();
    if (story) {
      result = await customerDayPost(u, token, "/api-lucky/activity/11/writeStory", {
        act_id: "784", ap_id: "2120723737648041984", storyContent: story,
        account: "", isAgreePublish: "0", isNotice: "0"
      });
      if (result && String(result.code) === "0") {
        u.log(result.data && result.data.first ? "客户日: 投稿首次奖励已领取" : "客户日: 已投稿，无重复奖励");
      } else u.log("客户日: 投稿结果未确认");
    }
    if (cloudCfg("runDraw", true) === false) return;
    for (var i = 0; i < 30; i++) {
      var before = await customerDayDrawCount(u, token);
      if (before <= 0) break;
      var key = await customerDayKey(u, token);
      if (!key) break;
      result = await customerDayPost(u, token, "/api-lucky/winAward/drawLottery",
        { act_id: "784", ap_id: "2120723737648041984", code: key });
      if (!result) {
        u.log("客户日: 抽奖结果未知，停止继续请求");
        break;
      }
      var prize = result.data;
      var message = String(result.msg || "");
      if (String(result.code) === "0" && prize && typeof prize === "object") {
        cloudNotify(u, "客户日: " + (prize.la_name || prize.name || "本次未中奖"));
      } else if (message.indexOf("未中奖") >= 0 || message.indexOf("遗憾") >= 0) {
        u.log("客户日: 本次未中奖");
      } else {
        u.log("客户日: 抽奖未确认 " + message);
        break;
      }
      await sleep(1000);
      var after = await customerDayDrawCount(u, token);
      if (after < 0 || after >= before) {
        u.log("客户日: 剩余次数未确认减少，停止抽奖");
        break;
      }
    }
  } catch (e) {
    u.log("客户日异常: " + (e && e.name ? e.name : e));
  }
}

// ===== part-security.js =====
// part-security.js —— 中国联通 Python 脚本 1.py 行 3272-4497 移植（Loon JS）
// 范围：安全管家 sec_*/securityButlerTask、爱听积分 aiting_query、联通祝福 ltzf_task、openPlatLineNew
// 主文件提供（勿重复定义）：log, sleep, req, form, qs, md5, sha256hex, hmacSha256hex,
//   aesEcbEncrypt/aesCbcEncrypt/aesCbcDecrypt, rsaEncrypt, CFG, maskPhone
// 账号 u：u.index, u.token, u.appId, u.mobile, u.cookies, u.log(msg), u.notifyLogs
//   本段源代码用 self.ecs_token / self.account_mobile / self.unicomTokenId：
//   ecs_token 取 u.ecs_token || u.token；手机号取 u.mobile；unicomTokenId 取
//   u.unicomTokenId || cookies 中的 UNICOM_TOKENID/devicedId || 随机 32 位。
//
// 【Loon 缩短等待注明】本段源代码没有 121 秒等待（121 秒在源文件其它段）；
// 本段最长等待为补领 delay=12s、任务确认 wait 4/5/8s。Loon 有脚本超时限制，
// 故缩短为：补领 12s→3s、确认等待 4/5/8s→2/3/4s、快照重试间隔 2s→1s、
// 动作内 2s→1s、签到后领取前 2s→1s。请求 URL/签名/参数不变。
// 【微信桥接注明】sec_wx_login 依赖 USE_WX_HOST/WX_HOST 本地桥接（/accounts、
// /wxapp/getPhoneNumber、/wxapp/getCode），Loon 无法实现，整体跳过并 log；
// 因此 sec_wx_token 恒为空，依赖它的号码标记/宝箱/自动抽奖/H5 跳转均跳过，
// 其余走联通票据（getTicketByNative→auth/ticket→getTicket）链路，与源代码
// USE_WX_HOST 未开启时的路径一致。
// 【忠实移植注明】源 executeAllTasks_sec 只处理 taskName 含“签到”的任务
// （其余任务 continue 跳过），finishTask_sec 的动作表在当前流程不可达；
// 本文件仍完整移植动作表各函数，供主文件按需调用/后续放开过滤。

var SECP_UA_APP = "ChinaUnicom4.x/12.3.1 (com.chinaunicom.mobilebusiness; build:77; iOS 16.6.0) Alamofire/4.7.3 unicom{version:iphone_c@12.0301}";
var SECP_UA_JF = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@12.0301};ltst;OSVersion/16.6";
// 源 COMMON_CONSTANTS['UA'] 不在本段内，微信头里用此近似（微信链路已跳过，仅占位）
var SECP_UA_WX = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.0";

function secP_state(u) {
  if (!u._sec) {
    u._sec = {
      ticket1: "", token: "", ticket: "", jeaId: "", secretKey: "",
      wxToken: "", xcxOpenid: "", jfRequestId: "",
      oldJFPoints: null, pending: {}, shareTaskCode: "",
      shareTaskName: "联通助理-分享AI助手对话", aiShareKey: ""
    };
  }
  return u._sec;
}
function secP_log(u, msg, notify) {
  u.log(msg);
  if (notify && u.notifyLogs) u.notifyLogs.push(msg);
}
function secP_ecs(u) { return u.ecs_token || u.ecsToken || u.token || ""; }
function secP_mobile(u) { return u.mobile || u.account_mobile || ""; }
function secP_cookieVal(u, name) {
  var c = u.cookies;
  if (!c) return "";
  if (typeof c === "object") return c[name] || "";
  var m = String(c).match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return m ? m[1] : "";
}
function secP_unicomTokenId(u) {
  if (u.unicomTokenId) return u.unicomTokenId;
  var v = secP_cookieVal(u, "UNICOM_TOKENID") || secP_cookieVal(u, "devicedId");
  if (v) return v;
  var s = "";
  for (var i = 0; i < 32; i++) s += "0123456789abcdef"[Math.floor(Math.random() * 16)];
  return s;
}
function secP_randStr(n, chars) {
  chars = chars || "0123456789abcdefghijklmnopqrstuvwxyz";
  var s = "";
  for (var i = 0; i < n; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
function secP_safeInt(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }
function secP_header(res, name) {
  if (!res || !res.headers) return "";
  var h = res.headers;
  for (var k in h) if (k.toLowerCase() === name.toLowerCase()) {
    return Array.isArray(h[k]) ? h[k].join(",") : String(h[k]);
  }
  return "";
}
function secP_unquote(v) { try { return decodeURIComponent(v || ""); } catch (e) { return v || ""; } }
function secP_summary(res) {
  try { return JSON.stringify(res).slice(0, 200); } catch (e) { return String(res); }
}
// JSON POST/GET，返回解析后的 json（失败返回 null 并由调用方 log）
async function secP_json(u, method, url, headers, bodyObj) {
  var body = bodyObj === undefined ? null : JSON.stringify(bodyObj);
  var res = await req(method, url, headers, body);
  return { res: res, json: res ? res.json : null };
}
function secP_updateJea(S, res) {
  var cookie = secP_header(res, "Set-Cookie");
  var m = cookie.match(/_jea_id=([^;]+)/);
  if (m) S.jeaId = m[1];
  return S.jeaId;
}

// ---------- 票据链路 ----------
async function secP_getTicketByNative(u, S) {
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var ecs = secP_ecs(u), tid = secP_unicomTokenId(u);
      var url = "https://m.client.10010.com/edop_ng/getTicketByNative?token=" + ecs + "&appId=edop_unicom_3a6cc75a";
      var d = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
      var stamp = "" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
        pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
      var cookieStr = "PvSessionId=" + stamp + tid + ";c_mobile=" + secP_mobile(u) +
        "; c_version=iphone_c@11.0800; city=036||90063345|-99;devicedId=" + tid +
        "; ecs_token=" + ecs + ";t3_token=";
      var res = await req("GET", url, {
        "Cookie": cookieStr, "Accept": "*/*", "Connection": "keep-alive",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": SECP_UA_APP, "Accept-Language": "zh-Hans-CN;q=1.0"
      }, null);
      if (!res || res.status !== 200) {
        u.log("安全管家: getTicketByNative_sec http请求失败 " + (res && res.status));
        return;
      }
      if (!res.json) {
        u.log("安全管家: getTicketByNative_sec json解析失败: " + String(res.text || "").slice(0, 100));
        return;
      }
      S.ticket1 = res.json.ticket || "";
      if (S.ticket1) return;
      u.log("安全管家: getTicketByNative_sec 失败 - " + secP_summary(res.json));
    } catch (e) {
      // 源代码的代理故障转移（UNICOM_PROXY_API/failover_proxy）在 Loon 不适用，跳过
      u.log("安全管家: getTicketByNative_sec 第" + attempt + "次重试 - 异常: " + e);
      await sleep(2000);
    }
  }
}

async function secP_getAuthToken(u, S) {
  if (!S.ticket1) { u.log("安全管家 getAuthToken_sec 缺少 ticket1，跳过"); return; }
  try {
    var r = await secP_json(u, "POST",
      "https://uca.wo116114.com/api/v1/auth/ticket?product_line=uasp&entry_point=h5&entry_point_id=edop_unicom_3a6cc75a",
      { "User-Agent": SECP_UA_APP, "Content-Type": "application/json", "clientType": "uasp_unicom_applet" },
      { productId: "", type: 1, ticket: S.ticket1 });
    if (r.json && r.json.data) S.token = r.json.data.access_token || "";
    else u.log("安全管家: getAuthToken_sec 失败 - " + secP_summary(r.json));
  } catch (e) { u.log("安全管家: getAuthToken_sec 异常: " + e); }
}

function secP_wxHeaders(S) {
  // 微信桥接已跳过（见文件头），此头仅在 wxToken 存在时才有意义
  var h = {
    "Content-Type": "application/json", "token": S.wxToken, "auth-sa-token": S.wxToken,
    "Authorization": S.wxToken, "clientType": "wxMini", "User-Agent": SECP_UA_WX,
    "Referer": "https://servicewechat.com/wx1e83eef922822ee0/255/page-frame.html"
  };
  if (S.jfRequestId) h["Jf-RequestId"] = S.jfRequestId;
  return h;
}

async function secP_getTicketForJF(u, S) {
  var token = S.wxToken || S.token;
  if (!token) { u.log("安全管家 getTicketForJF_sec 缺少 token，跳过"); return; }
  try {
    var headers1 = {
      "User-Agent": SECP_UA_APP, "Content-Type": "application/json",
      "auth-sa-token": token, "clientType": "uasp_unicom_applet"
    };
    if (S.wxToken) Object.assign(headers1, secP_wxHeaders(S));
    var r1 = await secP_json(u, "POST",
      "https://uca.wo116114.com/api/v1/auth/getTicket?product_line=uasp&entry_point=h5&entry_point_id=edop_unicom_3a6cc75a",
      headers1, { productId: "91311616", phone: secP_mobile(u) });
    if (r1.json && r1.json.data) S.ticket = r1.json.data.ticket || "";
    else { u.log("安全管家获取积分票据失败"); return; }
    var headers2 = {
      "User-Agent": SECP_UA_JF, "partnersid": "1702",
      "ticket": secP_unquote(S.ticket), "clienttype": "uasp_unicom_applet"
    };
    if (S.jeaId) headers2["Cookie"] = "_jea_id=" + S.jeaId;
    if (S.jfRequestId) headers2["jfRequestId"] = S.jfRequestId;
    var r2 = await secP_json(u, "POST",
      "https://m.jf.10010.com/jf-external-application/page/query",
      headers2, { activityId: "s768585605959178240", partnersId: "1702" });
    secP_updateJea(S, r2.res);
  } catch (e) { u.log("安全管家: getTicketForJF_sec 异常: " + e); }
}

// ---------- 积分签名 ----------
function secP_jfHeaders(S, extra) {
  var h = {
    "ticket": secP_unquote(S.ticket),
    "User-Agent": SECP_UA_JF, "partnersid": "1702", "clienttype": "wxMini",
    "pageid": "s768585605959178240", "Content-Type": "application/json",
    "Accept": "application/json, text/plain, */*", "Origin": "https://m.jf.10010.com",
    "sec-fetch-dest": "empty", "sec-fetch-mode": "cors", "sec-fetch-site": "same-origin"
  };
  if (S.jeaId) h["Cookie"] = "_jea_id=" + S.jeaId + ";";
  if (S.jfRequestId) h["jfRequestId"] = S.jfRequestId;
  if (extra) Object.assign(h, extra);
  return h;
}
async function secP_getSecretKey(u, S, silent) {
  if (S.secretKey) return S.secretKey;
  if (!S.ticket) return "";
  try {
    var res = await req("GET", "https://m.jf.10010.com/jf-external-application/jftask/getSecretKey",
      secP_jfHeaders(S), null);
    var j = res && res.json;
    var secret = j && j.data && j.data.secretKey;
    if (j && j.code === "0000" && secret) {
      S.secretKey = secret;
      if (!silent) u.log("secretKey 获取成功");
      return S.secretKey;
    }
    u.log("安全管家: getSecretKey 失败: " + secP_summary(j));
  } catch (e) { u.log("安全管家: getSecretKey 异常: " + e); }
  return "";
}
async function secP_signatureHeaders(u, S) {
  var secret = await secP_getSecretKey(u, S);
  if (!secret) return {};
  var ts = String(Math.round(Date.now()));
  var nonce = secP_randStr(8);
  // 源：hmac.new(secretKey_bytes, f"{nonce}{ts}", sha256).hexdigest()
  return {
    "x-request-timestamp": ts, "x-request-nonce": nonce,
    "x-request-signature": hmacSha256hex(secret, nonce + ts)
  };
}
async function secP_jfHeadersSigned(u, S) {
  return secP_jfHeaders(S, await secP_signatureHeaders(u, S));
}

// ---------- uca 通用 POST 与各动作 ----------
async function secP_ucaPost(u, S, url, body, clientType) {
  try {
    var headers = {
      "clientType": "uasp_unicom_applet", "auth-sa-token": S.token,
      "Content-Type": "application/json", "Accept": "*", "User-Agent": SECP_UA_APP
    };
    if (S.wxToken) Object.assign(headers, secP_wxHeaders(S));
    if (clientType) headers["clientType"] = clientType;
    var r = await secP_json(u, "POST", url, headers, body);
    return r.json;
  } catch (e) { u.log("安全管家: uca_post 异常: " + e); return null; }
}

async function secP_addToBlacklist(u, S) {
  var url = "https://uca.wo116114.com/sjgj/woAssistant/umm/configs/v1/config?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  await secP_ucaPost(u, S, url, {
    productId: "91311621853", blacklistSource: 0, operationType: 0, type: 1,
    contents: [{ contentTag: "", content: "13088330789" }]
  });
  await sleep(1000); // 源 2s，Loon 缩短
  await secP_ucaPost(u, S, url, {
    productId: "91311621853", type: 1, operationType: 1,
    contents: [{ contentTag: "疑似诈骗", content: "13088330789", nickname: "", configTime: null }]
  });
}
async function secP_syncAddressBook(u, S) {
  await secP_ucaPost(u, S,
    "https://uca.wo116114.com/sjgj/unicomAssistant/uasp/configs/v1/addressBookBatchConfig?product_line=uasp&entry_point=h5&entry_point_id=edop_unicom_3a6cc75a",
    { opType: "1", productId: "91311616",
      addressBookDTOList: [{ addressBookName: "可乐", addressBookPhoneNo: "13105750575" }] });
}
async function secP_setInterceptionRules(u, S) {
  var url = "https://uca.wo116114.com/sjgj/woAssistant/umm/configs/v1/config?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  var mk = function (c) {
    return { productId: "91311616", type: 3, operationType: 0,
      contents: [{ icon: "alerting", content: c, contentName: "响一声", contentTag: "8", name: "rings-once" }] };
  };
  await secP_ucaPost(u, S, url, mk("1"));
  await sleep(1000);
  await secP_ucaPost(u, S, url, mk("0"));
}
async function secP_viewWeeklyReport(u, S) {
  var base = "https://uca.wo116114.com/sjgj/unicomAssistant/uasp";
  var q = "?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  var body = { productId: "91311616" };
  await secP_ucaPost(u, S, base + "/configs/v1/weeklySwitchStatus" + q, body);
  await secP_ucaPost(u, S, base + "/report/v1/queryKeyData" + q, body);
  await secP_ucaPost(u, S, base + "/report/v1/weeklySummary" + q, body);
}
async function secP_zhushou(u, S) {
  try {
    var headers = {
      "auth-sa-token": S.token, "token": S.token, "Content-Type": "application/json",
      "Accept": "*", "User-Agent": SECP_UA_APP
    };
    if (S.wxToken) Object.assign(headers, secP_wxHeaders(S));
    await secP_json(u, "POST", "https://ims.wo116114.com/api/AiAssistant/autoReply",
      headers, { history: [], message: "1", promptId: 10000 });
  } catch (e) { u.log("安全管家: 智能助手异常: " + e); }
}
async function secP_daijie(u, S) {
  try {
    var headers = {
      "auth-sa-token": S.token, "token": S.token, "Authorization": S.token,
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 MicroMessenger/7.0.20.1781(0x6700143B)"
    };
    if (S.wxToken) Object.assign(headers, secP_wxHeaders(S));
    await secP_json(u, "POST", "https://ims.wo116114.com/api/Assistant/assis_save", headers, {
      page_type: 1, old_ainumber: "XF0", level: 3, dialog: "0", opertype: 1,
      videoimage: "", speechtype: "06", ainumber: "BD1"
    });
  } catch (e) { u.log("安全管家: 代接助理异常: " + e); }
}
async function secP_anquanfen(u, S) {
  var url = "https://uca.wo116114.com/sjgj/woAssistant/umm/configs/v1/config?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  var scoreUrl = "https://uca.wo116114.com/sjgj/unicomAssistant/uasp/report/v1/queryScore?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  var off = { productId: "91351080", type: 3, operationType: 0,
    contents: [{ icon: "phone-fraud", content: "1", contentName: "疑似诈骗", contentTag: "0", name: "fraud" }] };
  var on = { productId: "91351080", type: 3, operationType: 0,
    contents: [{ contentTag: "0", content: "0" }] };
  await secP_ucaPost(u, S, url, off, "wxMini"); await sleep(1000);
  await secP_ucaPost(u, S, scoreUrl, { productId: "91311616" }, "wxMini"); await sleep(1000);
  await secP_ucaPost(u, S, url, on, "wxMini"); await sleep(1000);
  await secP_ucaPost(u, S, scoreUrl, { productId: "91311616" }, "wxMini"); await sleep(1000);
  await secP_ucaPost(u, S, url, off, "wxMini");
}
async function secP_haoduan(u, S) {
  var url = "https://uca.wo116114.com/sjgj/woAssistant/umm/configs/v1/config?product_line=uasp&entry_point=h5&entry_point_id=wxdefbc1986dc757a6";
  var off = { checked: true, content: "1", contentName: "拦截400开头的10位特服号码", contentTag: "1" };
  var on = { checked: false, content: "0", contentName: "拦截400开头的10位特服号码", contentTag: "1" };
  var base = { productId: "91351080", type: 7, operationType: 0 };
  await secP_ucaPost(u, S, url, Object.assign({}, base, { contents: [off] }), "wxMini");
  await sleep(1000);
  await secP_ucaPost(u, S, url, Object.assign({}, base, { contents: [on] }), "wxMini");
  await sleep(1000);
  await secP_ucaPost(u, S, url, Object.assign({}, base, { contents: [off] }), "wxMini");
}
async function secP_ojbk(u, S, taskCode) {
  try {
    await secP_json(u, "POST", "https://m.jf.10010.com/jf-external-application/jftask/taskFinish",
      secP_jfHeaders(S), { taskCode: taskCode });
  } catch (e) { u.log("安全管家: 活动浏览异常: " + e); }
}
async function secP_markPhoneNumber(u, S) {
  // 源：需 sec_wx_token 且 sec_get_jf_request_id() 成功；微信桥接跳过，故恒跳过
  u.log("联通助理: 号码标记需要微信桥接登录（USE_WX_HOST，Loon 跳过），跳过");
  return false;
}
async function secP_h5Jump(u, S, taskName) {
  if (!S.jfRequestId) return; // 无微信桥接时恒为空，与源一致
  var targets = { "添加黑名单": "blackNameList", "号码标记": "search", "查看周报": "weekly", "设置号段拦截": "numSegment" };
  for (var name in targets) {
    if (taskName.indexOf(name) >= 0) {
      await req("GET", "https://uca.wo116114.com/sjgj/uasp/distribute?" + qs({
        to: targets[name], se: "wxMini", clientType: "wxMini",
        wxmpToken: S.wxToken, jfRequestId: S.jfRequestId
      }), secP_wxHeaders(S), null);
      return;
    }
  }
}
async function secP_treasureTask(u, S) {
  // 源：无 sec_wx_token 直接 return；微信桥接跳过，故恒跳过（宝箱/自动抽奖不执行）
  if (!S.wxToken) {
    u.log("联通助理宝箱: 需要微信桥接登录（USE_WX_HOST，Loon 跳过），跳过");
    return;
  }
}

// ---------- ai.wo.cn 动作 ----------
function secP_woAiHeaders(S, useMobile, overrideToken) {
  var uaPc = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 MicroMessenger/7.0.20.1781(0x6700143B) NetType/WIFI MiniProgramEnv/Windows WindowsWechat/WMPF WindowsWechat(0x63090a13) UnifiedPCWindowsWechat(0xf2541818) XWEB/19201 miniProgram/wx1e83eef922822ee0";
  var uaMobile = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.69(0x1800452f) NetType/WIFI Language/zh_CN miniProgram/wx1e83eef922822ee0";
  return {
    "Accept-Language": "zh-CN,zh;q=0.9", "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "same-origin",
    "Origin": "https://ai.wo.cn",
    "Authorization": overrideToken || S.wxToken || S.token,
    "Content-Type": "application/json", "Accept": "application/json, text/plain, */*",
    "User-Agent": useMobile ? uaMobile : uaPc
  };
}
async function secP_getKnowledgeId(u, S) {
  try {
    var r = await secP_json(u, "POST", "https://ai.wo.cn/web-tongtong/knowledge/getKnowledgeList",
      secP_woAiHeaders(S), { appType: 1 });
    if (r.json && r.json.code === 0 && r.json.data && r.json.data.length) return r.json.data[0].id;
    u.log("获取知识库ID失败：" + ((r.json && r.json.msg) || secP_summary(r.json)));
  } catch (e) { u.log("获取知识库ID异常：" + e); }
  return "";
}
async function secP_uploadKnowledgeFile(u, S) {
  try {
    var kid = await secP_getKnowledgeId(u, S);
    if (!kid) return false;
    var headers = secP_woAiHeaders(S);
    delete headers["Content-Type"];
    // 源为 multipart：file=task_upload.txt(内容单空格) + 以下字段；手工拼 multipart
    var boundary = "----WebKitFormBoundary" + secP_randStr(16);
    headers["Content-Type"] = "multipart/form-data; boundary=" + boundary;
    var fields = {
      knowledgeId: kid, fileName: "task_upload.txt", fileType: "text/plain",
      fileSize: "1", currentPartSize: "1", currentIndex: "1", totalPart: "1", spaceType: "0"
    };
    var body = "";
    for (var k in fields) {
      body += "--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + k +
        "\"\r\n\r\n" + fields[k] + "\r\n";
    }
    body += "--" + boundary +
      "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"task_upload.txt\"" +
      "\r\nContent-Type: text/plain\r\n\r\n \r\n--" + boundary + "--\r\n";
    var res = await req("POST", "https://ai.wo.cn/web-tongtong/knowledge/uploadLocalFileToKnowledge",
      headers, body);
    var j = res && res.json;
    if (j && j.code === 0) { u.log("上传知识库文件成功"); return true; }
    u.log("上传知识库文件失败：" + ((j && j.msg) || secP_summary(j)));
    return false;
  } catch (e) { u.log("安全管家: 上传知识库文件异常: " + e); return false; }
}
async function secP_getChatList(u, S) {
  try {
    var headers = secP_woAiHeaders(S);
    headers["Referer"] = "https://ai.wo.cn/wxMini";
    var res = await req("GET", "https://ai.wo.cn/web-tongtong/historyChat/list", headers, null);
    var j = res && res.json;
    if (j && j.code === 0) return (j.data && j.data.content) || [];
    if (j && j.msg) u.log("获取AI对话历史失败：" + j.msg);
  } catch (e) { u.log("获取AI对话历史异常：" + e); }
  return [];
}
async function secP_sendAiChat(u, S) {
  try {
    var digits = function () { return secP_randStr(10, "0123456789"); };
    var headers = secP_woAiHeaders(S, true);
    headers["Accept"] = "text/event-stream";
    headers["Referer"] = "https://ai.wo.cn/wxMini/psychologicalApp/chat?id=1&type=ruole";
    // 源为 SSE 流式读取至结束；Loon req 返回完整 body，效果等价
    var r = await secP_json(u, "POST", "https://ai.wo.cn/web-tongtong/chat/chatReplyV2", headers, {
      modelKey: "87e622d9e488", message: "帮我推荐1个必吃饭店", deepThink: false,
      webSearch: false, attachments: [], imgSize: 0,
      sessionId: "mmru" + digits(), requestId: "rqid_mmru" + digits(),
      promptKey: "", knowledgeId: "", ragSearch: false, moduleType: 12
    });
    if (r.res && r.res.status >= 200 && r.res.status < 300) { u.log("已发送AI对话"); return true; }
    u.log("发送AI对话失败：HTTP " + (r.res && r.res.status));
  } catch (e) { u.log("发送AI对话异常：" + e); }
  return false;
}
async function secP_getShareKey(u, S, sessionId) {
  try {
    var headers = secP_woAiHeaders(S);
    headers["Referer"] = "https://ai.wo.cn/wxMini";
    var r = await secP_json(u, "POST", "https://ai.wo.cn/web-tongtong/historyChat/shareDetail",
      headers, { sessionId: sessionId });
    if (r.json && r.json.code === 0 && r.json.data) return String(r.json.data);
    u.log("获取分享key失败：" + ((r.json && r.json.msg) || secP_summary(r.json)));
  } catch (e) { u.log("获取分享key异常：" + e); }
  return "";
}
async function secP_viewShareDetail(u, S, key, viewToken) {
  try {
    var r = await secP_json(u, "POST", "https://ai.wo.cn/web-tongtong/historyChat/getShareDetail",
      secP_woAiHeaders(S, true, viewToken), { key: key, pageSize: 10, pageNum: 1 });
    if (r.json && r.json.code === 0) { u.log("查看分享对话成功"); return true; }
    u.log("查看分享对话失败：" + ((r.json && r.json.msg) || secP_summary(r.json)));
  } catch (e) { u.log("查看分享对话异常：" + e); }
  return false;
}
async function secP_shareAiChat(u, S, taskCode) {
  try {
    var content = await secP_getChatList(u, S);
    if (!content.length) {
      u.log("暂无AI对话历史，先发送一条对话...");
      if (!(await secP_sendAiChat(u, S))) return false;
      await sleep(2000);
      content = await secP_getChatList(u, S);
    }
    if (!content.length) { u.log("仍无AI对话历史，跳过分享任务"); return false; }
    var sessionId = content[0].chatSessionId || "";
    if (!sessionId) { u.log("获取分享key失败：缺少sessionId"); return false; }
    var shareKey = await secP_getShareKey(u, S, sessionId);
    if (!shareKey) return false;
    S.aiShareKey = shareKey;
    if (taskCode) S.shareTaskCode = taskCode;
    u.log("AI对话分享key获取成功: " + (shareKey.length > 8 ? shareKey.slice(0, 8) + "..." : shareKey));
    return true;
  } catch (e) { u.log("安全管家: 分享AI对话异常: " + e); return false; }
}
async function secP_roleChat(u, S) {
  try {
    var digits = function () { return secP_randStr(10, "0123456789"); };
    var headers = secP_woAiHeaders(S);
    headers["Accept"] = "text/event-stream";
    headers["Referer"] = "https://ai.wo.cn/wxMini/psychologicalApp/chat?id=1&type=ruole";
    var r = await secP_json(u, "POST", "https://ai.wo.cn/web-tongtong/lxzn/chat", headers, {
      sessionId: "mmrp" + digits(), requestId: "rqid_mmrp" + digits(),
      roleId: 1, message: "我有拖延症，好多事情不想做。"
    });
    if (!r.res || r.res.status < 200 || r.res.status >= 300) {
      u.log("角色助手对话失败：HTTP " + (r.res && r.res.status));
      return false;
    }
    u.log("角色助手对话完成");
    return true;
  } catch (e) { u.log("安全管家: 角色助手对话异常: " + e); return false; }
}

// ---------- 任务列表/领取/补领 ----------
async function secP_queryTaskList(u, S) {
  var lastError = "";
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var r = await secP_json(u, "POST",
        "https://m.jf.10010.com/jf-external-application/jftask/taskDetail",
        secP_jfHeaders(S), {});
      secP_updateJea(S, r.res);
      if (!r.json) {
        var preview = String((r.res && r.res.text) || "").trim().replace(/\n/g, " ");
        lastError = "非JSON响应[" + attempt + "/3]: " + (preview.slice(0, 60) || "empty");
      } else {
        var detail = (r.json.data && r.json.data.taskDetail) || {};
        return detail.taskList || [];
      }
    } catch (e) { lastError = String(e); }
    if (attempt < 3) await sleep(2000);
  }
  u.log("联通助理任务列表查询异常: " + lastError);
  return [];
}
function secP_parseTask(task) {
  return {
    finish: secP_safeInt(task.finishCount || 0),
    need: secP_safeInt(task.needCount || 0),
    text: task.finishText || task.taskStatusName || task.taskStatusDesc || "未知状态"
  };
}
function secP_supportsDelayedClaim(taskName) {
  return ["上传知识库文件", "分享AI助手对话", "角色助手对话"].some(function (k) {
    return taskName.indexOf(k) >= 0;
  });
}
function secP_trackPending(S, code, name) {
  if (code && name && secP_supportsDelayedClaim(name)) S.pending[code] = name;
}
function secP_untrackPending(S, code) { if (code) delete S.pending[code]; }

async function secP_refreshContext(u, S, refreshSecret) {
  try {
    S.ticket1 = ""; S.token = ""; S.ticket = "";
    if (!S.wxToken) {
      await secP_getTicketByNative(u, S);
      if (!S.ticket1) return false;
      await secP_getAuthToken(u, S);
      if (!S.token) return false;
    }
    await secP_getTicketForJF(u, S);
    if (!S.ticket) return false;
    if (refreshSecret) {
      S.secretKey = "";
      if (!(await secP_getSecretKey(u, S, true))) return false;
    }
    return true;
  } catch (e) { u.log("联通助理上下文刷新异常: " + e); return false; }
}
async function secP_taskSnapshot(u, S, code, name) {
  var list = await secP_queryTaskList(u, S);
  for (var i = 0; i < list.length; i++) {
    if (code && list[i].taskCode === code) return list[i];
    if (name && list[i].taskName === name) return list[i];
  }
  return null;
}
async function secP_refreshSnapshot(u, S, code, name, retries, delaySec) {
  retries = retries || 3; delaySec = delaySec === undefined ? 1 : delaySec; // 源 delay=2s，Loon 缩短
  var latest = null;
  for (var i = 0; i < retries; i++) {
    if (i) await sleep(delaySec * 1000);
    latest = await secP_taskSnapshot(u, S, code, name);
    if (!latest) continue;
    var p = secP_parseTask(latest);
    if (p.text === "待领取" || (p.need > 0 && p.finish >= p.need)) return latest;
  }
  return latest;
}
function secP_shouldManualFinish(taskName) {
  return ["新增亲情守护成员", "新增宽带绑定", "语音提醒", "反诈险领取", "设置日程提醒"]
    .some(function (k) { return taskName.indexOf(k) >= 0; });
}
function secP_waitSeconds(taskName) {
  // 源 5/8/4s，Loon 缩短为 3/4/2s（见文件头注明）
  if (["上传知识库文件", "分享AI助手对话", "角色助手对话"].some(function (k) { return taskName.indexOf(k) >= 0; })) return 3;
  if (["添加黑名单", "骚扰拦截设置", "安全分提升", "号段拦截"].some(function (k) { return taskName.indexOf(k) >= 0; })) return 4;
  return 2;
}

async function secP_receivePoints(u, S, taskCode, taskName) {
  var lastError = "";
  for (var attempt = 1; attempt <= 2; attempt++) {
    try {
      var headers = await secP_jfHeadersSigned(u, S);
      var r = await secP_json(u, "POST",
        "https://m.jf.10010.com/jf-external-application/jftask/receive",
        headers, { taskCode: taskCode });
      secP_updateJea(S, r.res);
      if (!r.json) {
        var preview = String((r.res && r.res.text) || "").trim().replace(/\n/g, " ");
        lastError = "非JSON响应[" + attempt + "/2]: " + (preview.slice(0, 60) || "empty");
      } else {
        var score = String((r.json.data && r.json.data.score) || "").trim();
        var msg = String(r.json.msg || "").trim();
        if (score) {
          secP_untrackPending(S, taskCode);
          secP_log(u, "安全管家: 领取" + score + "成功", true);
          return "received";
        }
        if (msg.indexOf("任务未完成") >= 0 || msg.indexOf("不可领取") >= 0) {
          u.log("领取任务未完成"); return "pending";
        }
        if (msg.indexOf("自动发放") >= 0 || msg.indexOf("已领取") >= 0) {
          secP_untrackPending(S, taskCode);
          u.log("任务已完成且奖励已领取"); return "auto";
        }
        u.log(msg ? "领取失败：" + msg : "领取失败：" + secP_summary(r.json));
        return "failed";
      }
    } catch (e) { lastError = String(e); }
    if (attempt < 2) await sleep(2000);
  }
  u.log("安全管家: 领取积分异常: " + lastError);
  return "error";
}

async function secP_finishTask(u, S, taskCode, taskName) {
  try {
    var headers = await secP_jfHeadersSigned(u, S);
    var r = await secP_json(u, "POST",
      "https://m.jf.10010.com/jf-external-application/jftask/toFinish",
      headers, { taskCode: taskCode });
    secP_updateJea(S, r.res);
    await secP_h5Jump(u, S, taskName);
    var actionMap = [
      ["添加黑名单", function () { return secP_addToBlacklist(u, S); }],
      ["号码标记", function () { return secP_markPhoneNumber(u, S); }],
      ["同步通讯录", function () { return secP_syncAddressBook(u, S); }],
      ["骚扰拦截设置", function () { return secP_setInterceptionRules(u, S); }],
      ["智能助手", function () { return secP_zhushou(u, S); }],
      ["代接助理", function () { return secP_daijie(u, S); }],
      ["安全分", function () { return secP_anquanfen(u, S); }],
      ["号段拦截", function () { return secP_haoduan(u, S); }],
      ["查看周报", function () { return secP_viewWeeklyReport(u, S); }],
      ["活动浏览", function () { return secP_ojbk(u, S, taskCode); }],
      ["上传知识库文件", function () { return secP_uploadKnowledgeFile(u, S); }],
      ["分享AI助手对话", function () { return secP_shareAiChat(u, S, taskCode); }],
      ["角色助手对话", function () { return secP_roleChat(u, S); }]
    ];
    for (var i = 0; i < actionMap.length; i++) {
      if (taskName.indexOf(actionMap[i][0]) >= 0) {
        var result = await actionMap[i][1]();
        return result !== false;
      }
    }
    u.log("任务 " + taskName + " 需要手动完成");
    return false;
  } catch (e) { u.log("安全管家: finishTask异常: " + e); return false; }
}

async function secP_signIn(u, S, taskCode) {
  try {
    var headers = await secP_jfHeadersSigned(u, S);
    var r = await secP_json(u, "POST",
      "https://m.jf.10010.com/jf-external-application/jftask/sign",
      headers, { taskCode: taskCode });
    secP_updateJea(S, r.res);
    if (r.json && r.json.code === "0000") return true;
    var signMsg = String((r.json && r.json.msg) || "状态未知");
    if (/付费用户|成长体系|未开通|未订购/.test(signMsg))
      u.log("安全管家签到：账号未开通联通助理/安全管家付费成长体系，跳过（非脚本错误）");
    else u.log("签到失败：" + signMsg);
    return false;
  } catch (e) { u.log("安全管家: 签到异常: " + e); return false; }
}

async function secP_executeAllTasks(u, S) {
  try {
    var taskList = await secP_queryTaskList(u, S);
    if (!taskList.length) { u.log("联通助理任务列表查询失败"); return; }
    for (var t = 0; t < taskList.length; t++) {
      var task = taskList[t];
      var taskName = task.taskName || "", taskCode = task.taskCode || "";
      if (taskName.indexOf("签到") < 0) continue; // 源代码仅处理签到任务（见文件头）
      var p = secP_parseTask(task);
      u.log(taskName + "：" + p.finish + "/" + p.need + " - " + p.text);
      if (!taskCode || p.need <= 0) { u.log("---------------------"); continue; }
      if (p.finish >= p.need) {
        if (p.text === "待领取") {
          await sleep(1000); // 源 2s，Loon 缩短
          var st0 = await secP_receivePoints(u, S, taskCode, taskName);
          if (st0 === "pending") secP_trackPending(S, taskCode, taskName);
        } else u.log("任务已完成且奖励已领取");
        u.log("---------------------"); continue;
      }
      var remaining = Math.max(p.need - p.finish, 1);
      u.log("任务未完成，需要再执行 " + remaining + " 次");
      if (secP_shouldManualFinish(taskName)) {
        u.log("任务 " + taskName + " 需要手动完成");
        u.log("---------------------"); continue;
      }
      for (var i = 0; i < remaining; i++) {
        try {
          if (i) await sleep(2000);
          var handled = taskName.indexOf("签到") >= 0
            ? await secP_signIn(u, S, taskCode)
            : await secP_finishTask(u, S, taskCode, taskName);
          if (!handled) break;
          var wait = secP_waitSeconds(taskName);
          if (wait > 0) await sleep(wait * 1000);
          var latest = await secP_refreshSnapshot(u, S, taskCode, taskName, 3, 1);
          if (latest) p = secP_parseTask(latest);
          if (!latest || (p.text !== "待领取" && p.finish < p.need)) {
            u.log(taskName + "：已提交操作，服务端进度仍为 " + p.finish + "/" + p.need);
            secP_trackPending(S, taskCode, taskName);
            break;
          }
          u.log("第 " + (i + 1) + " 次执行" + taskName + "已确认完成");
          var st = await secP_receivePoints(u, S, taskCode, taskName);
          if (st === "pending") secP_trackPending(S, taskCode, taskName);
          if (st === "received" || st === "auto") break;
          if (p.need > 0 && p.finish >= p.need) { u.log("任务已完成且奖励已领取"); break; }
        } catch (e) { u.log("执行 " + taskName + " 失败：" + e); break; }
      }
      u.log("---------------------");
    }
  } catch (e) { u.log("联通助理任务执行异常: " + e); }
}

async function secP_getUserInfo(u, S) {
  var lastError = "";
  for (var attempt = 1; attempt <= 2; attempt++) {
    try {
      var r = await secP_json(u, "POST",
        "https://m.jf.10010.com/jf-external-application/jftask/userInfo",
        secP_jfHeaders(S), {});
      secP_updateJea(S, r.res);
      if (!r.json) {
        var preview = String((r.res && r.res.text) || "").trim().replace(/\n/g, " ");
        lastError = "非JSON响应[" + attempt + "/2]: " + (preview.slice(0, 60) || "empty");
      } else if (r.json.code !== "0000" || !r.json.data) {
        u.log("安全管家: 查询积分失败: " + (r.json.msg || "无响应"));
        return;
      } else {
        var current = secP_safeInt(r.json.data.availableScore || 0);
        var today = r.json.data.todayEarnScore || 0;
        if (S.oldJFPoints === null || S.oldJFPoints === undefined) {
          S.oldJFPoints = current;
          u.log("当前积分：" + current + "，今日已赚 " + today);
        } else {
          var label = secP_mobile(u) ? maskPhone(secP_mobile(u)) : "账号[" + u.index + "]";
          secP_log(u, "安全管家: 用户" + label + "积分变动：" + S.oldJFPoints + " → " +
            current + " | 新增: " + (current - S.oldJFPoints), true);
        }
        return;
      }
    } catch (e) { lastError = String(e); }
    if (attempt < 2) await sleep(2000);
  }
  u.log("安全管家: 查询积分异常: " + lastError);
}

async function secP_recoverPending(u, S, rounds, delaySec, refreshContext) {
  rounds = rounds || 2;
  delaySec = delaySec === undefined ? 3 : delaySec; // 源 delay=12s，Loon 缩短为 3s
  var codes = Object.keys(S.pending);
  if (!codes.length) return false;
  var recovered = false, lastStatus = {};
  u.log("联通助理：待补领任务 " + codes.length + " 个，开始补查");
  for (var attempt = 0; attempt < rounds; attempt++) {
    if (attempt) await sleep(delaySec * 1000);
    if (!Object.keys(S.pending).length) break;
    if (refreshContext && !(await secP_refreshContext(u, S, true))) continue;
    codes = Object.keys(S.pending);
    for (var i = 0; i < codes.length; i++) {
      var code = codes[i], name = S.pending[code];
      var latest = await secP_refreshSnapshot(u, S, code, name, 3, 1);
      if (!latest) {
        if (lastStatus[code] !== "missing") {
          u.log(name + "：补查未取到任务状态");
          lastStatus[code] = "missing";
        }
        continue;
      }
      var p = secP_parseTask(latest);
      if (p.text === "待领取" || (p.need > 0 && p.finish >= p.need)) {
        u.log(name + "：补查后尝试领取");
        var st = await secP_receivePoints(u, S, code, name);
        if (st === "received" || st === "auto") { recovered = true; delete lastStatus[code]; }
      } else {
        var key = p.finish + "/" + p.need + "-" + p.text;
        if (lastStatus[code] !== key) {
          u.log(name + "：补查状态 " + p.finish + "/" + p.need + " - " + p.text);
          lastStatus[code] = key;
        }
      }
    }
  }
  if (recovered) await secP_getUserInfo(u, S);
  codes = Object.keys(S.pending);
  if (codes.length) {
    u.log("联通助理：仍待补领 " + codes.map(function (c) { return S.pending[c]; }).join("、"));
  }
  return recovered;
}

async function secP_finalizeShareAiTask(u, S) {
  // 源 sec_finalize_share_ai_task（分享互看后补领）；主流程未直接调用，保留移植
  if (!S.shareTaskCode) return false;
  secP_trackPending(S, S.shareTaskCode, S.shareTaskName);
  var latest = await secP_refreshSnapshot(u, S, S.shareTaskCode, S.shareTaskName, 5, 1);
  if (!latest) {
    await secP_refreshContext(u, S, true);
    latest = await secP_refreshSnapshot(u, S, S.shareTaskCode, S.shareTaskName, 5, 1);
  }
  if (!latest) { u.log("联通助理-分享AI助手对话：互看后未查询到任务状态"); return false; }
  var p = secP_parseTask(latest);
  if (p.text === "待领取" || (p.need > 0 && p.finish >= p.need)) {
    u.log("联通助理-分享AI助手对话：互看完成，尝试领取奖励");
    var st = await secP_receivePoints(u, S, S.shareTaskCode, S.shareTaskName);
    if (st === "received" || st === "auto") { await secP_getUserInfo(u, S); return true; }
    if (st === "pending") {
      await secP_recoverPending(u, S, 2, 3, true); // 源 delay=6s，Loon 缩短
      if (!S.pending[S.shareTaskCode]) return true;
    }
  }
  u.log("联通助理-分享AI助手对话：互看后状态 " + p.finish + "/" + p.need + " - " + p.text);
  return false;
}

// ---------- 主入口：安全管家 ----------
async function securityButlerTask(u, isQueryOnly) {
  var S = secP_state(u);
  u.log("==== 联通安全管家 ====");
  if (!secP_ecs(u)) { u.log("安全管家: 缺少 ecs_token，跳过"); return; }
  try {
    // sec_wx_login：USE_WX_HOST 微信桥接 Loon 无法实现，跳过（见文件头注明）
    u.log("联通助理: 微信桥接（USE_WX_HOST）Loon 跳过，使用联通票据登录");
    S.wxToken = ""; S.xcxOpenid = ""; S.jfRequestId = "";
    if (!S.wxToken) {
      await secP_getTicketByNative(u, S);
      if (!S.ticket1) return;
      await secP_getAuthToken(u, S);
      if (!S.token) return;
    }
    await secP_getTicketForJF(u, S);
    if (!S.ticket) return;
    S.oldJFPoints = null;
    await secP_getUserInfo(u, S);
    if (isQueryOnly) { u.log("联通助理积分：[查询模式] 跳过任务执行"); return; }
    await secP_treasureTask(u, S);
    await secP_getSecretKey(u, S);
    await secP_executeAllTasks(u, S);
    u.log("等待积分到账，等待一会...");
    await secP_recoverPending(u, S, 2, 3, true); // 源 rounds=2, delay=12s → Loon 3s
    await sleep(3000);
    await secP_getUserInfo(u, S);
  } catch (e) { u.log("安全管家: 异常: " + e); }
}

// ---------- 爱听积分查询（aiting_query_integral 等） ----------
// 依赖爱听业务票据（源 self.aiting_biz_ticket/aiting_pageid/aiting_partners_id/
// aiting_client_type/aiting_well_url，由本段外流程填充）；u 上无此字段则跳过。
function secP_aitingState(u) {
  return {
    bizTicket: u.aitingBizTicket || u.aiting_biz_ticket || "",
    pageid: u.aitingPageid || u.aiting_pageid || "s789081246969976832",
    partnersId: u.aitingPartnersId || u.aiting_partners_id || "1564",
    clientType: u.aitingClientType || u.aiting_client_type || "aiting_ios",
    wellUrl: u.aitingWellUrl || u.aiting_well_url || "",
    secretKey: u.aitingSecretKey || ""
  };
}
function secP_aitingReferer(A) {
  return A.wellUrl || ("https://m.jf.10010.com/ts-mobile/well/" + A.pageid +
    "?partnersId=" + A.partnersId + "&type=02&ticket=" + A.bizTicket);
}
async function secP_aitingSecretKey(u, A) {
  if (A.secretKey) return A.secretKey;
  try {
    var res = await req("GET", "https://m.jf.10010.com/jf-external-application/jftask/getSecretKey",
      secP_aitingHeaders(A), null);
    var j = res && res.json;
    var secret = j && j.data && j.data.secretKey;
    if (j && j.code === "0000" && secret) {
      A.secretKey = secret; u.aitingSecretKey = secret;
      return secret;
    }
    u.log("爱听任务: getSecretKey 失败 - " + secP_summary(j));
  } catch (e) { u.log("爱听任务: getSecretKey 异常: " + e); }
  return "";
}
function secP_aitingHeaders(A, signature) {
  var h = {
    "ticket": secP_unquote(A.bizTicket), "pageid": A.pageid,
    "clienttype": A.clientType, "partnersid": A.partnersId,
    "content-type": "application/json;charset=UTF-8",
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@13.0200};ltst;OSVersion/16.6",
    "Origin": "https://m.jf.10010.com", "Host": "m.jf.10010.com"
  };
  if (signature) { Object.assign(h, signature); h["Referer"] = secP_aitingReferer(A); }
  return h;
}
async function secP_aitingHeadersSigned(u, A) {
  var secret = await secP_aitingSecretKey(u, A);
  if (!secret) return null; // 源 build_signature_headers_aiting 无 secret 返回 {}，aiting_jf_headers 返回 None
  var ts = String(Math.round(Date.now())), nonce = secP_randStr(8);
  return secP_aitingHeaders(A, {
    "x-request-timestamp": ts, "x-request-nonce": nonce,
    "x-request-signature": hmacSha256hex(secret, nonce + ts)
  });
}
async function aitingQueryIntegral(u) {
  var A = secP_aitingState(u);
  if (!A.bizTicket) { u.log("爱听任务: 缺少爱听业务票据（aiting_biz_ticket，本段外填充），跳过积分查询"); return null; }
  try {
    var r = await secP_json(u, "POST",
      "https://m.jf.10010.com/jf-external-application/jftask/userInfo",
      secP_aitingHeaders(A), {});
    if (r.json && r.json.code === "0000") {
      var data = r.json.data || {};
      secP_log(u, "爱听任务: 积分概览 - 今日已赚 " + data.todayEarnScore +
        ", 当前余额 " + data.availableScore, true);
      return data;
    }
    u.log("爱听任务: 积分查询失败 - " + secP_summary(r.json));
  } catch (e) { u.log("爱听任务: 积分查询异常: " + e); }
  return null;
}

// ---------- 联通祝福 / openPlatLineNew ----------
async function openPlatLineNewSecUnusedSecUnused(u, toUrl) {
  try {
    var baseUrl = "https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm";
    var res = null;
    for (var attempt = 1; attempt <= 3; attempt++) {
      try {
        // 源 allow_redirects=False 取 302 Location；req 封装须不自动跟随重定向，
        // 若主文件 req 跟随重定向则此处拿不到 ticket（会 log 状态码）。
        var headers = {};
        var cookie = typeof u.cookies === "string" ? u.cookies : "";
        if (cookie) headers["Cookie"] = cookie;
        res = await req("GET", baseUrl + "?" + qs({ to_url: toUrl }), headers, null);
        break;
      } catch (e) {
        // 源代理故障转移（UNICOM_PROXY_API）在 Loon 不适用，跳过
        u.log("openPlatLineNew 第" + attempt + "次重试 - 异常: " + e);
        if (attempt === 3) return null;
        await sleep(2000);
      }
    }
    if (res && res.status === 302 && secP_header(res, "Location")) {
      var loc = secP_header(res, "Location");
      var qm = loc.match(/[?&]ticket=([^&]*)/), tm = loc.match(/[?&]type=([^&]*)/);
      var ticket = qm ? secP_unquote(qm[1]) : "";
      if (ticket) return { ticket: ticket, type: tm ? secP_unquote(tm[1]) : "", loc: loc };
      u.log("openPlatLineNew: 重定向URL中无ticket");
    } else {
      u.log("openPlatLineNew: 状态码" + (res && res.status) + " (期望302)");
    }
  } catch (e) { u.log("openPlatLineNew 异常: " + e); }
  return null;
}

async function ltzfTaskSecUnused(u) {
  // 源：UserService.wocare_available 为类级开关；Loon 用 CFG.wocareAvailable（缺省视为可用）
  if (typeof CFG !== "undefined" && CFG && CFG.wocareAvailable === false) return;
  u.log("==== 联通祝福 ====");
  try {
    await req("HEAD", "https://wocare.unisk.cn", {}, null);
  } catch (e) {
    u.log("联通祝福: 沃关怀请求超时或连接失败，本轮跳过");
    if (typeof CFG !== "undefined" && CFG) CFG.wocareAvailable = false;
    return;
  }
  // 源 channelType = WOCARE_CONSTANTS["serviceLife"]，该常量不在本段内；
  // 主文件可经 CFG.wocareServiceLife 注入，未注入时为空串（可能导致取票失败）。
  var serviceLife = (typeof CFG !== "undefined" && CFG && CFG.wocareServiceLife) || "";
  if (!serviceLife) u.log("联通祝福: CFG.wocareServiceLife 未注入（源 WOCARE_CONSTANTS 不在本段），channelType 为空");
  var targetUrl = "https://wocare.unisk.cn/mbh/getToken?" + qs({
    channelType: serviceLife, homePage: "home", duanlianjieabc: "qAz2m"
  });
  var res = await openPlatLineNew(u, targetUrl);
  if (!res || !res.ticket) { u.log("联通祝福: 获取Ticket失败"); return; }
  // 以下源步骤 wocare_getToken / wocare_getSpecificityBanner /
  // wocare_getDrawTask / wocare_loadInit（星座配对/大转盘/盲盒抽奖）均在本段外，
  // 本文件无法实现，跳过并 log；ticket 已取得供主文件后续使用。
  u.log("联通祝福: 已获取Ticket，后续沃关怀抽奖流程（wocare_*）不在移植段内，跳过");
  return res;
}

// ===== part-tt.js =====
// part-tt.js —— 中国联通 Python 脚本移植（源 1.py 行 4498-5730）
// 天天领现金 ttlxj / 通通乡村 ttxc / 联通爱听 aiting
//
// 主文件提供（此处不重复定义）：log, sleep, req, form, qs, md5, sha256hex,
//   hmacSha256hex, aesEcbEncrypt, aesCbcEncrypt, aesCbcDecrypt, rsaEncrypt,
//   CFG, maskPhone
// 账号 u：u.index, u.token, u.appId, u.mobile, u.cookies, u.log(msg), u.notifyLogs
//
// 约定假设（主文件需满足，否则对应任务会 log 跳过或失败）：
//   1. req(method,url,headers,body) 不自动跟随重定向，返回
//      {status, headers, body, text, json}；headers 含 location / set-cookie 时可读。
//   2. aesCbcEncrypt(key, iv, plaintext) 做 AES-CBC + PKCS7，返回小写 hex 字符串。
//      （源 Python: ciphertext.hex() 后再 base64(hex 的 ASCII)）
//   3. u.cookies 可为对象 {name:value} 或 "k=v; k2=v2" 字符串；本文件维护自己的
//      cookie jar 并回写 u.cookies（对象时）。
//
// 源段外常量/方法（不在 4498-5730 行内）改为 CFG 注入或 u 钩子，缺失时 log 跳过：
//   CFG.ttxcBaseUrl        TTXC_BASE_URL      （通通乡村接口基址，必填）
//   CFG.ttxcAppBaseUrl     TTXC_APP_BASE_URL  （ttGame 初始化基址，必填）
//   CFG.ttxcChannel        TTXC_CHANNEL       （默认 "225"）
//   CFG.ttxcReferer        TTXC_REFERER       （默认 epay ttGame 页）
//   CFG.ttxcNewbieSteps    TTXC_NEWBIE_STEPS  （默认按段内出现顺序）
//   CFG.ttxcHarvestWaitSeconds / CFG.ttxcGarbageWaitSeconds / CFG.ttxcGrowMaxChargePerLand
//   CFG.woreadKey          WOREAD_KEY         （沃阅读 AES key，爱听必填）
//   CFG.marketH5Ua         COMMON_CONSTANTS["MARKET_H5_UA"]
//   CFG.ltnc               环境变量 ltnc（0/1/2，默认 "2"）
//   CFG.ltncLand           环境变量 ltncLand
//   u.openPlatLineNew(url) / u.getBizchannelinfo() / u.getEpayAuthinfo(S) /
//   u.onLine() / u.ecsToken / u.unicomTokenId / u.cityInfo /
//   u.aitingJfHeaders(S, withSignature) / u.aitingReferer(S) /
//   u.aitingQueryIntegral(S) / u.woreadEncrypt(payload)
//   以上钩子存在时优先使用；不存在时用本文件内的等价/近似实现。
//
// Loon 长等待缩短（均在日志注明）：
//   - ttlxj 重试间隔 2s -> 0.5s（仍最多 30 次）
//   - ttxc 收获等待 -> 最多 1s；垃圾分类等待 -> 最多 3s
//   - aiting 阅读上报间隔 121s -> 5s（可能影响阅读档数累计，以服务端回查为准）

// ---------- 通用小工具（tt 前缀防冲突） ----------

function ttLog(u, msg, notify) {
  u.log(msg);
  if (notify && u.notifyLogs && typeof u.notifyLogs.push === "function") {
    u.notifyLogs.push(msg);
  }
}

function ttSafeInt(v, def) {
  var n = parseInt(v, 10);
  if (isNaN(n)) return def === undefined ? 0 : def;
  return n;
}

function ttRandStr(len) {
  var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var s = "";
  for (var i = 0; i < len; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s;
}

function ttUuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0;
    var v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function ttStamp14(d) {
  d = d || new Date();
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return "" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) +
    p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

function ttToday() {
  var d = new Date();
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

// base64 编码 ASCII 字符串（hex 串用），不依赖 btoa
function ttB64Ascii(str) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = "";
  for (var i = 0; i < str.length; i += 3) {
    var a = str.charCodeAt(i);
    var b = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
    var c = i + 2 < str.length ? str.charCodeAt(i + 2) : 0;
    out += chars.charAt(a >> 2);
    out += chars.charAt(((a & 3) << 4) | (b >> 4));
    out += i + 1 < str.length ? chars.charAt(((b & 15) << 2) | (c >> 6)) : "=";
    out += i + 2 < str.length ? chars.charAt(c & 63) : "=";
  }
  return out;
}

function ttSummary(res) {
  if (!res || typeof res !== "object") return String(res);
  var parts = [];
  if (res.code !== undefined) parts.push("code=" + res.code);
  var msg = res.msg || res.desc || res.message;
  if (msg) parts.push(String(msg).slice(0, 120));
  return parts.length ? parts.join(" ") : JSON.stringify(res).slice(0, 160);
}

// ---------- cookie jar / 请求封装 ----------

function ttNewState(u) {
  var jar = {};
  var c = u.cookies;
  if (c && typeof c === "object") {
    for (var k in c) if (c[k] !== undefined && c[k] !== null && c[k] !== "") jar[k] = String(c[k]);
  } else if (typeof c === "string" && c) {
    c.split(";").forEach(function (pair) {
      var idx = pair.indexOf("=");
      if (idx > 0) jar[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
    });
  }
  return { jar: jar };
}

function ttCookieHeader(S, extra) {
  var merged = {};
  var k;
  for (k in S.jar) merged[k] = S.jar[k];
  if (extra) for (k in extra) if (extra[k]) merged[k] = String(extra[k]);
  var parts = [];
  for (k in merged) parts.push(k + "=" + merged[k]);
  return parts.join("; ");
}

function ttHeaderGet(headers, name) {
  if (!headers || typeof headers !== "object") return "";
  var lower = name.toLowerCase();
  for (var k in headers) if (k.toLowerCase() === lower) return headers[k];
  return "";
}

function ttAbsorbCookies(u, S, res) {
  if (!res || !res.headers) return;
  var sc = ttHeaderGet(res.headers, "set-cookie");
  if (!sc) return;
  var list = Array.isArray(sc) ? sc : [sc];
  list.forEach(function (line) {
    String(line).split(/,(?=\s*[A-Za-z0-9_\-]+=)/).forEach(function (one) {
      var first = one.split(";")[0];
      var idx = first.indexOf("=");
      if (idx > 0) {
        var name = first.slice(0, idx).trim();
        var value = first.slice(idx + 1).trim();
        if (value) { S.jar[name] = value; (S.absorbed = S.absorbed || {})[name] = 1; } else delete S.jar[name];
      }
    });
  });
}

// body: 对象 -> JSON；字符串原样；undefined -> 无 body
async function ttReq(u, S, method, url, headers, body) {
  var h = {};
  var k;
  if (headers) for (k in headers) h[k] = headers[k];
  var hasCookie = false;
  for (k in h) if (k.toLowerCase() === "cookie") hasCookie = true;
  var crossDomain = /woread\.com\.cn/.test(String(url));
  if (!hasCookie && !crossDomain) {
    var cookie = ttCookieHeader(S);
    if (cookie) h["Cookie"] = cookie;
  }
  if (crossDomain) for (k in h) if (k.toLowerCase() === "cookie") delete h[k];
  var hasUa = false;
  for (k in h) if (k.toLowerCase() === "user-agent") hasUa = true;
  if (!hasUa) h["User-Agent"] = (typeof CORE_UA !== "undefined" && CORE_UA) || "";
  var payload = body;
  if (body !== undefined && body !== null && typeof body === "object") {
    payload = JSON.stringify(body);
    var hasCt = false;
    for (k in h) if (k.toLowerCase() === "content-type") hasCt = true;
    if (!hasCt) h["Content-Type"] = "application/json";
  }
  var res = await req(method, url, h, payload);
  ttAbsorbCookies(u, S, res);
  return res || {};
}

function ttJson(res) {
  if (!res) return {};
  var j = res.json;
  if (typeof j === "function") { try { j = j.call(res); } catch (e) { j = null; } }
  if (j && typeof j === "object") return j;
  var text = res.text || res.body || "";
  if (typeof text === "string" && text) {
    try { return JSON.parse(text); } catch (e) { return {}; }
  }
  return {};
}

function ttParseQuery(url) {
  var out = {};
  var q = String(url || "").split("?")[1] || "";
  q.split("#")[0].split("&").forEach(function (pair) {
    if (!pair) return;
    var idx = pair.indexOf("=");
    var key = idx >= 0 ? pair.slice(0, idx) : pair;
    var val = idx >= 0 ? pair.slice(idx + 1) : "";
    try { out[decodeURIComponent(key)] = decodeURIComponent(val.replace(/\+/g, " ")); }
    catch (e) { out[key] = val; }
  });
  return out;
}

function ttMarketUa() {
  return (CFG && CFG.marketH5Ua) ||
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@13.0200}";
}

// openPlatLineNew：源段外方法。优先 u 钩子，否则按爱听段内同名接口实现。
async function ttOpenPlatLineNew(u, S, targetUrl) {
  if (typeof u.openPlatLineNew === "function") return await u.openPlatLineNew(targetUrl);
  var url = "https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?to_url=" +
    encodeURIComponent(targetUrl);
  var res = await ttReq(u, S, "GET", url, { "User-Agent": (typeof CORE_UA !== "undefined" ? CORE_UA : ttMarketUa()) });
  var loc = ttHeaderGet(res.headers, "location") || "";
  var params = ttParseQuery(loc);
  if (!params.ticket) return null;
  return { ticket: params.ticket, type: params.type || "", loc: loc || targetUrl };
}

function ttBizChannelInfo(u, S) {
  if (typeof u.getBizchannelinfo === "function") return u.getBizchannelinfo();
  if (u.bizchannelinfo) return u.bizchannelinfo;
  if (CFG && CFG.bizchannelinfo) return CFG.bizchannelinfo;
  // 源 get_bizchannelinfo() 全字段
  return JSON.stringify({
    bizChannelCode: "225", disriBiz: "party", unionSessionId: "",
    stType: "", stDesmobile: "", source: "", rptId: S.rptId || "",
    ticket: "",
    tongdunTokenId: (u.cookies && u.cookies["TOKENID_COOKIE"]) || "",
    xindunTokenId: (u.cookies && (u.cookies["UNICOM_TOKENID"] || u.cookies["sdkuuid"])) || ""
  });
}

function ttEpayAuthInfo(u, S) {
  if (typeof u.getEpayAuthinfo === "function") return u.getEpayAuthinfo(S);
  if (CFG && CFG.epayAuthinfo) return CFG.epayAuthinfo;
  // 源 get_epay_authinfo() 不在移植段内，此为按 auth/check 返回字段的近似拼装
  return JSON.stringify({
    mobile: "",
    sessionId: S.sessionId || "",
    tokenId: S.tokenId || "",
    userId: ""
  });
}

// ================= 天天领现金 ttlxj =================

async function ttLxAuthorize(u, S, ticket, typeVal, refererUrl) {
  try {
    var payload = {
      response_type: "rptid",
      client_id: "73b138fd-250c-4126-94e2-48cbcc8b9cbe",
      redirect_uri: "https://epay.10010.com/ci-mps-st-web/",
      login_hint: {
        credential_type: "st_ticket",
        credential: ticket,
        st_type: typeVal,
        force_logout: true,
        source: "app_sjyyt"
      },
      device_info: {
        token_id: "chinaunicom-pro-" + Date.now() + "-" + ttRandStr(13),
        trace_id: ttRandStr(32)
      }
    };
    var res = await ttReq(u, S, "POST", "https://epay.10010.com/woauth2/v2/authorize",
      { "Origin": "https://epay.10010.com", "Referer": refererUrl }, payload);
    if (res.status === 200) return true;
    u.log("天天领现金: Authorize失败[" + res.status + "]: " + String(res.text || res.body || "").slice(0, 200));
    return false;
  } catch (e) {
    u.log("ttlxj_authorize error: " + e);
    return false;
  }
}

async function ttLxAuthCheck(u, S, depth) {
  depth = depth || 0;
  try {
    var res = await ttReq(u, S, "POST",
      "https://epay.10010.com/ps-pafs-auth-front/v1/auth/check",
      { "bizchannelinfo": ttBizChannelInfo(u, S) }, {});
    var data = ttJson(res);
    var code = data.code;
    if (code === "0000") {
      var authInfo = (data.data || {}).authInfo || {};
      S.sessionId = authInfo.sessionId || "";
      S.tokenId = authInfo.tokenId || "";
      S.epayUserId = authInfo.userId || "";
      return true;
    } else if (code === "2101000100") {
      var loginUrl = (data.data || {}).woauth_login_url;
      if (loginUrl && depth < 3) return await ttLxLogin(u, S, loginUrl, depth);
      return false;
    } else {
      u.log("天天领现金: AuthCheck失败[" + code + "]: " + (data.msg || ""));
      return false;
    }
  } catch (e) {
    u.log("ttlxj_auth_check error: " + e);
    return false;
  }
}

async function ttLxLogin(u, S, loginUrl, depth) {
  try {
    var fullUrl = loginUrl +
      "https://epay.10010.com/ci-mcss-party-web/clockIn/?bizFrom=225&bizChannelCode=225";
    var res = await ttReq(u, S, "GET", fullUrl, {});
    var loc = ttHeaderGet(res.headers, "location");
    if (res.status === 302 && loc) {
      var rptid = ttParseQuery(loc).rptid || "";
      if (rptid) {
        S.rptId = rptid;
        return await ttLxAuthCheck(u, S, (depth || 0) + 1);
      }
      u.log("天天领现金: Login跳转后无rptid");
    } else {
      u.log("天天领现金: Login失败[" + res.status + "]" + (res.error ? " error=" + res.error : "") + " cookies=" + Object.keys(S.jar || {}).join(","));
    }
    return false;
  } catch (e) {
    u.log("ttlxj_login error: " + e);
    return false;
  }
}

async function ttLxDoTasks(u, S) {
  var headers = {
    "bizchannelinfo": ttBizChannelInfo(u, S),
    "authinfo": ttEpayAuthInfo(u, S)
  };
  var res = await ttReq(u, S, "POST",
    "https://epay.10010.com/ci-mcss-party-front/v1/ttlxj/userDrawInfo", headers, {});
  if (!res || !res.status) return;
  var data = ttJson(res);
  if (data.code === "0000") {
    var dayOfWeek = (data.data || {}).dayOfWeek || "";
    var drawKey = "day" + dayOfWeek;
    var hasNotClockedIn = (data.data || {})[drawKey] === "1";
    if (hasNotClockedIn) {
      ttLog(u, "天天领现金: 今天未打卡", true);
      var todayJs = new Date().getDay(); // 0=周日，与源 (weekday()+1)%7 一致
      var drawType = todayJs === 0 ? "C" : "B";
      await ttLxUnifyDrawNew(u, S, drawType);
    } else {
      ttLog(u, "天天领现金: 今天已打卡", true);
    }
  } else {
    u.log("天天领现金: 查询失败: " + (data.msg || ""));
  }
}

async function ttLxUnifyDrawNew(u, S, drawType) {
  var headers = {
    "bizchannelinfo": ttBizChannelInfo(u, S),
    "authinfo": ttEpayAuthInfo(u, S),
    "Content-Type": "application/x-www-form-urlencoded"
  };
  var reqData = { drawType: drawType, bizFrom: "225", activityId: "TTLXJ20210330" };
  var res = await ttReq(u, S, "POST",
    "https://epay.10010.com/ci-mcss-party-front/v1/ttlxj/unifyDrawNew",
    headers, form(reqData));
  if (!res || !res.status) return;
  var data = ttJson(res);
  if (data.code === "0000") {
    var result = data.data || {};
    var code = result.returnCode;
    if (code !== undefined && code !== null && ["0", "0000"].indexOf(String(code)) < 0) {
      u.log("天天领现金: 抽奖未完成[" + code + "]: " + (result.returnMsg || "业务失败"));
      return;
    }
    var prize = result.prizeName;
    ttLog(u, "天天领现金: " + (prize ? "抽奖成功: " + prize : "请求已处理，未返回奖品"), true);
  } else {
    u.log("天天领现金: 抽奖失败: " + (data.msg || ""));
  }
}

async function ttLxQueryAvailable(u, S) {
  var headers = {
    "bizchannelinfo": ttBizChannelInfo(u, S),
    "authinfo": ttEpayAuthInfo(u, S)
  };
  var res = await ttReq(u, S, "POST",
    "https://epay.10010.com/ci-mcss-party-front/v1/ttlxj/queryAvailable", headers, {});
  if (!res || !res.status) return;
  var data = ttJson(res);
  if (data.code === "0000") {
    var d = data.data || {};
    var code = d.returnCode;
    if (code !== undefined && code !== null && ["0", "0000"].indexOf(String(code)) < 0) {
      u.log("天天领现金: 查询余额未完成[" + code + "]: " + (d.returnMsg || "业务失败"));
      return;
    }
    var amountRaw = ttSafeInt(d.availableAmount);
    var msg = "天天领现金: 可用立减金: " + (amountRaw / 100).toFixed(2) + "元";
    var sevenDay = ttSafeInt(d.sevenDayExpireAmount);
    if (sevenDay > 0) msg += ", 7天内过期立减金: " + (sevenDay / 100).toFixed(2) + "元";
    var minExpAmt = ttSafeInt(d.minExpireAmount);
    var minExpDate = d.minExpireDate;
    if (minExpAmt > 0 && minExpDate) {
      msg += ", 最早过期立减金: " + (minExpAmt / 100).toFixed(2) + "元 -- " + minExpDate + "过期";
    }
    ttLog(u, msg, true);
  } else {
    u.log("天天领现金: 查询余额失败: " + (data.msg || ""));
  }
}

async function ttlxjTask(u, isQueryOnly) {
  u.log("==== 天天领现金 ====");
  var S = ttNewState(u);
  for (var attempt = 1; attempt <= 2; attempt++) {
    try {
      var ticketRes = await ttOpenPlatLineNew(u, S, "https://epay.10010.com/ci-mps-st-web/ttlxj/");
      if (!ticketRes || !ticketRes.ticket) {
        if (attempt < 2) {
          u.log("天天领现金: 获取Ticket失败，正在重试 (" + attempt + "/2)...");
          await sleep(500); // 源 2s，Loon 缩短
          continue;
        }
        u.log("天天领现金: 获取Ticket失败，已达最大重试次数，跳过任务");
        return;
      }
      if (await ttLxAuthorize(u, S, ticketRes.ticket, ticketRes.type, ticketRes.loc)) {
        if (await ttLxAuthCheck(u, S)) {
          if (isQueryOnly) {
            await ttLxQueryAvailable(u, S);
            return;
          }
          await ttLxDoTasks(u, S);
          await ttLxQueryAvailable(u, S);
          break;
        }
        // 源代码此处 auth_check 失败时不重试、直接进入下一轮循环（无日志），照此
      } else {
        if (attempt < 2) {
          u.log("天天领现金: 授权失败，正在重试 (" + attempt + "/2)...");
          await sleep(500); // 源 2s，Loon 缩短
        } else {
          u.log("天天领现金: 授权失败，已达最大重试次数");
        }
      }
    } catch (e) {
      if (attempt < 2) {
        u.log("天天领现金: 任务异常 (" + e + ")，正在重试 (" + attempt + "/2)...");
        await sleep(500); // 源 2s，Loon 缩短
      } else {
        u.log("天天领现金: 任务异常: " + e);
      }
    }
  }
}

// ================= 通通乡村 ttxc =================

function ttXcCfg() {
  var c = CFG || {};
  return {
    baseUrl: c.ttxcBaseUrl || "",
    appBaseUrl: c.ttxcAppBaseUrl || "",
    channel: c.ttxcChannel !== undefined ? c.ttxcChannel : "225",
    referer: c.ttxcReferer || "https://epay.10010.com/cu-ca-game-web/index.html?channel=qdqp",
    newbieSteps: c.ttxcNewbieSteps || ["G03", "G03_2", "G04", "G05", "G09", "G10", "G11", "G12"],
    harvestWaitMs: Math.min(ttSafeInt(c.ttxcHarvestWaitSeconds, 1) * 1000, 1000),
    garbageWaitMs: Math.min(ttSafeInt(c.ttxcGarbageWaitSeconds, 3) * 1000, 3000),
    growMaxCharge: ttSafeInt(c.ttxcGrowMaxChargePerLand, 10) || 10
  };
}

var TT_H5_UA = "Mozilla/5.0 (Linux; Android 10; MI 8 Build/QKQ1.190828.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36; unicom{version:android@11.0802,desmobile:0};devicetype{deviceBrand:Xiaomi,deviceModel:MI 8}";
function ttXcHeaders(u, S, auth, ecs) {
  var headers = {
    "user-agent": TT_H5_UA,
    "content-type": "application/json",
    "accept": "*/*",
    "origin": "https://epay.10010.com",
    "referer": S.cfg.referer,
    "x-requested-with": "com.sinovatech.unicom.ui"
  };
  if (auth && S.token) headers["authorization"] = S.token;
  var cookie;
  if (ecs) {
    var parts = [];
    if (S.ecsToken) parts.push("ecs_token=" + S.ecsToken);
    for (var cn in (S.absorbed || {})) if (cn !== "ecs_token" && S.jar[cn]) parts.push(cn + "=" + S.jar[cn]);
    cookie = parts.join("; ");
  } else cookie = ttCookieHeader(S);
  if (cookie) headers["Cookie"] = cookie;
  return headers;
}

async function ttXcPost(u, S, path, payload, opts) {
  opts = opts || {};
  var auth = opts.auth !== false;
  var withUser = opts.withUser !== false;
  var data = {};
  var k;
  if (payload) for (k in payload) data[k] = payload[k];
  if (withUser && data.userId === undefined) data.userId = S.userId || "";
  if (data.channel === undefined) data.channel = S.cfg.channel;
  var res = await ttReq(u, S, "POST", S.cfg.baseUrl + path,
    ttXcHeaders(u, S, auth, opts.ecs), data);
  S.lastStatus = res && res.status;
  if (!res || !res.status) return {};
  var result = ttJson(res);
  [result, result.data].forEach(function (value) {
    if (value && typeof value === "object") {
      var level = value.chargeLevel;
      if (level && typeof level === "object" && typeof level.carbonNum === "number") {
        S.carbon = Math.max(0, level.carbonNum);
      }
    }
  });
  return result;
}

async function ttXcFinishWoauth(u, S, loginUrl) {
  // 源 self.request 默认跟随重定向并吸收 cookie 后在最终页取 var token；此处手工跟随
  var res = null, cur = loginUrl, ref = "https://epay.10010.com/";
  for (var hop = 0; hop < 8; hop++) {
    res = await ttReq(u, S, "GET", cur, { "Referer": ref, "User-Agent": TT_H5_UA });
    if (!res || !res.status) return false;
    var loc0 = ttHeaderGet(res.headers, "location");
    if (res.status >= 300 && res.status < 400 && loc0) { ref = cur; cur = loc0; continue; }
    break;
  }
  var match = /var token = "([^"]+)"/.exec((res && (res.text || res.body)) || "");
  if (!match) { u.log("通通乡村: woauth 页面无 token (状态码" + (res && res.status) + ")"); return false; }
  var nextUrl = "https://epay.10010.com/woauth2/after-collected-device-digest" +
    "?deviceDigestTraceId=&deviceDigestTokenId=&token=" + match[1] + "&source=app_sjyyt";
  var referer = loginUrl;
  for (var i = 0; i < 6; i++) {
    res = await ttReq(u, S, "GET", nextUrl,
      { "Referer": referer, "User-Agent": TT_H5_UA });
    if (!res || !res.status) return false;
    var location = ttHeaderGet(res.headers, "location");
    if (!location) return res.status === 200;
    referer = nextUrl;
    nextUrl = location;
  }
  return false;
}

async function ttXcInitTtgame(u, S) {
  if (S.ecsToken) S.jar["ecs_token"] = S.ecsToken;
  var url = S.cfg.appBaseUrl + "/v1/login/ttGame?channel=" + S.cfg.channel + "&rptId=";
  var data = {};
  for (var attempt = 1; attempt <= 3; attempt++) {
    var res = await ttReq(u, S, "POST", url,
      ttXcHeaders(u, S, false, true), { unicomTokenId: S.unicomTokenId || "" });
    data = ttJson(res);
    if (String(data.code) === "0000") return true;
    if (String(data.code) === "4003" && data.data && await ttXcFinishWoauth(u, S, data.data)) {
      res = await ttReq(u, S, "POST", url,
        ttXcHeaders(u, S, false, true), { unicomTokenId: S.unicomTokenId || "" });
      data = ttJson(res);
      if (String(data.code) === "0000") return true;
    }
    if (attempt < 3) await sleep(1000); // 源 2s，Loon 缩短
  }
  u.log("通通乡村: 初始化失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

function ttXcNewbieDone(S) {
  var steps = S.newbieList;
  if (!Array.isArray(steps)) return true;
  return S.cfg.newbieSteps.every(function (s) { return steps.indexOf(s) >= 0; });
}

function ttXcNewbieNeed(S, step) {
  return Array.isArray(S.newbieList) && S.newbieList.indexOf(step) < 0;
}

async function ttXcUpdateNick(u, S) {
  var mobile = u.mobile || "";
  var nick = mobile.slice(-4) || String(1000 + Math.floor(Math.random() * 9000));
  var data = await ttXcPost(u, S, "/user/v1/updateNick", { nickName: nick });
  if (data.code === 0) {
    S.nickName = nick;
    u.log("通通乡村: 已设置昵称 " + nick);
    return true;
  }
  u.log("通通乡村: 设置昵称失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

async function ttXcLogin(u, S, updateNick) {
  if (!S.ecsToken && typeof u.onLine === "function") {
    await u.onLine();
    S.ecsToken = u.ecs_token || u.ecsToken || S.jar["ecs_token"] || "";
    S.unicomTokenId = u.unicomTokenId || S.unicomTokenId;
  }
  if (!S.ecsToken) {
    u.log("通通乡村: 缺少 ecs_token，跳过");
    return false;
  }
  if (!await ttXcInitTtgame(u, S)) return false;
  var data = await ttXcPost(u, S, "/user/v1/login", null,
    { auth: false, withUser: false, ecs: true });
  if (data.code !== 0) {
    u.log("通通乡村: 登录失败[" + data.code + "]: " + (data.msg || ""));
    return false;
  }
  var user = data.data || {};
  if (!user.userId && user.userInfo) user = user.userInfo;
  if (!user.userId && user.user) user = user.user;
  S.userId = user.userId || "";
  S.token = user.token || user.accessToken || data.token || "";
  S.chargeLevel = user.chargeLevel || data.chargeLevel || {};
  S.carbon = Math.max(0, ttSafeInt(S.chargeLevel.carbonNum));
  S.seedBag = null;
  S.newbieList = user.newbieList;
  S.nickName = user.nickName || "";
  if (!S.userId || !S.token) {
    u.log("通通乡村: 登录响应缺少 userId/token 状态码" + (S.lastStatus || "") +
      " 字段[" + Object.keys(data).join(",") + "] data字段[" +
      (data.data && typeof data.data === "object" ? Object.keys(data.data).join(",") : typeof data.data) + "]");
    return false;
  }
  ttLog(u, "通通乡村: 登录成功，碳能量" + (S.chargeLevel.carbonNum || 0) +
    "g，生态值" + (S.chargeLevel.ecologyAmount || 0), true);
  if (updateNick && !S.nickName && ttXcNewbieDone(S)) await ttXcUpdateNick(u, S);
  return true;
}

async function ttXcNewbieMark(u, S, step) {
  var target = [];
  for (var i = 0; i < S.cfg.newbieSteps.length; i++) {
    target.push(S.cfg.newbieSteps[i]);
    if (S.cfg.newbieSteps[i] === step) break;
  }
  var data = await ttXcPost(u, S, "/user/v1/newbie", { newbieList: target, type: 1 });
  if (data.code === 0) {
    S.newbieList = data.data || target;
    return true;
  }
  u.log("通通乡村: 新手步骤" + step + "失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

async function ttXcGetLands(u, S) {
  var level = S.chargeLevel || {};
  var land = ttSafeInt(CFG && CFG.ltncLand) || ttSafeInt(level.land);
  if (land <= 0) {
    var rank = ttSafeInt(level.level, 1);
    land = rank >= 15 ? 6 : rank >= 10 ? 5 : 4;
  }
  var data = await ttXcPost(u, S, "/plant/v1/user", { land: land });
  if (data.code !== 0) {
    u.log("通通乡村: 获取土地失败[" + data.code + "]: " + (data.msg || ""));
    return [];
  }
  return data.data || [];
}

async function ttXcGetPlantId(u, S) {
  var data = await ttXcPost(u, S, "/client/v1/plant/page",
    { itemType: "SPE", pageNum: 1, pageSize: 20 });
  var items = (data.data || {}).list || [];
  return items.length ? (items[0].itemNo || "") : "";
}

function ttXcFirstNewbieLand(lands) {
  var active = null, empty = null;
  lands.forEach(function (land) {
    if (!active && (land.status === 2 || land.status === 3) &&
        land.plant && land.plant.plantId) active = land;
    if (!empty && land.status === 1) empty = land;
  });
  return active || empty;
}

async function ttXcNewbieChargeLand(u, S) {
  var lands = await ttXcGetLands(u, S);
  var active = lands.filter(function (land) {
    return land.status === 3 && land.plant && land.plant.plantId;
  });
  var preferred = null;
  active.forEach(function (land) {
    if (!preferred && ["0", "1"].indexOf(String(land.plant.curLevel)) >= 0) preferred = land;
  });
  return preferred || (active.length ? active[0] : null);
}

async function ttXcHarvestLand(u, S, land, newbie) {
  if (!land) return null;
  var plant = land.plant || {};
  var plantId = plant.plantId;
  var landIndex = land.landIndex;
  if (!plantId || !landIndex) return null;
  if (land.status === 2 && S.cfg.harvestWaitMs > 0) {
    await sleep(S.cfg.harvestWaitMs); // 源 TTXC_HARVEST_WAIT_SECONDS，Loon 最多 1s
  }
  var path = newbie ? "/plant/v1/newHarvest" : "/plant/v1/harvest";
  var data = await ttXcPost(u, S, path, { landIndex: landIndex, plantId: plantId });
  if (data.code === 0) {
    u.log("通通乡村: 地块" + landIndex + "收获成功");
    return data.data || { landIndex: landIndex, status: 1, plant: null };
  }
  u.log("通通乡村: 地块" + landIndex + "收获失败[" + data.code + "]: " + (data.msg || ""));
  return null;
}

async function ttXcChargeLand(u, S, land, mock) {
  if (!land) return false;
  var plant = land.plant || {};
  var plantId = plant.plantId;
  var landIndex = land.landIndex;
  if (!plantId || !landIndex) return false;
  var carbon = S.carbon || 0;
  if ((mock === undefined || mock === null) && carbon < 50) {
    u.log("通通乡村: 碳值" + carbon + "g不足一次充能，停止");
    return null;
  }
  var data = await ttXcPost(u, S, "/plant/v1/charge",
    { landIndex: landIndex, plantId: plantId, mock: mock === undefined ? null : mock });
  if (data.code === 0) {
    if ((mock === undefined || mock === null) &&
        !(data.chargeLevel && typeof data.chargeLevel === "object") &&
        !((data.data || {}).chargeLevel && typeof (data.data || {}).chargeLevel === "object")) {
      S.carbon = Math.max(0, carbon - 50);
    }
    u.log("通通乡村: 地块" + landIndex + "充能成功");
    var result = data.data || {};
    if (result && !result.plant && Object.keys(result).length) result.plant = plant;
    return Object.keys(result).length ? result : land;
  }
  u.log("通通乡村: 地块" + landIndex + "充能失败[" + data.code + "]: " + (data.msg || ""));
  return null;
}

async function ttXcNewbieTask(u, S) {
  if (ttXcNewbieDone(S)) return false;
  var farmSteps = ["G03", "G03_2", "G04", "G05", "G09", "G10"];
  var needFarm = farmSteps.some(function (s) { return ttXcNewbieNeed(S, s); });
  var lands = needFarm ? await ttXcGetLands(u, S) : [];
  var plantId = "";
  var current = needFarm ? ttXcFirstNewbieLand(lands) : null;
  if (needFarm) {
    await ttXcPost(u, S, "/client/v1/plant/type", {});
    plantId = await ttXcGetPlantId(u, S);
    if (!plantId) {
      u.log("通通乡村: 新手任务缺少作物ID");
      return false;
    }
  }
  if (ttXcNewbieNeed(S, "G03") && !await ttXcNewbieMark(u, S, "G03")) return false;
  if (ttXcNewbieNeed(S, "G03_2")) {
    var hasCrop = current && (current.status === 2 || current.status === 3) &&
      current.plant && current.plant.plantId;
    if (!hasCrop) {
      var buy = await ttXcPost(u, S, "/client/v1/plant/buy",
        { plantId: plantId, gameCfgId: "" });
      if (buy.code !== 0) {
        u.log("通通乡村: 新手购买作物失败[" + buy.code + "]: " + (buy.msg || ""));
        return false;
      }
    }
    if (!await ttXcNewbieMark(u, S, "G03_2")) return false;
  }
  if (ttXcNewbieNeed(S, "G04")) {
    if (!current || !current.landIndex) {
      u.log("通通乡村: 新手任务缺少可种植地块");
      return false;
    }
    if (!((current.status === 2 || current.status === 3) &&
          current.plant && current.plant.plantId)) {
      var planting = await ttXcPost(u, S, "/plant/v1/planting",
        { landIndex: current.landIndex, plantId: plantId });
      if (planting.code !== 0) {
        u.log("通通乡村: 新手种植失败[" + planting.code + "]: " + (planting.msg || ""));
        return false;
      }
      current = planting.data ||
        { landIndex: current.landIndex, status: 3, plant: { plantId: plantId } };
    }
    if (!await ttXcNewbieMark(u, S, "G04")) return false;
  }
  if (ttXcNewbieNeed(S, "G05")) {
    if (!(current && current.plant)) current = ttXcFirstNewbieLand(await ttXcGetLands(u, S));
    current = await ttXcChargeLand(u, S, current);
    if (!current || !await ttXcNewbieMark(u, S, "G05")) return false;
  }
  if (ttXcNewbieNeed(S, "G09")) {
    var plant = (current || {}).plant || {};
    var level = String(plant.curLevel || "");
    if (!(current && current.status === 3 && plant.plantId &&
          ["", "0", "1"].indexOf(level) >= 0)) {
      current = await ttXcNewbieChargeLand(u, S);
    }
    current = await ttXcChargeLand(u, S, current, 1);
    if (!current || !await ttXcNewbieMark(u, S, "G09")) return false;
  }
  if (ttXcNewbieNeed(S, "G10")) {
    if (!(current && current.plant)) current = ttXcFirstNewbieLand(await ttXcGetLands(u, S));
    if (!await ttXcHarvestLand(u, S, current, true) ||
        !await ttXcNewbieMark(u, S, "G10")) return false;
  }
  if (ttXcNewbieNeed(S, "G11") && !await ttXcNewbieMark(u, S, "G11")) return false;
  if (ttXcNewbieNeed(S, "G12")) {
    if (!S.nickName && !await ttXcUpdateNick(u, S)) return false;
    if (!await ttXcNewbieMark(u, S, "G12")) return false;
  }
  u.log("通通乡村: 新手任务已完成");
  return true;
}

async function ttXcSign(u, S, isQueryOnly) {
  var info = await ttXcPost(u, S, "/client/v1/sign/info", {});
  var code = (info.data || {}).signinCode;
  if (!code) {
    u.log("通通乡村: 获取签到码失败");
    return;
  }
  var user = await ttXcPost(u, S, "/client/v1/sign/user", { code: code });
  var lastTime = String((user.data || {}).lastSigninTime || "");
  if (lastTime.slice(0, 10) === ttToday()) {
    ttLog(u, "通通乡村: 今日已签到", true);
    return;
  }
  if (isQueryOnly) {
    ttLog(u, "通通乡村: 今日未签到", true);
    return;
  }
  var data = await ttXcPost(u, S, "/client/v1/sign/signIn", { code: code });
  if (data.code === 0) {
    var signData = data.data || {};
    var keepValue = ttSafeInt(signData.keepSigninValue ||
      signData.lastKeepSigninValue || signData.totalSigninValue);
    var awardItems = (info.data || {}).awards || [];
    var energy = 0;
    for (var i = 0; i < awardItems.length; i++) {
      if (awardItems[i].awardType === "KEEP" &&
          ttSafeInt(awardItems[i].signinValue) === keepValue) {
        energy = ttSafeInt(awardItems[i].carbonEnergyAmount);
        break;
      }
    }
    if (!energy) {
      var chargeLevel = data.chargeLevel || {};
      var before = ttSafeInt((S.chargeLevel || {}).carbonNum);
      var after = ttSafeInt(chargeLevel.carbonNum);
      energy = Math.max(after - before, 0);
    }
    if (data.chargeLevel) S.chargeLevel = data.chargeLevel || S.chargeLevel;
    ttLog(u, energy ? "通通乡村: 签到成功 +" + energy + "g" : "通通乡村: 签到成功", true);
  } else {
    u.log("通通乡村: 签到失败[" + data.code + "]: " + (data.msg || ""));
  }
}

async function ttXcGetTasks(u, S) {
  var data = await ttXcPost(u, S, "/client/v1/task/list", {});
  if (data.code !== 0) {
    u.log("通通乡村: 获取任务列表失败[" + data.code + "]: " + (data.msg || ""));
    return [];
  }
  var tasks = [];
  (data.data || []).forEach(function (group) {
    (group.taskList || []).forEach(function (task) {
      task.taskGroupName = group.taskGroupName || "";
      tasks.push(task);
    });
  });
  return tasks;
}

async function ttXcFinishTask(u, S, task) {
  var taskId = task.taskCode;
  if (!taskId) return false;
  var data = await ttXcPost(u, S, "/client/v1/task/finish", { taskId: taskId });
  var name = task.taskTitle || taskId;
  if (data.code === 0) {
    u.log("通通乡村: 领取[" + name + "]成功 +" + (task.carbonEnergyAmount || 0) + "g");
    return true;
  }
  u.log("通通乡村: 领取[" + name + "]失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

async function ttXcDoTask(u, S, task) {
  var data = await ttXcPost(u, S, "/client/v1/task/do", { taskId: task.taskCode });
  var name = task.taskTitle || task.taskCode || "";
  if (data.code === 0) {
    u.log("通通乡村: 已执行[" + name + "]");
    return true;
  }
  u.log("通通乡村: 执行[" + name + "]失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

async function ttXcClaimReadyTasks(u, S, tasks, claimed) {
  var count = 0;
  for (var i = 0; i < tasks.length; i++) {
    var taskId = tasks[i].taskCode;
    if (tasks[i].taskStatus === "UNCLA" && !claimed[taskId]) {
      if (await ttXcFinishTask(u, S, tasks[i])) {
        claimed[taskId] = true;
        count++;
      }
    }
  }
  return count;
}

async function ttXcDoJumpTasks(u, S, tasks) {
  var count = 0;
  for (var i = 0; i < tasks.length; i++) {
    var task = tasks[i];
    if (task.taskType === "GAME" && task.taskStatus === "UNDO" && task.jumpUrl) {
      if (await ttXcDoTask(u, S, task)) count++;
      await sleep(1000);
    }
  }
  return count;
}

async function ttXcDoGarbageTask(u, S, tasks) {
  var task = null;
  tasks.forEach(function (t) {
    if (!task && t.taskType === "GAME" && t.taskStatus === "UNDO" &&
        String(t.taskTitle || "").indexOf("垃圾分类") >= 0) task = t;
  });
  if (!task) return false;
  var start = await ttXcPost(u, S, "/user/v1/start", {});
  var answerNo = (start.data || {}).answerNo;
  if (!answerNo) {
    u.log("通通乡村: 垃圾分类开始失败");
    return false;
  }
  u.log("通通乡村: 垃圾分类等待 " + (S.cfg.garbageWaitMs / 1000) +
    "s（源 TTXC_GARBAGE_WAIT_SECONDS，Loon 缩短）");
  await sleep(S.cfg.garbageWaitMs);
  var data = await ttXcPost(u, S, "/user/v1/finish", { answerNo: answerNo });
  if (data.code === 0) {
    u.log("通通乡村: 垃圾分类已通关");
    return true;
  }
  u.log("通通乡村: 垃圾分类通关失败[" + data.code + "]: " + (data.msg || ""));
  return false;
}

async function ttXcPrepareNewbieEnergy(u, S, claimed) {
  await ttXcSign(u, S, false);
  var tasks = await ttXcGetTasks(u, S);
  await ttXcClaimReadyTasks(u, S, tasks, claimed);
  await ttXcDoJumpTasks(u, S, tasks);
  await ttXcDoGarbageTask(u, S, tasks);
  tasks = await ttXcGetTasks(u, S);
  await ttXcClaimReadyTasks(u, S, tasks, claimed);
}

async function ttXcPlantLand(u, S, landIndex, plantId) {
  plantId = plantId || await ttXcGetPlantId(u, S);
  if (!plantId || !landIndex) return null;
  if (S.seedBag === null || S.seedBag === undefined) {
    var bag = await ttXcPost(u, S, "/user/v1/items");
    if (bag.code !== 0 || !Array.isArray(bag.data)) {
      u.log("通通乡村: 种子背包查询失败，暂停购种");
      return null;
    }
    S.seedBag = {};
    bag.data.forEach(function (item) {
      if (item.itemId) S.seedBag[item.itemId] = Math.max(0, ttSafeInt(item.count));
    });
  }
  var seeds = S.seedBag[plantId] || 0;
  if (seeds <= 0) {
    var carbon = S.carbon || 0;
    if (carbon < 150) {
      u.log("通通乡村: 碳值" + carbon + "g，不足种子100g及一次充能50g，停止购种");
      return null;
    }
    var bought = await ttXcPost(u, S, "/client/v1/plant/buy",
      { plantId: plantId, gameCfgId: "" });
    if (bought.code !== 0) {
      u.log("通通乡村: 购种失败 " + (bought.msg || ""));
      return null;
    }
    if (!(bought.chargeLevel && typeof bought.chargeLevel === "object") &&
        !((bought.data || {}).chargeLevel &&
          typeof (bought.data || {}).chargeLevel === "object")) {
      S.carbon = Math.max(0, carbon - 100);
    }
    seeds = Math.max(1, ttSafeInt((bought.data || {}).now, 1));
    S.seedBag[plantId] = seeds;
  }
  var data = await ttXcPost(u, S, "/plant/v1/planting",
    { landIndex: landIndex, plantId: plantId });
  if (data.code === 0) {
    S.seedBag[plantId] = Math.max(0, seeds - 1);
    u.log("通通乡村: 已在地块" + landIndex + "种植作物");
    return { landIndex: landIndex, status: 3, plant: { plantId: plantId } };
  }
  u.log("通通乡村: 地块" + landIndex + "种植失败[" + data.code + "]: " + (data.msg || ""));
  return null;
}

async function ttXcEnsurePlantedLands(u, S, lands, needed) {
  var active = lands.filter(function (l) {
    return (l.status === 2 || l.status === 3) && l.plant && l.plant.plantId;
  });
  var empty = lands.filter(function (l) { return l.status === 1; });
  if (!empty.length) return active;
  var plantId = await ttXcGetPlantId(u, S);
  if (!plantId) return active;
  for (var i = 0; i < empty.length; i++) {
    if (needed !== undefined && needed !== null && active.length >= needed) break;
    var planted = await ttXcPlantLand(u, S, empty[i].landIndex, plantId);
    if (planted) active.push(planted);
  }
  return active;
}

async function ttXcHarvestAndReplant(u, S, land) {
  var harvested = await ttXcHarvestLand(u, S, land, false);
  return harvested && land ? await ttXcPlantLand(u, S, land.landIndex) : null;
}

async function ttXcGrowLandToHarvest(u, S, land) {
  var current = land;
  if (current.status === 2) {
    await ttXcHarvestAndReplant(u, S, current);
    return;
  }
  var charged = 0;
  while (current.status === 3 && charged < S.cfg.growMaxCharge) {
    current = await ttXcChargeLand(u, S, current);
    if (!current) return;
    charged++;
    if (current.status === 2) {
      await ttXcHarvestAndReplant(u, S, current);
      return;
    }
    if (charged < S.cfg.growMaxCharge) await sleep(1000);
  }
  if (current.status === 3) {
    u.log("通通乡村: 地块" + current.landIndex + "催熟达到上限，跳过");
  }
}

function ttXcReplaceLand(lands, updated) {
  for (var i = 0; i < lands.length; i++) {
    if (lands[i].landIndex === updated.landIndex) {
      lands[i] = updated;
      return;
    }
  }
  lands.push(updated);
}

async function ttXcCompleteChargeTask(u, S, active, remaining) {
  while (remaining > 0) {
    var immature = active.filter(function (land) {
      return land.status === 3 && land.plant && land.plant.plantId;
    });
    if (!immature.length) {
      u.log("通通乡村: 未成熟作物不足，提前结束10次充能补足");
      return;
    }
    var progressed = false;
    for (var i = 0; i < immature.length; i++) {
      if (remaining <= 0) return;
      var result = await ttXcChargeLand(u, S, immature[i]);
      if (result) {
        ttXcReplaceLand(active, result);
        remaining--;
        progressed = true;
      }
      await sleep(1000);
    }
    if (!progressed) {
      u.log("通通乡村: 充能未成功，提前结束10次充能补足");
      return;
    }
  }
}

async function ttXcFarmTasks(u, S, tasks) {
  function findTask(keyword) {
    var found = null;
    tasks.forEach(function (t) {
      if (!found && String(t.taskTitle || "").indexOf(keyword) >= 0) found = t;
    });
    return found;
  }
  var chargeTask = findTask("10次作物充能");
  var landTask = findTask("三块不同");
  var harvestTask = findTask("收获一次作物");
  if (!chargeTask && !landTask && !harvestTask) return;
  var chargePending = chargeTask && chargeTask.taskStatus === "UNDO" ? chargeTask : null;
  var landPending = landTask && landTask.taskStatus === "UNDO" ? landTask : null;
  var harvestPending = harvestTask && harvestTask.taskStatus === "UNDO" ? harvestTask : null;
  if (!chargePending && !landPending && !harvestPending) return;
  var lands = await ttXcGetLands(u, S);
  var active = await ttXcEnsurePlantedLands(u, S, lands);
  var needLand = Math.max(
    ttSafeInt((landPending || {}).finishValue) - ttSafeInt((landPending || {}).doneValue), 0);
  if (harvestPending && !chargePending && !landPending) {
    for (var i = 0; i < active.length; i++) {
      if (active[i].status === 2) await ttXcHarvestAndReplant(u, S, active[i]);
    }
  }
  if (!active.length) {
    u.log("通通乡村: 没有可充能作物");
    return;
  }
  var charged = 0;
  var firstBatch = active.slice(0, needLand);
  for (var j = 0; j < firstBatch.length; j++) {
    var result = await ttXcChargeLand(u, S, firstBatch[j]);
    if (result) {
      active[j] = result;
      charged++;
      await sleep(1000);
    }
  }
  var needCharge = Math.max(
    ttSafeInt((chargePending || {}).finishValue) -
    ttSafeInt((chargePending || {}).doneValue) - charged, 0);
  await ttXcCompleteChargeTask(u, S, active, needCharge);
  for (var k = 0; k < active.length; k++) await ttXcGrowLandToHarvest(u, S, active[k]);
}

async function ttXcEnergyFarm(u, S) {
  u.log("通通乡村: 能量换金币模式");
  for (var round = 0; round < 200; round++) {
    var lands = await ttXcGetLands(u, S);
    if (!lands.length) return;
    var harvested = false;
    for (var i = 0; i < lands.length; i++) {
      if (lands[i].status === 2) {
        harvested = (await ttXcHarvestLand(u, S, lands[i], false)) || harvested;
      }
    }
    if (harvested) lands = await ttXcGetLands(u, S);
    var active = await ttXcEnsurePlantedLands(u, S, lands);
    var progressed = false;
    for (var j = 0; j < active.length; j++) {
      if (active[j].status !== 3) continue;
      var result = await ttXcChargeLand(u, S, active[j]);
      if (result) progressed = true;
      await sleep(1000);
    }
    if (!progressed) {
      u.log("通通乡村: 本轮无成功充能，结束能量换金币");
      return;
    }
  }
}

async function ttxcTask(u, isQueryOnly) {
  u.log("==== 通通乡村 ====");
  var S = ttNewState(u);
  S.cfg = ttXcCfg();
  S.ecsToken = u.ecs_token || u.ecsToken || S.jar["ecs_token"] || "";
  S.unicomTokenId = u.unicomTokenId || u.tokenId || S.jar["UNICOM_TOKENID"] ||
    S.jar["unicomTokenId"] || S.jar["sdkuuid"] || "";
  S.carbon = 0;
  S.chargeLevel = {};
  S.seedBag = null;
  if (!S.cfg.baseUrl || !S.cfg.appBaseUrl) {
    u.log("通通乡村: 缺少 CFG.ttxcBaseUrl/CFG.ttxcAppBaseUrl" +
      "（源 TTXC_BASE_URL/TTXC_APP_BASE_URL 不在移植段内），跳过");
    return;
  }
  try {
    if (!await ttXcLogin(u, S, !isQueryOnly)) return;
    var claimed = {};
    var mode = String((CFG && CFG.ltnc !== undefined) ? CFG.ltnc : "2").trim();
    if (["0", "1", "2"].indexOf(mode) < 0) mode = "2";
    if (!isQueryOnly && mode === "2") {
      if (!ttXcNewbieDone(S)) await ttXcPrepareNewbieEnergy(u, S, claimed);
      if (!ttXcNewbieDone(S) && !await ttXcNewbieTask(u, S)) return;
    }
    await ttXcSign(u, S, isQueryOnly);
    if (!isQueryOnly && mode === "1") {
      await ttXcEnergyFarm(u, S);
      return;
    }
    var tasks = await ttXcGetTasks(u, S);
    if (isQueryOnly) {
      var todo = tasks.filter(function (t) { return t.taskStatus === "UNDO"; }).length;
      var claim = tasks.filter(function (t) { return t.taskStatus === "UNCLA"; }).length;
      ttLog(u, "通通乡村: 待做" + todo + "个，可领取" + claim + "个", true);
      return;
    }
    await ttXcClaimReadyTasks(u, S, tasks, claimed);
    await ttXcDoJumpTasks(u, S, tasks);
    await ttXcDoGarbageTask(u, S, tasks);
    if (mode === "2") {
      await ttXcFarmTasks(u, S, tasks);
    } else {
      u.log("通通乡村: ltnc=0，仅做任务攒能量");
    }
    tasks = await ttXcGetTasks(u, S);
    await ttXcClaimReadyTasks(u, S, tasks, claimed);
  } catch (e) {
    u.log("通通乡村异常: " + e);
  }
}

// ================= 联通爱听 aiting =================

var TT_AITING_UA = "lian tong ai ting/8.0.3 (iPhone; iOS 16.6; Scale/3.00)";

// 源 aiting_get_aes: AES-CBC(key[:16], iv="16-Bytes--String")，
// 结果为 base64(密文hex 的 ASCII)
// 主文件 aesCbcEncrypt 返回 base64 密文；源 Python 需要 base64(hex密文ASCII)
function ttAesHexB64(out) {
  out = String(out || "").trim();
  var hex;
  if (/^[0-9a-fA-F]+$/.test(out) && out.length % 2 === 0) hex = out.toLowerCase();
  else hex = bytesHex(b64decodeBytes(out));
  return ttB64Ascii(hex);
}
function ttAitingGetAes(data, key) {
  var text = (data && typeof data === "object") ? JSON.stringify(data) : String(data);
  return ttAesHexB64(aesCbcEncrypt(String(key).slice(0, 16), "16-Bytes--String", text));
}

function ttAitingNonce() {
  return ttRandStr(13);
}

async function ttAitingWoreadLogin(u, S, phone) {
  var key = CFG && CFG.woreadKey;
  var phoneEnc = ttAitingGetAes(phone, key);
  var innerData = { phone: phoneEnc, timestamp: ttStamp14() };
  var signResult = ttAitingGetAes(innerData, key);
  var res = await ttReq(u, S, "POST",
    "https://10010.woread.com.cn/ng_woread_service/rest/account/login",
    {
      "User-Agent": TT_AITING_UA,
      "accesstoken": "",
      "Content-Type": "application/json;charset=UTF-8",
      "Origin": "https://10010.woread.com.cn"
    },
    { sign: signResult });
  var data = ttJson(res);
  if (data.code === "0000") {
    S.readUserinfo = data.data || {};
    return (data.data || {}).token;
  }
  u.log("爱听登录: 沃阅读登录失败 - " + ttSummary(data));
  return null;
}

function ttAitingSeedCookies(u, S) {
  var city = {};
  var cityInfo = u.cityInfo || (CFG && CFG.cityInfo) || [];
  if (Array.isArray(cityInfo)) {
    for (var i = 0; i < cityInfo.length; i++) {
      if (cityInfo[i] && typeof cityInfo[i] === "object") { city = cityInfo[i]; break; }
    }
  } else if (cityInfo && typeof cityInfo === "object") {
    city = cityInfo;
  }
  S.proCode = String(city.proCode || "036");
  S.cityCode = String(city.cityCode || "");
  var location = S.cityCode ?
    S.proCode + "|" + S.cityCode + "|90063345|-99" : S.proCode;
  var cookies = {
    PvSessionId: ttStamp14() + S.trackUuid.toUpperCase(),
    devicedId: S.trackUuid.toUpperCase(),
    c_mobile: u.mobile,
    u_account: u.mobile,
    c_version: "iphone_c@13.0200",
    city: location,
    ecs_token: u.ecs_token || u.ecsToken || S.jar["ecs_token"] || "",
    t3_token: u.t3_token || u.t3Token || S.jar["t3_token"] || "",
    login_type: "01",
    channel: "GGPD",
    random_login: "0"
  };
  for (var k in cookies) if (cookies[k]) S.jar[k] = String(cookies[k]);
}

function ttAitingReferer(u, S) {
  if (typeof u.aitingReferer === "function") return u.aitingReferer(S);
  return S.wellUrl || "";
}

// 源 aiting_jf_headers 不在移植段内：优先 u 钩子，否则用 cookie 会话的近似头
// （withSignature 的签名算法未知，近似头可能被服务端拒绝，以日志为准）
function ttAitingJfHeaders(u, S, withSignature) {
  if (typeof u.aitingJfHeaders === "function") return u.aitingJfHeaders(S, withSignature);
  var A = { bizTicket: S.bizTicket || "", pageid: S.pageid || "", partnersId: S.partnersId || "1564",
    clientType: S.clientType || "aiting_ios", wellUrl: S.wellUrl || "", secretKey: S.secretKey || "" };
  var headers = secP_aitingHeaders(A);
  headers["Referer"] = ttAitingReferer(u, S);
  var cookie = ttCookieHeader(S);
  if (cookie) headers["Cookie"] = cookie;
  return headers;
}
async function ttAitingJfHeadersSigned(u, S, withSignature) {
  if (!withSignature) return ttAitingJfHeaders(u, S, false);
  var A = { bizTicket: S.bizTicket || "", pageid: S.pageid || "", partnersId: S.partnersId || "1564",
    clientType: S.clientType || "aiting_ios", wellUrl: S.wellUrl || "", secretKey: S.secretKey || "" };
  var headers = await secP_aitingHeadersSigned(u, A);
  if (!headers) return null;
  S.secretKey = A.secretKey;
  var cookie = ttCookieHeader(S);
  if (cookie) headers["Cookie"] = cookie;
  return headers;
}

async function ttAitingH5Ticket(u, S) {
  var target = "https://m.jf.10010.com/ts-mobile/well/" + S.pageid +
    "?partnersId=" + S.partnersId + "&clientType=jfshop1";
  var headers = {
    "User-Agent": ttAitingJfHeaders(u, S, false)["User-Agent"],
    "Referer": "https://img.client.10010.com/",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
  };
  try {
    var res = await ttReq(u, S, "GET",
      "https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?to_url=" +
      encodeURIComponent(target), headers);
    var location = ttHeaderGet(res.headers, "location") || "";
    var ticket = ttParseQuery(location).ticket || "";
    if (ticket) {
      await ttReq(u, S, "GET", location, headers);
      S.bizTicket = ticket;
      S.wellUrl = location;
      S.clientType = "jfshop1";
      u.log("爱听任务: H5积分会话已建立");
      return true;
    }
  } catch (e) {
    u.log("爱听任务: H5换票异常 " + (e && e.name ? e.name : e));
  }
  u.log("爱听任务: H5换票失败，使用PCC票据和对应客户端");
  return false;
}

async function ttAitingPccRequest(u, S, action, taskType) {
  var stamp = String(Date.now());
  var userid = S.baseUserid;
  var token = S.woreadToken;
  var extra = (taskType !== undefined && taskType !== null) ? "&type=" + taskType : "";
  var sign = md5("source=37&timestamp=" + stamp + "&token=" + token +
    "&userid=" + userid + extra + "&key=woread!@#qwe1234");
  var payload = { sign: sign, userid: userid, source: 37, timestamp: stamp, token: token };
  if (taskType !== undefined && taskType !== null) payload.type = taskType;
  var rid = ttUuid().toUpperCase();
  var plain = "ios" + userid + rid;
  var zeroKey = "";
  for (var i = 0; i < 16; i++) zeroKey += String.fromCharCode(0);
  var cc = ttAesHexB64(aesCbcEncrypt(zeroKey, "16-Bytes--String", plain));
  var statistics = "channelid=28020001&uuid=" + rid +
    "&osversion=iOS16.6&clientallid=000000100000000000288.0.3" +
    "&userid=" + userid + "&version=000000100000000000288.0.3&versionname=8.0.3" +
    "&useraccount=5@MZTw@0COqE79S4hItn&terminalName=apple|iPhone15,2&nettypename=wifi" +
    "&ip=192.168.1.1&ueid=" + rid + "&clientconfirm=" + cc;
  var nonce = ttAitingNonce();
  var requestId = md5("jwt=" + S.jwt + "&nonestr=" + nonce +
    "&osversion=iOS16.6&terminalName=apple|iPhone15,2&timestamp=" + stamp +
    "&key=46iCw24ewAZbNkK6");
  var headers = {
    "User-Agent": TT_AITING_UA,
    "Content-Type": "application/json",
    "Accept-Language": "zh-Hans-HK;q=1",
    "AuthorizationClient": "Bearer " + S.jwt,
    "nonestr": nonce,
    "statisticsinfo": statistics,
    "requerttime": stamp,
    "requertid": requestId
  };
  var res = await ttReq(u, S, "POST",
    "https://pcc.woread.com.cn/activity/rest/unicom/points/" + action, headers, payload);
  return ttJson(res);
}

async function ttAitingLoginFlow(u, S) {
  u.log("爱听任务: 正在执行登录流程...");
  if (!CFG || !CFG.woreadKey) {
    u.log("爱听任务: 缺少 CFG.woreadKey（源 WOREAD_KEY 不在移植段内），跳过");
    return false;
  }
  S.trackUuid = ttUuid();
  ttAitingSeedCookies(u, S);
  var woreadToken = await ttAitingWoreadLogin(u, S, u.mobile);
  if (!woreadToken) return false;
  S.woreadToken = woreadToken;
  S.baseUserid = (S.readUserinfo || {}).userid;
  if (!S.baseUserid) return false;
  var stamp = String(Date.now());
  var appkeyRes = await ttReq(u, S, "POST",
    "https://pcc.woread.com.cn/oauth/client/appkey",
    {
      "User-Agent": TT_AITING_UA,
      "Content-Type": "application/json",
      "Accept-Language": "zh-Hans-HK;q=1"
    },
    {
      clientSource: 37,
      clientId: "YTA4MDk4M2EzZjM0YWNmZTIzNDFlY2ViYjg2NDQwMTE=",
      source: 37,
      timestamp: stamp,
      sign: md5("clientId=ios&clientSource=37&source=37&timestamp=" + stamp +
        "&key=7ZxQ9rT3wE5sB2dF")
    });
  var appkey = ttJson(appkeyRes);
  if (appkey.code !== "0000" || !appkey.key) {
    u.log("爱听登录: appkey 获取失败 " + ttSummary(appkey));
    return false;
  }
  S.jwt = appkey.key;
  var ticketResponse = await ttAitingPccRequest(u, S, "getInfoTicket");
  if (ticketResponse.code !== "0000" || typeof ticketResponse.message !== "string") {
    u.log("爱听登录: getInfoTicket 失败 " + ttSummary(ticketResponse));
    return false;
  }
  var message = ticketResponse.message;
  var params = ttParseQuery(message);
  S.bizTicket = params.ticket || "";
  S.distributeId = params.distributeId || "";
  var pathPart = message.split("?")[0];
  S.pageid = "";
  pathPart.split("/").forEach(function (part) {
    if (!S.pageid && /^s\d+$/.test(part)) S.pageid = part;
  });
  S.partnersId = params.partnersId || params.partnersid || "1564";
  S.clientType = "aiting_ios";
  S.wellUrl = message;
  S.secretKey = null;
  if (!S.bizTicket || !S.pageid) {
    u.log("爱听登录: 积分入口参数不完整");
    return false;
  }
  await ttAitingH5Ticket(u, S);
  u.log("爱听任务: 新版积分入口登录成功");
  return true;
}

async function ttJfPost(u, S, url, payload, withSignature, label) {
  var headers = await ttAitingJfHeadersSigned(u, S, withSignature);
  if (!headers) return null;
  var res;
  try {
    res = await ttReq(u, S, "POST", url, headers, payload);
  } catch (e) {
    u.log("爱听任务: " + label + "请求异常: " + e);
    return null;
  }
  if (!res || !res.status) {
    u.log("爱听任务: " + label + "无响应");
    return null;
  }
  var data = ttJson(res);
  if (!data || !Object.keys(data).length) {
    u.log("爱听任务: " + label + "响应非JSON (状态码" + res.status + ")");
    return null;
  }
  return data;
}

async function ttJfGetTaskDetail(u, S) {
  var res = await ttJfPost(u, S,
    "https://m.jf.10010.com/jf-external-application/jftask/taskDetail",
    {}, true, "积分任务列表");
  if (!res) return [];
  if (res.code !== "0000") {
    u.log("爱听任务: 积分任务列表失败 - " + ttSummary(res));
    return [];
  }
  return (((res.data || {}).taskDetail || {}).taskList) || [];
}

async function ttJfToFinish(u, S, taskCode) {
  var res = await ttJfPost(u, S,
    "https://m.jf.10010.com/jf-external-application/jftask/toFinish",
    { taskCode: taskCode }, true, "积分任务提交");
  if (!res) return false;
  u.log("爱听任务: 积分任务提交 - " + ttSummary(res));
  return res.code === "0000" && !!res.data;
}

async function ttJfSign(u, S, taskCode) {
  var res = await ttJfPost(u, S,
    "https://m.jf.10010.com/jf-external-application/uasptask/sign",
    { taskCode: taskCode, remindEnabled: "1" }, true, "积分签到");
  if (!res) return false;
  if (res.code === "0000") {
    u.log("爱听任务: 积分签到 - " + (res.msg || "成功"));
    return true;
  }
  u.log("爱听任务: 积分签到返回 - " + (res.desc || res.msg || ttSummary(res)));
  return false;
}

async function ttJfPopUp(u, S) {
  var res = await ttJfPost(u, S,
    "https://m.jf.10010.com/jf-external-application/jftask/popUp",
    {}, false, "积分弹窗");
  if (!res) return {};
  if (res.code === "0000" && (res.data || {}).score) {
    ttLog(u, "爱听任务: 获得 " + res.data.score, true);
  } else if (res.code !== "0000") {
    u.log("爱听任务: 积分弹窗返回 - " + (res.desc || ttSummary(res)));
  }
  return res;
}

async function ttAitingTrackClick(u, S, taskCode, receive) {
  var href = ttAitingReferer(u, S);
  var stc, path;
  if (receive) {
    stc = "去领取_读听看4分钟_" + taskCode + "气泡";
    path = "index-module_bubble__3ep8K1index-module_centerArea__3pH871y610zrzwew1mobileApp0well-main0app";
  } else {
    stc = "联通爱看-登录并读听看4分钟_" + taskCode;
    path = "index-module_subBtn__1yRN30index-module_itemRight__2-GCb2index-module_item__3FeeP0index-module_wrap__2RO7g0index-module_box__3i61K1index-module_boxB__3Mdmj0fcjj";
  }
  var params = {
    domain: "m.jf.10010.com",
    href: href,
    operation: "click",
    nodename: "DIV",
    path: path,
    stc: stc,
    t: String(Date.now()),
    uuid: S.trackUuid
  };
  var city = S.cityCode ? S.proCode + "|" + S.cityCode : S.proCode;
  var headers = {
    "User-Agent": ttAitingJfHeaders(u, S, false)["User-Agent"],
    "Referer": href
  };
  try {
    var p1 = {};
    for (var k1 in params) p1[k1] = params[k1];
    p1.localUrl = "https://img.client.10010.com/";
    p1.citycode = city;
    p1.jfuser = u.mobile + "|||10";
    await ttReq(u, S, "GET", "https://m.jf.10010.com/jf-log/action?" + qs(p1), headers);
  } catch (e) {
    u.log("爱听任务: 点击记录异常 " + (e && e.name ? e.name : e));
  }
  try {
    var p2 = {};
    for (var k2 in params) p2[k2] = params[k2];
    p2.localUrl = href;
    p2.jfuser = "|";
    await ttReq(u, S, "POST", "https://m.jf.10010.com/jf-log/2.gif?" + qs(p2), headers);
  } catch (e) {
    u.log("爱听任务: 点击像素记录异常 " + (e && e.name ? e.name : e));
  }
}

async function ttAitingReceive(u, S, taskCode) {
  var headers = await ttAitingJfHeadersSigned(u, S, true);
  if (!headers) return false;
  if (!headers) return false;
  var res = await ttReq(u, S, "POST",
    "https://m.jf.10010.com/jf-external-application/jftask/receive",
    headers, { taskCode: taskCode });
  var result = ttJson(res);
  if (result.code === "0000") {
    ttLog(u, "爱听任务: 领取积分 " + ((result.data || {}).score || "成功"), true);
    return true;
  }
  if (ttSummary(result).indexOf("奖励类型为自动发放") >= 0) {
    u.log("爱听任务: 奖励自动发放，以任务进度和积分回查为准");
    return false;
  }
  u.log("爱听任务: 领取积分失败 - " + ttSummary(result));
  return false;
}

async function ttAitingActivateReading(u, S) {
  var stamp = String(Date.now());
  var signature = md5("100000027k1HcDL8RKvc" + stamp);
  var url = "https://10010.woread.com.cn/ng_woread_service/rest/app/auth/10000002/" +
    stamp + "/" + signature;
  var headers = {
    "User-Agent": TT_AITING_UA,
    "Content-Type": "application/json;charset=utf-8",
    "accesstoken": ""
  };
  var res = await ttReq(u, S, "POST", url, headers, {
    sign: ttAitingGetAes({ timestamp: ttStamp14() }, "1234567890abcdef")
  });
  var response = ttJson(res);
  var d = response.data || {};
  var accessToken = d.accessToken || d.accesstoken || d.token || response.accessToken || "";
  if (response.code === "0000" && accessToken) {
    S.readAccessToken = accessToken;
    return true;
  }
  u.log("爱听任务: 阅读激活失败 - " + ttSummary(response));
  return false;
}

async function ttAitingReadPoints(u, S, taskCode, need) {
  taskCode = taskCode || "s806833237720745984";
  need = need === undefined ? 2 : need;
  var user = S.readUserinfo || {};
  if (!user.userid || !user.token || !user.userindex || !user.verifycode) {
    u.log("爱听任务: 缺少阅读登录上下文，跳过阅读上报");
    return;
  }
  var headers = {
    "Content-Type": "application/json;charset=UTF-8",
    "User-Agent": TT_AITING_UA
  };
  var base = "https://10010.woread.com.cn/ng_woread_service/rest";

  async function submit(path, payload) {
    payload.timestamp = ttStamp14();
    payload.token = user.token;
    payload.userId = user.userid;
    payload.userIndex = ttSafeInt(user.userindex);
    payload.userAccount = user.phone || u.mobile;
    payload.verifyCode = user.verifycode;
    // 源 woread_encrypt 不在移植段内：优先 u 钩子，否则按 aiting_get_aes 同法近似
    var sign = (typeof u.woreadEncrypt === "function") ?
      u.woreadEncrypt(payload) : ttAitingGetAes(payload, CFG.woreadKey);
    var res = await ttReq(u, S, "POST", base + path, headers, { sign: sign });
    return ttJson(res);
  }

  try {
    if (!await ttAitingActivateReading(u, S)) return;
    headers["accesstoken"] = S.readAccessToken;
    var opened = await submit("/basics/newreadadd?cntindex=495589&catid=120697&chapterseno=7", {
      userid: user.userid,
      cntindex: 495589,
      chapterallindex: 42332652,
      cnttype: 1,
      cntname: "纯阳战神",
      chaptertitle: "第7章 恶心的苍蝇小人",
      readtype: 1
    });
    u.log("爱听任务: 阅读记录 " + ttSummary(opened));
    if (opened.code !== "0000") return;
    var payload = {
      readTime: 2, cntIndex: "495589", cntType: 1, catid: "119010",
      pageIndex: "10843", cardid: "12540", cntindex: "495589", cnttype: "1",
      chapterallindex: 42332652, chapterseno: 7, channelid: "18002061",
      chapterid: "10495589007", readtype: 1, isend: "0"
    };
    for (var index = 0; index < need; index++) {
      if (S.lastReadSubmissionTime) {
        var elapsed = Math.floor((Date.now() - S.lastReadSubmissionTime) / 1000);
        var wait = Math.max(0, 121 - elapsed);
        if (wait) {
          // 源等待至距上次提交 121s，Loon 缩短为最多 5s
          var shortWait = Math.min(wait, 5);
          u.log("爱听任务: 等待" + shortWait + "秒后继续阅读（源需" + wait + "秒，Loon 缩短）");
          await sleep(shortWait * 1000);
        }
      }
      var copy = {};
      for (var k in payload) copy[k] = payload[k];
      var result = await submit("/history/addReadTime", copy);
      S.lastReadSubmissionTime = Date.now();
      u.log("爱听任务: 阅读时长 " + (index + 1) + "/" + need + " " + ttSummary(result));
      if (result.code !== "0000") break;
      var num = (result.data || {}).num;
      if (num === undefined || num === null || isNaN(parseInt(num, 10))) {
        u.log("爱听任务: 阅读响应缺少累计档数，停止领取");
        break;
      }
      await sleep(1000 + Math.random() * 1000);
      await ttJfToFinish(u, S, taskCode);
      await ttAitingTrackClick(u, S, taskCode, true);
      await ttAitingReceive(u, S, taskCode);
    }
  } catch (e) {
    u.log("爱听任务: 阅读上报异常 " + (e && e.name ? e.name : e));
  }
}

async function ttAitingQueryIntegral(u, S) {
  if (typeof u.aitingQueryIntegral === "function") {
    await u.aitingQueryIntegral(S);
  } else {
    u.log("爱听任务: 积分查询跳过（源 aiting_query_integral 不在移植段内）");
  }
}

async function aitingTask(u, isQueryOnly) {
  u.log("==== 联通爱听 ====");
  var S = ttNewState(u);
  if (!await ttAitingLoginFlow(u, S)) {
    u.log("爱听任务: 登录失败，跳过");
    return;
  }
  u.log("爱听任务: 登录成功，正在获取任务列表...");
  try { await ttAitingQueryIntegral(u, S); } catch (e) { /* 源代码吞异常 */ }
  var taskList = await ttJfGetTaskDetail(u, S);
  var readNames = [
    "登录并读听看4分钟",
    "[赚积分]联通爱看-登录并读听看4分钟",
    "联通爱看-登录并读听看4分钟（限时福利）"
  ];
  var safeTasks = taskList.filter(function (t) {
    return String(t.taskType || "") === "4" ||
      String(t.taskName || "").indexOf("签到") >= 0 ||
      t.taskCode === "s806833237720745984" ||
      readNames.indexOf(String(t.taskName || "").trim()) >= 0;
  });
  if (!isQueryOnly && !safeTasks.some(function (t) {
        return t.taskCode === "s806833237720745984";
      })) {
    safeTasks.push({
      taskCode: "s806833237720745984",
      taskName: "上游阅读积分",
      taskType: "2",
      needCount: 2,
      finishCount: 0
    });
    u.log("爱听任务: 上游阅读任务未列出，将单独核验激活状态");
  }
  if (safeTasks.length) u.log("爱听任务: 提取到 " + safeTasks.length + " 个任务");
  var doneList = safeTasks.filter(function (t) { return ttSafeInt(t.finish) === 1; });
  var printedNames = {};
  doneList.forEach(function (t) {
    if (!printedNames[t.taskName]) {
      u.log("爱听任务: 已完成[" + t.taskName + "] " + t.finishCount + "/" + t.needCount);
      printedNames[t.taskName] = true;
    }
  });
  u.log("爱听任务: 执行前完成 " + doneList.length + "/" + safeTasks.length + " 个任务");
  if (!safeTasks.length) {
    u.log("爱听任务: 未取得可执行的签到或阅读任务");
    if (isQueryOnly) u.log("爱听任务: [查询模式] 跳过任务执行...");
    return;
  }
  u.log("爱听任务: 尝试执行 " + safeTasks.length + " 个任务");
  if (isQueryOnly) {
    u.log("爱听任务: [查询模式] 跳过任务执行...");
    return;
  }
  var seenTaskCodes = {};
  for (var i = 0; i < safeTasks.length; i++) {
    var task = safeTasks[i];
    var taskCode = task.taskCode;
    if (!taskCode || seenTaskCodes[taskCode]) continue;
    seenTaskCodes[taskCode] = true;
    var finishText = String(task.finishText || "");
    if (finishText.indexOf("已领取") >= 0 || finishText.indexOf("已结束") >= 0) continue;
    var taskType = String(task.taskType || "");
    u.log("爱听任务: 执行[" + task.taskName + "] 类型 " + (taskType || "未知"));
    if (taskType === "4" || String(task.taskName || "").indexOf("签到") >= 0) {
      if (finishText.indexOf("已完成") < 0 && ttSafeInt(task.finish) !== 1) {
        await ttJfSign(u, S, taskCode);
      }
    } else {
      var need = Math.max(0,
        (ttSafeInt(task.needCount) || 2) - ttSafeInt(task.finishCount));
      if (finishText.indexOf("已完成") >= 0 || ttSafeInt(task.finish) === 1 || !need) {
        await ttAitingReceive(u, S, taskCode);
      } else {
        if (!await ttJfToFinish(u, S, taskCode)) {
          u.log("爱听任务: 阅读任务 " + taskCode + " 未激活，本轮跳过阅读");
          continue;
        }
        await ttAitingTrackClick(u, S, taskCode, false);
        await sleep(1000 + Math.random() * 1000);
        await ttAitingReadPoints(u, S, taskCode, need);
      }
    }
    await sleep(1000 + Math.random() * 1000);
  }
  await ttJfPopUp(u, S);
  var afterTasks = (await ttJfGetTaskDetail(u, S)).filter(function (t) {
    return String(t.taskName || "").indexOf("邀请") < 0;
  });
  var afterDone = afterTasks.filter(function (t) { return ttSafeInt(t.finish) === 1; });
  u.log("爱听任务: 执行后完成 " + afterDone.length + "/" + afterTasks.length + " 个任务");
  afterTasks.forEach(function (t) {
    u.log("爱听任务: " + t.taskName + " - " + t.finishCount + "/" + t.needCount +
      " finish=" + t.finish);
  });
  try { await ttAitingQueryIntegral(u, S); } catch (e) { /* 源代码吞异常 */ }
}

// ===== part-regional.js =====
// ==== part-regional.js ====
// 移植自 1.py 行 5731-7426: 沃云手机(wostore) / 区域专区(regional: 新疆/河南/云南/辽宁/安徽) / 联通阅读(woread)
// 依赖主文件: log, sleep, req, form, qs, md5, aesCbcEncrypt, CFG, maskPhone
//   req(method,url,headers,body) -> Promise<{status,headers,body,text,json}>
//   aesCbcEncrypt(key, iv, text) 假设返回 hex 或 base64 密文(且自行 PKCS7 填充); 若主文件签名不同需适配 reg_woreadEncrypt
// 账号 u: u.index,u.token(ecs_token),u.appId,u.mobile,u.cookies,u.log(msg),u.notifyLogs,u.province,
//         可选 u.ecs_token/u.t3_token/u.token_online/u.uuid/u.city_info/u.account_mobile
// 原脚本中不在本行段内的全局常量(WOSTORE_*/YUNNAN_*/XJ_*/AH_*/COMMON_CONSTANTS/globalConfig)
//   改从 CFG 读取(支持原名或 camelCase, 及 CFG.regional_config/CFG.regional 子对象), 缺失时 log 跳过对应子任务。
//   沃云活动码按原逻辑可由 gitee ydid.json 刷新(CFG 已配置时不覆盖, 对应原 env 判断)。
// 安徽超级星期五: 精准等待(忙等到 10:00:00)已跳过并注明, 10 点前直接跳过, 10 点后立即抢。

function reg_cfg() {
  var c = (typeof CFG !== 'undefined' && CFG) || {};
  var subs = [c, c.regional_config, c.regional, c.wostore, c.yunnan, c.xinjiang, c.anhui];
  for (var i = 0; i < arguments.length; i++) {
    for (var j = 0; j < subs.length; j++) {
      if (subs[j] && subs[j][arguments[i]] !== undefined && subs[j][arguments[i]] !== null && subs[j][arguments[i]] !== '')
        return subs[j][arguments[i]];
    }
  }
  return undefined;
}
function reg_ecs(u) { return u.ecs_token || u.ecsToken || u.token || ''; }
function reg_mobile(u) { return u.account_mobile || u.accountMobile || u.mobile || ''; }
function reg_uuid(u) {
  if (u.uuid || u.deviceId || u.devicedId) return u.uuid || u.deviceId || u.devicedId;
  if (!u._regUuid) u._regUuid = md5(String(Date.now()) + Math.random() + reg_mobile(u));
  return u._regUuid;
}
function reg_log(u, msg, notify) {
  if (u && typeof u.log === 'function') u.log(msg); else log(msg);
  if (notify && u && Array.isArray(u.notifyLogs)) u.notifyLogs.push(msg);
}
function reg_json(r) {
  if (!r) return {};
  if (r.json && typeof r.json === 'object') return r.json;
  var t = r.text || r.body || '';
  if (typeof t === 'object') return t;
  try { return JSON.parse(t); } catch (e) { return {}; }
}
function reg_text(r) { if (!r) return ''; var t = r.text || r.body || ''; return typeof t === 'string' ? t : JSON.stringify(t); }
function reg_header(r, name) {
  var h = (r && r.headers) || {};
  if (h[name] !== undefined) return h[name];
  var ln = name.toLowerCase();
  for (var k in h) if (k.toLowerCase() === ln) return h[k];
  return '';
}
function reg_cookieVal(r, name) {
  var sc = reg_header(r, 'Set-Cookie');
  if (Array.isArray(sc)) sc = sc.join('; ');
  var m = String(sc || '').match(new RegExp('(?:^|[;,\\s])' + name + '=([^;,\\s]+)'));
  return m ? m[1] : '';
}
function reg_pad2(n) { return (n < 10 ? '0' : '') + n; }
function reg_nowStr(d) {
  d = d || new Date();
  return '' + d.getFullYear() + reg_pad2(d.getMonth() + 1) + reg_pad2(d.getDate()) +
    reg_pad2(d.getHours()) + reg_pad2(d.getMinutes()) + reg_pad2(d.getSeconds());
}
function reg_dateStr(d) { return d.getFullYear() + '-' + reg_pad2(d.getMonth() + 1) + '-' + reg_pad2(d.getDate()); }
function reg_safeInt(v, dflt) { var n = parseInt(v, 10); return isNaN(n) ? (dflt || 0) : n; }
function reg_pretty(o) { try { return JSON.stringify(o).slice(0, 300); } catch (e) { return String(o); } }
function reg_mask(s) {
  s = String(s || '');
  if (/^\d{11}$/.test(s) && typeof maskPhone === 'function') return maskPhone(s);
  return s.length <= 2 ? s : s[0] + '***' + s[s.length - 1];
}
function reg_ua() { return reg_cfg('UA', 'ua') || 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@12.1100}'; }
function reg_appVersion() { return reg_cfg('APP_VERSION', 'appVersion') || '12.1100'; }
var REG_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function reg_b64encodeStr(s) { // s 为 ASCII 字符串
  var out = '';
  for (var i = 0; i < s.length; i += 3) {
    var a = s.charCodeAt(i), b = i + 1 < s.length ? s.charCodeAt(i + 1) : 0, c = i + 2 < s.length ? s.charCodeAt(i + 2) : 0;
    out += REG_B64[a >> 2] + REG_B64[((a & 3) << 4) | (b >> 4)] +
      (i + 1 < s.length ? REG_B64[((b & 15) << 2) | (c >> 6)] : '=') +
      (i + 2 < s.length ? REG_B64[c & 63] : '=');
  }
  return out;
}
function reg_b64ToHex(b64) {
  var bytes = [], buf = 0, bits = 0;
  for (var i = 0; i < b64.length; i++) {
    var v = REG_B64.indexOf(b64[i]); if (v < 0) continue;
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255); }
  }
  return bytes.map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
}
// 原 self.openPlatLineNew(to_url): 经 openPlatLineNew.htm 跳转, 从 Location 取 ticket/type
async function reg_openPlat(u, toUrl) {
  var ecs = reg_ecs(u);
  if (!ecs) return null;
  try {
    var url = 'https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?' +
      qs({ to_url: toUrl });
    var r = await req('GET', url, {
      'Cookie': 'ecs_token=' + ecs + (u.t3_token ? ';t3_token=' + u.t3_token : ''),
      'User-Agent': reg_ua(), 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    });
    var loc = String(reg_header(r, 'Location') || '');
    var src = loc || reg_text(r);
    var mt = src.match(/[?&]ticket=([^&\s"'<>]+)/) || src.match(/ticket[=:]\s*["']?([A-Za-z0-9_\-]{8,})/);
    if (!mt) { var j = reg_json(r); if (j && (j.ticket || (j.data && j.data.ticket))) return { ticket: j.ticket || j.data.ticket, type: j.type || '06' }; return null; }
    var my = src.match(/[?&]type=([^&\s"'<>]+)/);
    return { ticket: decodeURIComponent(mt[1]), type: my ? decodeURIComponent(my[1]) : '06' };
  } catch (e) { reg_log(u, 'openPlatLineNew 异常 ' + e); return null; }
}

// ================= 沃云手机 =================
var reg_wostore = null; // {signCode, activityCodes, loginActivityId, lotteryCodes, loaded}
function reg_wostoreCfg() {
  if (!reg_wostore) {
    var acts = reg_cfg('WOSTORE_CLOUD_ACTIVITY_CODES', 'wostoreActivityCodes', 'UNICOM_WOSTORE_ACTIVITY_CODES');
    var one = reg_cfg('WOSTORE_CLOUD_ACTIVITY_CODE', 'wostoreActivityCode', 'UNICOM_WOSTORE_ACTIVITY_CODE');
    var lots = reg_cfg('WOSTORE_LOTTERY_ACTIVITY_CODES', 'wostoreLotteryActivityCodes', 'UNICOM_WOSTORE_LOTTERY_ACTIVITY_CODES');
    reg_wostore = {
      signCode: reg_cfg('WOSTORE_CLOUD_SIGN_CODE', 'wostoreSignCode', 'UNICOM_WOSTORE_SIGN_CODE') || '',
      activityCodes: Array.isArray(acts) ? acts.slice() : (one ? [one] : []),
      loginActivityId: reg_cfg('WOSTORE_CLOUD_LOGIN_ACTIVITY_ID', 'wostoreLoginActivityId', 'UNICOM_WOSTORE_LOGIN_ACTIVITY_ID') || '',
      lotteryCodes: Array.isArray(lots) ? lots.slice() : [],
      loaded: false
    };
  }
  return reg_wostore;
}
async function reg_wostoreRefresh(u) {
  var c = reg_wostoreCfg();
  if (c.loaded) return;
  c.loaded = true;
  try {
    var r = await req('GET', 'https://gitee.com/kele2233/genxin/raw/master/ydid.json', {});
    var data = reg_json(r);
    function activity(key) {
      var v = data[key] || '';
      return (typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v)) ? v : '';
    }
    if (!reg_cfg('UNICOM_WOSTORE_SIGN_CODE', 'wostoreSignCode') && activity('new_sign_code')) c.signCode = activity('new_sign_code');
    if (!reg_cfg('UNICOM_WOSTORE_ACTIVITY_CODES', 'UNICOM_WOSTORE_ACTIVITY_CODE', 'wostoreActivityCodes', 'wostoreActivityCode') && activity('new_activity_code'))
      c.activityCodes = [activity('new_activity_code')];
    if (!reg_cfg('UNICOM_WOSTORE_LOGIN_ACTIVITY_ID', 'wostoreLoginActivityId') && activity('activityCode')) c.loginActivityId = activity('activityCode');
    if (!reg_cfg('UNICOM_WOSTORE_LOTTERY_ACTIVITY_CODES', 'wostoreLotteryActivityCodes')) {
      var codes = [activity('activityCode'), activity('activityCode2')].filter(Boolean);
      if (codes.length) c.lotteryCodes = codes.filter(function (v, i) { return codes.indexOf(v) === i; });
    }
  } catch (e) { reg_log(u, '沃云手机: 活动配置更新失败 ' + (e && e.name || e) + '，使用本地配置'); }
}
var REG_WOSTORE_UA1211 = 'ChinaUnicom4.x/12.11 (com.chinaunicom.mobilebusiness; build:36; iOS 16.6.0) Alamofire/4.7.3 unicom{version:iphone_c@12.1100}';
var REG_WOSTORE_H5_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.57(0x18003930) NetType/WIFI Language/zh_CN';

async function reg_wostoreGetTicket(u) {
  var ecs = reg_ecs(u);
  if (!ecs) { reg_log(u, '沃云手机: 缺少 ecs_token，无法获取入口 Ticket'); return ''; }
  var cityCode = '';
  var ci = u.city_info || u.cityInfo;
  if (Array.isArray(ci) && ci[0]) cityCode = String(ci[0].cityCode || '');
  var headers = {
    'User-Agent': REG_WOSTORE_UA1211, 'Accept': '*/*',
    'Accept-Encoding': 'gzip;q=1.0, compress;q=0.5',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Accept-Language': 'zh-Hans-CN;q=1.0, en-CN;q=0.9',
    'Cookie': 'ecs_token=' + ecs + ';t3_token=' + (u.t3_token || u.t3Token || '') +
      ';PvSessionId=' + reg_nowStr() + reg_uuid(u) + ';devicedId=' + reg_uuid(u) +
      ';c_mobile=' + reg_mobile(u) + ';c_version=iphone_c@12.1100;city=036|' + cityCode + '|90063345|-99;'
  };
  try {
    var r = await req('GET', 'https://m.client.10010.com/edop_ng/getTicketByNative?' +
      qs({ token: ecs, appId: 'edop_unicom_68e8fa69' }), headers);
    var res = reg_json(r);
    if (res.rsp_code === '0000' && res.ticket) return res.ticket;
    reg_log(u, '沃云手机: 获取入口 Ticket 失败 - ' + (res.rsp_desc || res.msg || reg_pretty(res)));
  } catch (e) { reg_log(u, '沃云手机: 获取入口 Ticket 异常 ' + e); }
  return '';
}
async function reg_wostoreLogin(u, ticket) {
  try {
    var r = await req('POST', 'https://uphone.wostore.cn/h5api/token-service/getTokenByTicket', {
      'User-Agent': REG_WOSTORE_UA1211, 'Accept': '*/*',
      'Accept-Encoding': 'gzip;q=1.0, compress;q=0.5', 'Content-Type': 'application/json',
      'channel': 'ST-Wode', 'X-Tingyun': 'c=A|uBuVhVARE0A', 'source': '4', 'os': 'H5',
      'Accept-Language': 'zh-Hans-CN;q=1.0, en-CN;q=0.9', 'channelCode': 'ST-Wode'
    }, JSON.stringify({ ticket: ticket, channel: 'ST-Wode' }));
    var res = reg_json(r);
    if (String(res.code) === '200' && res.data) { reg_log(u, '沃云手机: 云手机Token获取成功'); return { cloud_token: res.data }; }
    reg_log(u, '沃云手机: 获取Token失败 - ' + (res.msg || reg_pretty(res)));
  } catch (e) { reg_log(u, '沃云手机: 登录异常 ' + e); }
  return null;
}
function reg_wostoreH5Headers(cloudToken) {
  var h = {
    'Accept': 'application/json, text/plain, */*', 'Accept-Encoding': 'gzip, deflate, br',
    'Accept-Language': 'zh-CN,zh-Hans;q=0.9', 'Connection': 'keep-alive',
    'Content-Type': 'application/json', 'User-Agent': REG_WOSTORE_H5_UA,
    'X-Requested-With': 'XMLHttpRequest'
  };
  if (cloudToken) h['Authorization'] = cloudToken;
  return h;
}
function reg_wostoreActivityHeaders(userToken) {
  return {
    'Accept': 'application/json, text/plain, */*', 'Accept-Encoding': 'gzip, deflate, br',
    'Accept-Language': 'zh-CN,zh-Hans;q=0.9', 'Connection': 'keep-alive',
    'Content-Type': 'application/json', 'User-Agent': REG_WOSTORE_H5_UA,
    'Origin': 'https://uphone.wostore.cn', 'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin',
    'X-USR-TOKEN': userToken || ''
  };
}
function reg_wostoreHeaders(userToken) {
  return {
    'Accept': 'application/json, text/plain, */*', 'Accept-Encoding': 'gzip, deflate, br',
    'Accept-Language': 'zh-CN,zh-Hans;q=0.9', 'Connection': 'keep-alive',
    'Content-Type': 'application/json',
    'User-Agent': 'ChinaUnicom.x CFNetwork iOS/16.3.1 unicom{version:iphone_c@13.0100}',
    'Authorization': userToken
  };
}
async function reg_wostoreBucpGet(u, path, userToken) {
  try { return reg_json(await req('GET', 'https://uphone.wo-adv.cn/bucp' + path, reg_wostoreHeaders(userToken))); }
  catch (e) { reg_log(u, '沃云手机: 请求异常 ' + e); return {}; }
}
async function reg_wostoreBucpPost(u, path, userToken, payload) {
  try { return reg_json(await req('POST', 'https://uphone.wo-adv.cn/bucp' + path, reg_wostoreHeaders(userToken), JSON.stringify(payload || {}))); }
  catch (e) { reg_log(u, '沃云手机: 请求异常 ' + e); return {}; }
}
async function reg_wostoreActivityPost(u, path, payload, userToken, label) {
  try {
    return reg_json(await req('POST', 'https://uphone.wostore.cn' + path,
      reg_wostoreActivityHeaders(userToken), JSON.stringify(payload)));
  } catch (e) { reg_log(u, '沃云手机: ' + (label || '云手机请求') + '异常 ' + e); return {}; }
}
async function reg_wostoreUserInfo(u, cloudToken) {
  var res = await reg_wostoreBucpGet(u, '/servers/system/user/getAppUserInfo', cloudToken);
  if (String(res.code) === '200') {
    var data = res.data || {};
    var name = data.nickName || data.userName || data.phoneNumber || data.mobile;
    if (name) reg_log(u, '沃云手机: 当前用户 ' + reg_mask(name));
  } else reg_log(u, '沃云手机: 用户信息查询失败 - ' + (res.msg || reg_pretty(res)));
  return res;
}
async function reg_wostorePointInfo(u, cloudToken) {
  var res = await reg_wostoreBucpGet(u, '/servers/order/user-point/point-info', cloudToken);
  if (String(res.code) === '200') {
    var data = res.data || {};
    var point = data.balanceScoreNum || data.totalPoint || data.point || data.availablePoint;
    if (point !== undefined && point !== null) reg_log(u, '沃云手机: 当前积分 ' + point, true);
  } else reg_log(u, '沃云手机: 积分查询失败 - ' + (res.msg || reg_pretty(res)));
  return res;
}
async function reg_wostoreH5Post(u, path, payload, cloudToken) {
  return reg_json(await req('POST', 'https://h5forphone.wostore.cn' + path,
    reg_wostoreH5Headers(cloudToken), JSON.stringify(payload)));
}
async function reg_wostoreSign(u, cloudToken) {
  var res = await reg_wostoreH5Post(u, '/h5forphone/activity/signIn', { accesstoken: cloudToken }, cloudToken);
  reg_log(u, '沃云手机: 签到：' + (res.msg || '未知'), true);
  return res;
}
async function reg_wostoreSignRewards(u, cloudToken) {
  var res = await reg_wostoreH5Post(u, '/h5forphone/activity/signInRightList', { accesstoken: cloudToken }, cloudToken);
  var list = ((res.data || {}).goodsList) || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].state === '') {
      var rr = await reg_wostoreH5Post(u, '/h5forphone/activity/raffleSignIn',
        { accesstoken: cloudToken, activityOrderid: list[i].activityOrderId || '', account: '', accountType: '' }, cloudToken);
      reg_log(u, '沃云手机: 领取' + (list[i].name || '') + '：' + (rr.msg || '未知'), true);
    }
  }
  return res;
}
async function reg_wostoreActivityLogin(u, cloudToken, activityCode, loginActivityId, channelId) {
  var payload = {
    identityType: 'cloudPhoneLogin', code: cloudToken,
    activityId: loginActivityId || reg_wostoreCfg().loginActivityId, device: 'device'
  };
  if (channelId) payload.channelId = channelId;
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/login', payload, '', '获取云任务token');
  var token = ((res.data || {}).user_token) || '';
  if (token) reg_log(u, '沃云手机: 云任务Token获取成功');
  else reg_log(u, '沃云手机: 云任务Token获取失败 - ' + (res.msg || reg_pretty(res)));
  return token;
}
async function reg_wostorePointsSign(u, userToken, signCode) {
  if (!signCode) return {};
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/points/v1/sign', { activityCode: signCode }, userToken, '积分签到');
  reg_log(u, '沃云手机: 积分签到：' + (res.msg || '未知'), true);
  return res;
}
async function reg_wostoreReceiveTask(u, userToken, activityCode, taskCode) {
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/task/raffle/get',
    { activityCode: activityCode, taskCode: taskCode }, userToken, '领取任务奖励');
  reg_log(u, '沃云手机: 奖励领取结果：' + (res.msg || '未知'), true);
  return res;
}
async function reg_wostoreFinishTask(u, userToken, activityCode, task) {
  var taskCode = task.taskCode || '';
  var taskName = task.taskName || task.taskDesc || taskCode;
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/task/logs',
    { logType: '01', logCode: taskCode, logSource: '01', logDetail: taskName }, userToken, '完成任务');
  reg_log(u, '沃云手机: 任务状态：' + (res.msg || '未知'));
  if (String(res.code) !== '200') { reg_log(u, '沃云手机: 任务[' + taskName + ']完成失败，跳过领取'); return res; }
  await sleep(15000);
  return await reg_wostoreReceiveTask(u, userToken, activityCode, taskCode);
}
async function reg_wostoreTaskList(u, userToken, activityCode) {
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/task/list',
    { activityCode: activityCode }, userToken, '查询任务列表');
  var data = res.data || {};
  var taskList = data.taskList || data.list || data.tasks || res.taskList || [];
  reg_log(u, '沃云手机: 活动[' + activityCode + ']查询到 ' + taskList.length + ' 个任务');
  if (!taskList.length) {
    reg_log(u, '沃云手机: 活动[' + activityCode + ']无可执行任务 - ' + reg_pretty(res));
    return res;
  }
  var done = 0, pending = {}, dailyLimit = false;
  for (var i = 0; i < taskList.length; i++) {
    var task = taskList[i];
    var name = task.taskName || '未知任务', code = task.taskCode || '';
    var status = String(task.status || task.taskStatus || task.state || '').toUpperCase();
    if (['OBTAINED', 'RECEIVED', 'FINISHED', 'DONE'].indexOf(status) >= 0) {
      done++; reg_log(u, '沃云手机: 已完成[' + name + ']');
    } else if (['UNCLAIMED', 'CLAIMABLE', 'COMPLETED', 'FINISH'].indexOf(status) >= 0) {
      reg_log(u, '沃云手机: 领取[' + name + ']奖励');
      var r1 = await reg_wostoreReceiveTask(u, userToken, activityCode, code);
      if (String(r1.msg || '').indexOf('每日限完成一个此类任务') >= 0) {
        reg_log(u, '沃云手机: 已达当日任务上限，停止本活动'); dailyLimit = true; break;
      }
    } else if (status === 'INCOMPLETE') {
      reg_log(u, '沃云手机: 执行[' + name + '] 状态 ' + (status || '未知'));
      var r2 = await reg_wostoreFinishTask(u, userToken, activityCode, task);
      if (String(r2.code) === '20402') pending[code] = name;
      if (String(r2.msg || '').indexOf('每日限完成一个此类任务') >= 0) {
        reg_log(u, '沃云手机: 已达当日任务上限，停止本活动'); dailyLimit = true; break;
      }
    } else reg_log(u, '沃云手机: 跳过[' + name + '] 未知状态 ' + (status || '空'));
  }
  reg_log(u, '沃云手机: 活动[' + activityCode + ']执行前已完成 ' + done + '/' + taskList.length + ' 个任务');
  var pendingCodes = Object.keys(pending);
  if (pendingCodes.length && !dailyLimit) {
    reg_log(u, '沃云手机: ' + pendingCodes.length + ' 个任务等待服务端进度，稍后补查一次');
    await sleep(15000);
    var refreshed = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/task/list',
      { activityCode: activityCode }, userToken, '补查任务进度');
    var detail = refreshed.data || {};
    var current = detail.taskList || detail.list || detail.tasks || refreshed.taskList || [];
    for (var j = 0; j < current.length; j++) {
      var t2 = current[j], c2 = t2.taskCode || '';
      var s2 = String(t2.status || t2.taskStatus || t2.state || '').toUpperCase();
      if (!pending[c2] || ['UNCLAIMED', 'CLAIMABLE', 'COMPLETED', 'FINISH'].indexOf(s2) < 0) continue;
      reg_log(u, '沃云手机: 补领[' + pending[c2] + ']奖励');
      var r3 = await reg_wostoreReceiveTask(u, userToken, activityCode, c2);
      if (String(r3.msg || '').indexOf('每日限完成一个此类任务') >= 0) {
        reg_log(u, '沃云手机: 已达当日任务上限，停止补领'); break;
      }
    }
  }
  return res;
}
async function reg_wostoreLotteryCount(u, userToken, activityCode) {
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/user/task/list',
    { activityCode: activityCode }, userToken, '查询抽奖次数');
  var data = res.data || {};
  var count = reg_safeInt(data.rafflesLeftCount || data.raffleLeftCount || data.lotteryLeftCount ||
    res.rafflesLeftCount || res.raffleLeftCount || 0, 0);
  reg_log(u, '沃云手机: 活动[' + activityCode + ']剩余抽奖次数：' + count);
  return count;
}
async function reg_wostoreDraw(u, userToken, activityCode) {
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/lottery',
    { activityCode: activityCode }, userToken, '抽奖');
  var prize = ((res.data || {}).prizeName) || res.msg || '未知奖励';
  reg_log(u, '沃云手机: 抽奖获得：' + prize, true);
  return res;
}
function reg_wostorePointsCfg() {
  return {
    actCode: reg_cfg('WOSTORE_POINTS_ACT_CODE', 'wostorePointsActCode') || '',
    goods1: reg_cfg('WOSTORE_POINTS_GOODS_ID_1', 'wostorePointsGoodsId1'),
    goods10: reg_cfg('WOSTORE_POINTS_GOODS_ID_10', 'wostorePointsGoodsId10'),
    maxDraw: reg_safeInt(reg_cfg('WOSTORE_POINTS_MAX_DRAW', 'wostorePointsMaxDraw'), 0),
    stopPrize: reg_cfg('WOSTORE_POINTS_STOP_PRIZE', 'wostorePointsStopPrize') || ''
  };
}
async function reg_wostorePointsHistoryHasPrize(u, userToken, goodsId, pc) {
  try {
    var r = await req('GET', 'https://uphone.wostore.cn/h5api/activity-service/points/v1/lottery/history?page=1&pageSize=20&goodsId=' + goodsId,
      reg_wostoreActivityHeaders(userToken));
    var res = reg_json(r);
    if (res.code !== 200) return false;
    var dates = [reg_dateStr(new Date()), reg_dateStr(new Date(Date.now() - 86400000))];
    var data = res.data || {};
    var records = Array.isArray(data) ? data : (data.records || data.list || []);
    for (var i = 0; i < records.length; i++) {
      var item = records[i];
      var prize = String(item.prize_name || item.prizeName || '');
      var when = String(item.createTime || item.drawTime || '');
      if ((when.indexOf(dates[0]) === 0 || when.indexOf(dates[1]) === 0) &&
        pc.stopPrize && prize.indexOf(pc.stopPrize) >= 0 && (item.is_drawn === undefined ? 1 : item.is_drawn) === 0) return true;
    }
  } catch (e) { reg_log(u, '沃云手机: 积分抽奖记录查询异常 ' + e); }
  return false;
}
async function reg_wostorePointsExchangeRemain(u, userToken, goodsId, pc) {
  try {
    var r = await req('GET', 'https://uphone.wostore.cn/h5api/activity-service/points/v1/exchange/list?activityCode=' + pc.actCode,
      reg_wostoreActivityHeaders(userToken));
    var res = reg_json(r), data = res.data || {};
    var goodsList = Array.isArray(data) ? data : (data.goodsList || data.list || []);
    for (var i = 0; i < goodsList.length; i++) {
      if (String(goodsList[i].goodsId) === String(goodsId)) {
        var remain = reg_safeInt(goodsList[i].remainUser || goodsList[i].remainCount || goodsList[i].surplusCount, 0);
        reg_log(u, '沃云手机: 积分商品[' + goodsId + ']剩余次数：' + remain);
        return remain;
      }
    }
  } catch (e) { reg_log(u, '沃云手机: 积分兑换列表查询异常 ' + e); }
  return 0;
}
async function reg_wostorePointsLottery(u, userToken, goodsId, pc) {
  var res = await reg_wostoreActivityPost(u, '/h5api/activity-service/points/v1/lottery',
    { activityCode: pc.actCode, goodsId: goodsId }, userToken, '积分抽奖');
  var results = ((res.data || {}).results) || [];
  if (!results.length && res.data) results = [res.data];
  var prizes = results.map(function (it) { return String(it.prizeName || '未知'); });
  var label = String(goodsId) === String(pc.goods1) ? '积分单抽' : '积分10连抽';
  reg_log(u, '沃云手机: ' + label + '：' + (res.msg || prizes.join('、') || '未知'), true);
  return results.some(function (it) {
    return it.isDrawn && pc.stopPrize && String(it.prizeName || '').indexOf(pc.stopPrize) >= 0;
  });
}
async function reg_wostoreDeviceAction(u, cloudToken, path, payload, label) {
  var res = await reg_wostoreBucpPost(u, path, cloudToken, payload);
  reg_log(u, '沃云手机: ' + label + '结果：' + (res.msg || '未知'));
  return res;
}
async function reg_wostoreDeviceStatus(u, cloudToken) {
  var res = await reg_wostoreBucpGet(u, '/servers/resource/instance/list?pageNum=1&pageSize=200', cloudToken);
  var rows = res.rows || ((res.data || {}).rows) || [];
  for (var i = 0; i < rows.length; i++) {
    var device = rows[i];
    var deviceId = device.id || device.deviceId || '';
    var status = device.status === undefined ? '?' : device.status;
    if (status === 'running') reg_log(u, '沃云手机: 设备运行正常');
    else if (status === 'pre_create')
      await reg_wostoreDeviceAction(u, cloudToken, '/servers/resource/instance/cpInstanceAction',
        { action: 'allot', cpInstanceId: deviceId }, '激活设备');
    else if (status === 'ready') {
      var headers = reg_wostoreHeaders(cloudToken);
      headers['channel'] = 'ST-Wode'; headers['X-Tingyun'] = 'c=A|uBuVhVARE0A';
      headers['source'] = '4'; headers['os'] = 'H5';
      try {
        var synced = reg_json(await req('GET',
          'https://uphone.wo-adv.cn/bucp/servers/resource/instance/syncStatus?' + qs({ cpInstanceId: deviceId }), headers));
        reg_log(u, '沃云手机: 同步设备状态 ' + (synced.msg || ''));
      } catch (e) { reg_log(u, '沃云手机: 同步设备状态异常 ' + e); }
    } else
      await reg_wostoreDeviceAction(u, cloudToken, '/servers/resource/backup/recover',
        { cpInstanceId: deviceId }, '恢复设备');
  }
  return res;
}
async function wostoreCloudTask(u) {
  reg_log(u, '==== 沃云手机 ====');
  if (u.queryOnly || u.is_query_only) {
    reg_log(u, '沃云手机: [查询模式] 此平台暂无资产或余额可供查询', true);
    return;
  }
  await reg_wostoreRefresh(u);
  var cfg = reg_wostoreCfg();
  var ticket = await reg_wostoreGetTicket(u);
  if (!ticket) { reg_log(u, '沃云手机: 获取入口 Ticket 失败 (为空)'); return; }
  var tokens = await reg_wostoreLogin(u, ticket);
  if (!tokens) { reg_log(u, '沃云手机: 登录失败，跳过后续任务'); return; }
  var cloudToken = tokens.cloud_token;
  await reg_wostoreUserInfo(u, cloudToken);
  try { await reg_wostoreSign(u, cloudToken); } catch (e) { reg_log(u, '沃云手机: 签到异常 ' + e); }
  await sleep(3000);
  try { await reg_wostoreSignRewards(u, cloudToken); } catch (e) { reg_log(u, '沃云手机: 签到奖励异常 ' + e); }
  var pointsUserToken = '';
  if (!cfg.activityCodes.length) reg_log(u, '沃云手机: 未配置活动码(WOSTORE_CLOUD_ACTIVITY_CODES)且远程配置未取到，跳过活动任务');
  for (var i = 0; i < cfg.activityCodes.length; i++) {
    var userToken = await reg_wostoreActivityLogin(u, cloudToken, cfg.activityCodes[i]);
    if (!userToken) continue;
    if (!pointsUserToken) pointsUserToken = userToken;
    await reg_wostorePointsSign(u, userToken, cfg.signCode);
    await reg_wostoreTaskList(u, userToken, cfg.activityCodes[i]);
  }
  // 抽奖: 使用抽奖专用活动码 (先做该活动专属任务, 再查次数抽奖)
  var nbaCode = 'HD2026101300381';
  var lotteryCodes = cfg.lotteryCodes.concat([nbaCode]).filter(function (v, idx, a) { return a.indexOf(v) === idx; });
  for (var j = 0; j < lotteryCodes.length; j++) {
    var lotteryToken = await reg_wostoreActivityLogin(u, cloudToken, lotteryCodes[j],
      lotteryCodes[j], lotteryCodes[j] === nbaCode ? 'banner' : null);
    if (!lotteryToken) continue;
    await reg_wostoreTaskList(u, lotteryToken, lotteryCodes[j]);
    var cnt = await reg_wostoreLotteryCount(u, lotteryToken, lotteryCodes[j]);
    for (var k = 0; k < cnt; k++) { await reg_wostoreDraw(u, lotteryToken, lotteryCodes[j]); await sleep(3000); }
  }
  if (pointsUserToken) {
    var pc = reg_wostorePointsCfg();
    if (!pc.actCode || pc.goods1 === undefined || pc.goods10 === undefined || !pc.maxDraw) {
      reg_log(u, '沃云手机: 积分抽奖常量未配置(CFG WOSTORE_POINTS_ACT_CODE/GOODS_ID_1/GOODS_ID_10/MAX_DRAW)，跳过积分抽奖');
    } else {
      if (await reg_wostorePointsHistoryHasPrize(u, pointsUserToken, pc.goods1, pc)) {
        reg_log(u, '沃云手机: 今日已中奖，跳过积分单抽');
      } else {
        var n1 = Math.min(await reg_wostorePointsExchangeRemain(u, pointsUserToken, pc.goods1, pc), pc.maxDraw);
        for (var a = 0; a < n1; a++) {
          if (await reg_wostorePointsLottery(u, pointsUserToken, pc.goods1, pc)) break;
          await sleep(3000);
        }
      }
      var n10 = Math.min(await reg_wostorePointsExchangeRemain(u, pointsUserToken, pc.goods10, pc), pc.maxDraw);
      for (var b = 0; b < n10; b++) {
        await reg_wostorePointsLottery(u, pointsUserToken, pc.goods10, pc);
        await sleep(3000);
      }
    }
  }
  await reg_wostorePointInfo(u, cloudToken);
  await reg_wostoreDeviceStatus(u, cloudToken);
}

// ================= 区域专区 =================
// ---- 云南生活 ----
function reg_ynBase() { return reg_cfg('YUNNAN_LIFE_BASE_URL', 'yunnanBaseUrl') || 'https://wsm.wx.yn10010.com'; }
function reg_ynHeaders(token, extra) {
  var h = {
    'Referer': 'https://wsm.wx.yn10010.com/', 'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin',
    'Content-Type': 'application/json;charset=UTF-8',
    'Accept-Language': 'zh-CN,en-US;q=0.8',
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@12.1001};ltst;OSVersion/16.6'
  };
  if (token) h['token'] = token;
  if (extra) for (var k in extra) h[k] = extra[k];
  return h;
}
function reg_ynCalcSign(payload) {
  var salt = reg_cfg('YUNNAN_LIFE_SIGN_SALT', 'yunnanSignSalt') || '';
  var parts = Object.keys(payload).sort().map(function (key) {
    var v = payload[key];
    var encoded = encodeURIComponent(typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));
    return key + '=' + encoded;
  });
  var raw = parts.join('&').toLowerCase() + salt;
  return md5(md5(raw));
}
function reg_ynSignedHeaders(token, payload) {
  return reg_ynHeaders(token, {
    'Origin': reg_ynBase(),
    'accessKeyId': reg_cfg('YUNNAN_LIFE_ACCESS_KEY', 'yunnanAccessKey') || '',
    'time': String(Date.now()),
    'sign': reg_ynCalcSign(payload)
  });
}
async function reg_ynGetTicket(u) {
  var ecs = reg_ecs(u);
  if (!ecs) return null;
  var toUrl = reg_cfg('YUNNAN_LIFE_TO_URL', 'yunnanToUrl');
  if (!toUrl) { reg_log(u, '云南生活: 未配置 YUNNAN_LIFE_TO_URL(CFG)，跳过'); return null; }
  try {
    // 注: 原脚本 params 键为字面量 "amp;s" 等, 忠实保留
    var url = 'https://m.client.10010.com/mobileService/openPlatform/openPlatLineNew.htm?' +
      qs({ to_url: toUrl, 'amp;s': '100000425', 'amp;boothCode': 'YN-QCQYCS245', 'amp;boothAccessMode': '24' });
    var r = await req('GET', url, {
      'Cookie': 'ecs_token=' + ecs, 'Referer': 'https://wsm.wx.yn10010.com/',
      'Accept-Language': 'zh-CN,zh-Hans;q=0.9', 'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Site': 'cross-site',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'User-Agent': reg_ynHeaders()['User-Agent']
    });
    var loc = String(reg_header(r, 'Location') || '');
    var m = loc.match(/ticket=([^&]+)/) || reg_text(r).match(/[?&]ticket=([^&\s"'<>]+)/);
    return m ? m[1] : null;
  } catch (e) { reg_log(u, '云南生活: 获取 ticket 异常: ' + e); return null; }
}
async function reg_ynGetToken(u, ticket) {
  if (!ticket) return null;
  try {
    var r = await req('GET', reg_ynBase() + '/2b2c-mobile/getPhoneNumber?' + qs({ ticket: ticket }),
      reg_ynHeaders(null, { 'Content-Type': 'application/json;charset=gb2312' }));
    var token = reg_header(r, 'token') || reg_header(r, 'Token');
    if (!token) {
      var data = reg_json(r);
      token = data.token || ((data.data || {}).token);
    }
    if (!token) { reg_log(u, '云南生活: 未找到 token，响应: ' + reg_text(r).slice(0, 160)); return null; }
    return String(token).indexOf('Bearer ') === 0 ? token : 'Bearer ' + token;
  } catch (e) { reg_log(u, '云南生活: 获取 token 异常: ' + e); return null; }
}
async function reg_ynLogin(u) {
  var ticket = await reg_ynGetTicket(u);
  if (!ticket) { reg_log(u, '云南生活: 获取 ticket 失败'); return null; }
  var token = await reg_ynGetToken(u, ticket);
  if (!token) { reg_log(u, '云南生活: 获取 token 失败'); return null; }
  return token;
}
async function reg_ynDoTask(u, token, payload) {
  var taskName = payload.taskName || payload.taskCode || '未知任务';
  try {
    var res = reg_json(await req('POST', reg_ynBase() + '/2b2c-mobile/activity/task/addTaskUser',
      reg_ynSignedHeaders(token, payload), JSON.stringify(payload)));
    if (res.resultCode === '0000') reg_log(u, '云南生活: ✅ ' + taskName);
    else reg_log(u, '云南生活: ❌ ' + taskName + ': ' + (res.resultMsg || ''));
  } catch (e) { reg_log(u, '云南生活: [' + taskName + '] 异常: ' + e); }
}
async function reg_ynDoLottery(u, token, times) {
  var actId = reg_cfg('YUNNAN_LIFE_ACT_ID', 'yunnanActId');
  if (!actId) { reg_log(u, '云南生活: 未配置 YUNNAN_LIFE_ACT_ID(CFG)，跳过抽奖'); return; }
  var payload = { actId: actId, boothCode: '' };
  var headers = reg_ynHeaders(token, { 'Origin': reg_ynBase() });
  for (var i = 0; i < (times || 2); i++) {
    try {
      var res = reg_json(await req('POST', reg_ynBase() + '/2b2c-mobile/acttmpl/lottery/actLuckyDrawy',
        headers, JSON.stringify(payload)));
      if (res.resultCode === '0000') reg_log(u, '云南生活: ✅ 第' + (i + 1) + '次抽奖请求成功');
      else reg_log(u, '云南生活: ❌ 第' + (i + 1) + '次抽奖失败: ' + (res.resultMsg || ''));
    } catch (e) { reg_log(u, '云南生活: 第' + (i + 1) + '次抽奖异常: ' + e); }
    if (i < (times || 2) - 1) await sleep(2000);
  }
}
async function reg_ynLotteryResults(u, token) {
  var actId = reg_cfg('YUNNAN_LIFE_ACT_ID', 'yunnanActId');
  if (!actId) return;
  try {
    var r = await req('GET', reg_ynBase() + '/2b2c-mobile/acttmpl/lottery/getUserRecordListActInfo?' +
      qs({ actId: actId, periodId: actId }),
      reg_ynHeaders(token, { 'Content-Type': 'application/json;charset=gb2312' }));
    var data = reg_json(r), today = reg_dateStr(new Date()), awards = [];
    var list = ((data.data || {}).recordList) || [];
    list.forEach(function (item) {
      if (String(item.createTime || '').indexOf(today) === 0) awards.push(item.awardName || '未知');
    });
    if (awards.length) awards.forEach(function (a) { reg_log(u, '云南生活: 🎁 抽奖结果 - ' + a, true); });
    else reg_log(u, '云南生活: 今日暂无抽奖记录');
  } catch (e) { reg_log(u, '云南生活: 查询抽奖结果异常: ' + e); }
}
async function reg_ynBeanBalance(u, token) {
  try {
    var payload = {};
    var res = reg_json(await req('POST', reg_ynBase() + '/user/beans/api/getTotalAvailableBeansByPhone',
      reg_ynSignedHeaders(token, payload), JSON.stringify(payload)));
    if (res.resultCode === '0000') reg_log(u, '云南生活: 💰 当前云豆余额: ' + (res.data === undefined ? 0 : res.data), true);
    else reg_log(u, '云南生活: 获取云豆失败: ' + (res.resultMsg || ''));
  } catch (e) { reg_log(u, '云南生活: 查询云豆异常: ' + e); }
}
async function reg_ynTask(u, queryOnly) {
  if (!reg_cfg('YUNNAN_LIFE_SIGN_SALT', 'yunnanSignSalt') || !reg_cfg('YUNNAN_LIFE_ACCESS_KEY', 'yunnanAccessKey'))
    reg_log(u, '云南生活: 未配置签名盐/accessKey(CFG YUNNAN_LIFE_SIGN_SALT/YUNNAN_LIFE_ACCESS_KEY)，签名接口可能失败');
  var token = await reg_ynLogin(u);
  if (!token) return;
  if (queryOnly) { reg_log(u, '云南生活: [查询模式] 查询云豆余额'); await reg_ynBeanBalance(u, token); return; }
  var tasks = reg_cfg('YUNNAN_LIFE_TASKS', 'yunnanTasks');
  if (!Array.isArray(tasks) || !tasks.length) reg_log(u, '云南生活: 未配置任务列表(CFG YUNNAN_LIFE_TASKS)，跳过做任务');
  else for (var i = 0; i < tasks.length; i++) { await reg_ynDoTask(u, token, tasks[i]); await sleep(2000); }
  await reg_ynDoLottery(u, token, 2);
  await reg_ynLotteryResults(u, token);
  await reg_ynBeanBalance(u, token);
}

// ---- 新疆专区 ----
function reg_xjUa() { return reg_cfg('XJ_USER_AGENT', 'xjUserAgent') || reg_ua(); }
function reg_xjActId() { return reg_cfg('XJ_ACTIVITY_ID', 'xjActivityId') || ''; }
async function reg_xjGetToken(u, ticket) {
  try {
    if (ticket && typeof ticket === 'object') ticket = ticket.ticket;
    var r = await req('POST', 'https://zy100.xj169.com/touchpoint/openapi/getTokenAndCity', {
      'Referer': 'https://zy100.xj169.com/touchpoint/openapi/jumpHandRoom1G?source=155&type=02&ticket=' + ticket,
      'User-Agent': reg_xjUa(), 'Content-Type': 'application/x-www-form-urlencoded'
    }, form({ ticket: ticket }));
    var res = reg_json(r), result = res.result || {};
    if (result.code === 0 && result.data && result.data.token) return result.data.token;
    var token = (res.data || {}).token;
    return token || null;
  } catch (e) { reg_log(u, '新疆专区: 获取 token 异常 ' + e); return null; }
}
async function reg_xjDoDraw(u, token, actId) {
  try {
    var res = reg_json(await req('POST', 'https://zy100.xj169.com/touchpoint/openapi/marchAct/draw_' + actId,
      { 'userToken': token, 'User-Agent': reg_xjUa(), 'Content-Type': 'application/x-www-form-urlencoded' },
      form({ activityId: 'daka' + actId, prizeId: '' })));
    var msg = (res.result || {}).msg || (res.result || {}).data || '失败';
    reg_log(u, '新疆专区: 每日打卡 - ' + msg, true);
  } catch (e) { reg_log(u, '新疆专区: 打卡异常 ' + e); }
}
async function reg_xjUsersDay(u, token) {
  try {
    var res = reg_json(await req('POST', 'https://zy100.xj169.com/touchpoint/openapi/marchAct/draw_UsersDay2025Act',
      { 'userToken': token, 'User-Agent': reg_xjUa(), 'Content-Type': 'application/x-www-form-urlencoded' },
      form({ activityId: 'usersDay2025Act', prizeId: 'hfq_twenty' })));
    var msg = (res.result || {}).msg || (res.result || {}).data || '失败';
    reg_log(u, '新疆客户日: 秒杀结果 - ' + msg, true);
  } catch (e) { reg_log(u, '新疆客户日: 秒杀异常 ' + e); }
}
async function reg_xjMonthlyOnce(u, token) {
  var actId = reg_xjActId();
  try {
    var res = reg_json(await req('POST', 'https://zy100.xj169.com/touchpoint/openapi/themeAct/draw_' + actId,
      { 'User-Agent': reg_xjUa(), 'userToken': token, 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      form({ activityId: actId, prizeId: '', commHighFlag: 'false' })));
    var code = res.code, msg = String(res.msg || ''), msgType = String(res.msgType || ''), data = res.data === undefined ? '' : res.data;
    if (code === 'ERROR') {
      var ds = String(data);
      if (ds.indexOf('已用完') >= 0 || ds.indexOf('已抽完') >= 0 || msgType === '101')
        return ['done', '今日机会已用尽 (' + (ds || msg || '无可用次数') + ')'];
      if (msg.indexOf('频率过高') >= 0) return ['done', '接口频率限制'];
      if (msg.indexOf('缺少参数') >= 0) return ['invalid', 'token 已失效'];
      return ['done', '抽奖失败: ' + (ds || msg || '未知错误')];
    }
    if (code === 'SUCCESS') {
      if (msg === 'thanks1') return ['continue', '未中奖 (' + (data || msg) + ')'];
      return ['won', '中奖: ' + (data || '未知奖品')];
    }
    if (String(code) === '401') return ['invalid', 'token 已失效'];
    return ['continue', '未中奖 (' + (msg || data || code) + ')'];
  } catch (e) { return ['error', '请求异常: ' + e]; }
}
async function reg_xjQueryRecords(u, token) {
  try {
    var res = reg_json(await req('POST', 'https://zy100.xj169.com/touchpoint/openapi/drawAct/getPrizesScroll',
      { 'User-Agent': reg_xjUa(), 'userToken': token, 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      form({ activityId: reg_xjActId() })));
    var data = res.data || [];
    if (!data || (Array.isArray(data) && !data.length)) { reg_log(u, '新疆专区: 每月抽奖暂无中奖记录'); return; }
    if (!Array.isArray(data)) data = [data];
    if (data.length && typeof data[0] === 'string') {
      data.slice(0, 5).forEach(function (item) { reg_log(u, '新疆专区: 每月抽奖记录 - ' + item, true); });
      return;
    }
    var displayed = 0;
    for (var i = 0; i < data.length && displayed < 5; i++) {
      var item = data[i];
      if (!item || typeof item !== 'object') continue;
      var prizeName = item.prizeName || item.prizeId || '未知奖品';
      var ts = reg_safeInt(item.drawDate, 0);
      var drawDate = ts ? (reg_pad2(new Date(ts).getMonth() + 1) + '-' + reg_pad2(new Date(ts).getDate())) : '未知时间';
      reg_log(u, '新疆专区: 每月抽奖记录 - ' + prizeName + ' (' + drawDate + ')', true);
      displayed++;
    }
    if (!displayed) reg_log(u, '新疆专区: 每月抽奖暂无可展示记录');
  } catch (e) { reg_log(u, '新疆专区: 查询每月抽奖记录异常 ' + e); }
}
async function reg_xjMonthlyTask(u, token) {
  var actId = reg_xjActId();
  if (!actId) { reg_log(u, '新疆专区: 未配置 XJ_ACTIVITY_ID(CFG)，跳过每月抽奖'); return; }
  reg_log(u, '新疆专区: 每月抽奖活动 ' + actId);
  var attempts = reg_safeInt(reg_cfg('XJ_MONTHLY_DRAW_ATTEMPT_COUNT', 'xjMonthlyDrawAttempts'), 0);
  if (!attempts) { reg_log(u, '新疆专区: 未配置 XJ_MONTHLY_DRAW_ATTEMPT_COUNT(CFG)，跳过每月抽奖'); return; }
  for (var i = 0; i < attempts; i++) {
    var r = await reg_xjMonthlyOnce(u, token);
    reg_log(u, '新疆专区: 每月抽奖第' + (i + 1) + '次 - ' + r[1], r[0] === 'won');
    if (['done', 'won', 'invalid'].indexOf(r[0]) >= 0) break;
    await sleep(1000 + Math.random() * 1000);
  }
  await reg_xjQueryRecords(u, token);
}
async function reg_xjMain(u) {
  var ticketRes = await reg_openPlat(u, 'https://zy100.xj169.com/touchpoint/openapi/jumpHandRoom1G?source=155&type=02');
  if (!ticketRes || !ticketRes.ticket) { reg_log(u, '新疆专区: 获取入口 ticket 失败'); return; }
  var token = await reg_xjGetToken(u, ticketRes.ticket);
  if (token) {
    await reg_xjDoDraw(u, token, 'Jan2026Act');
    var day = new Date().getDate();
    if (day >= 19 && day <= 25) await reg_xjUsersDay(u, token);
    await reg_xjMonthlyTask(u, token);
  }
}

// ---- 河南商都 ----
// 注: 原脚本靠 session cookie 保持登录态; JS 版捕获登录响应 Set-Cookie 并回传, 主文件 req 若自带 cookie 管理亦兼容
async function reg_shangduSignStatus(u, cookie) {
  try {
    var h = { 'Origin': 'https://app.shangdu.com', 'Referer': 'https://app.shangdu.com/monthlyBenefit/index.html',
      'edop_flag': '0', 'Content-Type': 'application/json' };
    if (cookie) h['Cookie'] = cookie;
    var res = reg_json(await req('POST', 'https://app.shangdu.com/monthlyBenefit/v1/signIn/queryCumulativeSignAxis', h, JSON.stringify({})));
    if ((res.result || {}).code === '0000')
      return (((res.result || {}).data || {}).todaySignFlag) === '1';
    return null;
  } catch (e) { return null; }
}
async function reg_shangduSignRetry(u, cookie) {
  try {
    var h = { 'Origin': 'https://app.shangdu.com', 'Referer': 'https://app.shangdu.com/monthlyBenefit/index.html',
      'edop_flag': '0', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/json' };
    if (cookie) h['Cookie'] = cookie;
    var res = reg_json(await req('POST', 'https://app.shangdu.com/monthlyBenefit/v1/signIn/userSignIn', h, JSON.stringify({})));
    var code = (res.result || {}).code, data = (res.result || {}).data || {};
    if (code === '0000') {
      var prize = ((data.prizeResp || {}).prizeName);
      if (prize) reg_log(u, '河南商都: 签到成功(重试) - 获得 ' + prize, true);
      else reg_log(u, '河南商都: 签到成功(重试)');
    } else if (code === '0019') reg_log(u, '河南商都: 重试仍返回重复签到');
    else reg_log(u, '河南商都: A签到重试失败 - ' + (res.result || {}).msg);
  } catch (e) { reg_log(u, '河南商都: 签到重试异常 ' + e); }
}
async function reg_shangduMain(u) {
  var ecs = reg_ecs(u);
  if (!ecs) return;
  try {
    var res = reg_json(await req('GET',
      'https://m.client.10010.com/edop_ng/getTicketByNative?appId=edop_unicom_4b80047a&token=' + encodeURIComponent(ecs), {}));
    var ticket = ((res.result || {}).ticket);
    if (!ticket) { reg_log(u, '河南商都: 获取Ticket失败'); return; }
    var loginR = await req('GET', 'https://app.shangdu.com/monthlyBenefit/v1/common/config?ticket=' + encodeURIComponent(ticket), {
      'Origin': 'https://app.shangdu.com', 'Referer': 'https://app.shangdu.com/monthlyBenefit/index.html',
      'edop_flag': '0', 'Accept': 'application/json, text/plain, */*'
    });
    var sc = reg_header(loginR, 'Set-Cookie');
    var cookie = Array.isArray(sc) ? sc.map(function (s) { return String(s).split(';')[0]; }).join('; ')
      : (sc ? String(sc).split(';')[0] : (u.cookies || ''));
    await sleep(1500);
    var hSign = { 'Origin': 'https://app.shangdu.com', 'Referer': 'https://app.shangdu.com/monthlyBenefit/index.html',
      'edop_flag': '0', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/json' };
    if (cookie) hSign['Cookie'] = cookie;
    var resSign = reg_json(await req('POST', 'https://app.shangdu.com/monthlyBenefit/v1/signIn/userSignIn', hSign, JSON.stringify({})));
    var code = (resSign.result || {}).code, data = (resSign.result || {}).data || {};
    if (code === '0000') {
      if (data.value === '0001') reg_log(u, '河南商都: 签到失败 - Cookie无效');
      else reg_log(u, '河南商都: 签到结果 - ' + (((data.prizeResp || {}).prizeName) || '已签到'), true);
    } else if (code === '0019') {
      await sleep(1000);
      var isSigned = await reg_shangduSignStatus(u, cookie);
      if (isSigned === true) reg_log(u, '河南商都: 今日已签到');
      else if (isSigned === false) {
        reg_log(u, '河南商都: 状态未签到但返回重复，尝试重试...');
        await sleep(2000);
        await reg_shangduSignRetry(u, cookie);
      } else reg_log(u, '河南商都: 今日已签到 (状态未知)');
    } else reg_log(u, '河南商都: 签到失败 - ' + code + ' : ' + (resSign.result || {}).msg);
  } catch (e) { reg_log(u, '河南商都: 异常 ' + e); }
}

// ---- 辽宁福利魔方 ----
async function reg_lnGetSid(u) {
  try {
    var ticketRes = await reg_openPlat(u, 'https://weixin.linktech.hk/lv-web/handHall/autoLogin?actcode=sign');
    if (!ticketRes || !ticketRes.ticket) { reg_log(u, '辽宁福利魔方: 获取ticket失败'); return null; }
    var mobile = reg_mobile(u), timestamp = reg_nowStr();
    var postage = md5(mobile + timestamp);
    var params = {
      actcode: 'sign', type: ticketRes.type || '06', ticket: ticketRes.ticket,
      version: reg_appVersion(), timestamp: timestamp, desmobile: mobile,
      num: '0', postage: postage, userNumber: mobile
    };
    var r = await req('GET', 'https://weixin.linktech.hk/lv-web/handHall/autoLogin?' + qs(params), {});
    var loc = String(reg_header(r, 'Location') || '');
    var sid = '';
    var m = loc.match(/sid[=%]3[Dd]?([a-f0-9]{32})/);
    if (m) sid = m[1];
    else {
      var decoded = loc;
      try { decoded = decodeURIComponent(loc); } catch (e) {}
      var m2 = decoded.match(/[?&]sid=([a-f0-9]{32})/) || decoded.match(/sid=([a-f0-9]{32})/) ||
        reg_text(r).match(/sid[=%]3[Dd]?([a-f0-9]{32})/);
      if (m2) sid = m2[1];
    }
    if (sid && sid.length === 32) { reg_log(u, '辽宁福利魔方: 获取sid成功 (' + sid.slice(0, 8) + '...)'); return sid; }
    reg_log(u, '辽宁福利魔方: 重定向中未找到sid' + (r && r.status ? ' (status ' + r.status + ', req 若自动跟随重定向则无法取 Location)' : ''));
  } catch (e) { reg_log(u, '辽宁福利魔方: 获取sid异常 - ' + e); }
  return null;
}
async function reg_lnApi(u, sid, endpoint, extraData) {
  var data = 'sid=' + sid + '&actcode=welfareCenter' + (extraData ? '&' + extraData : '');
  try {
    return reg_json(await req('POST', 'https://weixin.linktech.hk/lv-apiaccess/welfareCenter/' + endpoint, {
      'Content-Type': 'application/x-www-form-urlencoded', 'Origin': 'https://weixin.linktech.hk',
      'Referer': 'https://weixin.linktech.hk/app/flmf/LV-202111-04/moreShatter?sid=' + sid + '&actcode=welfareCenter',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; MI 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.146 Mobile Safari/537.36; unicom{version:android@11.0802}'
    }, data));
  } catch (e) { reg_log(u, '辽宁福利魔方: ' + endpoint + ' 请求异常 - ' + e); return null; }
}
async function reg_lnTask(u, queryOnly) {
  var sid = await reg_lnGetSid(u);
  if (!sid) return;
  var res = await reg_lnApi(u, sid, 'addUser');
  if (!res || res.resultCode !== '0000') {
    reg_log(u, '辽宁福利魔方: 用户初始化失败 - ' + ((res || {}).resultMsg || '无响应'));
    return;
  }
  await sleep(1000);
  var initRes = await reg_lnApi(u, sid, 'signInInit');
  if (initRes && initRes.resultCode === '0000') {
    var initData = initRes.data || {};
    var isSigned = initData.isSigned || 0, consecutive = initData.consecutiveDays || 0;
    if (isSigned) reg_log(u, '辽宁福利魔方: 今日已签到 (连续' + consecutive + '天)');
    else if (queryOnly) reg_log(u, '辽宁福利魔方: 今日未签到 (连续' + consecutive + '天)');
    else {
      await sleep(1000);
      var signRes = await reg_lnApi(u, sid, 'signIn');
      if (signRes && signRes.resultCode === '0000')
        reg_log(u, '辽宁福利魔方: ✅ 签到成功 (连续' + (consecutive + 1) + '天)', true);
      else reg_log(u, '辽宁福利魔方: 签到失败 - ' + ((signRes || {}).resultMsg || '无响应'));
    }
  } else reg_log(u, '辽宁福利魔方: 查询签到状态失败 - ' + ((initRes || {}).resultMsg || '无响应'));
  await sleep(1000);
  var infoRes = await reg_lnApi(u, sid, 'getUserInfo');
  if (infoRes && infoRes.resultCode === '0000') {
    var info = infoRes.data || {};
    reg_log(u, '辽宁福利魔方: 沃币' + (info.woBi || 0) + ' | 累计签到' + (info.signTimes || 0) +
      '天 | 会员碎片' + (info.memberwobi || 0) + ' | 等级' + (info.membertrun || 0) +
      ' | 权益' + (info.rightsNum === undefined ? '0' : info.rightsNum) + '次', true);
  }
  if (queryOnly) return;
  await sleep(1000);
  var taskRes = await reg_lnApi(u, sid, 'taskList', 'refresh=0&nowTask=');
  if (taskRes && taskRes.resultCode === '0000') {
    var groups = ((taskRes.data || {}).taskInfoList) || [];
    groups.forEach(function (group) {
      (group.taskInfoList || []).forEach(function (t) {
        reg_log(u, '辽宁福利魔方: ' + ((t.done || 0) > 0 ? '✅' : '⏳') + ' ' + t.taskName +
          ' (' + (t.done || 0) + '/' + (t.count || 0) + ')');
      });
    });
  }
}

// ---- 安徽超级星期五 ----
function reg_ahBase() { return reg_cfg('AH_FRIDAY_BASE_URL', 'ahFridayBaseUrl') || ''; }
function reg_ahAmount() { return reg_cfg('AH_FRIDAY_AMOUNT', 'ahFridayAmount'); }
async function reg_ahGetEntry(u) {
  try {
    var base = reg_ahBase();
    if (!base) { reg_log(u, '安徽超级星期五: 未配置 AH_FRIDAY_BASE_URL(CFG)，跳过'); return null; }
    var ticketRes = await reg_openPlat(u, base + '/wxopen/hh/activity/superFriday/index?chnlId=app-ty&type=02');
    if (!ticketRes || !ticketRes.ticket) { reg_log(u, '安徽超级星期五: 获取入口ticket失败'); return null; }
    var ticket = ticketRes.ticket, mobile = reg_mobile(u), timestamp = reg_nowStr();
    var postage = md5(mobile + timestamp);
    var params = {
      chnlId: 'app-ty', type: '02', ticket: ticket, version: reg_appVersion(),
      timestamp: timestamp, desmobile: mobile, num: '0', postage: postage, userNumber: mobile
    };
    var r = await req('GET', base + '/wxopen/hh/activity/superFriday/index?' + qs(params), {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'User-Agent': reg_ua()
    });
    var actTicket = reg_cookieVal(r, 'ticket');
    if (!actTicket) {
      var m = reg_text(r).match(/ticket[=:]\s*["']?([a-zA-Z0-9_\-]{8,})/);
      if (m) actTicket = m[1];
    }
    if (!actTicket) {
      reg_log(u, '安徽超级星期五: 页面未返回独立ticket，使用入口ticket兜底');
      actTicket = ticket;
    }
    reg_log(u, '安徽超级星期五: 获取活动ticket成功 (' + actTicket.slice(0, 12) + '...)');
    return { ticket: actTicket, mobile: mobile, timestamp: timestamp, postage: postage, app_ticket: ticket };
  } catch (e) { reg_log(u, '安徽超级星期五: 获取入口异常 - ' + e); return null; }
}
async function reg_ahGetItems(u, entry) {
  var amount = reg_ahAmount();
  try {
    var r = await req('POST', reg_ahBase() + '/wxopen/app-activity/AHSecKill/querySecKillInfo', {
      'Accept': 'application/json, text/plain, */*', 'Content-Type': 'application/json',
      'Origin': reg_ahBase(), 'Cookie': 'ticket=' + entry.ticket, 'User-Agent': reg_ua()
    }, JSON.stringify({}));
    var result = reg_json(r);
    if (!result.success && !result.data) {
      reg_log(u, '安徽超级星期五: 查询奖品列表失败 - ' + (result.alertMsg || '未知'));
      return null;
    }
    var items = ((result.data || {}).itemList) || [];
    if (!items.length && Array.isArray(result.data)) items = result.data;
    var target = String(amount);
    for (var i = 0; i < items.length; i++) {
      var itemCode = items[i].itemCode || '', itemName = items[i].itemName || '';
      if (itemName.indexOf(target) >= 0 || itemCode.indexOf('hb' + target) >= 0) {
        reg_log(u, '安徽超级星期五: 匹配到目标 [' + itemName + '] (code: ' + itemCode + ')');
        return { itemCode: itemCode, itemName: itemName, key: items[i].key || '' };
      }
    }
    var defCode = 'AWARD_AHFridaySecKill_10_hb' + target;
    reg_log(u, '安徽超级星期五: 未从列表匹配到' + target + '元, 使用默认itemCode: ' + defCode);
    return { itemCode: defCode, itemName: target + '元红包', key: '' };
  } catch (e) {
    reg_log(u, '安徽超级星期五: 查询奖品异常 - ' + e);
    return { itemCode: 'AWARD_AHFridaySecKill_10_hb' + amount, itemName: amount + '元红包', key: '' };
  }
}
async function reg_ahSeckill(u, entry, item) {
  var times = reg_safeInt(reg_cfg('AH_FRIDAY_SECKILL_TIMES', 'ahFridaySeckillTimes'), 0);
  var interval = reg_cfg('AH_FRIDAY_INTERVAL', 'ahFridayInterval');
  if (!times) { reg_log(u, '安徽超级星期五: 未配置 AH_FRIDAY_SECKILL_TIMES(CFG)，跳过抢购'); return false; }
  var intervalMs = Math.round((parseFloat(interval) || 0) * 1000); // 原为秒
  var referer = reg_ahBase() + '/wxopen/hh/activity/superFriday/index?chnlId=app-ty&type=02&ticket=' +
    entry.app_ticket + '&version=' + reg_appVersion() + '&timestamp=' + entry.timestamp +
    '&desmobile=' + entry.mobile + '&num=0&postage=' + entry.postage + '&userNumber=' + entry.mobile;
  var failCount = 0;
  reg_log(u, '安徽超级星期五: 开始批量抢购 [' + item.itemName + ']，共' + times + '次');
  for (var i = 1; i <= times; i++) {
    try {
      var params = { ticket: entry.ticket, itemCode: item.itemCode, time: String(Date.now()) };
      if (item.key) params.key = item.key;
      var r = await req('POST', reg_ahBase() + '/wxopen/app-activity/AHSecKill/lotteryAction?' + qs(params), {
        'Accept': 'application/json, text/plain, */*', 'Content-Type': 'application/json',
        'Origin': reg_ahBase(), 'Referer': referer, 'Cookie': 'ticket=' + entry.ticket,
        'User-Agent': reg_ua(), 'Connection': 'keep-alive'
      }, JSON.stringify({}));
      var data = reg_json(r);
      if (data.success) {
        reg_log(u, '安徽超级星期五: 🎉 第' + i + '次抢购成功！' + JSON.stringify(data), true);
        return true;
      }
      failCount++;
      var alert = data.alertMsg || '';
      if (i <= 3 || i % 20 === 0) reg_log(u, '安徽超级星期五: 第' + i + '次 - ' + (alert || data.statusCode || '未知'));
      if (alert.indexOf('已抢完') >= 0 || alert.indexOf('已结束') >= 0 || alert.indexOf('已领取') >= 0) {
        reg_log(u, '安徽超级星期五: ⚠️ ' + alert + '，停止抢购');
        break;
      }
    } catch (e) {
      failCount++;
      if (i <= 3) reg_log(u, '安徽超级星期五: 第' + i + '次异常 - ' + e);
    }
    if (i < times && intervalMs) await sleep(intervalMs);
  }
  reg_log(u, '安徽超级星期五: 抢购完成 (共' + times + '次, 失败' + failCount + '次)', true);
  return false;
}
async function reg_ahTask(u) {
  var amount = reg_ahAmount();
  if (!amount) return;
  var rc = (typeof CFG !== 'undefined' && CFG && (CFG.regional_config || CFG.regional)) || {};
  if (rc.run_ah_friday === false || reg_cfg('run_ah_friday') === false) {
    reg_log(u, '安徽超级星期五: ⏭️ 已被子开关关闭，跳过');
    return;
  }
  var weekday = (new Date().getDay() + 6) % 7; // 周一=0 … 周五=4, 同 Python weekday()
  if (weekday !== 4) {
    reg_log(u, '安徽超级星期五: 今天不是周五 (当前周' + (weekday + 1) + ')，跳过');
    return;
  }
  reg_log(u, '安徽超级星期五: 🎯 目标面额 ' + amount + '元');
  var entry = await reg_ahGetEntry(u);
  if (!entry) return;
  var item = await reg_ahGetItems(u, entry);
  if (!item) return;
  var now = new Date();
  var target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0, 0);
  var waitSeconds = (target - now) / 1000;
  if (waitSeconds > 0) {
    // 精准等待跳过: 原脚本在 5 分钟内忙等到 10:00:00 再抢, Loon 版不做精准等待
    reg_log(u, '安徽超级星期五: ⏳ 距10:00还有 ' + waitSeconds.toFixed(0) + '秒，精准等待已跳过(注明)，请在10点后运行，跳过抢红包');
    return;
  }
  reg_log(u, '安徽超级星期五: ⚡ 已过10点 ' + Math.abs(waitSeconds).toFixed(1) + '秒，直接抢购！');
  await reg_ahSeckill(u, entry, item);
}

async function regionalTask(u) {
  // 按归属地识别: u.province / u.city_info[].proName / u.provinceName 等
  var names = [];
  if (u.province) names.push(String(u.province));
  if (u.provinceName) names.push(String(u.provinceName));
  if (u.proName) names.push(String(u.proName));
  var ci = u.city_info || u.cityInfo;
  if (Array.isArray(ci)) ci.forEach(function (c) { if (c && c.proName) names.push(String(c.proName)); });
  var joined = names.join('|');
  var isXinjiang = joined.indexOf('新疆') >= 0;
  var isHenan = joined.indexOf('河南') >= 0;
  var isYunnan = joined.indexOf('云南') >= 0;
  var isLiaoning = joined.indexOf('辽宁') >= 0;
  var isAnhui = joined.indexOf('安徽') >= 0;
  var rc = (typeof CFG !== 'undefined' && CFG && (CFG.regional_config || CFG.regional)) || {};
  var queryOnly = !!(u.queryOnly || u.is_query_only);
  if (!isXinjiang && !isHenan && !isYunnan && !isLiaoning && !isAnhui) {
    reg_log(u, '区域专区: 归属地[' + (joined || '未知') + ']无对应专区，跳过');
    return;
  }
  if (queryOnly) {
    reg_log(u, '==== 区域专区 (查询模式) ====');
    if (isXinjiang) {
      reg_log(u, '新疆专区: [查询模式] 跳过每日打卡，尝试查询每月抽奖记录');
      try {
        var ticketRes = await reg_openPlat(u, 'https://zy100.xj169.com/touchpoint/openapi/jumpHandRoom1G?source=155&type=02');
        if (ticketRes && ticketRes.ticket) {
          var token = await reg_xjGetToken(u, ticketRes.ticket);
          if (token) await reg_xjQueryRecords(u, token);
        }
      } catch (e) { reg_log(u, '新疆专区: [查询模式] 查询每月抽奖记录异常 ' + e); }
    }
    if (isHenan) {
      var isSigned = await reg_shangduSignStatus(u, u.cookies || '');
      if (isSigned === true) reg_log(u, '河南商都: [状态查询] 今日已签到');
      else if (isSigned === false) reg_log(u, '河南商都: [状态查询] 今日未签到');
      else reg_log(u, '河南商都: [状态查询] 查询失败');
    }
    if (isYunnan) await reg_ynTask(u, true);
    if (isLiaoning) await reg_lnTask(u, true);
    if (isAnhui && reg_ahAmount())
      reg_log(u, '安徽超级星期五: [查询模式] 目标面额' + reg_ahAmount() + '元 (仅周五10点执行)');
    return;
  }
  if (isXinjiang) { reg_log(u, '==== 新疆专区 ===='); await reg_xjMain(u); }
  if (isHenan) { reg_log(u, '==== 河南商都 ===='); await reg_shangduMain(u); }
  if (isYunnan) { reg_log(u, '==== 云南生活 ===='); await reg_ynTask(u, false); }
  if (isLiaoning) { reg_log(u, '==== 辽宁福利魔方 ===='); await reg_lnTask(u, false); }
  if (isAnhui && reg_ahAmount() && rc.run_ah_friday !== false) {
    reg_log(u, '==== 安徽超级星期五 ====');
    await reg_ahTask(u);
  } else if (isAnhui && !reg_ahAmount()) {
    reg_log(u, '安徽超级星期五: 未配置目标面额(CFG AH_FRIDAY_AMOUNT)，跳过');
  }
}

// ================= 联通阅读 =================
function reg_woreadEncrypt(u, data) {
  try {
    var dataStr = (data && typeof data === 'object') ? JSON.stringify(data) : String(data);
    // 原: AES-CBC(key='woreadst^&*12345', iv='16-Bytes--String') PKCS7填充后
    //     返回 base64( hex(ciphertext) 的 ASCII )
    var out = aesCbcEncrypt('woreadst^&*12345', '16-Bytes--String', dataStr);
    if (!out) return '';
    out = String(out).trim();
    var hex;
    if (/^[0-9a-fA-F]+$/.test(out) && out.length % 2 === 0) hex = out.toLowerCase();
    else hex = reg_b64ToHex(out); // 主文件返回 base64 密文时转换
    return reg_b64encodeStr(hex);
  } catch (e) { reg_log(u, 'woread_encrypt error: ' + e); return ''; }
}
async function reg_woreadAuth(u, wr) {
  try {
    var productId = '10000002', secretKey = '7k1HcDL8RKvc';
    var timestamp = String(Date.now());
    var md5Hash = md5(productId + secretKey + timestamp);
    var encodedSign = reg_woreadEncrypt(u, { timestamp: reg_nowStr() });
    var url = 'https://10010.woread.com.cn/ng_woread_service/rest/app/auth/' +
      productId + '/' + timestamp + '/' + md5Hash;
    var res = reg_json(await req('POST', url,
      { 'Content-Type': 'application/json', 'User-Agent': reg_ua() },
      JSON.stringify({ sign: encodedSign })));
    if (res.code === '0000') { wr.accessToken = (res.data || {}).accessToken; return true; }
    reg_log(u, '阅读专区认证失败: ' + res.message);
    return false;
  } catch (e) { reg_log(u, 'woread_auth error: ' + e); return false; }
}
async function reg_woreadLogin(u, wr) {
  try {
    if (!wr.accessToken) { if (!await reg_woreadAuth(u, wr)) return false; }
    var tokenOnline = u.token_online || u.tokenOnline || u.token || '';
    if (!tokenOnline) { reg_log(u, '阅读专区: 缺少 token_online，无法登录'); return false; }
    var tokenEnc = reg_woreadEncrypt(u, tokenOnline);
    var phoneStr = reg_mobile(u) || '13800000000';
    var phoneEnc = reg_woreadEncrypt(u, phoneStr);
    var innerJson = JSON.stringify({
      tokenOnline: tokenEnc, phone: phoneEnc, timestamp: reg_nowStr()
    });
    var encodedSign = reg_woreadEncrypt(u, innerJson);
    var headers = { 'Content-Type': 'application/json', 'User-Agent': reg_ua() };
    if (wr.accessToken) headers['accessToken'] = wr.accessToken;
    var res = reg_json(await req('POST',
      'https://10010.woread.com.cn/ng_woread_service/rest/account/login',
      headers, JSON.stringify({ sign: encodedSign })));
    if (res.code === '0000') {
      var data = res.data || {};
      wr.token = data.token; wr.userid = data.userid;
      wr.userindex = data.userindex; wr.verifycode = data.verifycode;
      if (data.phone) u.mobile = data.phone;
      reg_log(u, '阅读专区: 登录成功');
      return true;
    }
    reg_log(u, '阅读专区登录失败: ' + res.message);
    return false;
  } catch (e) { reg_log(u, 'woread_login error: ' + e); return false; }
}
function reg_woreadHeaders(wr, ua) {
  var h = { 'Content-Type': 'application/json', 'User-Agent': ua || reg_ua() };
  if (wr.accessToken) h['accessToken'] = wr.accessToken;
  return h;
}
async function reg_woreadQueryTicket(u, wr) {
  try {
    if (!wr.token) { if (!await reg_woreadLogin(u, wr)) return; }
    var params = { timestamp: reg_nowStr(), phone: u.mobile || '', token: wr.token };
    var sign = reg_woreadEncrypt(u, params);
    var res = reg_json(await req('POST',
      'https://10010.woread.com.cn/ng_woread_service/rest/phone/vouchers/queryTicketAccount',
      reg_woreadHeaders(wr), JSON.stringify({ sign: sign })));
    if (res.code === '0000') {
      var usableNum = reg_safeInt((res.data || {}).usableNum, 0);
      reg_log(u, '💰 [资产-阅读红包] 余额: ' + (usableNum / 100).toFixed(2) + '元', true);
    } else reg_log(u, '阅读红包查询失败: ' + res.message);
  } catch (e) { reg_log(u, 'woread_queryTicketAccount error: ' + e); }
}
async function reg_woreadGetBookInfo(u, wr) {
  try {
    var headers = { 'User-Agent': reg_ua(), 'accessToken': wr.accessToken };
    var r1 = await req('GET',
      'https://10010.woread.com.cn/ng_woread_service/rest/basics/recommposdetail/14856', headers);
    var res1 = reg_json(r1);
    if (!res1 || !res1.code) {
      reg_log(u, '阅读专区: 获取书架响应非JSON: ' + reg_text(r1).slice(0, 100));
      return false;
    }
    if (res1.code === '0000') {
      var msgList = (((res1.data || {}).booklist || {}).message) || [];
      if (msgList.length) { wr.catid = msgList[0].catindex; wr.cntindex = msgList[0].cntindex; }
      var bindInfo = (res1.data || {}).bindinfo || [];
      if (bindInfo.length) wr.cardid = bindInfo[0].recommposiindex;
    } else { reg_log(u, '阅读专区: 获取书架失败'); return false; }
    if (!wr.cntindex) return false;
    var param = {
      curPage: 1, limit: 30, index: wr.cntindex, sort: 0, finishFlag: 1,
      timestamp: reg_nowStr(), phone: u.mobile || '', token: wr.token || '',
      userid: wr.userid || '', userId: wr.userid || '',
      userIndex: wr.userindex || '', verifyCode: wr.verifycode || ''
    };
    var sign = reg_woreadEncrypt(u, param);
    var r2 = await req('POST', 'https://10010.woread.com.cn/ng_woread_service/rest/cnt/chalist',
      headers, JSON.stringify({ sign: sign }));
    var res2 = reg_json(r2);
    if (!res2 || (!res2.list && !res2.data)) {
      reg_log(u, '阅读专区: 获取章节响应非JSON: ' + reg_text(r2).slice(0, 100));
      return false;
    }
    var lst = res2.list || ((res2.data || {}).list) || [];
    if (lst.length) {
      var content = lst[0].charptercontent || [];
      if (content.length) {
        wr.chapterallindex = content[0].chapterallindex;
        wr.chapterid = content[0].chapterid;
        return true;
      }
    }
    return false;
  } catch (e) { reg_log(u, '阅读专区: 获取书籍信息异常: ' + e); return false; }
}
var REG_WOREAD_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 unicom{version:iphone_c@12.0301}';
async function reg_woreadReadProcess(u, wr) {
  if (!await reg_woreadGetBookInfo(u, wr)) {
    reg_log(u, '阅读专区: 无法获取书籍信息，跳过阅读');
    return;
  }
  var headers = { 'User-Agent': REG_WOREAD_UA, 'accessToken': wr.accessToken };
  var phone = u.mobile || '';
  var common = {
    timestamp: reg_nowStr(), phone: phone, token: wr.token || '',
    userid: wr.userid || '', userId: wr.userid || '',
    userIndex: wr.userindex || '', userAccount: phone, verifyCode: wr.verifycode || ''
  };
  function merge(base) {
    var o = {}; for (var k in base) o[k] = base[k];
    for (var k2 in common) o[k2] = common[k2];
    return o;
  }
  try {
    var param = merge({
      chapterAllIndex: wr.chapterallindex, cntIndex: wr.cntindex, cntTypeFlag: '1'
    });
    var hbUrl = 'https://10010.woread.com.cn/ng_woread_service/rest/cnt/wordsDetail?catid=' + wr.catid +
      '&cardid=' + wr.cardid + '&cntindex=' + wr.cntindex +
      '&chapterallindex=' + wr.chapterallindex + '&chapterseno=1';
    await req('POST', hbUrl, headers, JSON.stringify({ sign: reg_woreadEncrypt(u, param) }));
    var addParam = merge({
      readTime: '2', cntIndex: wr.cntindex, cntType: '1', catid: '0', pageIndex: '',
      cardid: wr.cardid, cntindex: wr.cntindex, cnttype: '1',
      chapterallindex: wr.chapterallindex, chapterseno: '1', channelid: '',
      chapterid: wr.chapterid, readtype: 1, isend: '0'
    });
    var res = reg_json(await req('POST',
      'https://10010.woread.com.cn/ng_woread_service/rest/history/addReadTime',
      headers, JSON.stringify({ sign: reg_woreadEncrypt(u, addParam) })));
    var resCode = String(res.code || ''), resMsg = String(res.message || '');
    if (resCode === '0000') reg_log(u, '阅读专区: 模拟阅读成功');
    else if (resCode === '9999' || resMsg.indexOf('9999') >= 0 || resMsg.indexOf('不存在阅读记录') >= 0)
      reg_log(u, '阅读专区: 模拟阅读成功（阅读记录已提交）'); // addReadTime 返回9999不影响实际阅读结果
    else reg_log(u, '阅读专区: 模拟阅读失败: ' + (resMsg || reg_pretty(res)));
  } catch (e) { reg_log(u, '阅读专区: 模拟阅读异常: ' + e); }
}
async function reg_woreadDrawNew(u, wr) {
  try {
    var headers = { 'User-Agent': REG_WOREAD_UA, 'accessToken': wr.accessToken };
    var param = {
      activeindex: '8051', timestamp: reg_nowStr(),
      phone: u.mobile || '', token: wr.token
    };
    var res = reg_json(await req('POST',
      'https://10010.woread.com.cn/ng_woread_service/rest/basics/doDraw',
      headers, JSON.stringify({ sign: reg_woreadEncrypt(u, param) })));
    if (res.code === '0000') {
      var prize = (res.data || {}).prizedesc;
      if (prize) reg_log(u, '阅读专区: 抽奖成功: ' + prize, true);
      else reg_log(u, '阅读专区: 抽奖完成 (未中奖)');
    } else reg_log(u, '阅读专区: 抽奖失败: ' + res.message);
  } catch (e) { reg_log(u, 'woread_draw_new error: ' + e); }
}
async function woreadTask(u) {
  reg_log(u, '==== 联通阅读 ====');
  var wr = {};
  if (!await reg_woreadLogin(u, wr)) {
    reg_log(u, '阅读专区: 登录失败，跳过任务');
    return;
  }
  await reg_woreadQueryTicket(u, wr);
  await reg_woreadReadProcess(u, wr);
  await sleep(3000);
  await reg_woreadDrawNew(u, wr);
}

const STORE_KEY='unicom_accounts';
// 按手机号（无手机号时按 token）去重，只留最后一份（最新 token）
function dedupeAccounts(list){
  const seen={},out=[];
  for(let i=(list||[]).length-1;i>=0;i--){
    const a=list[i];if(!a)continue;
    const k=a.mobile?('m:'+a.mobile):(a.token?('t:'+a.token):'');
    if(k&&seen[k])continue;
    if(k)seen[k]=1;
    out.unshift(a);
  }
  return out;
}
function loadAccounts(){
  try{return dedupeAccounts(JSON.parse($persistentStore.read(STORE_KEY)||'[]'));}catch(e){return[];}
}
function saveAccounts(list){$persistentStore.write(JSON.stringify(dedupeAccounts(list)),STORE_KEY);}
function capture(){
  const url=String($request.url||'');const h=$request.headers||{};const body=String($request.body||'');
  const all=url+' '+JSON.stringify(h)+' '+body;
  const tokenM=all.match(/token_online[=:"\s]+([A-Za-z0-9_\-]{20,})/i)||all.match(/ecs_token[=:"\s]+([A-Za-z0-9_\-]{20,})/i);
  const appM=all.match(/appId[=:"\s]+([A-Za-z0-9_\-]{10,})/i);
  const phoneM=all.match(/(?:mobile|phone|account)[=:"\s]+(1\d{10})/i);
  if(!tokenM){$done({});return;}
  let list=loadAccounts();
  let a=(phoneM&&list.find(x=>x.mobile===phoneM[1]))||list.find(x=>x.token===tokenM[1]);
  const isNew=!a;
  const oldToken=a?a.token:'';
  if(!a){a={};}
  a.token=tokenM[1];
  if(appM)a.appId=appM[1];
  if(phoneM)a.mobile=phoneM[1];
  list=dedupeAccounts(list.filter(x=>x!==a).concat([a]));
  saveAccounts(list);
  log('中国联通\n抓取到token '+(a.mobile?maskPhone(a.mobile):'未知号码')+' appId:'+(a.appId?'有':'无')+' token长:'+a.token.length+'（共'+list.length+'个）\n每天自动签到');
  if((isNew&&a.mobile)||(oldToken&&oldToken!==tokenM[1]&&a.mobile)){
    const msg=(isNew?'已记录账号 ':'已更新账号 ')+maskPhone(a.mobile)+'（共'+list.length+'个）';
    $notification.post('中国联通',msg,'每天自动签到');
  }
  $done({});
}
async function runAll(){
  const arg=(typeof $argument==='object'&&$argument)?$argument:{};
  let accounts=[];
  const manual=String(arg.accounts||'').trim();
  if(manual){
    accounts=manual.split(/[&\n]/).map(s=>s.trim()).filter(Boolean).map(s=>{
      const p=s.split('#');return p.length>1?{token:p[0],appId:p[1]}:(/^1\d{10}$/.test(s)?{mobile:s}:{token:s});
    });
  }else accounts=loadAccounts();
  accounts=dedupeAccounts(accounts);
  if(accounts.some(x=>x.mobile))accounts=accounts.filter(x=>x.mobile);
  if(!manual)saveAccounts(accounts);
  if(!accounts.length){
    $notification.post('中国联通','未记录账号','打开联通 App 自动抓取，或在插件设置填 Token#AppId');
    return;
  }
  const blocks=[];const seenMobile={};
  for(let idx=0;idx<accounts.length;idx++){
    const saved=accounts[idx];
    const u={index:idx+1,token:saved.token||'',appId:saved.appId||'',mobile:saved.mobile||'',cookies:{},notifyLogs:[],
      log(m){this.notifyLogs.push(String(m));log('账号['+this.index+'] '+m);}};
    try{
      const ok=await ensureLogin(u);
      // 回写轮换 token
      saved.token=u.token;saved.appId=u.appId||saved.appId;saved.mobile=u.mobile||saved.mobile;
      if(!manual)saveAccounts(accounts);
      if(ok&&u.mobile&&seenMobile[u.mobile]){u.log('与前面账号同号，跳过重复账号');}
      else if(!ok){u.log('登录失败，跳过');}
      else{
        if(u.mobile)seenMobile[u.mobile]=1;
        const steps=[
          ['首页签到',CFG.enable_sign,()=>signTaskMain(u)],
          ['联通祝福',CFG.enable_ltzf,()=>ltzfTask(u)],
          ['天天领现金',CFG.enable_ttlxj,()=>ttlxjTask(u)],
          ['通通乡村',CFG.enable_ttxc,()=>ttxcTask(u)],
          ['权益超市',CFG.enable_market,()=>marketTask(u)],
          ['积分商城',CFG.enable_jfmall,()=>jfmallTask(u)],
          ['客户日',CFG.enable_customer_day,()=>customerDayTask(u)],
          ['联通阅读',CFG.enable_woread,()=>woreadTask(u)],
          ['联通爱听',CFG.enable_aiting,()=>aitingTask(u)],
          ['安全管家',CFG.enable_security,()=>securityButlerTask(u)],
          ['联通云盘',CFG.enable_ltyp,()=>ltypTask(u)],
          ['王卡十周年',CFG.enable_kcard,()=>kcardTask(u)],
          ['沃云手机',CFG.enable_wostore,()=>wostoreCloudTask(u)],
          ['区域专区',CFG.enable_regional,()=>regionalTask(u)],
        ];
        for(const [name,on,fn] of steps){
          if(!on)continue;
          try{await fn();}catch(e){u.log(name+'异常: '+(e&&e.message||e));}
          await sleep(500);
        }
      }
    }catch(e){u.log('运行异常: '+(e&&e.message||e));}
    blocks.push('【账号'+u.index+'】'+(u.mobile?maskPhone(u.mobile):'')+'\n'+(u.notifyLogs.join('\n')||'无结果'));
    await sleep(1000);
  }
  const body=blocks.join('\n————\n');
  log(body);
  $notification.post('中国联通','签到完成（'+accounts.length+'个账号）',body.slice(0,4000));
}
(async()=>{
  try{
    if(typeof $request!=='undefined'&&$request)capture();
    else await runAll();
  }catch(e){
    log('错误 '+(e&&e.stack||e));
    try{$notification.post('中国联通','运行异常',String(e&&e.message||e).slice(0,200));}catch(_){}
  }
  try{$done({});}catch(_){}
})();
