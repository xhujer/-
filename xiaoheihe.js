const SCRIPT_NAME = "小黑盒签到与任务";
const STORAGE_KEY = "xhh_sign_accounts_v1";
const API_BASE = "https://api.xiaoheihe.cn";
const DATA_BASE = "https://data.xiaoheihe.cn";
const PATH_TASK_LIST = "/task/list_v2/";
const PATH_SIGN = "/task/sign_v3/sign";
const PATH_SIGN_STATE = "/task/sign_v4/get_sign_state";
const PATH_SIGN_STATE_V3 = "/task/sign_v3/get_sign_state";
const PATH_SIGN_LIST = "/task/sign_list/";
const PATH_FEEDS = "/bbs/app/feeds";
const PATH_GAME_RECOMMEND = "/game/all_recommend/v2";
const PATH_GAME_COMMENTS = "/bbs/app/link/game/comments";
const PATH_VIEW_TIME = "/bbs/app/link/view/time";
const PATH_DATA_REPORT = "/account/data_report/";
const PATH_BBS_POST = "/bbs/app/api/link/post";
const PATH_BBS_DELETE = "/bbs/app/link/delete";
const APP_UA =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) Chrome/41.0.2272.118 Safari/537.36 ApiMaxJia/1.0";
const APP_REFERER = "http://api.maxjia.com/";
const MAX_ACCOUNTS = 10;
const WAITING_STATE = "waiting";
const FINISH_STATE = "finish";
const OK_STATE = "ok";
const SHARE_TASK_SETTLE_MS = 2200;
const SETTLE_RETRIES = 5;
const GAME_REVIEW_CONTENT = "好玩推荐游戏体验非常好";
const RUN_BUDGET_MS = 540 * 1000;
const SIGN_ATTEMPTS = 2;
const SIGN_WAIT_DEFAULT_SEC = 30;
const SIGN_WAIT_MIN_SEC = 6;
const SIGN_WAIT_MAX_SEC = 120;
const SIGN_POLL_GAPS = [2000, 4000, 7000, 11000, 15000];
const SIGN_FINAL_WAIT_MS = 5000;
const SIGN_RETRY_DELAY_MS = 2000;
const SIGNED_STATES = /^(ok|finish|ignore)$/i;
const LOGIN_EXPIRED_HINT = "登录态已失效，请打开小黑盒 App 进入“我的”页面刷新一次以重新获取账号";
const APP_PROFILE = {
  os_type: "Android",
  x_os_type: "Android",
  x_client_type: "mobile",
  os_version: "12",
  dw: "360",
  channel: "heybox",
  x_app: "heybox",
  time_zone: "Asia/Shanghai",
  device_info: "HBP-AL00"
};

const NATIVE_APP_VERSION = "1.3.398";
const NATIVE_APP_BUILD = "1142";
const NATIVE_SHADER_VERSION = "14";
const NATIVE_STD_K = [0x428a2f98d728ae22n, 0x7137449123ef65cdn, 0xb5c0fbcfec4d3b2fn, 0xe9b5dba58189dbbcn, 0x3956c25bf348b538n, 0x59f111f1b605d019n, 0x923f82a4af194f9bn, 0xab1c5ed5da6d8118n, 0xd807aa98a3030242n, 0x12835b0145706fben, 0x243185be4ee4b28cn, 0x550c7dc3d5ffb4e2n, 0x72be5d74f27b896fn, 0x80deb1fe3b1696b1n, 0x9bdc06a725c71235n, 0xc19bf174cf692694n, 0xe49b69c19ef14ad2n, 0xefbe4786384f25e3n, 0x0fc19dc68b8cd5b5n, 0x240ca1cc77ac9c65n, 0x2de92c6f592b0275n, 0x4a7484aa6ea6e483n, 0x5cb0a9dcbd41fbd4n, 0x76f988da831153b5n, 0x983e5152ee66dfabn, 0xa831c66d2db43210n, 0xb00327c898fb213fn, 0xbf597fc7beef0ee4n, 0xc6e00bf33da88fc2n, 0xd5a79147930aa725n, 0x06ca6351e003826fn, 0x142929670a0e6e70n, 0x27b70a8546d22ffcn, 0x2e1b21385c26c926n, 0x4d2c6dfc5ac42aedn, 0x53380d139d95b3dfn, 0x650a73548baf63den, 0x766a0abb3c77b2a8n, 0x81c2c92e47edaee6n, 0x92722c851482353bn, 0xa2bfe8a14cf10364n, 0xa81a664bbc423001n, 0xc24b8b70d0f89791n, 0xc76c51a30654be30n, 0xd192e819d6ef5218n, 0xd69906245565a910n, 0xf40e35855771202an, 0x106aa07032bbd1b8n, 0x19a4c116b8d2d0c8n, 0x1e376c085141ab53n, 0x2748774cdf8eeb99n, 0x34b0bcb5e19b48a8n, 0x391c0cb3c5c95a63n, 0x4ed8aa4ae3418acbn, 0x5b9cca4f7763e373n, 0x682e6ff3d6b2b8a3n, 0x748f82ee5defb2fcn, 0x78a5636f43172f60n, 0x84c87814a1f0ab72n, 0x8cc702081a6439ecn, 0x90befffa23631e28n, 0xa4506cebde82bde9n, 0xbef9a3f7b2c67915n, 0xc67178f2e372532bn, 0xca273eceea26619cn, 0xd186b8c721c0c207n, 0xeada7dd6cde0eb1en, 0xf57d4f7fee6ed178n, 0x06f067aa72176fban, 0x0a637dc5a2c898a6n, 0x113f9804bef90daen, 0x1b710b35131c471bn, 0x28db77f523047d84n, 0x32caab7b40c72493n, 0x3c9ebe0a15c9bebcn, 0x431d67c49c100d4cn, 0x4cc5d4becb3e42b6n, 0x597f299cfc657e2an, 0x5fcb6fab3ad6faecn, 0x6c44198c4a475817n];
const NATIVE_K = [0x428a2f98d728ae22n,
  0x7137449123ef65cdn,
  0xb5c0fbcfec4d3b2fn,
  0xe9b5dba58189dbbcn,
  0x3956c25bf348b538n,
  0x59f111f1b605d019n,
  0x923f82a4af194f9bn,
  0xab1c5ed5da6d8118n,
  0xd807aa98a3030242n,
  0x12835b0145706fben,
  0x243185be4ee4b28cn,
  0x550c7dc3d5ffb4e2n,
  0x72be5d74f27b896fn,
  0x80deb1fe3b1696b1n,
  0x9bdc06a725c71235n,
  0xc19bf174cf692694n,
  0xe49b69c19ef14ad2n,
  0xefbe4786384f25e3n,
  0xfc19dc68b8cd5b5n,
  0x240ca1cc77ac9c65n,
  0x2de92c6f592b0275n,
  0x4a7484aa6ea6e483n,
  0x5cb0a9dcbd41fbd4n,
  0x76f988da831153b5n,
  0x983e5152ee66dfabn,
  0xa831c66d2db43210n,
  0xb00327c898fb213fn,
  0xbf597fc7beef0ee4n,
  0xc6e00bf33da88fc2n,
  0xd5a79147930aa725n,
  0x6ca6351e003826fn,
  0x142929670a0e6e70n,
  0x27b70a8546d22ffcn,
  0x2e1b21385c26c926n,
  0x4d2c6dfc5ac42aedn,
  0x53380d139d95b3dfn,
  0x650a73548baf63den,
  0x766a0abb3c77b2a8n,
  0x81c2c92e47edaee6n,
  0x92722c851482353bn,
  0xa2bfe8a14cf10364n,
  0xa81a664bbc423001n,
  0xc24b8b70d0f89791n,
  0xc76c51a30654be30n,
  0xd192e819d6ef5218n,
  0xd69906245565a910n,
  0xf40e35855771202an,
  0x106aa07032bbd1b8n,
  0x19a4c116b8d2d0c8n,
  0x1e376c085141ab53n,
  0x2748774cdf8eeb99n,
  0x34b0bcb5e19b48a8n,
  0x391c0cb3c5c95a63n,
  0x4ed8aa4ae3418acbn,
  0x5b9cca4f7763e373n,
  0x682e6ff3d6b2b8a3n,
  0x748f82ee5defb2fcn,
  0x78a5636f43172f60n,
  0x84c87814a1f0ab72n,
  0x8cc702081a6439ecn,
  0x7ba0ea2d98160007n,
  0x7eabf2d0c21f964an,
  0x8dbe8d038b409545n,
  0x90bb1721582e8285n,
  0x99a2ad45936d4e61n,
  0x9f86e289fe03e73an,
  0xa84c4472faa9a82fn,
  0xb3df34fce89e0532n,
  0xb99bb8d7b173534fn,
  0xbc76cbab1aea1f9cn,
  0xc226a69a780f3cc3n,
  0xd304f19aa233957dn,
  0xde1be20a212129ddn,
  0xe39bb43755141950n,
  0xee84927cea48ddd2n,
  0xf3edd2773c523b67n,
  0xfbfdfe53a8d32f2an,
  0xbee2c7ab77e9e25n,
  0xe90181cf1b09e56n,
  0x25f57204c725bed8n,];
const NATIVE_MASK = (1n << 64n) - 1n;
const NATIVE_IV = [
  0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n,
  0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n,
];
const NATIVE_DAILY_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const NATIVE_HKEY_KEY = "LFEJGJJOKCEHODNMNFIKKONFBKIHJFKB";

function nativeRor(x, bits) {
  bits = BigInt(bits);
  return ((x >> bits) | (x << (64n - bits))) & NATIVE_MASK;
}
function nativeS0(x) { return nativeRor(x, 21) ^ nativeRor(x, 31) ^ nativeRor(x, 39); }
function nativeS1(x) { return nativeRor(x, 14) ^ nativeRor(x, 18) ^ nativeRor(x, 41); }
function nativeSig0(x) { return nativeRor(x, 1) ^ nativeRor(x, 8) ^ (x >> 7n); }
function nativeSig1(x) { return nativeRor(x, 38) ^ nativeRor(x, 55) ^ (x >> 6n); }
function nativeCh(x, y, z) { return (x & (y ^ z)) ^ y; }
function nativeMaj(x, y, z) { return (x & (y | z)) | (y & z); }

function utf8Bytes(text) {
  const bytes = [];
  for (let i = 0; i < text.length; i += 1) {
    let code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
        i += 1;
      }
    }
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else if (code < 0x10000) bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    else bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  return bytes;
}

function read64BE(bytes, offset) {
  let value = 0n;
  for (let i = 0; i < 8; i += 1) value = (value << 8n) | BigInt(bytes[offset + i] & 0xff);
  return value;
}

function write64BE(bytes, offset, value) {
  for (let i = 7; i >= 0; i -= 1) {
    bytes[offset + i] = Number(value & 0xffn);
    value >>= 8n;
  }
}

