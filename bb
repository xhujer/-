#!name = BiliBili每日等级任务
#!desc = 登录/观看/分享/投币
#!icon = https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/8a/0f/7b/8a0f7b28-1dd2-3ffa-1920-bff9bbdd7bb0/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-85-220.png/512x512bb.jpg
#!tag = B站,签到
#!loon_version = 3.5.1(983)
#!date = 2026-10-27

[Argument]
qrCookie = switch,false,type=boolean,tag=扫码Cookie,desc=默认开启，抓完Cookie后可关闭
runTime = input,"0 7 * * *",type=string,tag=签到时间
ogvTask = switch,true,type=boolean,tag=观看剧集大积分

[Script]
cron ${runTime} then script("https://raw.githubusercontent.com/xhujer/-/refs/heads/main/bb.js") with tag="B站每日等级任务", timeout=120

cron "11 7 * * *" then script("https://raw.githubusercontent.com/xhujer/-/refs/heads/main/bb.js") with enable=${ogvTask}, tag="B站观看剧集大积分", timeout=15

response if ${url} ~= /^https?:\/\/app\.bilibili\.com\/x\/resource\/fingerprint/ then script("https://raw.githubusercontent.com/xhujer/-/refs/heads/main/bb.js") with enable=${qrCookie}, tag="B站Cookie(扫码)", timeout=30

[MitM]
hostname = app.bilibili.com