function nativeStdSHA512(inputBytes) {
  const length = inputBytes.length;
  const size = Math.ceil((length + 1 + 16) / 128) * 128;
  const padded = new Array(size).fill(0);
  for (let i = 0; i < length; i += 1) padded[i] = inputBytes[i];
  padded[length] = 0x80;
  const bits = BigInt(length) * 8n;
  write64BE(padded, size - 16, bits >> 64n);
  write64BE(padded, size - 8, bits & NATIVE_MASK);
  const state = NATIVE_IV.slice();
  for (let offset = 0; offset < size; offset += 128) {
    const W = new Array(80).fill(0n);
    for (let i = 0; i < 16; i += 1) W[i] = read64BE(padded, offset + i * 8);
    for (let i = 16; i < 80; i += 1) {
      const w15 = W[i - 15], w2 = W[i - 2];
      const s0 = nativeRor(w15, 1) ^ nativeRor(w15, 8) ^ (w15 >> 7n);
      const s1 = nativeRor(w2, 19) ^ nativeRor(w2, 61) ^ (w2 >> 6n);
      W[i] = (s1 + W[i - 7] + s0 + W[i - 16]) & NATIVE_MASK;
    }
    let a = state[0], b = state[1], c = state[2], d = state[3], e = state[4], f = state[5], g = state[6], h = state[7];
    for (let i = 0; i < 80; i += 1) {
      const S1 = nativeRor(e, 14) ^ nativeRor(e, 18) ^ nativeRor(e, 41);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + NATIVE_STD_K[i] + W[i]) & NATIVE_MASK;
      const S0 = nativeRor(a, 28) ^ nativeRor(a, 34) ^ nativeRor(a, 39);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) & NATIVE_MASK;
      h = g; g = f; f = e; e = (d + t1) & NATIVE_MASK;
      d = c; c = b; b = a; a = (t1 + t2) & NATIVE_MASK;
    }
    const v = [a, b, c, d, e, f, g, h];
    for (let i = 0; i < 8; i += 1) state[i] = (state[i] + v[i]) & NATIVE_MASK;
  }
  const out = new Array(64);
  for (let i = 0; i < 8; i += 1) write64BE(out, i * 8, state[i]);
  return out;
}

function nativeRealHmacSha512(keyText, dataText) {
  let key = utf8Bytes(keyText);
  if (key.length > 128) key = nativeStdSHA512(key);
  const block = 128;
  const ipad = new Array(block).fill(0x36);
  const opad = new Array(block).fill(0x5c);
  for (let i = 0; i < key.length; i += 1) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
  return nativeStdSHA512(opad.concat(nativeStdSHA512(ipad.concat(utf8Bytes(dataText)))));
}

function nativeCustomSHA512(inputBytes) {
  const length = inputBytes.length;
  const size = Math.ceil((length + 1 + 16) / 128) * 128;
  const padded = new Array(size).fill(0);
  for (let i = 0; i < length; i += 1) padded[i] = inputBytes[i];
  padded[length] = 0x80;
  const bits = BigInt(length) * 8n;
  write64BE(padded, size - 16, bits >> 64n);
  write64BE(padded, size - 8, bits & NATIVE_MASK);
  const state = NATIVE_IV.slice();
  for (let offset = 0; offset < size; offset += 128) {
    const W = new Array(80).fill(0n);
    for (let i = 0; i < 16; i += 1) W[i] = read64BE(padded, offset + i * 8);
    for (let i = 16; i < 80; i += 1) W[i] = (nativeSig1(W[i - 2]) + W[i - 7] + nativeSig0(W[i - 15]) + W[i - 16]) & NATIVE_MASK;
    let a = state[0], b = state[1], c = state[2], d = state[3], e = state[4], f = state[5], g = state[6], h = state[7];
    for (let i = 0; i < 80; i += 1) {
      const t1 = (h + nativeS1(e) + nativeCh(e, f, g) + NATIVE_K[i] + W[i]) & NATIVE_MASK;
      const t2 = (nativeS0(a) + nativeMaj(a, b, c)) & NATIVE_MASK;
      h = g; g = f; f = e; e = (d + t1) & NATIVE_MASK;
      d = c; c = b; b = a; a = (t1 + t2) & NATIVE_MASK;
    }
    const v = [a, b, c, d, e, f, g, h];
    for (let i = 0; i < 8; i += 1) state[i] = (state[i] + v[i]) & NATIVE_MASK;
  }
  const out = new Array(64);
  for (let i = 0; i < 8; i += 1) write64BE(out, i * 8, state[i]);
  return out;
}

function nativeCustomHmacSHA512(keyBytes, dataBytes) {
  let key = keyBytes.slice();
  if (key.length > 128) key = nativeCustomSHA512(key);
  const ipad = new Array(128).fill(0x52);
  const opad = new Array(128).fill(0x6c);
  for (let i = 0; i < key.length; i += 1) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
  return nativeCustomSHA512(opad.concat(nativeCustomSHA512(ipad.concat(dataBytes))));
}

function nativeHashHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) out += (bytes[i] & 0xff).toString(16).padStart(2, "0");
  return out;
}

function nativeEE2(text) {
  const bytes = utf8Bytes(text);
  let nul = -1;
  for (let i = 0; i < bytes.length; i += 1) { if (bytes[i] === 0) { nul = i; break; } }
  const end = Math.min(127, nul < 0 ? bytes.length : nul);
  const output = bytes.slice(0, end);
  for (let i = 0; i < output.length; i += 1) {
    const c = output[i];
    const x = (c & 0x7f) ^ 0x37;
    output[i] = ((x === 0 || (i + 1) % 3 === 0) ? (((c & 7) << 4) ^ 0x37) : x) & 0xff;
  }
  return output;
}

function nativeEE3(text) {
  const output = nativeEE2(text);
  for (let i = 0; i < output.length; i += 1) {
    const c = output[i];
    const x = (c & 0x7f) ^ 0x46;
    output[i] = ((x === 0 || (i + 1) % 5 === 0) ? (((c & 31) << 2) ^ 0x46) : x) & 0xff;
  }
  return output;
}

function nativeUtcDateKey(timeSeconds) {
  const date = new Date(Number(timeSeconds) * 1000);
  return date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

function nativeDailyAlphabet(timeSeconds) {
  const day = nativeUtcDateKey(timeSeconds);
  let out = "";
  for (let i = 0; i < 32; i += 1) out += NATIVE_DAILY_ALPHABET.charAt((day + 705 + i * 7) % 62);
  return out;
}

function makeNativeNonce(timeSeconds) {
  const alphabet = nativeDailyAlphabet(timeSeconds);
  let out = "";
  for (let i = 0; i < 32; i += 1) out += alphabet.charAt(Math.floor(Math.random() * 32));
  return out;
}

function nativeReflectedCrc32(bytes, polynomial) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? polynomial : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function nativeHex(value) {
  return (value >>> 0).toString(16).toUpperCase();
}

function nativeNormalizePath(path) {
  return "/" + String(path).split("/").filter(Boolean).join("/") + "/";
}

function signNative(input) {
  const digest = nativeRealHmacSha512(NATIVE_HKEY_KEY, input.path + input.time + input.debugInfo);
  const hash = nativeCustomHmacSHA512(
    nativeEE2(input.path + input.time),
    nativeEE3(input.debugInfo + input.osVersion + input.version)
  );
  const hashHex = nativeHashHex(hash);
  return {
    _time: input.time,
    nonce: makeNativeNonce(input.time),
    hkey: nativeHex(nativeReflectedCrc32(digest, 0x88a4b5a0)),
    _rnd: NATIVE_SHADER_VERSION + ":" + nativeHex(nativeReflectedCrc32(utf8Bytes(hashHex), 0xad350290))
  };
}

function makeLocalAppSignature(account, path, timeSec) {
  const profile = account.appProfile || {};
  const signature = signNative({
    path: nativeNormalizePath(path),
    time: String(timeSec),
    debugInfo: String(account.imei) + String(account.heyboxId),
    osVersion: String(profile.os_version || APP_PROFILE.os_version),
    version: NATIVE_APP_VERSION
  });
  return {
    hkey: signature.hkey,
    _rnd: signature._rnd,
    version: NATIVE_APP_VERSION,
    build: NATIVE_APP_BUILD,
    time: String(timeSec),
    nonce: signature.nonce
  };
}

const AES_SBOX = [0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
function aesXtime(a){ return ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff; }
function aesMul(a, b){ let r = 0; while (b) { if (b & 1) r ^= a; a = aesXtime(a); b >>= 1; } return r; }
function aesExpandKey(key){
  const w = new Array(176);
  for (let i = 0; i < 16; i += 1) w[i] = key[i];
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let t = [w[i - 4], w[i - 3], w[i - 2], w[i - 1]];
    if (i % 16 === 0) { t = [AES_SBOX[t[1]] ^ rcon, AES_SBOX[t[2]], AES_SBOX[t[3]], AES_SBOX[t[0]]]; rcon = aesXtime(rcon); }
    w[i] = w[i - 16] ^ t[0]; w[i + 1] = w[i - 15] ^ t[1]; w[i + 2] = w[i - 14] ^ t[2]; w[i + 3] = w[i - 13] ^ t[3];
  }
  return w;
}
function aesEncryptBlock(block, w){
  const s = block.slice();
  for (let i = 0; i < 16; i += 1) s[i] ^= w[i];
  for (let round = 1; round <= 10; round += 1) {
    for (let i = 0; i < 16; i += 1) s[i] = AES_SBOX[s[i]];
    let t = s[1]; s[1] = s[5]; s[5] = s[9]; s[9] = s[13]; s[13] = t;
    t = s[2]; s[2] = s[10]; s[10] = t; t = s[6]; s[6] = s[14]; s[14] = t;
    t = s[15]; s[15] = s[11]; s[11] = s[7]; s[7] = s[3]; s[3] = t;
    if (round !== 10) {
      for (let c = 0; c < 4; c += 1) {
        const a = [s[c * 4], s[c * 4 + 1], s[c * 4 + 2], s[c * 4 + 3]];
        s[c * 4] = aesMul(a[0], 2) ^ aesMul(a[1], 3) ^ a[2] ^ a[3];
        s[c * 4 + 1] = a[0] ^ aesMul(a[1], 2) ^ aesMul(a[2], 3) ^ a[3];
        s[c * 4 + 2] = a[0] ^ a[1] ^ aesMul(a[2], 2) ^ aesMul(a[3], 3);
        s[c * 4 + 3] = aesMul(a[0], 3) ^ a[1] ^ a[2] ^ aesMul(a[3], 2);
      }
    }
    for (let i = 0; i < 16; i += 1) s[i] ^= w[round * 16 + i];
  }
  return s;
}
function aesCbcEncryptPkcs7(keyBytes, ivBytes, data){
  const w = aesExpandKey(keyBytes);
  const pad = 16 - (data.length % 16);
  const padded = data.concat(new Array(pad).fill(pad));
  let prev = ivBytes.slice();
  const out = [];
  for (let i = 0; i < padded.length; i += 16) {
    const blk = [];
    for (let j = 0; j < 16; j += 1) blk.push(padded[i + j] ^ prev[j]);
    const enc = aesEncryptBlock(blk, w);
    for (let j = 0; j < 16; j += 1) out.push(enc[j]);
    prev = enc;
  }
  return out;
}
const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function bytesToBase64(bytes){
  let o = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
    o += B64_CHARS.charAt(b0 >> 2);
    o += B64_CHARS.charAt(((b0 & 3) << 4) | ((b1 || 0) >> 4));
    o += i + 1 < bytes.length ? B64_CHARS.charAt(((b1 & 15) << 2) | ((b2 || 0) >> 6)) : "=";
    o += i + 2 < bytes.length ? B64_CHARS.charAt(b2 & 63) : "=";
  }
  return o;
}
function reportCrc32(data){
  let c = 0xFFFFFFFF;
  for (let i = 0; i < data.length; i += 1) { c ^= data[i]; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ ((c & 1) ? 0xEDB88320 : 0); }
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function gzipStored(data){
  const out = [0x1f, 0x8b, 0x08, 0x00, 0, 0, 0, 0, 0x00, 0xff];
  let pos = 0;
  if (data.length === 0) { out.push(1, 0, 0, 0xff, 0xff); }
  while (pos < data.length) {
    const len = Math.min(65535, data.length - pos);
    const last = pos + len >= data.length ? 1 : 0;
    out.push(last, len & 0xff, (len >> 8) & 0xff, (~len) & 0xff, ((~len) >> 8) & 0xff);
    for (let i = 0; i < len; i += 1) out.push(data[pos + i]);
    pos += len;
  }
  const crc = reportCrc32(data);
  out.push(crc & 0xff, (crc >>> 8) & 0xff, (crc >>> 16) & 0xff, (crc >>> 24) & 0xff);
  out.push(data.length & 0xff, (data.length >>> 8) & 0xff, (data.length >>> 16) & 0xff, (data.length >>> 24) & 0xff);
  return out;
}
const REPORT_RSA_N = 0xd98235700222938d9e799c6fa65baaf74d2538102bcd62a0cc212fdb8428f641a1f9188fca65bd93069f8206f523f522c59e6250d24cc7cc7a0664243cf157af09f7c5ec978f185f5c98a42aa2d95f4ca6d5e28c55e622f3ec9486e9bfd583b017b6b4e894db56b1af07881d2d23460295869094e5e6e14c4b792c50c121444fn;
const REPORT_RSA_E = 0x10001n;
const REPORT_IV = "abcdefghijklmnop";
function bigModPow(base, exp, mod){ let r = 1n; base %= mod; while (exp > 0n) { if (exp & 1n) r = (r * base) % mod; base = (base * base) % mod; exp >>= 1n; } return r; }
function rsaPkcs1Encrypt(aesKeyBytes){
  const k = 128;
  const psLen = k - 3 - aesKeyBytes.length;
  const em = [0x00, 0x02];
  for (let i = 0; i < psLen; i += 1) em.push(Math.floor(Math.random() * 255) + 1);
  em.push(0x00);
  for (let i = 0; i < aesKeyBytes.length; i += 1) em.push(aesKeyBytes[i]);
  let m = 0n;
  for (let i = 0; i < em.length; i += 1) m = (m << 8n) | BigInt(em[i]);
  let c = bigModPow(m, REPORT_RSA_E, REPORT_RSA_N);
  const out = new Array(k).fill(0);
  for (let i = k - 1; i >= 0; i -= 1) { out[i] = Number(c & 0xffn); c >>= 8n; }
  return out;
}
function androidBase64(bytes){
  const raw = bytesToBase64(bytes);
  const lines = [];
  for (let i = 0; i < raw.length; i += 76) lines.push(raw.slice(i, i + 76));
  return lines.join("\n") + "\n";
}
function encryptReportLocal(textPayload, timeSec){
  const aesKeyHex = randomString(16).split("").map(() => "0123456789abcdef".charAt(Math.floor(Math.random() * 16))).join("");
  const aesKey = utf8Bytes(aesKeyHex);
  const payloadBytes = gzipStored(utf8Bytes(String(textPayload)));
  const enc = aesCbcEncryptPkcs7(aesKey, utf8Bytes(REPORT_IV), payloadBytes);
  const data = androidBase64(enc);
  const key = androidBase64(rsaPkcs1Encrypt(aesKey));
  return { data: data, key: key, sid: md5(key + String(timeSec)) + md5(data), time: String(timeSec) };
}

const WEB_SIGN_ALPHABET = "AB45STUVWZEFGJ6CH01D237IXYPQRKLMN89";
const WEB_VERSION = "999.0.4";
const WEB_PROFILE = {
  app: "heybox",
  os_type: "web",
  x_app: "heybox",
  x_client_type: "web",
  x_os_type: "Android",
  x_client_version: "1.3.389",
};
const WEB_UA =
  "Mozilla/5.0 (Linux; Android 16; 23113RKC6C Build/BP2A.250605.031.A3; wv) " +
  "AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.192 Mobile Safari/537.36";

function mul2(value) {
  return 128 & value ? 255 & ((value << 1) ^ 27) : value << 1;
}

function mixX(value) {
  return mul2(value) ^ value;
}

function mixK(value) {
  return mixX(mul2(value));
}

function mixC(value) {
  return mixK(mixX(mul2(value)));
}

function mixS(value) {
  return mixC(value) ^ mixK(value) ^ mixX(value);
}

function mixArray(input) {
  const output = [0, 0, 0, 0];
  output[0] = mixS(input[0]) ^ mixC(input[1]) ^ mixK(input[2]) ^ mixX(input[3]);
  output[1] = mixX(input[0]) ^ mixS(input[1]) ^ mixC(input[2]) ^ mixK(input[3]);
  output[2] = mixK(input[0]) ^ mixX(input[1]) ^ mixS(input[2]) ^ mixC(input[3]);
  output[3] = mixC(input[0]) ^ mixK(input[1]) ^ mixX(input[2]) ^ mixS(input[3]);
  input[0] = output[0];
  input[1] = output[1];
  input[2] = output[2];
  input[3] = output[3];
  return input;
}

function remapByAlphabet(input, alphabet, endOffset) {
  let output = "";
  const base = alphabet.slice(0, endOffset);
  for (let index = 0; index < input.length; index += 1) {
    output += base.charAt(input.charCodeAt(index) % base.length);
  }
  return output;
}

function remapFull(input, alphabet) {
  let output = "";
  for (let index = 0; index < input.length; index += 1) {
    output += alphabet.charAt(input.charCodeAt(index) % alphabet.length);
  }
  return output;
}

function interleaveParts(parts) {
  let output = "";
  let maxLength = 0;
  for (let i = 0; i < parts.length; i += 1) {
    maxLength = Math.max(maxLength, parts[i].length);
  }
  for (let index = 0; index < maxLength; index += 1) {
    for (let i = 0; i < parts.length; i += 1) {
      if (index < parts[i].length) output += parts[i].charAt(index);
    }
  }
  return output;
}

function normalizeSignPath(path) {
  return "/" + String(path).split("/").filter(Boolean).join("/") + "/";
}

function makeWebHkey(path, timeSec, nonce) {
  const alphabet = WEB_SIGN_ALPHABET;
  const timePart = remapByAlphabet(String(timeSec), alphabet, -2);
  const pathPart = remapFull(normalizeSignPath(path), alphabet);
  const noncePart = remapFull(nonce, alphabet);
  const mixed = interleaveParts([timePart, pathPart, noncePart]).slice(0, 20);
  const digest = md5(mixed);
  let suffix = String(
    mixArray(
      digest
        .slice(-6)
        .split("")
        .map((char) => char.charCodeAt(0))
    ).reduce((sum, value) => sum + value, 0) % 100
  );
  if (suffix.length < 2) suffix = "0" + suffix;
  return remapByAlphabet(digest.substring(0, 5), alphabet, -4) + suffix;
}

function makeWebSignature(path, timeSec, nonce) {
  const time = timeSec || Math.floor(Date.now() / 1000);
  const value = nonce || md5(String(Date.now()) + Math.random()).toUpperCase();
  return {
    version: WEB_VERSION,
    hkey: makeWebHkey(path, time + 1, value),
    _time: String(time),
    nonce: value,
  };
}

function notify(title, subtitle, content) {
  const text = String(content == null ? "" : content);
  console.log(String(title) + "\n" + String(subtitle) + (text ? "\n" + text : ""));
  $notification.post(String(title), String(subtitle), text);
}

function md5(input) {
  function add32(a, b) {
    return (a + b) & 0xffffffff;
  }
  function cmn(q, a, b, x, s, t) {
    a = add32(add32(a, q), add32(x, t));
    return add32((a << s) | (a >>> (32 - s)), b);
  }
  function ff(a, b, c, d, x, s, t) {
    return cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function gg(a, b, c, d, x, s, t) {
    return cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function hh(a, b, c, d, x, s, t) {
    return cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function ii(a, b, c, d, x, s, t) {
    return cmn(c ^ (b | ~d), a, b, x, s, t);
  }
  function cycle(state, block) {
    let a = state[0];
    let b = state[1];
    let c = state[2];
    let d = state[3];
    const oa = a;
    const ob = b;
    const oc = c;
    const od = d;

    a = ff(a, b, c, d, block[0], 7, -680876936);
    d = ff(d, a, b, c, block[1], 12, -389564586);
    c = ff(c, d, a, b, block[2], 17, 606105819);
    b = ff(b, c, d, a, block[3], 22, -1044525330);
    a = ff(a, b, c, d, block[4], 7, -176418897);
    d = ff(d, a, b, c, block[5], 12, 1200080426);
    c = ff(c, d, a, b, block[6], 17, -1473231341);
    b = ff(b, c, d, a, block[7], 22, -45705983);
    a = ff(a, b, c, d, block[8], 7, 1770035416);
    d = ff(d, a, b, c, block[9], 12, -1958414417);
    c = ff(c, d, a, b, block[10], 17, -42063);
    b = ff(b, c, d, a, block[11], 22, -1990404162);
    a = ff(a, b, c, d, block[12], 7, 1804603682);
    d = ff(d, a, b, c, block[13], 12, -40341101);
    c = ff(c, d, a, b, block[14], 17, -1502002290);
    b = ff(b, c, d, a, block[15], 22, 1236535329);

    a = gg(a, b, c, d, block[1], 5, -165796510);
    d = gg(d, a, b, c, block[6], 9, -1069501632);
    c = gg(c, d, a, b, block[11], 14, 643717713);
    b = gg(b, c, d, a, block[0], 20, -373897302);
    a = gg(a, b, c, d, block[5], 5, -701558691);
    d = gg(d, a, b, c, block[10], 9, 38016083);
    c = gg(c, d, a, b, block[15], 14, -660478335);
    b = gg(b, c, d, a, block[4], 20, -405537848);
    a = gg(a, b, c, d, block[9], 5, 568446438);
    d = gg(d, a, b, c, block[14], 9, -1019803690);
    c = gg(c, d, a, b, block[3], 14, -187363961);
    b = gg(b, c, d, a, block[8], 20, 1163531501);
    a = gg(a, b, c, d, block[13], 5, -1444681467);
    d = gg(d, a, b, c, block[2], 9, -51403784);
    c = gg(c, d, a, b, block[7], 14, 1735328473);
    b = gg(b, c, d, a, block[12], 20, -1926607734);

    a = hh(a, b, c, d, block[5], 4, -378558);
    d = hh(d, a, b, c, block[8], 11, -2022574463);
    c = hh(c, d, a, b, block[11], 16, 1839030562);
    b = hh(b, c, d, a, block[14], 23, -35309556);
    a = hh(a, b, c, d, block[1], 4, -1530992060);
    d = hh(d, a, b, c, block[4], 11, 1272893353);
    c = hh(c, d, a, b, block[7], 16, -155497632);
    b = hh(b, c, d, a, block[10], 23, -1094730640);
    a = hh(a, b, c, d, block[13], 4, 681279174);
    d = hh(d, a, b, c, block[0], 11, -358537222);
    c = hh(c, d, a, b, block[3], 16, -722521979);
    b = hh(b, c, d, a, block[6], 23, 76029189);
    a = hh(a, b, c, d, block[9], 4, -640364487);
    d = hh(d, a, b, c, block[12], 11, -421815835);
    c = hh(c, d, a, b, block[15], 16, 530742520);
    b = hh(b, c, d, a, block[2], 23, -995338651);

    a = ii(a, b, c, d, block[0], 6, -198630844);
    d = ii(d, a, b, c, block[7], 10, 1126891415);
    c = ii(c, d, a, b, block[14], 15, -1416354905);
    b = ii(b, c, d, a, block[5], 21, -57434055);
    a = ii(a, b, c, d, block[12], 6, 1700485571);
    d = ii(d, a, b, c, block[3], 10, -1894986606);
    c = ii(c, d, a, b, block[10], 15, -1051523);
    b = ii(b, c, d, a, block[1], 21, -2054922799);
    a = ii(a, b, c, d, block[8], 6, 1873313359);
    d = ii(d, a, b, c, block[15], 10, -30611744);
    c = ii(c, d, a, b, block[6], 15, -1560198380);
    b = ii(b, c, d, a, block[13], 21, 1309151649);
    a = ii(a, b, c, d, block[4], 6, -145523070);
    d = ii(d, a, b, c, block[11], 10, -1120210379);
    c = ii(c, d, a, b, block[2], 15, 718787259);
    b = ii(b, c, d, a, block[9], 21, -343485551);

    state[0] = add32(a, oa);
    state[1] = add32(b, ob);
    state[2] = add32(c, oc);
    state[3] = add32(d, od);
  }
  function block(text) {
    const out = [];
    for (let i = 0; i < 64; i += 4) {
      out[i >> 2] =
        text.charCodeAt(i) +
        (text.charCodeAt(i + 1) << 8) +
        (text.charCodeAt(i + 2) << 16) +
        (text.charCodeAt(i + 3) << 24);
    }
    return out;
  }
  function digest(text) {
    const state = [1732584193, -271733879, -1732584194, 271733878];
    const totalLength = text.length;
    let i;
    for (i = 64; i <= text.length; i += 64) cycle(state, block(text.substring(i - 64, i)));
    text = text.substring(i - 64);
    const tail = new Array(16).fill(0);
    for (i = 0; i < text.length; i += 1) tail[i >> 2] |= text.charCodeAt(i) << ((i % 4) << 3);
    tail[i >> 2] |= 0x80 << ((i % 4) << 3);
    if (i > 55) {
      cycle(state, tail);
      for (i = 0; i < 16; i += 1) tail[i] = 0;
    }
    tail[14] = totalLength * 8;
    cycle(state, tail);
    return state;
  }
  function rhex(value) {
    const hex = "0123456789abcdef";
    let out = "";
    for (let i = 0; i < 4; i += 1) {
      out +=
        hex.charAt((value >> (i * 8 + 4)) & 15) +
        hex.charAt((value >> (i * 8)) & 15);
    }
    return out;
  }
  const text = unescape(encodeURIComponent(String(input)));
  return digest(text).map(rhex).join("");
}

function readStore(key, fallback) {
  try {
    const value = $persistentStore.read(key);
    return value == null || value === "" ? fallback : value;
  } catch (_) {
    return fallback;
  }
}

function writeStore(value, key) {
  try {
    return $persistentStore.write(value, key);
  } catch (_) {
    return false;
  }
}

function toText(value) {
  return value == null ? "" : String(value).trim();
}

function getHeader(headers, name) {
  const target = String(name).toLowerCase();
  const keys = Object.keys(headers || {});
  for (let i = 0; i < keys.length; i += 1) {
    if (keys[i].toLowerCase() === target) return headers[keys[i]];
  }
  return "";
}

function getQueryParam(url, name) {
  const match = String(url).match(new RegExp("[?&]" + name + "=([^&#]*)", "i"));
  if (!match) return "";
  try {
    return decodeURIComponent(match[1].replace(/\+/g, " "));
  } catch (_) {
    return match[1];
  }
}

function pickCookieValue(cookie, key) {
  const items = String(cookie || "").split(";");
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i].trim();
    const pos = item.indexOf("=");
    if (pos < 1) continue;
    if (item.slice(0, pos).trim().toLowerCase() === String(key).toLowerCase()) {
      return item.slice(pos + 1).trim();
    }
  }
  return "";
}

function buildAppCookie(cookie) {
  const pkey = pickCookieValue(cookie, "pkey");
  const token = pickCookieValue(cookie, "x_xhh_tokenid");
  if (!pkey || !token) return "";
  return "pkey=" + pkey + ";x_xhh_tokenid=" + token;
}

function decodePkeyUserId(cookie) {
  const pkey = pickCookieValue(cookie, "pkey");
  if (!pkey) return "";
  let encoded;
  try {
    encoded = decodeURIComponent(pkey);
  } catch (_) {
    encoded = pkey;
  }
  const variants = [encoded];
  const trimmed = encoded.replace(/_+$/, "");
  if (trimmed && trimmed !== encoded) variants.push(trimmed);
  for (let v = 0; v < variants.length; v += 1) {
    const padded = variants[v] + "=".repeat((4 - (variants[v].length % 4)) % 4);
    const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
    let plain = "";
    try {
      if (typeof atob === "function") plain = atob(base64);
      else if (typeof Buffer !== "undefined")
        plain = Buffer.from(base64, "base64").toString("utf8");
      else return "";
    } catch (_) {
      plain = "";
    }
    const match = plain.match(/_(\d{5,})/);
    if (match) return match[1];
  }
  return "";
}

function makeImei(cookie) {
  const pkey = pickCookieValue(cookie, "pkey");
  if (!pkey) throw new Error("Cookie 缺少 pkey");
  return md5(pkey).slice(0, 16);
}

function maskId(id) {
  const value = String(id || "");
  if (value.length <= 4) return value;
  return value.slice(0, 2) + "***" + value.slice(-2);
}

function loadAccounts() {
  try {
    const list = JSON.parse(readStore(STORAGE_KEY, "[]"));
    return Array.isArray(list)
      ? list
          .map((item) => {
            const cookie = buildAppCookie(item && item.cookie);
            const heyboxId =
              toText(item && item.heyboxId) || decodePkeyUserId(cookie);
            if (!cookie || !heyboxId) return null;
            return {
              heyboxId: String(heyboxId),
              cookie,
              imei: makeImei(cookie),
              updatedAt: Number(item.updatedAt) || 0,
              notified: item.notified === true
            };
          })
          .filter(Boolean)
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .filter((item, index, list) =>
            list.findIndex((x) => x.heyboxId === item.heyboxId) === index)
      : [];
  } catch (_) {
    return [];
  }
}

async function captureAccount() {
  const url = toText($request && $request.url);
  const headers = ($request && $request.headers) || {};
  const cookie = buildAppCookie(getHeader(headers, "Cookie"));
  if (!cookie) return;
  const heyboxId =
    getQueryParam(url, "heybox_id") ||
    getQueryParam(url, "user_id") ||
    decodePkeyUserId(cookie);
  if (!heyboxId) return;

  const accounts = loadAccounts();
  const account = {
    heyboxId: String(heyboxId),
    cookie,
    imei: makeImei(cookie),
    updatedAt: Date.now()
  };
  const index = accounts.findIndex((item) => String(item.heyboxId) === String(heyboxId));
  const previousAccount = index >= 0 ? accounts[index] : null;
  const shouldNotify = !previousAccount;
  account.notified = true;
  if (index >= 0) accounts[index] = account;
  else accounts.push(account);
  if (accounts.length > MAX_ACCOUNTS) {
    accounts.sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
    accounts.length = MAX_ACCOUNTS;
  }

  if (!writeStore(JSON.stringify(accounts), STORAGE_KEY)) {
    notify(SCRIPT_NAME, "❌ 获取账号失败", "Loon 持久化存储写入失败");
    return;
  }

  if (shouldNotify) {
    notify(
      SCRIPT_NAME,
      "✅ 获取账号成功",
      "账号：" + maskId(heyboxId) + "\n已保存 Cookie，并根据 pkey 生成设备标识"
    );
  }
}

function encodeQuery(params) {
  return Object.keys(params || {})
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== "")
    .map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(String(params[key])))
    .join("&");
}

function parseSwitch(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  return !/^(false|0|off|no)$/i.test(String(value));
}

function runtimeOptions() {
  let value = typeof $argument === "undefined" ? null : $argument;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch (_) {
      value = value.split(",");
    }
  }
  const pick = (key, index) => {
    if (Array.isArray(value)) return value[index];
    return value && typeof value === "object" ? value[key] : undefined;
  };
  const signWait = Number(pick("signWait", 2));
  return {
    dailyTasks: parseSwitch(pick("dailyTasks", 0), true),
    publishTask: parseSwitch(pick("publishTask", 1), true),
    signWait: signWait > 0 ? signWait : SIGN_WAIT_DEFAULT_SEC,
    reviewTask: parseSwitch(pick("reviewTask", 3), true)
  };
}

function randomString(length) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let output = "";
  for (let i = 0; i < length; i += 1) {
    output += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return output;
}

function randomUuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const value = Math.floor(Math.random() * 16);
    return (char === "x" ? value : (value & 3) | 8).toString(16);
  });
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function httpRequest(method, options) {
  return new Promise((resolve, reject) => {
    const fn = String(method || "GET").toUpperCase() === "POST" ? "post" : "get";
    const request = Object.assign({ timeout: 15000 }, options || {});
    if (!(request.timeout >= 1000)) request.timeout = 15000;
    $httpClient[fn](request, (error, response, data) => {
      if (error) {
        const host = toText(request.url).match(/^https?:\/\/([^/?#]+)/i);
        reject(
          taggedError(
            fn.toUpperCase() +
              " " +
              (host ? host[1] : "网络请求") +
              "：" +
              String(error),
            true
          )
        );
        return;
      }
      resolve({
        status: Number(response && (response.status || response.statusCode)) || 0,
        body: data == null ? "" : String(data)
      });
    });
  });
}

function sanitize(text) {
  return String(text == null ? "" : text)
    .replace(/(pkey|x_xhh_tokenid)=[^;&"'\s]*/gi, "$1=***")
    .replace(/Cookie:\s*[^\n]*/gi, "Cookie: ***")
    .slice(0, 160);
}

function taggedError(message, retryable) {
  const error = new Error(message);
  error.retryable = retryable !== false;
  return error;
}

function parseJsonResponse(response, action) {
  if (response.status < 200 || response.status >= 300) {
    const retryable = response.status >= 500 || response.status === 429;
    throw taggedError(
      action + " HTTP " + response.status + " " + sanitize(response.body),
      retryable
    );
  }
  try {
    return response.body ? JSON.parse(response.body) : null;
  } catch (_) {
    throw taggedError(action + "返回内容不是 JSON：" + sanitize(response.body), false);
  }
}

async function getJsonRequest(options, action) {
  return parseJsonResponse(await httpRequest("GET", options), action);
}

async function postJsonRequest(options, action) {
  return parseJsonResponse(await httpRequest("POST", options), action);
}

function apiFailureMessage(payload, fallback) {
  if (!payload) return fallback;
  return toText(payload.msg || payload.message) || toText(payload.status) || fallback;
}

function requireOk(payload, action) {
  if (!payload || toText(payload.status) !== OK_STATE) {
    const message = apiFailureMessage(payload, "服务器未返回成功状态");
    if (isLoginExpired(payload && payload.status, message)) {
      throw new Error(action + "：" + LOGIN_EXPIRED_HINT);
    }
    throw new Error(action + "：" + message);
  }
  return payload;
}

function unwrapHkeyPayload(payload) {
  if (!payload || typeof payload !== "object") return {};
  if (payload.result && typeof payload.result === "object") return payload.result;
  return payload;
}

async function withRetry(action, handler, options) {
  const opts = options || {};
  const maxAttempts = Number(opts.attempts) > 0 ? Number(opts.attempts) : 3;
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await handler(attempt);
      if (attempt > 1) {
        console.log("[重试成功] " + action + " 第" + attempt + "次");
      }
      return result;
    } catch (error) {
      lastError = error;
      if (error && error.retryable === false) throw error;
      if (attempt < maxAttempts) {
        const backoff = Math.min(700 * Math.pow(2, attempt - 1), 4000);
        console.log(
          "[准备重试] " +
            action +
            " 第" +
            attempt +
            "次失败：" +
            sanitize(String(error.message || error)) +
            "（" +
            (backoff / 1000).toFixed(1) +
            "s 后）"
        );
        await sleep(backoff);
      }
    }
  }
  throw new Error(
    action +
      "连续" +
      maxAttempts +
      "次失败：" +
      sanitize(String((lastError && lastError.message) || lastError))
  );
}

async function requestHkey(account, path, timeSec) {
  const time = String(timeSec || Math.floor(Date.now() / 1000));
  const sig = makeLocalAppSignature(account, path, time);
  return {
    hkey: sig.hkey,
    _rnd: sig._rnd,
    nonce: sig.nonce,
    version: sig.version,
    build: sig.build,
    time: sig.time
  };
}

async function requestReportData(account, path, textPayload) {
  const time = String(Math.floor(Date.now() / 1000));
  const sig = makeLocalAppSignature(account, path, time);
  const enc = encryptReportLocal(textPayload, time);
  return {
    hkey: sig.hkey,
    _rnd: sig._rnd,
    nonce: sig.nonce,
    version: sig.version,
    build: sig.build,
    time: time,
    data: enc.data,
    key: enc.key,
    sid: enc.sid
  };
}

function appHeaders(account, hasBody) {
  const headers = {
    "User-Agent": APP_UA,
    Referer: APP_REFERER,
    Cookie: account.cookie,
    Accept: "application/json"
  };
  if (hasBody) headers["Content-Type"] = "application/x-www-form-urlencoded";
  return headers;
}

function buildWebCookie(cookie, heyboxId) {
  const pkey = pickCookieValue(cookie, "pkey");
  const token = pickCookieValue(cookie, "x_xhh_tokenid");
  if (!pkey || !token) return cookie;
  return (
    "pkey=" + pkey + ";x_xhh_tokenid=" + token + ";x_pkey=" + pkey + ";x_heybox_id=" + heyboxId
  );
}

function webHeaders(account, hasBody) {
  const headers = {
    "User-Agent": WEB_UA,
    Accept: "application/json, text/plain, */*",
    Origin: "https://web.xiaoheihe.cn",
    Referer: "https://web.xiaoheihe.cn/",
    "X-Requested-With": "com.max.xiaoheihe",
    Cookie: account.webCookie || buildWebCookie(account.cookie, account.heyboxId)
  };
  if (hasBody) headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
  return headers;
}

function buildWebQuery(account, path, extraQuery) {
  const signature = makeWebSignature(path);
  return Object.assign(
    {},
    WEB_PROFILE,
    {
      heybox_id: account.heyboxId
    },
    signature,
    extraQuery || {}
  );
}

function isWebHkeyRejected(payload) {
  const msg = apiFailureMessage(payload, "");
  return /非法请求|非法的请求|验证参数错误/.test(msg);
}

async function webGet(account, path, extraQuery, baseUrl) {
  return await webRequest(account, path, extraQuery, baseUrl, null);
}

async function webRequest(account, path, extraQuery, baseUrl, bodyData) {
  const url =
    (baseUrl || API_BASE) + path + "?" + encodeQuery(buildWebQuery(account, path, extraQuery));
  if (bodyData === undefined || bodyData === null) {
    const first = await getJsonRequest(
      { url, headers: webHeaders(account, false), "auto-cookie": false },
      path
    );
    if (isWebHkeyRejected(first)) {
      console.log("[web签名] GET 被拒（" + apiFailureMessage(first, "非法请求") + "），改用 POST 重试 " + path);
      return await postJsonRequest(
        {
          url: url,
          headers: webHeaders(account, true),
          body: encodeQuery({}),
          "auto-cookie": false
        },
        path
      );
    }
    return first;
  }
  return await postJsonRequest(
    {
      url,
      headers: webHeaders(account, true),
      body: encodeQuery(bodyData),
      "auto-cookie": false
    },
    path
  );
}

async function webPostForm(account, path, bodyData, extraQuery, baseUrl) {
  const payload = await webRequest(account, path, extraQuery, baseUrl, bodyData || {});
  return payload;
}

function buildSignedQuery(account, signature, extraQuery) {
  return Object.assign(
    {
      heybox_id: account.heyboxId,
      imei: account.imei,
      device_info: APP_PROFILE.device_info,
      nonce: toText(signature.nonce || "") || randomString(32),
      hkey: signature.hkey,
      _rnd: toText(signature._rnd || signature.rnd || ""),
      os_type: APP_PROFILE.os_type,
      x_os_type: APP_PROFILE.x_os_type,
      x_client_type: APP_PROFILE.x_client_type,
      os_version: APP_PROFILE.os_version,
      version: signature.version,
      build: signature.build,
      _time: signature.time,
      dw: APP_PROFILE.dw,
      channel: APP_PROFILE.channel,
      x_app: APP_PROFILE.x_app,
      time_zone: APP_PROFILE.time_zone
    },
    extraQuery || {}
  );
}

function readRetry(action, handler) {
  return withRetry(action, handler, {
    attempts: 2,
    retryable: (error) => !error || error.retryable !== false
  });
}

function isAppSignatureRejected(payload) {
  const msg = apiFailureMessage(payload, "");
  return /非法请求|非法的请求|验证参数错误/.test(msg);
}

async function appGet(account, path, extraQuery, baseUrl) {
  const payload = await readRetry(path, async () => {
    let signature;
    try {
      signature = await requestHkey(account, path);
    } catch (error) {
      console.log("[app签名] 本地签名失败（" + sanitize(String(error.message || error).split("\n")[0]) + "），改用 web 签名 " + path);
      return null;
    }
    const url = buildAppUrl(account, baseUrl, path, signature, extraQuery);
    const res = await getJsonRequest(
      { url, headers: appHeaders(account, false), "auto-cookie": false },
      path
    );
    if (isAppSignatureRejected(res)) {
      console.log("[app签名] 被服务端拒绝（" + apiFailureMessage(res, "非法请求") + "），改用 web 签名 " + path);
      return null;
    }
    return res;
  });
  if (payload == null) return await webGet(account, path, extraQuery, baseUrl);
  return payload;
}

function buildAppUrl(account, baseUrl, path, signature, extraQuery) {
  return (
    (baseUrl || API_BASE) +
    path +
    "?" +
    encodeQuery(buildSignedQuery(account, signature, extraQuery))
  );
}

async function appPostForm(account, path, extraQuery, bodyData, baseUrl) {
  let signature = null;
  try {
    signature = await requestHkey(account, path);
  } catch (error) {
    signature = null;
  }
  if (signature) {
    const url = buildAppUrl(account, baseUrl, path, signature, extraQuery);
    const payload = await postJsonRequest(
      {
        url,
        headers: appHeaders(account, true),
        body: encodeQuery(bodyData || {}),
        "auto-cookie": false
      },
      path
    );
    if (!isAppSignatureRejected(payload)) return payload;
    console.log("[app签名] POST 被服务端拒绝（" + apiFailureMessage(payload, "非法请求") + "），改用 web 签名 " + path);
  }
  return await webPostForm(account, path, bodyData || {}, extraQuery, baseUrl || API_BASE);
}

async function postEncryptedForm(account, path, textPayload, extraQuery, baseUrl) {
  const encoded = await requestReportData(account, path, textPayload);
  const signature = {
    hkey: encoded.hkey,
    version: encoded.version,
    build: encoded.build,
    time: toText(encoded.time)
  };
  const payload = await postJsonRequest(
    {
      url: buildAppUrl(
        account,
        baseUrl || DATA_BASE,
        path,
        signature,
        Object.assign({ time_: signature.time }, extraQuery || {})
      ),
      headers: appHeaders(account, true),
      body: encodeQuery({
        data: encoded.data,
        key: encoded.key,
        sid: encoded.sid
      }),
      "auto-cookie": false
    },
    path
  );
  return payload;
}

function extractTaskList(payload) {
  requireOk(payload, "任务列表");
  const result = payload.result && typeof payload.result === "object" ? payload.result : {};
  const user = result.user && typeof result.user === "object" ? result.user : {};
  const levelInfo =
    user.level_info && typeof user.level_info === "object" ? user.level_info : {};
  const groups = Array.isArray(result.task_list) ? result.task_list : [];
  const tasks = [];
  groups.forEach((group) => {
    const list = Array.isArray(group.tasks) ? group.tasks : [];
    list.forEach((item) => {
      const reportExtra =
        item.report_extra && typeof item.report_extra === "object"
          ? item.report_extra
          : {};
      const awardText = (Array.isArray(item.award_desc_v2) ? item.award_desc_v2 : [])
        .map((award) => {
          const desc = toText(award && award.desc);
          const icon = toText(award && award.icon);
          if (icon.indexOf("b9aca51c") >= 0) return desc + "H币";
          if (icon.indexOf("c10d89ae") >= 0) return desc + "经验";
          if (icon.indexOf("e63b192a") >= 0) return desc + "盒电";
          return desc;
        })
        .filter(Boolean)
        .join(" ");
      tasks.push({
        title: toText(item.title || item.name || "未命名任务"),
        state: toText(item.state),
        stateDesc: toText(item.state_desc),
        taskId: toText(reportExtra.task_id),
        taskType: toText(item.type),
        reportTaskType: toText(reportExtra.task_type),
        maxjia: toText(item.maxjia),
        awardText
      });
    });
  });
  return {
    nickname: toText(user.username),
    coin: toText(levelInfo.coin),
    exp: toText(levelInfo.exp),
    level: toText(levelInfo.level),
    maxExp: toText(levelInfo.max_exp),
    tasks
  };
}

function taskKey(task) {
  return task.taskId + "|" + task.title;
}

function findTask(snapshot, key) {
  return snapshot.tasks.find((task) => taskKey(task) === key);
}

function isSignTask(task) {
  return task.taskType === "sign";
}

function isDailyTask(task) {
  return isSignTask(task) || task.reportTaskType === "daily";
}

function isTaskEnabled(task, options) {
  if (isSignTask(task)) return true;
  if (task.taskId === "33") return !!options.dailyTasks && !!options.publishTask;
  if (task.taskId === "24") return !!options.dailyTasks && !!options.reviewTask;
  if (!options.dailyTasks) return false;
  return task.reportTaskType === "daily";
}

async function fetchSnapshot(account) {
  return extractTaskList(await appGet(account, PATH_TASK_LIST));
}

function collectObjects(root, matcher, limit) {
  const output = [];
  const stack = [root];
  const max = limit || 20;
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== "object") continue;
    if (matcher(node)) {
      output.push(node);
      if (output.length >= max) break;
    }
    const values = Array.isArray(node) ? node : Object.keys(node).map((key) => node[key]);
    for (let i = values.length - 1; i >= 0; i -= 1) stack.push(values[i]);
  }
  return output;
}

function extractFeeds(payload) {
  const links = payload && payload.result && payload.result.links;
  if (!Array.isArray(links)) return [];
  const seen = {};
  return links
    .map((item) => ({
      linkId: toText(item && item.link_id),
      hSrc: toText(item && item.h_src)
    }))
    .filter((item) => {
      const key = item.linkId + "|" + item.hSrc;
      if (!/^\d+$/.test(item.linkId) || !item.hSrc || seen[key]) return false;
      seen[key] = true;
      return true;
    });
}

function extractGames(payload) {
  const objects = collectObjects(
    payload && payload.result,
    (node) =>
      !Array.isArray(node) &&
      Object.prototype.hasOwnProperty.call(node, "appid") &&
      Object.prototype.hasOwnProperty.call(node, "h_src"),
    40
  );
  const seen = {};
  return objects
    .map((item) => ({
      appid: toText(item.appid),
      hSrc: toText(item.h_src)
    }))
    .filter((item) => {
      const key = item.appid + "|" + item.hSrc;
      if (!/^\d+$/.test(item.appid) || !item.hSrc || seen[key]) return false;
      seen[key] = true;
      return true;
    });
}

function extractComment(payload) {
  const links = payload && payload.result && payload.result.links;
  if (!Array.isArray(links)) return null;
  for (let i = 0; i < links.length; i += 1) {
    const item = links[i] || {};
    const linkId = toText(item.linkid || item.link_id);
    const userId = toText(item.userid);
    const hSrc = toText(item.h_src);
    if (/^\d+$/.test(linkId) && /^\d+$/.test(userId) && hSrc) {
      return { linkId, userId, hSrc };
    }
  }
  return null;
}

function buildShareReport(action, source, extra, sessionId) {
  const addition = Object.assign({}, extra || {}, { src: source });
  if (action !== "show") addition.plat = "WechatSession";
  if (sessionId) addition.h_session_id = sessionId;
  return JSON.stringify({
    events: [
      {
        type: action === "tap" ? "4" : "3",
        path: "/share/behavior/" + action,
        time: String(Math.floor(Date.now() / 1000)),
        addition
      }
    ]
  });
}

async function sendShareEvents(account, source, extra) {
  const sessionId = randomUuid();
  const actions = ["show", "tap", "success"];
  for (let i = 0; i < actions.length; i += 1) {
    const action = actions[i];
    const payload = await postEncryptedForm(
      account,
      PATH_DATA_REPORT,
      buildShareReport(action, source, extra, sessionId),
      { type: "104", session_id: sessionId },
      DATA_BASE
    );
    requireOk(payload, "分享 " + action + " 上报");
    if (action === "tap") await sleep(2000);
  }
}

async function settleTask(account, task, detail) {
  let snapshot = null;
  let after = null;
  for (let i = 0; i < SETTLE_RETRIES; i += 1) {
    await sleep(i === 0 ? SHARE_TASK_SETTLE_MS : SHARE_TASK_SETTLE_MS * 2);
    snapshot = await fetchSnapshot(account);
    after = findTask(snapshot, taskKey(task));
    if (after && after.state === FINISH_STATE) {
      return {
        ok: true,
        message: task.title + "完成" + (detail ? " " + detail : ""),
        snapshot
      };
    }
  }
  return { ok: false, message: "仍为待完成", snapshot };
}

function isSignedState(state) {
  return SIGNED_STATES.test(toText(state));
}

function isLoginExpired(status, message) {
  return /relogin|login|重新登录|请登录|未登录|登录态|失效/i.test(
    toText(status) + " " + toText(message)
  );
}

function signDetailText(state) {
  if (!state) return "";
  const details = [];
  if (state.coin) details.push("+" + state.coin + "H币");
  if (state.exp) details.push("+" + state.exp + "经验");
  if (state.streak) details.push("连签" + state.streak + "天");
  return details.join(" ");
}

function hasSignEvidence(state) {
  if (!state) return false;
  return Boolean(
    state.coin ||
      state.exp ||
      state.streak ||
      /已签到|已经签到|重复签到|签到成功/.test(state.message)
  );
}

function shortPayload(payload) {
  try {
    return JSON.stringify(payload || {}).slice(0, 220);
  } catch (_) {
    return "";
  }
}

function parseSignState(payload) {
  const result =
    payload && payload.result && typeof payload.result === "object" ? payload.result : {};
  const popup =
    result.popup && typeof result.popup === "object" && result.popup.data &&
    typeof result.popup.data === "object"
      ? result.popup.data
      : {};
  const pick = (key) => toText(result[key] != null ? result[key] : popup[key]);
  return {
    status: toText(payload && payload.status),
    state: toText(result.state || result.sign_state || result.sign_status),
    message: toText(payload && (payload.msg || payload.message)),
    coin: pick("sign_in_coin"),
    exp: pick("sign_in_exp"),
    streak: pick("sign_in_streak"),
    signedDate: pick("signed_date"),
    raw: shortPayload(payload)
  };
}

async function readSignState(account) {
  const payload = await appGet(account, PATH_SIGN_STATE);
  const state = parseSignState(payload);
  if (state.status === OK_STATE) return state;
  try {
    const fallback = parseSignState(await appGet(account, PATH_SIGN_STATE_V3));
    if (fallback.status === OK_STATE) return fallback;
  } catch (_) {}
  return state;
}

function signedToday(state) {
  if (!state || !/^(ok|ignore)$/i.test(toText(state.state))) return false;
  const signedDate = Number(state.signedDate);
  if (!signedDate) return false;
  return signedDate === Math.floor((Date.now() / 1000 + 8 * 3600) / 86400);
}

function localDateKey(tsSec) {
  const shifted = new Date((Number(tsSec) + 8 * 3600) * 1000);
  return shifted.getUTCFullYear() + "-" + String(shifted.getUTCMonth() + 1).padStart(2, "0") + "-" + String(shifted.getUTCDate()).padStart(2, "0");
}

async function readSignList(account) {
  const payload = await webGet(account, PATH_SIGN_LIST);
  requireOk(payload, "签到日历");
  const list = payload && payload.result && Array.isArray(payload.result.sign_list) ? payload.result.sign_list : [];
  let todaySigned = null;
  let today = null;
  const nowSec = Math.floor(Date.now() / 1000);
  for (let i = 0; i < list.length; i += 1) {
    const ts = Number(list[i] && list[i].date);
    if (!ts) continue;
    const diff = Math.floor((ts - nowSec) / 86400);
    if (diff === 0 || localDateKey(ts) === localDateKey(nowSec)) {
      today = list[i];
      todaySigned = !!list[i].is_sign;
      break;
    }
  }
  if (todaySigned == null && list.length) {
    const lastTs = Number(list[list.length - 1] && list[list.length - 1].date);
    if (lastTs && Math.abs(lastTs - nowSec) < 2 * 86400) {
      today = list[list.length - 1];
      todaySigned = !!today.is_sign;
    }
  }
  return {
    todaySigned: todaySigned,
    raw: shortPayload(payload),
    payload
  };
}

function signWaitBudget(options) {
  const wanted = Number(options && options.signWait);
  const seconds = Number.isFinite(wanted) && wanted > 0 ? wanted : SIGN_WAIT_DEFAULT_SEC;
  const clamped = Math.min(Math.max(seconds, SIGN_WAIT_MIN_SEC), SIGN_WAIT_MAX_SEC);
  if (typeof globalThis !== "undefined") globalThis.__xhhSignBudget = clamped;
  return clamped * 1000;
}

async function confirmSignState(account, budgetMs) {
  let last = null;
  let waited = 0;
  let round = 0;
  for (;;) {
    const gap = SIGN_POLL_GAPS[Math.min(round, SIGN_POLL_GAPS.length - 1)];
    await sleep(gap);
    waited += gap;
    round += 1;
    let state;
    try {
      state = await readSignState(account);
    } catch (error) {
      console.log("[签到确认] 第" + round + "次读取失败：" + String(error.message || error));
      continue;
    }
    last = state;
    if (state.status === OK_STATE && isSignedState(state.state)) return { ok: true, state };
    if (isLoginExpired(state.status, state.message)) return { ok: false, expired: true, state };
    if (waited >= budgetMs) return { ok: false, state };
  }
}

async function executeSign(account, options) {
  const budget = signWaitBudget(options);
  const half = Math.round(budget / 2);
  let last = null;
  let webOnly = false;
  try {
    last = await readSignState(account);
    if (last && last.status !== OK_STATE && isAppSignatureRejected(last) ) {
      webOnly = true;
    }
  } catch (error) {
    console.log("[签到预查] 失败：" + String(error.message || error));
  }
  if (last && /非法请求|非法的请求|验证参数错误/.test(last.message || "")) {
    webOnly = true;
    const cal = await readSignList(account);
    if (cal.todaySigned === true) {
      return { ok: true, already: true, webOnly: true, state: last, message: "今日已签到（web 签到日历）" };
    }
  }
  if (last) {
    if (last.status === OK_STATE && (signedToday(last) || (isSignedState(last.state) && hasSignEvidence(last)))) {
      return {
        ok: true,
        already: true,
        state: last,
        message: signDetailText(last) || "今日已签到"
      };
    }
    if (isLoginExpired(last.status, last.message)) {
      return { ok: false, expired: true, message: LOGIN_EXPIRED_HINT };
    }
  }

  if (webOnly) {
    return await executeSignWeb(account);
  }
  for (let attempt = 1; attempt <= SIGN_ATTEMPTS; attempt += 1) {
    let payload = null;
    try {
      payload = await appGet(account, PATH_SIGN);
    } catch (error) {
      if (attempt < SIGN_ATTEMPTS) await sleep(SIGN_RETRY_DELAY_MS);
      continue;
    }
    if (payload && /非法请求|非法的请求|验证参数错误/.test(toText(payload.msg || payload.message))) {
      return await executeSignWeb(account);
    }
    const result =
      payload && payload.result && typeof payload.result === "object" ? payload.result : {};
    const signState = toText(result.state || result.sign_state);
    const signMessage = toText(payload && (payload.msg || payload.message));
    if (isLoginExpired(payload.status, signMessage)) {
      return { ok: false, expired: true, message: LOGIN_EXPIRED_HINT };
    }
    if (signState === "ignore" || /已签到|重复签到/.test(signMessage)) {
      let state = last;
      try {
        state = await readSignState(account);
      } catch (_) {}
      return {
        ok: true,
        already: true,
        late: attempt > 1 || !hasSignEvidence(last),
        state,
        message: signDetailText(state) || (attempt > 1 ? "签到已生效（服务器已记录）" : "今日已签到")
      };
    }
    const confirm = await confirmSignState(account, half);
    if (confirm.ok) {
      return { ok: true, state: confirm.state, message: signDetailText(confirm.state) || "签到成功" };
    }
    if (confirm.expired) return { ok: false, expired: true, message: LOGIN_EXPIRED_HINT };
    if (confirm.state) last = confirm.state;
    if (attempt < SIGN_ATTEMPTS) await sleep(SIGN_RETRY_DELAY_MS);
  }

  const finalCheck = await confirmSignState(account, SIGN_FINAL_WAIT_MS);
  if (finalCheck.ok) return { ok: true, state: finalCheck.state, message: signDetailText(finalCheck.state) || "签到成功" };
  if (finalCheck.expired) return { ok: false, expired: true, message: LOGIN_EXPIRED_HINT };
  if (finalCheck.state) last = finalCheck.state;
  return {
    ok: false,
    state: last,
    message:
      "已提交但服务器未确认（返回 " + ((last && (last.state || last.message)) || "未知状态") + "）"
  };
}

async function executeSignWeb(account) {
  console.log("[签到] get_sign_state/sign 的 App 签名被服务端拒绝，走 web 通道（sign_list 判定）");
  let cal = await readSignList(account);
  if (cal.todaySigned === true) {
    return { ok: true, already: true, webOnly: true, message: "今日已签到（web 签到日历）" };
  }
  const payload = await webPostForm(account, PATH_SIGN, {}, undefined, API_BASE);
  const msg = apiFailureMessage(payload, "");
  if (isLoginExpired(payload && payload.status, msg)) return { ok: false, expired: true, message: LOGIN_EXPIRED_HINT };
  const result = payload && payload.result && typeof payload.result === "object" ? payload.result : {};
  const st = toText(result.state || result.sign_state);
  console.log("[签到][web] sign 返回 status=" + toText(payload && payload.status) + " state=" + st + " msg=" + msg);
  if (toText(payload && payload.status) === OK_STATE) {
    await sleep(2000);
    cal = await readSignList(account);
    if (cal.todaySigned === true) {
      const parsed = parseSignState(payload);
      const detail = signDetailText(parsed);
      return { ok: true, webOnly: true, message: detail ? "签到成功 " + detail : "签到成功（web 签到日历已确认）" };
    }
  }
  return {
    ok: false,
    webOnly: true,
    message: "web 签到未确认（sign：" + (toText(payload && payload.status) || "无响应") + "/" + (st || msg || "空") + "）"
  };
}

async function executeSharePost(account, task) {
  const feeds = await appGet(account, PATH_FEEDS, {
    pull: "1",
    last_pull: "1",
    is_first: "0",
    list_ver: "2",
    has_cache: "1",
    netmode: "wifi"
  });
  requireOk(feeds, "拉取帖子流");
  const posts = extractFeeds(feeds);
  if (!posts.length) return { ok: false, message: "没有可用帖子" };
  const post = posts[0];
  await sleep(1000);

  const viewPayload = await postEncryptedForm(
    account,
    PATH_VIEW_TIME,
    JSON.stringify({
      duration: [
        {
          id: Number(post.linkId),
          duration: 5,
          duration_ms: 5000,
          type: "link",
          time: Math.floor(Date.now() / 1000),
          h_src: post.hSrc
        }
      ],
      shows: [],
      disappear: []
    }),
    {},
    DATA_BASE
  );
  requireOk(viewPayload, "帖子浏览时长上报");
  await sendShareEvents(account, "link", {
    link_id: post.linkId,
    h_src: post.hSrc
  });
  return settleTask(account, task, "link_id=" + post.linkId);
}

async function pickRecommendGame(account) {
  const payload = await appGet(account, PATH_GAME_RECOMMEND, { offset: "0", limit: "1" });
  requireOk(payload, "拉取推荐游戏");
  return extractGames(payload)[0] || null;
}

async function executeShareGameDetail(account, task) {
  const game = await pickRecommendGame(account);
  if (!game) return { ok: false, message: "没有可用游戏" };
  await sleep(1000);
  await sendShareEvents(account, "game_detail", {
    app_id: game.appid,
    h_src: game.hSrc
  });
  return settleTask(account, task, "appid=" + game.appid);
}

async function fetchGameComments(account, appId) {
  return await appGet(account, PATH_GAME_COMMENTS, {
    api_version: "4",
    offset: "0",
    limit: "30",
    appid: appId
  });
}

async function executeShareGameComment(account, task) {
  const game = await pickRecommendGame(account);
  if (!game) return { ok: false, message: "没有可用游戏" };
  const comments = await fetchGameComments(account, game.appid);
  requireOk(comments, "拉取游戏评价");
  const comment = extractComment(comments);
  if (!comment) return { ok: false, message: "游戏评价缺少关键字段" };
  await sendShareEvents(account, "game_comment", {
    link_id: comment.linkId
  });
  return settleTask(account, task, "appid=" + game.appid);
}

function parseMaxjia(value) {
  const raw = toText(value);
  if (!raw) return null;
  const body = raw.replace(/^heybox:\/\//, "");
  const candidates = [body];
  try {
    candidates.unshift(decodeURIComponent(body));
  } catch (_) {
    return null;
  }
  for (let i = 0; i < candidates.length; i += 1) {
    try {
      const parsed = JSON.parse(candidates[i]);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (_) {
      continue;
    }
  }
  return null;
}

function maxjiaValue(maxjia, key) {
  if (!maxjia) return "";
  const direct = toText(maxjia[key]);
  if (direct) return direct;
  const params = maxjia.params && typeof maxjia.params === "object" ? maxjia.params : {};
  return toText(params[key]);
}

function extractTopicId(maxjia) {
  return maxjiaValue(parseMaxjia(maxjia), "topic_id");
}

async function executeGameReviewTask(account, task) {
  const maxjia = parseMaxjia(task.maxjia);
  const appId = maxjiaValue(maxjia, "app_id") || maxjiaValue(maxjia, "appid");
  if (!appId) return { ok: false, message: "评价值任务缺少 app_id" };

  const comments = await fetchGameComments(account, appId);
  requireOk(comments, "拉取游戏话题");
  const links = comments && comments.result && comments.result.links;
  const topicId = toText(
    Array.isArray(links) &&
      links[0] &&
      Array.isArray(links[0].topics) &&
      links[0].topics[0] &&
      links[0].topics[0].topic_id
  );
  if (!topicId) return { ok: false, message: "游戏 " + appId + " 没有可用话题" };

  const content = GAME_REVIEW_CONTENT;
  const payload = await webPostForm(
    account,
    PATH_BBS_POST,
    {
      link_tag: "3",
      appid: appId,
      score: "5",
      topic_ids: topicId,
      text: JSON.stringify([{ checked: false, text: content, type: "text" }]),
      title: content,
      desc: content,
      draft: "0"
    },
    {},
    API_BASE
  );
  const linkId = toText(payload && payload.result && payload.result.link_id);
  if (toText(payload && payload.status) !== OK_STATE || !linkId) {
    return { ok: false, message: "发布评价失败：" + apiFailureMessage(payload, "无 link_id") };
  }
  const snapshot = await settleThenDelete(account, task, linkId, 7);
  const after = findTask(snapshot, taskKey(task));
  if (after && after.state === FINISH_STATE) return { ok: true, message: "评价完成 link_id=" + linkId, snapshot };
  return { ok: false, message: "评价已发布(link_id=" + linkId + ")但任务未结算", snapshot };
}

async function settleThenDelete(account, task, linkId, tries) {
  let snapshot = null;
  for (let i = 0; i < tries; i += 1) {
    await sleep(2000);
    snapshot = await fetchSnapshot(account);
    const after = findTask(snapshot, taskKey(task));
    if (after && after.state === FINISH_STATE) break;
  }
  const deletion = await appPostForm(account, PATH_BBS_DELETE, {}, { link_id: linkId }, API_BASE);
  if (toText(deletion && deletion.status) !== OK_STATE) {
    console.log("[警告] 删帖失败 link_id=" + linkId + " msg=" + apiFailureMessage(deletion, "未知"));
  }
  return snapshot;
}

async function executePublishTask(account, task) {
  const topicId = extractTopicId(task.maxjia);
  if (!topicId) return { ok: false, message: "发布任务缺少 topic_id" };
  const title = "前面忘了中间忘了后面也忘了";
  const content = "孩子很爱用，很好吃，会复购";
  const payload = await appPostForm(
    account,
    PATH_BBS_POST,
    {},
    {
      draft: "0",
      topic_ids: topicId,
      link_tag: "27",
      text: JSON.stringify([{ checked: false, text: content, type: "text" }]),
      title,
      desc: content
    },
    API_BASE
  );
  requireOk(payload, "发布内容");
  const linkId = toText(payload.result && payload.result.link_id);
  if (!linkId) return { ok: false, message: "发帖成功但未返回 link_id" };
  const snapshot = await settleThenDelete(account, task, linkId, 3);
  const after = findTask(snapshot, taskKey(task));
  if (after && after.state === FINISH_STATE) return { ok: true, message: "发布完成 link_id=" + linkId, snapshot };
  return { ok: false, message: "已发布(link_id=" + linkId + ")但任务未结算", snapshot };
}

async function executeTask(account, task, options) {
  try {
    if (task.taskId === "1") return await executeSharePost(account, task);
    if (task.taskId === "19") return await executeShareGameDetail(account, task);
    if (task.taskId === "31") return await executeShareGameComment(account, task);
    if (task.taskId === "33" && options.publishTask) {
      return await executePublishTask(account, task);
    }
    if (task.taskId === "24" && options.reviewTask) {
      return await executeGameReviewTask(account, task);
    }
    return {
      ok: false,
      unsupported: true,
      message:
        task.taskId === "33"
          ? "自动发帖任务已关闭"
          : task.taskId === "24"
            ? "游戏评价任务已关闭"
            : "暂不支持 task_id=" + (task.taskId || "未知")
    };
  } catch (error) {
    return { ok: false, message: String(error.message || error) };
  }
}

function intOrNull(value) {
  const text = toText(value).trim();
  if (!/^-?\d+$/.test(text)) return null;
  const n = Number(text);
  return n >= 0 ? n : null;
}

function experienceDelta(before, after) {
  const bExp = intOrNull(before.exp), aExp = intOrNull(after.exp);
  const bLevel = intOrNull(before.level), aLevel = intOrNull(after.level);
  const bMax = intOrNull(before.maxExp);
  if (bExp == null || aExp == null || bLevel == null || aLevel == null) return null;
  let delta = aExp - bExp;
  if (aLevel === bLevel + 1 && bMax != null && bExp <= bMax) delta += bMax;
  else if (aLevel !== bLevel) return null;
  return delta >= 0 ? delta : null;
}

async function verifySignReward(account, before, signResult) {
  const state = (signResult && signResult.state) || {};
  const expectedExp = intOrNull(state.exp);
  const expectedCoin = intOrNull(state.coin);
  let snapshot = await fetchSnapshot(account);
  if (expectedExp == null && expectedCoin == null) {
    return { snapshot, credited: null, expectedExp, expectedCoin,
      expDelta: experienceDelta(before, snapshot),
      coinDelta: (intOrNull(snapshot.coin) || 0) - (intOrNull(before.coin) || 0) };
  }
  const deadline = Date.now() + 60000;
  for (;;) {
    const expDelta = experienceDelta(before, snapshot);
    const coinDelta = (intOrNull(snapshot.coin) || 0) - (intOrNull(before.coin) || 0);
    const expOk = expectedExp == null || expDelta == null || expDelta >= expectedExp;
    const coinOk = expectedCoin == null || coinDelta >= expectedCoin;
    if (expOk && coinOk) return { snapshot, credited: true, expectedExp, expectedCoin, expDelta, coinDelta };
    if (Date.now() >= deadline) return { snapshot, credited: false, expectedExp, expectedCoin, expDelta, coinDelta };
    await sleep(3000);
    snapshot = await fetchSnapshot(account);
  }
}

function parseAward(awardText) {
  const text = toText(awardText);
  const coin = text.match(/([+-]?\d+)\s*H币/);
  const exp = text.match(/([+-]?\d+)\s*经验/);
  return { coin: coin ? Number(coin[1]) : 0, exp: exp ? Number(exp[1]) : 0 };
}

async function runAccount(account, index, options, lines) {
  options = Object.assign({ deadline: Date.now() + RUN_BUDGET_MS }, options || {});
  account.webCookie = buildWebCookie(account.cookie, account.heyboxId);
  let snapshot = await fetchSnapshot(account);
  const beforeSign = snapshot;
  const nickname = toText(snapshot.nickname);
  const coinBefore = Number(snapshot.coin) || 0;
  lines.push(
    "",
    "账号 " +
      (index + 1) +
      "（" +
      maskId(account.heyboxId) +
      "）" +
      (snapshot.nickname ? " " + snapshot.nickname : "")
  );

  let signOk = false;
  let signResult = null;
  try {
    signResult = await executeSign(account, options);
    signOk = signResult.ok;
  } catch (error) {
    signResult = { ok: false, message: String(error.message || error) };
  }

  let rewardCheck = null;
  if (signOk && signResult && !signResult.already) {
    rewardCheck = await verifySignReward(account, beforeSign, signResult);
    snapshot = rewardCheck.snapshot;
  } else {
    snapshot = await fetchSnapshot(account);
  }
  const coinAfterSign = Number(snapshot.coin) || 0;
  const signGain = coinAfterSign - coinBefore;
  let signMessage = toText(signResult && signResult.message);
  if (isLoginExpired("", signMessage)) signMessage = LOGIN_EXPIRED_HINT;
  if (!signOk) {
    const signTask = snapshot.tasks.find((task) => isSignTask(task));
    if (signTask && signTask.state === FINISH_STATE) {
      signOk = true;
      signMessage = "任务列表已确认签到完成";
    } else if (signGain > 0) {
      signOk = true;
      signMessage = "签到收益已到账（H币 +" + signGain + "）";
    }
  }
  let signRisk = false;
  const rewardPending = !!(rewardCheck && rewardCheck.credited === false);
  lines.push((signRisk ? "⚠️ " : signOk ? "✅ " : "❌ ") + "签到：" + (signMessage || "状态未确认"));
  const signLineIndex = lines.length - 1;
  if (rewardCheck) {
    const fmt = (v) => (v == null ? "无法确认" : "+" + v);
    lines.push(
      "🧾 奖励核验：经验 " + fmt(rewardCheck.expDelta) +
      "（应得 " + (rewardCheck.expectedExp == null ? "?" : "+" + rewardCheck.expectedExp) + "）" +
      "｜H币 " + fmt(rewardCheck.coinDelta) +
      "（应得 " + (rewardCheck.expectedCoin == null ? "?" : "+" + rewardCheck.expectedCoin) + "）"
    );
    if (rewardPending) {
      lines.push("⏳ 签到奖励暂未到账，全部任务完成后复核");
    } else if (rewardCheck.credited === true) {
      lines.push("✅ 奖励已到账");
    }
  }
  if (signGain !== 0) {
    lines.push("💰 H币：" + coinBefore + " → " + coinAfterSign);
  }

  let taskCoinGain = 0;
  let taskExpGain = 0;
  const relevant = snapshot.tasks.filter(
    (task) => !isSignTask(task) && isTaskEnabled(task, options)
  );

  for (let i = 0; i < relevant.length; i += 1) {
    const task = relevant[i];
    if (task.state === FINISH_STATE) {
      lines.push(
        "✅ " +
          task.title +
          "：已完成" +
          (task.awardText ? "（" + task.awardText + "）" : "")
      );
      continue;
    }
    if (task.state !== WAITING_STATE) {
      lines.push("⚠️ " + task.title + "：" + (task.stateDesc || task.state || "状态未知"));
      continue;
    }

    if (Date.now() > options.deadline) {
      lines.push("⏱ 时间预算用尽，剩余任务未执行：" + task.title);
      break;
    }
    snapshot = await fetchSnapshot(account);
    const latest = findTask(snapshot, taskKey(task));
    if (!latest) continue;
    if (latest.state === FINISH_STATE) {
      lines.push("✅ " + latest.title + "：已完成（服务器已更新状态）");
      continue;
    }
    if (latest.state !== WAITING_STATE) {
      lines.push("⚠️ " + latest.title + "：" + (latest.stateDesc || latest.state || "状态未知"));
      continue;
    }
    const result = await executeTask(account, latest, options);
    if (result.unsupported) {
      lines.push("⚠️ " + latest.title + "：" + result.message);
      continue;
    }

    snapshot = result.snapshot || (await fetchSnapshot(account));
    const after = findTask(snapshot, taskKey(latest));
    if (result.ok && after && after.state === FINISH_STATE) {
      const award = parseAward(latest.awardText);
      taskCoinGain += award.coin;
      taskExpGain += award.exp;
      lines.push(
        "✅ " +
          after.title +
          "：服务器已确认完成" +
          (latest.awardText ? "（" + latest.awardText + "）" : "")
      );
    } else {
      lines.push("❌" + latest.title + "：" + result.message);
    }
    await sleep(800);
  }

  const finalSnapshot = await fetchSnapshot(account);
  if (!signOk) {
    const finalSignTask = finalSnapshot.tasks.find((task) => isSignTask(task));
    if (finalSignTask && finalSignTask.state === FINISH_STATE) {
      signOk = true;
      lines[signLineIndex] = "✅ 签到：已确认签到（服务器在运行期间完成结算）";
    }
  }
  if (rewardPending) {
    let snap = finalSnapshot;
    const checkFinal = (sn) => {
      const expDelta = experienceDelta(beforeSign, sn);
      const coinDelta = (intOrNull(sn.coin) || 0) - (intOrNull(beforeSign.coin) || 0);
      const expNet = expDelta == null ? null : expDelta - taskExpGain;
      const coinNet = coinDelta - taskCoinGain;
      const expOk = rewardCheck.expectedExp == null || expNet == null || expNet >= rewardCheck.expectedExp;
      const coinOk = rewardCheck.expectedCoin == null || coinNet >= rewardCheck.expectedCoin;
      return { ok: expOk && coinOk, expNet, coinNet };
    };
    let finalCheck = checkFinal(snap);
    if (!finalCheck.ok) {
      await sleep(5000);
      snap = await fetchSnapshot(account);
      finalCheck = checkFinal(snap);
    }
    const fmt2 = (v) => (v == null ? "无法确认" : "+" + v);
    if (finalCheck.ok) {
      lines.push("✅ 签到奖励已到账（延迟到账，任务后复核：经验 " + fmt2(finalCheck.expNet) + "｜H币 " + fmt2(finalCheck.coinNet) + "）");
    } else {
      signRisk = true;
      lines[signLineIndex] = "⚠️ " + lines[signLineIndex].replace(/^✅ /, "");
      lines.push("⚠️ 签到状态成功但奖励复核仍未到账（经验 " + fmt2(finalCheck.expNet) + "｜H币 " + fmt2(finalCheck.coinNet) + "），疑似账号被小黑盒风控，不重复提交，请稍后手动签到或换网络复核");
    }
  }
  lines.push("💰 当前H币：" + (finalSnapshot.coin || "未知"));
  const waiting = finalSnapshot.tasks.filter(
    (task) => !isSignTask(task) && isTaskEnabled(task, options) && task.state === WAITING_STATE
  );
  if (waiting.length) {
    lines.push("❌仍待完成：" + waiting.map((task) => task.title).join("、"));
  }
  return { signOk, signRisk, tasksOk: waiting.length === 0 && !signRisk, nickname };
}

async function runAutomation() {
  const accounts = loadAccounts();
  const options = runtimeOptions();
  if (!accounts.length) {
    notify(
      SCRIPT_NAME,
      "⚠️ 尚未获取账号",
      "请打开小黑盒 App，进入“我的”页面并刷新一次。"
    );
    return;
  }

  const lines = [];
  const deadline = Date.now() + RUN_BUDGET_MS;
  const nicknames = [];
  let signOkCount = 0;
  let signRiskCount = 0;
  let taskOkCount = 0;
  let skipped = 0;
  for (let i = 0; i < accounts.length; i += 1) {
    if (Date.now() > deadline) {
      skipped = accounts.length - i;
      lines.push("", "⏱ 时间预算用尽，跳过剩余 " + skipped + " 个账号");
      break;
    }
    try {
      const result = await runAccount(
        accounts[i],
        i,
        Object.assign({}, options, { deadline }),
        lines
      );
      nicknames.push(result.nickname || "账号" + (i + 1) + "（" + maskId(accounts[i].heyboxId) + "）");
      if (result.signOk) signOkCount += 1;
      if (result.signRisk) signRiskCount += 1;
      if (result.tasksOk) taskOkCount += 1;
    } catch (error) {
      const detail = String(error.message || error);
      nicknames.push("账号" + (i + 1) + "（" + maskId(accounts[i].heyboxId) + "）");
      lines.push(
        "",
        "账号 " + (i + 1) + "（" + maskId(accounts[i].heyboxId) + "）",
        "❌ 执行失败：" + sanitize(detail)
      );
      if (isLoginExpired("", detail)) lines.push("🔑 " + LOGIN_EXPIRED_HINT);
    }
    if (i < accounts.length - 1) await sleep(1200);
  }

  const allDone = signOkCount === accounts.length && taskOkCount === accounts.length && !skipped;
  const keepHeader = accounts.length > 1;
  const body = lines
    .filter((line) => line && (keepHeader || !/^账号 \d+（/.test(line)))
    .join("\n");
  const nicknameLines = nicknames.map((name) => "用户昵称：" + name).join("\n");
  const details = nicknameLines + (body ? "\n" + body : "");
  const subtitle = signRiskCount
    ? "疑似风控，奖励未到账"
    : allDone
    ? "今天已完成签到"
    : skipped
      ? "时间预算不足"
      : taskOkCount < accounts.length
        ? "存在未完成任务"
        : "签到未确认";
  const content = details;
  if (typeof globalThis !== "undefined") globalThis.__xhhRunDetail = content;
  notify("📌 小黑盒每日签到", subtitle, content);
}

async function main() {
  if (typeof $request !== "undefined") await captureAccount();
  else await runAutomation();
}

const requestMode = typeof $request !== "undefined";
main()
  .catch((error) => {
    notify(SCRIPT_NAME, "❌ 脚本异常", sanitize(String((error && error.stack) || error)));
  })
  .then(() => {
    if (requestMode) $done({});
    else $done();
  });
