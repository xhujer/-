// ==UserScript==
// @name         多账号自动化助手（通行密钥版）
// @namespace    http://tampermonkey.net/
// @version      7.5.3
// @description  通行密钥多账号自动阅读：队列恢复、可靠切号、导航守护、已读隔离、任务租约、异常自恢复
// @author       Linux.do
// @match        https://linux.do/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=linux.do
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// ==/UserScript==

(function () {
    'use strict';

    // =========================================================
    // 7.5.0 优化：心跳节流、阅读循环降频检查、快速浏览时长修复、
    // 蓝点容器去重、队列去重/抽取、配置钳制、点赞按钮重查、
    // 已读 Set、恢复计数成功后重置、toast 兜底移除等（功能/默认值不变）
    //
    // 7.4.1
    // =========================================================
    //
    // 修复（逻辑审查 + linux.do 官网核查，Discourse 2026.8.0）：
    // 1. 页码哨兵 0→null；2. taskTimeout 180s→720s
    // 3. taskAbortRequested 取消标志（外层超时后中止 simulateReading）
    // 4. getCurrentUsername 改读 data-preloaded（三合一兜底）
    // 5. isPageLoaded 改可见尺寸判断（常驻空 .loading-container）
    // 6. isLiked() 适配新版文案（"删除"→"移除"）
    // 7. 真实已读判定：滚到底后等蓝点消失（消失即停、最多5秒兜底），再停
    //    约2.8秒看有没有新内容（蓝点重新出现），没有才换下一篇；蓝点5秒未
    //    消失=被盾拦→跳 challenge 过盾→换文章读
    // 8. 阅读逻辑：完整阅读(fullRead)=滚到底；快速浏览=滚约15-20秒随机
    //    未到底就结束换下一篇；两种模式统一快速滚动
    //
    // =========================================================

    const CONFIG = {
        scroll: {
            minSpeed: 10,
            maxSpeed: 15,

            minDistance: 2,
            maxDistance: 4,

            stepMultiplier: 2.5,

            fastScrollChance: 0.08,
            fastScrollMin: 80,
            fastScrollMax: 200,

            normalBottomHoldMs: 2800,
        },

        article: {
            commentLimit: 5000,
            retryLimit: 3,
        },

        watchdog: {
            taskTimeout: 720000,
            processingTimeout: 180000,

            navigationTimeout: 30000,
            readingTimeout: 660000,

            recoveryCooldown: 15000,
            maxRecoveryCount: 5,

            heartbeatInterval: 5000,
        },
    };

    const GUARD = {
        checkInterval: 5000,

        topicStuckTimeout: 60000,
        listStuckTimeout: 30000,

        pageLoadTimeout: 25000,

        recoveryCooldown: 15000,
    };

    const DEFAULT_SETTINGS = {
        accountCount: 3,
        topicsToRead: 5,
        dailyLikesLimit: 2,

        autoRead: true,
        autoLike: true,
        fullRead: false,

        betweenPostDelay: 2000,

        queueFetchPages: 3,

        randomOrder: true,
    };

    // =========================================================
    // 样式
    // =========================================================

    const styles = `
        .tm-toast-container {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .tm-toast {
            background: rgba(255,255,255,.86);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,.3);
            color: #333;
            padding: 12px 24px;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,.1);
            font-size: 14px;
            font-weight: 500;
            animation: tm-slide-in .3s ease-out forwards;
            min-width: 200px;
            text-align: center;
        }

        @keyframes tm-slide-in {
            from {
                transform: translateX(100%);
                opacity: 0;
            }

            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        .tm-toast.fade-out {
            animation: tm-slide-out .3s ease-in forwards;
        }

        @keyframes tm-slide-out {
            from {
                transform: translateX(0);
                opacity: 1;
            }

            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }

        #tm-status-indicator {
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 9999;
            background: rgba(0,0,0,.82);
            backdrop-filter: blur(10px);
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 10px 30px rgba(0,0,0,.3);
            pointer-events: none;
            animation: tm-pop-in .3s cubic-bezier(.175,.885,.32,1.275);
        }

        @keyframes tm-pop-in {
            from {
                transform: translateX(-50%) translateY(-50px);
                opacity: 0;
            }

            to {
                transform: translateX(-50%) translateY(0);
                opacity: 1;
            }
        }

        .tm-spinner {
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255,255,255,.3);
            border-top-color: white;
            border-radius: 50%;
            animation: tm-spin .8s linear infinite;
        }

        @keyframes tm-spin {
            to {
                transform: rotate(360deg);
            }
        }

        #tm-config-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.4);
            backdrop-filter: blur(4px);
            z-index: 9998;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: tm-fade-in .2s ease-out;
        }

        @keyframes tm-fade-in {
            from {
                opacity: 0;
            }

            to {
                opacity: 1;
            }
        }

        #tm-config {
            background: rgba(255,255,255,.95);
            padding: 24px;
            border-radius: 20px;
            box-shadow: 0 20px 50px rgba(0,0,0,.2);
            width: 380px;
            max-width: 90vw;
            max-height: 80vh;
            overflow-y: auto;
            font-family:
                -apple-system,
                BlinkMacSystemFont,
                "Segoe UI",
                Roboto,
                sans-serif;
        }

        #tm-config h2 {
            margin: 0 0 20px;
            font-size: 20px;
            color: #1d1d1f;
            text-align: center;
        }

        .tm-settings-section {
            background: #f5f5f7;
            padding: 12px 15px;
            border-radius: 10px;
            margin-bottom: 12px;
        }

        .tm-settings-section h3 {
            margin: 0 0 8px;
            font-size: 12px;
            color: #86868b;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: .5px;
        }

        .tm-settings-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }

        .tm-setting-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: white;
            padding: 8px 12px;
            border-radius: 8px;
            border: 1px solid #e5e5e5;
        }

        .tm-setting-item label {
            font-size: 13px;
            color: #1d1d1f;
        }

        .tm-setting-item input[type="number"] {
            width: 50px;
            padding: 4px 6px;
            border: 1px solid #d2d2d7;
            border-radius: 6px;
            font-size: 13px;
            text-align: center;
        }

        .tm-btn-container {
            display: flex;
            gap: 12px;
            margin-top: 16px;
        }

        .tm-btn {
            flex: 1;
            padding: 10px;
            border: none;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all .2s;
        }

        .tm-btn-primary {
            background: #0071e3;
            color: white;
        }

        .tm-btn-primary:hover {
            background: #0077ed;
        }

        .tm-btn-secondary {
            background: #e8e8ed;
            color: #1d1d1f;
        }

        .tm-btn-secondary:hover {
            background: #d2d2d7;
        }

        .tm-hint {
            font-size: 12px;
            color: #86868b;
            text-align: center;
            margin-top: 10px;
            line-height: 1.6;
        }
    `;

    const styleEl = document.createElement('style');
    styleEl.textContent = styles;

    if (document.head) {
        document.head.appendChild(styleEl);
    }

    const toastContainer = document.createElement('div');
    toastContainer.className = 'tm-toast-container';

    if (document.body) {
        document.body.appendChild(toastContainer);
    }

    // =========================================================
    // 菜单
    // =========================================================

    GM_registerMenuCommand('⚙️ 配置', openConfig);
    GM_registerMenuCommand('▶️ 启动 / 停止', toggleScript);
    GM_registerMenuCommand('🔄 重置账号进度', resetAccountProgress);
    GM_registerMenuCommand('🧹 清理卡死状态', clearRuntimeLocks);

    // =========================================================
    // 基础工具
    // =========================================================

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function randomDelay(min, max) {
        return sleep(randInt(min, max));
    }

    function withTimeout(promise, timeout, message = '操作超时') {
        let timer = null;

        const timeoutPromise = new Promise((_, reject) => {
            timer = setTimeout(() => {
                reject(new Error(message));
            }, timeout);
        });

        return Promise.race([
            promise.finally(() => {
                if (timer) clearTimeout(timer);
            }),
            timeoutPromise,
        ]);
    }

    function ssGet(key, def = null) {
        try {
            const value = sessionStorage.getItem(key);
            return value !== null ? JSON.parse(value) : def;
        } catch {
            return def;
        }
    }

    function ssSet(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('[状态] sessionStorage 写入失败:', error);
        }
    }

    function ssRemove(key) {
        try {
            sessionStorage.removeItem(key);
        } catch {}
    }

    function gmGet(key, def) {
        return GM_getValue(key, def);
    }

    function gmSet(key, value) {
        GM_setValue(key, value);
    }

    let _settingsCache = null;
    let _settingsCacheAt = 0;

    function clampNumber(value, min, max, fallback) {
        const n = Number(value);
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, Math.round(n)));
    }

    function getSettings() {
        const now = Date.now();
        if (_settingsCache && now - _settingsCacheAt < 5000) {
            return _settingsCache;
        }

        const raw = {
            ...DEFAULT_SETTINGS,
            ...gmGet('globalSettings', {}),
        };

        // 钳制到配置界面声明的范围，防负数/超大值导致流程异常
        raw.accountCount = clampNumber(raw.accountCount, 1, 20, DEFAULT_SETTINGS.accountCount);
        raw.topicsToRead = clampNumber(raw.topicsToRead, 1, 100, DEFAULT_SETTINGS.topicsToRead);
        raw.dailyLikesLimit = clampNumber(raw.dailyLikesLimit, 1, 50, DEFAULT_SETTINGS.dailyLikesLimit);
        raw.queueFetchPages = clampNumber(raw.queueFetchPages, 1, 20, DEFAULT_SETTINGS.queueFetchPages);
        raw.betweenPostDelay = clampNumber(raw.betweenPostDelay, 1000, 30000, DEFAULT_SETTINGS.betweenPostDelay);
        raw.autoRead = !!raw.autoRead;
        raw.autoLike = !!raw.autoLike;
        raw.fullRead = !!raw.fullRead;
        raw.randomOrder = !!raw.randomOrder;

        _settingsCache = raw;
        _settingsCacheAt = now;
        return raw;
    }

    function invalidateSettingsCache() {
        _settingsCache = null;
        _settingsCacheAt = 0;
    }

    function getCurrentAcctIdx() {
        return Number(gmGet('accountIndex', 0)) || 0;
    }

    function getToday() {
        const now = new Date();

        return (
            `${now.getFullYear()}-` +
            `${String(now.getMonth() + 1).padStart(2, '0')}-` +
            `${String(now.getDate()).padStart(2, '0')}`
        );
    }

    function isTopicPage() {
        return location.pathname.includes('/t/');
    }

    function getCurrentTopicId() {
        const match = location.pathname.match(/\/t\/[^/]+\/(\d+)/);
        return match ? match[1] : null;
    }

    function isChallengePage() {
        return location.pathname.includes('/challenge');
    }

    function isLoginPage() {
        return location.pathname.includes('/login');
    }

    function isLoggedIn() {
        return !!document.querySelector('#toggle-current-user');
    }

    function isPageLoaded() {
        const loaders =
            document.querySelectorAll(
                '.loading-container, .spinner, .discourse-loading'
            );

        // 排除常驻空 .loading-container，只认可见加载指示器
        for (const el of loaders) {
            const rect =
                el.getBoundingClientRect();

            if (
                rect.width > 0 &&
                rect.height > 0
            ) {
                return false;
            }
        }

        return true;
    }

    function isNearBottom() {
        const root =
            document.scrollingElement ||
            document.documentElement;

        return (
            root.scrollTop +
            window.innerHeight >=
            root.scrollHeight - 200
        );
    }

    function shuffleArray(items) {
        const result = [...items];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
    }

    function showMessage(message, timeout = 3000) {
        if (!document.body) return;

        if (!toastContainer.isConnected) {
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');

        toast.className = 'tm-toast';
        toast.textContent = message;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');

            toast.addEventListener(
                'animationend',
                () => toast.remove(),
                { once: true }
            );

            // animationend 可能不触发（减动效等），兜底移除防堆积
            setTimeout(() => toast.remove(), 600);
        }, timeout);
    }

    let _statusElement = null;
    let _statusText = null;

    function updateRunningStatus(text) {
        if (!document.body) return;

        let element =
            _statusElement?.isConnected
                ? _statusElement
                : document.getElementById(
                      'tm-status-indicator'
                  );

        if (!text) {
            element?.remove();
            _statusElement = null;
            _statusText = null;
            return;
        }

        if (element && _statusText === text) {
            return;
        }

        if (!element) {
            element = document.createElement('div');

            element.id =
                'tm-status-indicator';

            element.innerHTML =
                '<div class="tm-spinner"></div>' +
                '<span id="tm-status-text"></span>';

            document.body.appendChild(element);
        }

        _statusElement = element;
        _statusText = text;

        const textElement =
            element.querySelector(
                '#tm-status-text'
            );

        if (textElement) {
            textElement.textContent = text;
        }
    }

    // =========================================================
    // 运行世代 / Generation
    // =========================================================

    function getRunGeneration() {
        return Number(
            gmGet('runGeneration', 0)
        ) || 0;
    }

    function bumpRunGeneration() {
        const next =
            getRunGeneration() + 1;

        gmSet('runGeneration', next);

        return next;
    }

    function isGenerationAlive(generation) {
        return (
            gmGet('scriptEnabled', false) &&
            getRunGeneration() === generation
        );
    }

    // =========================================================
    // 运行锁
    // =========================================================

    function getRuntimeLock() {
        return ssGet('runtimeLock', null);
    }

    function setRuntimeLock(type, topicId = null) {
        const lock = {
            type,
            topicId: topicId
                ? String(topicId)
                : null,
            accountIndex:
                getCurrentAcctIdx(),
            generation:
                getRunGeneration(),
            startedAt: Date.now(),
            heartbeatAt: Date.now(),
        };

        ssSet('runtimeLock', lock);
        _lastHeartbeatAt = lock.heartbeatAt;

        return lock;
    }

    let _lastHeartbeatAt = 0;

    function heartbeatRuntimeLock() {
        const now = Date.now();

        // 阅读循环约 12ms 一轮，原实现每轮读+写 sessionStorage；
        // 锁过期阈值是 taskTimeout(720s)，5 秒心跳足够
        if (now - _lastHeartbeatAt < 5000) return;

        const lock = getRuntimeLock();

        if (!lock) return;

        _lastHeartbeatAt = now;
        lock.heartbeatAt = now;

        ssSet('runtimeLock', lock);
    }

    function clearRuntimeLock() {
        ssRemove('runtimeLock');
    }

    function isRuntimeLockStale() {
        const lock =
            getRuntimeLock();

        if (!lock) return false;

        if (
            lock.accountIndex !==
            getCurrentAcctIdx()
        ) {
            return true;
        }

        if (
            lock.generation !==
            getRunGeneration()
        ) {
            return true;
        }

        const startedAt =
            Number(lock.startedAt) || 0;

        const heartbeatAt =
            Number(lock.heartbeatAt) ||
            startedAt;

        const age =
            Date.now() -
            Math.max(
                startedAt,
                heartbeatAt
            );

        return (
            age >
            CONFIG.watchdog.taskTimeout
        );
    }

    function clearRuntimeLocks() {
        clearRuntimeLock();

        const tasks =
            ssGet('tasks', null);

        if (tasks) {
            tasks.processingTopicId = null;
            tasks.processingStart = null;
            ssSet('tasks', tasks);
        }

        isScrolling = false;
        autoFlowRunning = false;
        accountStartRunning = false;
        guardRecovering = false;

        ssSet('autoRunning', false);

        showMessage(
            '🧹 卡死状态已清理'
        );

        console.log(
            '[状态] 运行锁已清理'
        );
    }

    // =========================================================
    // 已读记录
    // =========================================================

    async function getCurrentUsername() {
        // 方式1：data-preloaded 的 currentUser
        try {
            const pre = document.getElementById(
                'data-preloaded'
            );

            if (pre && pre.textContent) {
                const parsed = JSON.parse(
                    pre.textContent
                );

                if (parsed.currentUser) {
                    const user =
                        typeof parsed.currentUser ===
                            'string'
                            ? JSON.parse(
                                  parsed.currentUser
                              )
                            : parsed.currentUser;

                    if (user?.username) {
                        return user.username;
                    }
                }
            }
        } catch {}

        // 方式2：头像 alt
        try {
            const avatar =
                document.querySelector(
                    '#toggle-current-user img.avatar, ' +
                        '#toggle-current-user .avatar'
                );

            if (avatar) {
                const name =
                    avatar.getAttribute(
                        'alt'
                    ) ||
                    avatar.getAttribute(
                        'title'
                    );

                if (name) {
                    return name;
                }
            }
        } catch {}

        // 方式3：/session/current.json 兜底
        try {
            const controller = new AbortController();
            const timer = setTimeout(
                () => controller.abort(),
                8000
            );
            let res;
            try {
                res = await fetch(
                    '/session/current.json',
                    {
                        credentials: 'include',
                        cache: 'no-store',
                        signal: controller.signal,
                    }
                );
            } finally {
                clearTimeout(timer);
            }

            if (res.ok) {
                const data =
                    await res.json();

                return (
                    data?.current_user
                        ?.username || null
                );
            }
        } catch {}

        return null;
    }

    let _readTopics = null;
    let _readTopicsSet = new Set();
    let _readTopicsKey = null;
    let _readTopicsDayKey = null;

    let _currentRunRead =
        new Set();

    async function loadReadTopics() {
        const username =
            await getCurrentUsername();

        if (!username) {
            // 清掉上一个账号的 key，避免 markTopicRead 串号写入
            _readTopics = [];
            _readTopicsSet = new Set();
            _readTopicsKey = null;
            _readTopicsDayKey = null;
            return;
        }

        _readTopicsKey =
            `readTopics_${username}`;

        _readTopicsDayKey =
            `readTopicsDay_${username}`;

        const stored = gmGet(
            _readTopicsKey,
            []
        );

        _readTopics = Array.isArray(stored)
            ? stored.map(String)
            : [];
        _readTopicsSet = new Set(_readTopics);

        clearReadTopicsIfNewDay();

        console.log(
            `[已读] 用户 ${username}：` +
            `${_readTopics.length} 篇`
        );
    }

    function isTopicRead(topicId) {
        if (!_readTopics) {
            return false;
        }

        return _readTopicsSet.has(
            String(topicId)
        );
    }

    function markTopicRead(topicId) {
        if (
            !_readTopics ||
            !_readTopicsKey
        ) {
            return;
        }

        const id =
            String(topicId);

        if (_readTopicsSet.has(id)) {
            return;
        }

        _readTopics.push(id);
        _readTopicsSet.add(id);

        if (_readTopics.length > 1000) {
            _readTopics =
                _readTopics.slice(-1000);
            _readTopicsSet = new Set(_readTopics);
        }

        gmSet(
            _readTopicsKey,
            _readTopics
        );

        const today =
            getToday();

        const saved =
            gmGet(
                'todayReadStats',
                null
            );

        const count =
            saved?.date === today
                ? saved.count + 1
                : 1;

        gmSet(
            'todayReadStats',
            {
                date: today,
                count,
            }
        );

        console.log(
            `[已读] ${id}，今日 ${count} 篇`
        );
    }

    function clearReadTopicsIfNewDay() {
        if (!_readTopicsDayKey) {
            return;
        }

        const lastDay =
            gmGet(
                _readTopicsDayKey,
                null
            );

        const today =
            getToday();

        if (lastDay !== today) {
            if (_readTopicsKey) {
                gmSet(
                    _readTopicsKey,
                    []
                );
            }

            _readTopics = [];
            _readTopicsSet = new Set();

            gmSet(
                _readTopicsDayKey,
                today
            );
        }
    }

    // =========================================================
    // RequestManager
    // =========================================================

    const RequestManager = {
        _lastAt: new Map(),
        _inFlight: new Map(),

        async run(
            key,
            fn,
            {
                minInterval = 1200,
                retries = 2,
                backoffBase = 1200,
                jitter = 250,
                timeout = 20000,
                retryable = null,
            } = {}
        ) {
            if (
                this._inFlight.has(key)
            ) {
                return this._inFlight.get(
                    key
                );
            }

            const runner =
                (async () => {
                    const wait =
                        minInterval -
                        (
                            Date.now() -
                            (
                                this._lastAt.get(
                                    key
                                ) || 0
                            )
                        ) +
                        randInt(
                            0,
                            jitter
                        );

                    if (wait > 0) {
                        await sleep(wait);
                    }

                    for (
                        let attempt = 0;
                        attempt <= retries;
                        attempt++
                    ) {
                        try {
                            this._lastAt.set(
                                key,
                                Date.now()
                            );

                            // key 含页码，长期运行会无限增长，定期清理旧记录
                            if (this._lastAt.size > 100) {
                                const cutoff = Date.now() - 60000;
                                for (const [k, v] of this._lastAt) {
                                    if (v < cutoff) this._lastAt.delete(k);
                                }
                            }

                            return await withTimeout(
                                Promise.resolve()
                                    .then(fn),
                                timeout,
                                `请求超时：${key}`
                            );
                        } catch (e) {
                            if (
                                attempt >= retries ||
                                (retryable && !retryable(e))
                            ) {
                                throw e;
                            }

                            await sleep(
                                backoffBase *
                                Math.pow(
                                    2,
                                    attempt
                                ) +
                                randInt(
                                    100,
                                    600
                                )
                            );
                        }
                    }
                })();

            this._inFlight.set(
                key,
                runner
            );

            try {
                return await runner;
            } finally {
                this._inFlight.delete(
                    key
                );
            }
        },
    };

    // =========================================================
    // 页码
    // =========================================================

    function getLastFetchedPage() {
        const v = ssGet(
            'lastFetchedPage',
            null
        );

        return (
            Number.isFinite(
                Number(v)
            ) && v !== null
                ? Number(v)
                : null
        );
    }

    function saveLastFetchedPage(page) {
        ssSet(
            'lastFetchedPage',
            page
        );
    }

    function getHistoricalMaxPage() {
        const data =
            gmGet(
                'historicalMaxPageData',
                null
            );

        return (
            data?.date === getToday()
                ? data.maxPage
                : 0
        );
    }

    function saveHistoricalMaxPage(page) {
        if (
            page >
            getHistoricalMaxPage()
        ) {
            gmSet(
                'historicalMaxPageData',
                {
                    date: getToday(),
                    maxPage: page,
                }
            );
        }
    }

    function getStartPage() {
        const last =
            getLastFetchedPage();

        if (
            last !== null &&
            last >= 0
        ) {
            return last + 1;
        }

        const historical =
            getHistoricalMaxPage();

        if (historical > 0) {
            return historical + 1;
        }

        return 0;
    }

    function resetPageProgress() {
        ssSet(
            'lastFetchedPage',
            null
        );

        gmSet(
            'historicalMaxPageData',
            null
        );
    }

    // =========================================================
    // buildQueue
    // =========================================================

    async function buildQueue(desiredCount) {
        const generation = getRunGeneration();

        if (!isGenerationAlive(generation)) {
            return [];
        }

        updateRunningStatus('📥 正在获取新帖子...');

        const settings = getSettings();
        const maxPages = Math.max(1, settings.queueFetchPages);

        let startPage = getStartPage();
        let page = startPage;
        let maxPage = startPage + maxPages - 1;

        const topicList = [];
        const seenIds = new Set();
        let totalSkipped = 0;

        async function fetchPage(endpoint, currentPage) {
            const controller = new AbortController();
            const timer = setTimeout(
                () => controller.abort(),
                19000
            );
            let res;
            try {
                res = await fetch(
                    `/${endpoint}.json?no_definitions=true&page=${currentPage}`,
                    {
                        credentials: 'include',
                        cache: 'no-store',
                        signal: controller.signal,
                    }
                );
            } finally {
                clearTimeout(timer);
            }

            if (res.status === 502) {
                throw new Error('502');
            }

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            return res.json();
        }

        function filterTopics(topics) {
            return topics.filter(topic => {
                const id = String(topic.id);

                if (seenIds.has(id)) {
                    return false;
                }

                seenIds.add(id);

                if (
                    topic.pinned ||
                    topic.closed ||
                    topic.archived ||
                    topic.visible === false ||
                    topic.posts_count >=
                        CONFIG.article.commentLimit ||
                    isTopicRead(id)
                ) {
                    totalSkipped++;
                    return false;
                }

                return true;
            });
        }

        // new / latest 共用收集循环；返回 'abort' | '502' | null
        async function collect(endpoint, label, options) {
            const { allowReset, stopOn502 } = options;
            let emptyCount = 0;
            let retryCount = 0;

            const pageInRange = () =>
                allowReset ? page <= maxPage : page < maxPages;

            while (
                topicList.length < desiredCount &&
                retryCount < CONFIG.article.retryLimit &&
                pageInRange()
            ) {
                if (!isGenerationAlive(generation)) {
                    return 'abort';
                }

                try {
                    const data = await RequestManager.run(
                        `${endpoint}-p${page}`,
                        () => fetchPage(endpoint, page),
                        {
                            minInterval: 800,
                            timeout: 20000,
                            // 502 时不做请求层重试，交给上层暂停逻辑
                            retryable: stopOn502
                                ? e =>
                                      String(e?.message || e) !==
                                      '502'
                                : null,
                        }
                    );

                    heartbeatRuntimeLock();

                    const topics =
                        data?.topic_list?.topics || [];

                    if (topics.length === 0) {
                        emptyCount++;

                        if (emptyCount >= 3) {
                            break;
                        }

                        if (
                            allowReset &&
                            startPage > 0 &&
                            topicList.length < desiredCount
                        ) {
                            page = 0;
                            startPage = 0;
                            maxPage = maxPages - 1;
                            emptyCount = 0;
                            resetPageProgress();
                            continue;
                        }

                        page++;
                        continue;
                    }

                    emptyCount = 0;
                    retryCount = 0;

                    filterTopics(topics).forEach(topic => {
                        const id = String(topic.id);
                        topicList.push({
                            id,
                            slug: topic.slug,
                            url: `/t/${topic.slug}/${id}`,
                        });
                    });

                    updateRunningStatus(
                        `📥 ${label} ${topicList.length}/${desiredCount}` +
                            (allowReset
                                ? `（跳过 ${totalSkipped}）`
                                : '')
                    );

                    page++;

                    await randomDelay(300, 600);
                } catch (e) {
                    if (
                        stopOn502 &&
                        String(e).includes('502')
                    ) {
                        showMessage(
                            '⚠️ 服务器繁忙(502)，暂停当前任务'
                        );
                        return '502';
                    }

                    retryCount++;

                    console.warn(
                        `[队列] ${endpoint}获取失败:`,
                        e
                    );

                    await randomDelay(1000, 2000);
                }
            }

            return null;
        }

        const firstResult = await collect('new', '新帖', {
            allowReset: true,
            stopOn502: true,
        });

        if (firstResult) {
            return [];
        }

        saveLastFetchedPage(page - 1);
        saveHistoricalMaxPage(page - 1);

        if (topicList.length < desiredCount) {
            showMessage(
                topicList.length === 0
                    ? '📭 无新帖，切换最新...'
                    : '📭 新帖不足，补充最新...'
            );

            page = 0;

            const secondResult = await collect(
                'latest',
                '最新',
                { allowReset: false, stopOn502: false }
            );

            if (secondResult === 'abort') {
                return [];
            }
        }

        const result = (
            settings.randomOrder && topicList.length > 1
                ? shuffleArray(topicList)
                : topicList
        ).slice(0, desiredCount);

        ssSet('topicList', result);

        console.log(`[队列] 获取 ${result.length} 篇`);

        return result;
    }

    async function getNextTopic() {
        let queue =
            ssGet(
                'topicList',
                []
            );

        let shifted = false;

        while (
            queue.length > 0
        ) {
            const topic =
                queue.shift();

            shifted = true;

            if (
                topic &&
                !isTopicRead(topic.id)
            ) {
                ssSet(
                    'topicList',
                    queue
                );

                return topic;
            }
        }

        if (shifted) {
            ssSet(
                'topicList',
                queue
            );
        }

        const settings =
            getSettings();

        const newQueue =
            await buildQueue(
                settings.topicsToRead
            );

        if (
            newQueue.length === 0
        ) {
            return null;
        }

        const topic =
            newQueue.shift();

        ssSet(
            'topicList',
            newQueue
        );

        return topic;
    }

    // =========================================================
    // 配置
    // =========================================================

    function openConfig() {
        if (
            document.getElementById(
                'tm-config-overlay'
            )
        ) {
            return;
        }

        const settings =
            getSettings();

        document.body.insertAdjacentHTML(
            'beforeend',
            `
            <div id="tm-config-overlay">
                <div id="tm-config">
                    <h2>⚙️ 运行配置</h2>

                    <div class="tm-settings-section">
                        <h3>账号设置</h3>

                        <div class="tm-settings-grid">

                            <div class="tm-setting-item">
                                <label>账号总数</label>
                                <input
                                    type="number"
                                    id="tm-account-count"
                                    value="${settings.accountCount}"
                                    min="1"
                                    max="20"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>自动阅读</label>
                                <input
                                    type="checkbox"
                                    id="tm-auto-read"
                                    ${settings.autoRead ? 'checked' : ''}
                                    style="transform:scale(1.3)"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>自动点赞</label>
                                <input
                                    type="checkbox"
                                    id="tm-auto-like"
                                    ${settings.autoLike ? 'checked' : ''}
                                    style="transform:scale(1.3)"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>完整阅读</label>
                                <input
                                    type="checkbox"
                                    id="tm-full-read"
                                    ${settings.fullRead ? 'checked' : ''}
                                    style="transform:scale(1.3)"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>随机顺序</label>
                                <input
                                    type="checkbox"
                                    id="tm-random-order"
                                    ${settings.randomOrder ? 'checked' : ''}
                                    style="transform:scale(1.3)"
                                >
                            </div>

                        </div>
                    </div>

                    <div class="tm-settings-section">
                        <h3>任务限制</h3>

                        <div class="tm-settings-grid">

                            <div class="tm-setting-item">
                                <label>每日阅读帖数</label>
                                <input
                                    type="number"
                                    id="tm-topics-count"
                                    value="${settings.topicsToRead}"
                                    min="1"
                                    max="100"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>每日点赞上限</label>
                                <input
                                    type="number"
                                    id="tm-likes-limit"
                                    value="${settings.dailyLikesLimit}"
                                    min="1"
                                    max="50"
                                >
                            </div>

                            <div class="tm-setting-item">
                                <label>队列获取页数</label>
                                <input
                                    type="number"
                                    id="tm-queue-pages"
                                    value="${settings.queueFetchPages}"
                                    min="1"
                                    max="20"
                                >
                            </div>

                        </div>
                    </div>

                    <div class="tm-settings-section">
                        <h3>速度设置</h3>

                        <div class="tm-settings-grid">

                            <div class="tm-setting-item">
                                <label>帖子间隔(秒)</label>
                                <input
                                    type="number"
                                    id="tm-post-interval"
                                    value="${settings.betweenPostDelay / 1000}"
                                    min="1"
                                    max="30"
                                >
                            </div>

                        </div>
                    </div>

                    <p class="tm-hint">
                        队列：新帖(new) → 最新(latest)<br>
                        连续阅读60分钟自动休息10分钟<br>
                        7.5.0：性能与逻辑优化（功能不变）
                    </p>

                    <div class="tm-btn-container">
                        <button
                            id="tm-save-config"
                            class="tm-btn tm-btn-primary"
                        >
                            保存
                        </button>

                        <button
                            id="tm-close-config"
                            class="tm-btn tm-btn-secondary"
                        >
                            取消
                        </button>
                    </div>
                </div>
            </div>
            `
        );

        document
            .getElementById(
                'tm-save-config'
            )
            .addEventListener(
                'click',
                saveConfig
            );

        document
            .getElementById(
                'tm-close-config'
            )
            .addEventListener(
                'click',
                () =>
                    document
                        .getElementById(
                            'tm-config-overlay'
                        )
                        ?.remove()
            );

        document
            .getElementById(
                'tm-config-overlay'
            )
            .addEventListener(
                'click',
                event => {
                    if (
                        event.target.id ===
                        'tm-config-overlay'
                    ) {
                        event.target.remove();
                    }
                }
            );
    }

    function saveConfig() {
        const postSeconds =
            parseFloat(
                document.getElementById(
                    'tm-post-interval'
                ).value
            ) || 2;

        gmSet(
            'globalSettings',
            {
                accountCount:
                    parseInt(
                        document.getElementById(
                            'tm-account-count'
                        ).value,
                        10
                    ) || 3,

                topicsToRead:
                    parseInt(
                        document.getElementById(
                            'tm-topics-count'
                        ).value,
                        10
                    ) || 5,

                dailyLikesLimit:
                    parseInt(
                        document.getElementById(
                            'tm-likes-limit'
                        ).value,
                        10
                    ) || 2,

                autoRead:
                    document.getElementById(
                        'tm-auto-read'
                    ).checked,

                autoLike:
                    document.getElementById(
                        'tm-auto-like'
                    ).checked,

                fullRead:
                    document.getElementById(
                        'tm-full-read'
                    ).checked,

                randomOrder:
                    document.getElementById(
                        'tm-random-order'
                    ).checked,

                queueFetchPages:
                    parseInt(
                        document.getElementById(
                            'tm-queue-pages'
                        ).value,
                        10
                    ) || 3,

                betweenPostDelay:
                    Math.round(
                        postSeconds * 1000
                    ),
            }
        );

        invalidateSettingsCache();

        showMessage(
            '✅ 配置已保存'
        );

        document
            .getElementById(
                'tm-config-overlay'
            )
            ?.remove();
    }

    function resetAccountProgress() {
        bumpRunGeneration();

        gmSet(
            'accountIndex',
            0
        );

        gmSet(
            'scriptEnabled',
            false
        );

        gmSet(
            'shouldRunMain',
            false
        );

        ssSet(
            'autoRunning',
            false
        );

        ssSet(
            'tasks',
            null
        );

        ssSet(
            'topicList',
            []
        );

        ssSet(
            'accountSwitch',
            null
        );

        ssSet(
            'lastFetchedPage',
            null
        );

        clearRuntimeLock();

        _currentRunRead.clear();

        isScrolling = false;
        autoFlowRunning = false;
        accountStartRunning = false;
        guardRecovering = false;

        stopNavigationGuard();

        updateRunningStatus(
            null
        );

        showMessage(
            '🔄 账号进度已重置'
        );
    }

    // =========================================================
    // 通行密钥
    // =========================================================

    function triggerPasskey() {
        const buttons =
            document.querySelectorAll(
                'button, .btn, [role="button"]'
            );

        for (
            const button of buttons
        ) {
            if (
                button.textContent
                    ?.includes(
                        '通行密钥'
                    )
            ) {
                button.click();
                return true;
            }
        }

        return false;
    }

    let passkeyTimer = null;

    function waitAndTriggerPasskey() {
        if (passkeyTimer) return;
        const settings =
            getSettings();

        const accountIndex =
            getCurrentAcctIdx();

        updateRunningStatus(
            `账号 ${accountIndex + 1}/${settings.accountCount}：请完成通行密钥验证`
        );

        showMessage(
            `🔑 账号 ${accountIndex + 1}/${settings.accountCount}，请完成通行密钥验证`,
            10000
        );

        let attempts = 0;

        passkeyTimer =
            setInterval(() => {
                attempts++;

                if (
                    !gmGet('scriptEnabled', false) ||
                    !isLoginPage() ||
                    triggerPasskey() ||
                    attempts >= 300
                ) {
                    clearInterval(passkeyTimer);
                    passkeyTimer = null;
                }
            }, 200);
    }

    // =========================================================
    // 元素等待
    // =========================================================

    function waitForElement(
        selector,
        callback,
        timeout = 8000,
        onTimeout = null
    ) {
        const start =
            Date.now();

        const existing =
            document.querySelector(selector);

        if (existing) {
            callback(existing);
            return;
        }

        const interval =
            setInterval(() => {
                const element =
                    document.querySelector(
                        selector
                    );

                if (element) {
                    clearInterval(
                        interval
                    );

                    callback(element);

                    return;
                }

                if (
                    Date.now() -
                        start >=
                    timeout
                ) {
                    clearInterval(
                        interval
                    );

                    if (onTimeout) {
                        onTimeout();
                        return;
                    }

                    showMessage(
                        '操作超时，脚本已停止'
                    );

                    gmSet(
                        'scriptEnabled',
                        false
                    );

                    ssSet(
                        'autoRunning',
                        false
                    );

                    updateRunningStatus(
                        null
                    );

                    stopNavigationGuard();
                }
            }, 100);
    }

    // =========================================================
    // 登出
    // =========================================================

    async function logout() {
        if (!document.querySelector(
            '#toggle-current-user'
        )) {
            return true;
        }

        return new Promise(resolve => {
            let finished = false;
            let overallTimer = null;

            const finish = result => {
                if (finished) return;

                finished = true;

                if (overallTimer) {
                    clearTimeout(overallTimer);
                }

                resolve(result);
            };

            waitForElement(
                '#toggle-current-user',
                button => {
                    try {
                        button.click();
                    } catch {
                        finish(false);
                        return;
                    }

                    waitForElement(
                        '.bottom-tabs .user-menu-tab',
                        tab => {
                            try {
                                tab.click();
                            } catch {
                                finish(false);
                                return;
                            }

                            const findLogout = () =>
                                document.querySelector('.logout .profile-tab-btn') ||
                                Array.from(document.querySelectorAll('button, a, [role="button"]'))
                                    .find(el => ['退出', '退出登录', '登出'].includes((el.textContent || '').trim()));
                            const waitLogoutBtn = (tries) => {
                                const logoutButton = findLogout();
                                if (!logoutButton) {
                                    if (tries > 0) setTimeout(() => waitLogoutBtn(tries - 1), 300);
                                    else finish(false);
                                    return;
                                }
                                try { logoutButton.click(); } catch { finish(false); return; }
                                // 点击后验证头像入口消失才算登出成功
                                let checks = 0;
                                const verify = setInterval(() => {
                                    checks++;
                                    if (!document.querySelector('#toggle-current-user')) {
                                        clearInterval(verify);
                                        finish(true);
                                    } else if (checks >= 25) {
                                        clearInterval(verify);
                                        finish(false);
                                    }
                                }, 200);
                            };
                            waitLogoutBtn(20);
                        },
                        6000,
                        () =>
                            finish(false)
                    );
                },
                6000,
                () =>
                    finish(false)
            );

            overallTimer = setTimeout(
                () =>
                    finish(false),
                20000
            );
        });
    }

    // =========================================================
    // SPA
    // =========================================================

    function getPageWindow() {
        try {
            if (
                typeof unsafeWindow !==
                    'undefined' &&
                unsafeWindow
            ) {
                return unsafeWindow;
            }
        } catch (_) {}

        return window;
    }

    let navigationRunning = false;

    // 话题已删除/不存在：无帖子流且出现错误页文案
    function isTopicDeletedOrMissing() {
        if (document.querySelector('.topic-post, .post-stream')) return false;
        if (document.querySelector('.not-found, .error-page, .topic-error')) return true;
        const text = document.body ? document.body.textContent : '';
        return /该话题不存在|话题已被删除|帖子已被删除|页面不存在|找不到该页面|Oops! That page doesn.t exist/.test(text);
    }

    async function waitForTopicNavigation(
        targetId,
        timeout = CONFIG.watchdog.navigationTimeout
    ) {
        const start =
            Date.now();

        const target =
            String(targetId);

        while (
            Date.now() -
                start <
            timeout
        ) {
            heartbeatRuntimeLock();

            if (
                !gmGet(
                    'scriptEnabled',
                    false
                )
            ) {
                return false;
            }

            const current =
                getCurrentTopicId();

            if (
                current === target
            ) {
                await sleep(300);

                if (
                    document.querySelector(
                        '.topic-post article, .post-stream'
                    ) || isTopicDeletedOrMissing()
                ) {
                    return true;
                }
            }

            await sleep(150);
        }

        return false;
    }

    async function softNavigateTo(
        url,
        topicId
    ) {
        if (navigationRunning) {
            return false;
        }

        navigationRunning = true;

        const generation =
            getRunGeneration();

        try {
            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return false;
            }

            const path =
                new URL(
                    url,
                    location.href
                ).pathname;

            const pageWindow =
                getPageWindow();

            setRuntimeLock(
                'navigation',
                topicId
            );

            // -------------------------------------------------
            // 1. Router
            // -------------------------------------------------

            try {
                const container =
                    pageWindow
                        .Discourse
                        ?.__container__;

                const router =
                    container
                        ?.lookup
                        ?.('router:main') ||
                    container
                        ?.lookup
                        ?.('service:router');

                if (
                    router?.transitionTo
                ) {
                    router.transitionTo(
                        path
                    );

                    if (
                        await waitForTopicNavigation(
                            topicId
                        )
                    ) {
                        return true;
                    }
                }
            } catch (e) {
                console.warn(
                    '[导航] router失败',
                    e
                );
            }

            // -------------------------------------------------
            // 2. 页面链接
            // -------------------------------------------------

            try {
                const anchor =
                    Array.from(
                        document.querySelectorAll(
                            'a[href*="/t/"]'
                        )
                    ).find(element => {
                        try {
                            const segments = new URL(
                                element.getAttribute('href'),
                                location.href
                            ).pathname.split('/');
                            return segments.includes(
                                String(topicId)
                            );
                        } catch {
                            return false;
                        }
                    });

                if (anchor) {
                    anchor.click();

                    if (
                        await waitForTopicNavigation(
                            topicId
                        )
                    ) {
                        return true;
                    }
                }
            } catch (e) {
                console.warn(
                    '[导航] anchor失败',
                    e
                );
            }

            // -------------------------------------------------
            // 3. pushState
            // -------------------------------------------------

            try {
                history.pushState(
                    {},
                    '',
                    path
                );

                window.dispatchEvent(
                    new PopStateEvent(
                        'popstate'
                    )
                );

                if (
                    await waitForTopicNavigation(
                        topicId
                    )
                ) {
                    return true;
                }
            } catch (e) {
                console.warn(
                    '[导航] pushState失败',
                    e
                );
            }

            // -------------------------------------------------
            // 最终兜底
            // -------------------------------------------------

            console.warn(
                '[导航] SPA导航失败，使用location.replace'
            );

            if (
                isGenerationAlive(
                    generation
                )
            ) {
                location.replace(
                    url
                );
            }

            return false;
        } catch (error) {
            console.error(
                '[导航] 异常:',
                error
            );

            if (
                isGenerationAlive(
                    generation
                )
            ) {
                location.replace(
                    url
                );
            }

            return false;
        } finally {
            navigationRunning = false;

            if (
                isTopicPage() &&
                getCurrentTopicId() ===
                    String(topicId)
            ) {
                clearRuntimeLock();
            }
        }
    }

    // =========================================================
    // 阅读完成检测（蓝点）
    // =========================================================

    function parseCssPixels(value) {
        const parsed =
            Number.parseFloat(value);

        return Number.isFinite(parsed)
            ? parsed
            : 0;
    }

    function isBlueTimelineColor(
        value
    ) {
        const rgb =
            String(value || '')
                .match(
                    /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i
                );

        if (!rgb) {
            return false;
        }

        const alpha =
            rgb[4] === undefined
                ? 1
                : Number(rgb[4]);

        return (
            alpha > 0.35 &&
            Number(rgb[3]) >= 120 &&
            Number(rgb[2]) >= 90 &&
            Number(rgb[1]) <= 100
        );
    }

    function isBlueDotStyle(
        style,
        rect = null
    ) {
        if (
            !style ||
            style.display ===
                'none' ||
            style.visibility ===
                'hidden'
        ) {
            return false;
        }

        if (
            Number(
                style.opacity || 1
            ) < 0.2
        ) {
            return false;
        }

        const width =
            parseCssPixels(
                style.width
            ) ||
            rect?.width ||
            0;

        const height =
            parseCssPixels(
                style.height
            ) ||
            rect?.height ||
            0;

        const radius =
            parseCssPixels(
                style.borderTopLeftRadius
            );

        if (
            width < 4 ||
            width > 18 ||
            height < 4 ||
            height > 18 ||
            Math.abs(
                width - height
            ) > 6 ||
            radius <
                Math.min(
                    width,
                    height
                ) * 0.35
        ) {
            return false;
        }

        return [
            style.backgroundColor,
            style.borderColor,
            style.color,
        ].some(
            isBlueTimelineColor
        );
    }

    function hasUnreadTimelineBlueDot() {
        const containers =
            Array.from(
                document.querySelectorAll(
                    '.topic-timeline, ' +
                    '.timeline-scrollarea, ' +
                    '.timeline-container, ' +
                    '.timeline-replies, ' +
                    '.topic-navigation'
                )
            );

        const roots = containers.filter(
            container =>
                !containers.some(
                    other =>
                        other !== container &&
                        other.contains(container)
                )
        );

        return roots.some(
            container =>
                Array.from(
                    container.querySelectorAll(
                        '*'
                    )
                ).some(
                    element => {
                        const rect =
                            element.getBoundingClientRect();

                        if (
                            rect.width <=
                                0 ||
                            rect.height <=
                                0
                        ) {
                            return false;
                        }

                        if (
                            isBlueDotStyle(
                                getComputedStyle(
                                    element
                                ),
                                rect
                            )
                        ) {
                            return true;
                        }

                        return [
                            '::before',
                            '::after',
                        ].some(
                            pseudo => {
                                const style =
                                    getComputedStyle(
                                        element,
                                        pseudo
                                    );

                                return (
                                    style?.content !==
                                        'none' &&
                                    isBlueDotStyle(
                                        style
                                    )
                                );
                            }
                        );
                    }
                )
        );
    }

    // 等待蓝点消失（蓝点消失即停，最多 timeoutMs 兜底）
    async function waitForBlueDotDisappear(
        timeoutMs = 5000
    ) {
        const start =
            Date.now();

        while (
            Date.now() - start <
            timeoutMs
        ) {
            if (!hasUnreadTimelineBlueDot()) {
                return true;
            }

            await sleep(500);
        }

        return !hasUnreadTimelineBlueDot();
    }

    // =========================================================
    // 滚动
    // =========================================================

    function getScrollPlan() {
        return {
            step:
                randInt(
                    CONFIG.scroll.minDistance,
                    CONFIG.scroll.maxDistance
                ) *
                CONFIG.scroll.stepMultiplier,

            behavior: 'smooth',

            delay:
                randInt(
                    CONFIG.scroll.minSpeed,
                    CONFIG.scroll.maxSpeed
                ),

            allowFastScroll: true,
        };
    }

    // =========================================================
    // 模拟阅读
    // =========================================================

    let isScrolling = false;
    let scrollStartTime = 0;

    async function simulateReading() {
        if (isScrolling) {
            return false;
        }

        const generation =
            getRunGeneration();

        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return false;
        }

        const settings =
            getSettings();

        const fullRead =
            settings.fullRead;

        // 快速浏览时长（约 15-20 秒随机）
        const browseTime =
            randInt(15000, 20000);

        isScrolling = true;

        scrollStartTime =
            Date.now();

        setRuntimeLock(
            'reading',
            getCurrentTopicId()
        );

        updateRunningStatus(
            '📖 阅读中...'
        );

        const absoluteMaxTime =
            fullRead
                ? CONFIG.watchdog
                      .readingTimeout
                : browseTime + 15000;

        try {
            if (fullRead) {
                window.scrollTo({
                    top: 0,
                    behavior: 'auto',
                });

                await sleep(300);
            }

            let loops = 0;
            let lastScrollTop = -1;
            let lastProgressAt = Date.now();
            let lastAliveCheckAt = 0;
            let lastBottomCheckAt = 0;
            let nearBottom = false;

            while (isScrolling) {
                heartbeatRuntimeLock();

                loops++;

                const nowMs = Date.now();

                if (
                    taskAbortRequested ||
                    (nowMs - lastAliveCheckAt >= 200 &&
                        ((lastAliveCheckAt = nowMs),
                        !isGenerationAlive(generation)))
                ) {
                    return false;
                }

                if (
                    Date.now() -
                        scrollStartTime >
                    absoluteMaxTime
                ) {
                    console.warn(
                        '[阅读] 硬超时，结束当前帖子'
                    );

                    return true;
                }

                if (
                    loops >
                    Math.ceil(absoluteMaxTime / 10) + 1000
                ) {
                    console.warn(
                        '[阅读] 循环保护触发'
                    );

                    return true;
                }

                // 帖子被删：立即结束，交给主流程跳下一篇
                if (loops % 50 === 0 && isTopicDeletedOrMissing()) {
                    return 'deleted';
                }

                // 滚动无进展看门狗：到底了还滚不动
                const curScrollTop = (document.scrollingElement || document.documentElement).scrollTop;
                if (curScrollTop > lastScrollTop + 2) {
                    lastScrollTop = curScrollTop;
                    lastProgressAt = nowMs;
                } else if (nowMs - lastProgressAt > 15000) {
                    // 蓝点还在=被盾拦，跳 challenge；没蓝点=读完换下一篇
                    return hasUnreadTimelineBlueDot() ? 'blocked' : true;
                }

                const plan =
                    getScrollPlan();

                window.scrollBy({
                    top: plan.step,
                    behavior:
                        plan.behavior,
                });

                if (nowMs - lastBottomCheckAt >= 200) {
                    lastBottomCheckAt = nowMs;
                    nearBottom = isNearBottom();
                }

                if (nearBottom) {
                    // 滚到底：等蓝点消失（蓝点消失就停，最多 5 秒兜底）
                    const blueDotCleared =
                        await waitForBlueDotDisappear(
                            5000
                        );

                    if (!blueDotCleared) {
                        return 'blocked';
                    }

                    // 蓝点消失后停约 2.8 秒
                    await sleep(
                        CONFIG.scroll
                            .normalBottomHoldMs
                    );

                    if (
                        !isGenerationAlive(
                            generation
                        )
                    ) {
                        return false;
                    }

                    // 看有没有新内容（蓝点有没有重新出现）
                    if (
                        !hasUnreadTimelineBlueDot()
                    ) {
                        // 没有新内容 → 换下一篇
                        return true;
                    }
                    // 有新内容（蓝点重新出现）→ 继续循环读
                    nearBottom = false;
                    lastBottomCheckAt = 0;
                }

                if (
                    !fullRead &&
                    Date.now() -
                        scrollStartTime >
                        browseTime
                ) {
                    return true;
                }

                await sleep(
                    plan.delay
                );

                if (taskAbortRequested) {
                    return false;
                }

                if (
                    plan.allowFastScroll &&
                    Math.random() <
                        CONFIG.scroll
                            .fastScrollChance
                ) {
                    window.scrollBy({
                        top:
                            randInt(
                                CONFIG.scroll
                                    .fastScrollMin,

                                CONFIG.scroll
                                    .fastScrollMax
                            ),

                        behavior:
                            'smooth',
                    });

                    await sleep(
                        200
                    );
                }
            }

            return true;
        } catch (error) {
            console.error(
                '[阅读] 异常:',
                error
            );

            return true;
        } finally {
            isScrolling = false;
        }
    }

    // =========================================================
    // 点赞
    // =========================================================

    // 是否已点赞（兼容新旧文案）
    function isLiked(likeBtn) {
        if (!likeBtn) {
            return false;
        }

        const title =
            likeBtn.getAttribute('title') || '';

        return (
            likeBtn.classList.contains(
                'has-like'
            ) ||
            likeBtn.getAttribute(
                'aria-pressed'
            ) === 'true' ||
            title.includes('删除') ||
            title.includes('移除')
        );
    }

    async function tryLike(
        generation
    ) {
        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return;
        }

        const tasks =
            ssGet(
                'tasks',
                null
            );

        if (
            !tasks ||
            tasks.remainingLikes <= 0
        ) {
            return;
        }

        if (
            Math.random() < 0.5
        ) {
            return;
        }

        await randomDelay(
            800,
            1500
        );

        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return;
        }

        const posts =
            shuffleArray(
                Array.from(
                    document.querySelectorAll(
                        '.topic-post'
                    )
                )
            );

        for (
            const post of posts
        ) {
            if (
                taskAbortRequested ||
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            if (tasks.remainingLikes <= 0) {
                break;
            }

            const likeBtn =
                post.querySelector(
                    '.discourse-reactions-reaction-button button.btn-toggle-reaction-like'
                );

            if (!likeBtn) {
                continue;
            }

            if (isLiked(likeBtn)) {
                continue;
            }

            likeBtn.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });

            await randomDelay(
                800,
                1200
            );

            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            const current =
                ssGet(
                    'tasks',
                    null
                );

            if (
                !current ||
                current.remainingLikes <= 0
            ) {
                break;
            }

            const freshBtn =
                post.querySelector(
                    '.discourse-reactions-reaction-button button.btn-toggle-reaction-like'
                );

            if (!freshBtn || isLiked(freshBtn)) {
                continue;
            }

            freshBtn.click();

            await randomDelay(
                800,
                1200
            );

            const btn2 =
                post.querySelector(
                    '.discourse-reactions-reaction-button button.btn-toggle-reaction-like'
                );

            const success =
                btn2 && isLiked(btn2);

            if (success) {
                current.remainingLikes--;

                ensureStats(current);

                current.stats.likesGiven++;

                ssSet(
                    'tasks',
                    current
                );

                updateRunningStatus(
                    `👍 点赞成功！剩余 ${current.remainingLikes} 次`
                );

                showMessage(
                    `👍 今日剩余 ${current.remainingLikes} 次`
                );
            }

            await randomDelay(
                1000,
                1500
            );

            break;
        }
    }

    // =========================================================
    // 主流程
    // =========================================================

    let autoFlowRunning =
        false;

    function ensureStats(tasks) {
        if (!tasks.stats) {
            tasks.stats = {
                topicsRead: 0,
                likesGiven: 0,
                startTime: Date.now(),
            };
        }
        return tasks.stats;
    }

    // 任务级取消标志：外层超时后及时中止 simulateReading
    let taskAbortRequested =
        false;

    async function runAutoLikeFlow() {
        if (
            !gmGet(
                'scriptEnabled',
                false
            ) ||
            !isTopicPage()
        ) {
            return;
        }

        const generation =
            getRunGeneration();

        const tasks =
            ssGet(
                'tasks',
                null
            );

        if (!tasks) {
            return;
        }

        if (
            tasks.accountIndex !==
            getCurrentAcctIdx()
        ) {
            console.warn(
                '[主流程] 账号已变化，终止旧任务'
            );

            return;
        }

        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return;
        }

        const curId =
            getCurrentTopicId();

        if (!curId) {
            return;
        }

        if (tasks.remainingTopics <= 0) {
            await handleAccountDone(tasks);
            return;
        }

        if (
            _currentRunRead.has(
                curId
            )
        ) {
            return;
        }

        // -----------------------------------------------------
        // 过盾后：跳过被盾拦截的话题，读下一篇
        // -----------------------------------------------------
        const blockedId =
            ssGet('blockedTopicId', null);

        if (
            blockedId &&
            String(blockedId) ===
                String(curId)
        ) {
            ssSet('blockedTopicId', null);

            showMessage(
                '🛡️ 过盾成功，跳过此帖读下一篇'
            );

            const next =
                await getNextTopic();

            if (!next) {
                await handleAccountDone(
                    tasks
                );

                return;
            }

            tasks.currentTopic =
                next;

            tasks.processingTopicId =
                null;

            tasks.processingStart =
                null;

            ssSet('tasks', tasks);

            await softNavigateTo(
                next.url,
                next.id
            );

            return;
        }

        // -----------------------------------------------------
        // 帖子已删除/不存在：标记跳过，直接下一篇
        // -----------------------------------------------------
        if (isTopicDeletedOrMissing()) {
            showMessage('🗑️ 帖子已删除，跳过读下一篇');
            markTopicRead(curId);
            _currentRunRead.add(curId);
            const next = await getNextTopic();
            if (!next) { await handleAccountDone(tasks); return; }
            tasks.currentTopic = next;
            tasks.processingTopicId = null;
            tasks.processingStart = null;
            ssSet('tasks', tasks);
            await softNavigateTo(next.url, next.id);
            return;
        }

        // -----------------------------------------------------
        // 清理旧 processing 锁
        // -----------------------------------------------------

        if (
            tasks.processingTopicId &&
            (
                Date.now() -
                    (
                        tasks.processingStart ||
                        0
                    ) >
                CONFIG.watchdog
                    .processingTimeout
            )
        ) {
            console.warn(
                '[主流程] 检测到过期processing锁，自动清除'
            );

            tasks.processingTopicId =
                null;

            tasks.processingStart =
                null;

            ssSet(
                'tasks',
                tasks
            );
        }

        if (
            tasks.processingTopicId ===
                curId &&
            tasks.processingStart &&
            Date.now() -
                tasks.processingStart <
                CONFIG.watchdog
                    .processingTimeout
        ) {
            return;
        }

        tasks.processingTopicId =
            curId;

        tasks.processingStart =
            Date.now();

        tasks.currentTopic = {
            id: String(curId),
            url: location.pathname,
        };

        ssSet(
            'tasks',
            tasks
        );

        setRuntimeLock(
            'topic',
            curId
        );

        taskAbortRequested =
            false;

        try {
            const taskResult =
                await withTimeout(
                    (async () => {
                        await randomDelay(
                            600,
                            1800
                        );

                        heartbeatRuntimeLock();

                        if (
                            tasks.autoLike
                        ) {
                            await tryLike(
                                generation
                            );
                        }

                        heartbeatRuntimeLock();

                        if (
                            tasks.autoRead
                        ) {
                            const readResult =
                                await simulateReading();

                            if (readResult === false) {
                                return 'aborted';
                            }

                            if (
                                readResult ===
                                'blocked'
                            ) {
                                return 'blocked';
                            }
                            if (readResult === 'deleted') {
                                return 'deleted';
                            }
                        }

                        heartbeatRuntimeLock();
                    })(),
                    CONFIG.watchdog
                        .taskTimeout,
                    '帖子任务硬超时'
                );

            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            if (taskResult === 'aborted') {
                const curA = ssGet('tasks', null);
                if (curA) {
                    curA.processingTopicId = null;
                    curA.processingStart = null;
                    ssSet('tasks', curA);
                }
                clearRuntimeLock();
                return;
            }

            // -------------------------------------------------
            // 阅读中帖子被删：标记跳过，下一篇（不占名额）
            // -------------------------------------------------
            if (taskResult === 'deleted') {
                showMessage('🗑️ 帖子已删除，跳过读下一篇');
                markTopicRead(curId);
                _currentRunRead.add(curId);
                const cur2 = ssGet('tasks', null);
                if (cur2) {
                    cur2.processingTopicId = null;
                    cur2.processingStart = null;
                    cur2.currentTopic = null;
                    ssSet('tasks', cur2);
                }
                clearRuntimeLock();
                isScrolling = false;
                const next2 = await getNextTopic();
                if (!next2) { await handleAccountDone(tasks); return; }
                const latest2 = ssGet('tasks', null);
                if (!latest2) return;
                latest2.currentTopic = next2;
                ssSet('tasks', latest2);
                await softNavigateTo(next2.url, next2.id);
                return;
            }

            // -------------------------------------------------
            // 蓝点未消失（被 Cloudflare 盾拦截）：跳转 challenge 过盾
            // -------------------------------------------------
            if (taskResult === 'blocked') {
                showMessage(
                    '🛡️ 蓝点未消失，跳转过盾...',
                    8000
                );

                // 记录被盾拦截的话题，过盾后跳过它读下一篇
                ssSet(
                    'blockedTopicId',
                    curId
                );

                // 放弃当前帖子（不标记已读），释放锁
                const cur =
                    ssGet('tasks', null);

                if (cur) {
                    cur.processingTopicId =
                        null;

                    cur.processingStart =
                        null;

                    cur.currentTopic =
                        null;

                    ssSet('tasks', cur);
                }

                clearRuntimeLock();

                isScrolling = false;

                location.href =
                    'https://linux.do/challenge';

                return;
            }

            const current =
                ssGet(
                    'tasks',
                    null
                );

            if (!current) {
                return;
            }

            // -------------------------------------------------
            // 任务完成
            // -------------------------------------------------

            current.remainingTopics--;

            current.currentTopic =
                null;

            current.processingTopicId =
                null;

            current.processingStart =
                null;

            ensureStats(current);

            if (
                current.autoRead
            ) {
                current.stats
                    .topicsRead++;
            }

            ssSet(
                'tasks',
                current
            );

            _currentRunRead.add(
                curId
            );

            markTopicRead(
                curId
            );

            recoveryCount = 0;

            clearRuntimeLock();

            const settings =
                getSettings();

            const total =
                settings.topicsToRead;

            const done =
                total -
                current.remainingTopics;

            const elapsed =
                Math.round(
                    (
                        Date.now() -
                        current.stats
                            .startTime
                    ) / 60000
                );

            updateRunningStatus(
                `账号 ${getCurrentAcctIdx() + 1} | ${done}/${total} 篇 | 赞 ${current.stats.likesGiven} 次 | ${elapsed} 分钟`
            );

            if (
                current.remainingTopics <=
                0
            ) {
                await handleAccountDone(
                    current
                );

                return;
            }

            // 连续阅读 60 分钟休息 10 分钟（配置页承诺，原实现缺失）
            const lastRestAt = current.stats.lastRestAt || current.stats.startTime;
            if (Date.now() - lastRestAt >= 3600000) {
                updateRunningStatus('☕ 休息 10 分钟...');
                showMessage('☕ 连续阅读 60 分钟，休息 10 分钟', 8000);
                setRuntimeLock('rest', null);
                const restEnd = Date.now() + 600000;
                while (Date.now() < restEnd) {
                    if (!isGenerationAlive(generation)) { clearRuntimeLock(); return; }
                    heartbeatRuntimeLock();
                    await sleep(5000);
                }
                clearRuntimeLock();
                const afterRest = ssGet('tasks', null);
                if (!afterRest || afterRest.accountIndex !== getCurrentAcctIdx()) return;
                ensureStats(afterRest);
                afterRest.stats.lastRestAt = Date.now();
                ssSet('tasks', afterRest);
            }

            const delay =
                Math.round(
                    settings.betweenPostDelay *
                    (
                        0.7 +
                        Math.random() *
                            0.6
                    )
                );

            await sleep(
                delay
            );

            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            const next =
                await getNextTopic();

            if (!next) {
                await handleAccountDone(
                    current
                );

                return;
            }

            const latest =
                ssGet(
                    'tasks',
                    null
                );

            if (
                !latest ||
                latest.accountIndex !==
                    getCurrentAcctIdx()
            ) {
                return;
            }

            latest.currentTopic =
                next;

            latest.processingTopicId =
                null;

            latest.processingStart =
                null;

            ssSet(
                'tasks',
                latest
            );

            await softNavigateTo(
                next.url,
                next.id
            );
        } catch (error) {
            console.error(
                '[主流程] 异常:',
                error
            );

            taskAbortRequested =
                true;

            isScrolling = false;

            const current =
                ssGet(
                    'tasks',
                    null
                );

            if (current) {
                current.processingTopicId =
                    null;

                current.processingStart =
                    null;

                ssSet(
                    'tasks',
                    current
                );
            }

            clearRuntimeLock();

            if (
                isGenerationAlive(
                    generation
                )
            ) {
                showMessage(
                    '⚠️ 当前帖子异常，准备恢复...'
                );

                setTimeout(
                    () => {
                        if (
                            isGenerationAlive(
                                generation
                            )
                        ) {
                            recoverFromStuck();
                        }
                    },
                    1500
                );
            }
        }
    }

    let autoFlowToken = 0;

    async function startAutoLikeFlow() {
        if (
            autoFlowRunning
        ) {
            return;
        }

        if (
            !gmGet(
                'scriptEnabled',
                false
            )
        ) {
            return;
        }

        if (!isTopicPage()) {
            return;
        }

        autoFlowRunning = true;
        const flowToken = ++autoFlowToken;

        try {
            await runAutoLikeFlow();
        } catch (e) {
            console.error(
                '[主流程入口]',
                e
            );
        } finally {
            if (flowToken === autoFlowToken) {
                autoFlowRunning = false;
            }
        }
    }

    // =========================================================
    // 账号完成
    // =========================================================

    let accountSwitchRunning =
        false;

    async function handleAccountDone(
        tasks
    ) {
        if (
            accountSwitchRunning
        ) {
            return;
        }

        accountSwitchRunning =
            true;

        const generation =
            getRunGeneration();

        try {
            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            const acctIdx =
                getCurrentAcctIdx();

            const settings =
                getSettings();

            const isLastAccount =
                acctIdx + 1 >=
                settings.accountCount;

            const done =
                settings.topicsToRead -
                tasks.remainingTopics;

            const elapsed =
                tasks.stats
                    ? Math.round(
                          (
                              Date.now() -
                              tasks.stats
                                  .startTime
                          ) / 60000
                      )
                    : 0;

            stopNavigationGuard();

            isScrolling = false;

            clearRuntimeLock();

            _currentRunRead.clear();

            ssSet(
                'tasks',
                null
            );

            ssSet(
                'topicList',
                []
            );

            ssSet(
                'autoRunning',
                false
            );

            resetPageProgress();

            // -------------------------------------------------
            // 最后账号
            // -------------------------------------------------

            if (isLastAccount) {
                bumpRunGeneration();

                gmSet(
                    'accountIndex',
                    0
                );

                gmSet(
                    'shouldRunMain',
                    false
                );

                gmSet(
                    'scriptEnabled',
                    false
                );

                ssSet(
                    'autoRunning',
                    false
                );

                clearRuntimeLock();

                updateRunningStatus(
                    null
                );

                showMessage(
                    `🎉 所有账号任务已完成！最后账号读 ${done} 篇，赞 ${tasks.stats?.likesGiven || 0} 次，耗时 ${elapsed} 分钟`,
                    8000
                );

                return;
            }

            showMessage(
                `✅ 账号 ${acctIdx + 1} 完成！读 ${done} 篇，赞 ${tasks.stats?.likesGiven || 0} 次，耗时 ${elapsed} 分钟`,
                6000
            );

            updateRunningStatus(
                '任务完成，正在退出...'
            );

            const nextAccountIndex =
                acctIdx + 1;

            // -------------------------------------------------
            // 先增加 generation，让旧账号 await 后的代码失效
            // -------------------------------------------------

            bumpRunGeneration();

            await sleep(
                1200
            );

            // 先登出并验证成功，再切账号序号；否则会拿旧账号跑新账号任务
            let loggedOut = await logout();
            if (!loggedOut && isLoggedIn()) {
                await sleep(800);
                loggedOut = await logout();
            }

            if (!gmGet('scriptEnabled', false)) {
                return;
            }

            if (!loggedOut && isLoggedIn()) {
                gmSet('shouldRunMain', false);
                gmSet('scriptEnabled', false);
                updateRunningStatus(null);
                showMessage('❌ 退出登录失败，脚本已停止，请手动退出后重新启动', 10000);
                return;
            }

            gmSet(
                'accountIndex',
                nextAccountIndex
            );

            ssSet(
                'accountSwitch',
                {
                    from: acctIdx,
                    to:
                        nextAccountIndex,
                    startedAt:
                        Date.now(),
                }
            );

            await sleep(
                800
            );

            location.replace(
                'https://linux.do/login'
            );
        } finally {
            accountSwitchRunning =
                false;
        }
    }

    // =========================================================
    // 导航守护
    // =========================================================

    let guardInterval =
        null;

    let pageLoadTime =
        Date.now();

    let lastPageUrl =
        location.href;

    let guardRecovering =
        false;

    let guardTickRunning =
        false;

    let guardRecoverTime =
        0;

    let recoveryCount =
        0;

    function startNavigationGuard() {
        stopNavigationGuard();

        pageLoadTime =
            Date.now();

        lastPageUrl =
            location.href;

        recoveryCount = 0;

        guardInterval =
            setInterval(
                async () => {
                    if (guardTickRunning) return;
                    guardTickRunning = true;
                    try {
                    if (
                        !gmGet(
                            'scriptEnabled',
                            false
                        )
                    ) {
                        stopNavigationGuard();
                        return;
                    }

                    // 登录/challenge 页不守护，避免把用户从过盾/通行密钥页带走
                    if (isLoginPage() || isChallengePage()) {
                        pageLoadTime = Date.now();
                        lastPageUrl = location.href;
                        return;
                    }

                    // -------------------------------------------------
                    // 运行锁检查
                    // -------------------------------------------------

                    if (
                        isRuntimeLockStale()
                    ) {
                        console.warn(
                            '[守护] 发现过期运行锁，清理'
                        );

                        clearRuntimeLock();

                        const tasks =
                            ssGet(
                                'tasks',
                                null
                            );

                        if (tasks) {
                            tasks.processingTopicId =
                                null;

                            tasks.processingStart =
                                null;

                            ssSet(
                                'tasks',
                                tasks
                            );
                        }

                        isScrolling =
                            false;
                    }

                    // -------------------------------------------------
                    // 恢复锁
                    // -------------------------------------------------

                    if (
                        guardRecovering
                    ) {
                        if (
                            Date.now() -
                                guardRecoverTime >
                            30000
                        ) {
                            console.warn(
                                '[守护] 恢复锁超时，释放'
                            );

                            guardRecovering =
                                false;

                            isScrolling =
                                false;
                        } else {
                            return;
                        }
                    }

                    const now =
                        Date.now();

                    const currentUrl =
                        location.href;

                    // -------------------------------------------------
                    // URL变化
                    // -------------------------------------------------

                    if (
                        currentUrl !==
                        lastPageUrl
                    ) {
                        pageLoadTime =
                            now;

                        lastPageUrl =
                            currentUrl;

                        if (
                            isTopicPage() &&
                            !isScrolling
                        ) {
                            const tasks =
                                ssGet(
                                    'tasks',
                                    null
                                );

                            if (
                                tasks &&
                                tasks.accountIndex ===
                                    getCurrentAcctIdx()
                            ) {
                                startAutoLikeFlow();
                            }
                        }

                        return;
                    }

                    const timeOnPage =
                        now -
                        pageLoadTime;

                    // -------------------------------------------------
                    // 页面加载超时
                    // -------------------------------------------------

                    if (
                        isTopicPage() &&
                        timeOnPage >
                            GUARD.pageLoadTimeout &&
                        !isPageLoaded()
                    ) {
                        console.warn(
                            '[守护] 页面加载超时'
                        );

                        await recoverFromStuck();

                        return;
                    }

                    // -------------------------------------------------
                    // 帖子卡死
                    // -------------------------------------------------

                    if (
                        isTopicPage() &&
                        timeOnPage >
                            GUARD.topicStuckTimeout &&
                        !isScrolling &&
                        !autoFlowRunning
                    ) {
                        await recoverFromStuck();

                        return;
                    }

                    // -------------------------------------------------
                    // 列表卡死
                    // -------------------------------------------------

                    if (
                        !isTopicPage() &&
                        timeOnPage >
                            GUARD.listStuckTimeout
                    ) {
                        await recoverFromStuck();

                        return;
                    }

                    // -------------------------------------------------
                    // 主流程锁死检测
                    // -------------------------------------------------

                    const tasks =
                        ssGet(
                            'tasks',
                            null
                        );

                    if (
                        tasks &&
                        tasks.processingTopicId &&
                        tasks.processingStart &&
                        !autoFlowRunning
                    ) {
                        const processingAge =
                            Date.now() -
                            tasks.processingStart;

                        if (
                            processingAge >
                            CONFIG.watchdog
                                .processingTimeout
                        ) {
                            console.warn(
                                '[守护] processing锁超过限制，恢复'
                            );

                            tasks.processingTopicId =
                                null;

                            tasks.processingStart =
                                null;

                            ssSet(
                                'tasks',
                                tasks
                            );

                            clearRuntimeLock();

                            isScrolling =
                                false;

                            await recoverFromStuck();
                        }
                    }
                    } finally {
                        guardTickRunning = false;
                    }
                },
                GUARD.checkInterval
            );

        console.log(
            '🛡️ 导航守护已启动'
        );
    }

    function stopNavigationGuard() {
        if (
            guardInterval
        ) {
            clearInterval(
                guardInterval
            );

            guardInterval =
                null;
        }
    }

    // =========================================================
    // 恢复
    // =========================================================

    async function recoverFromStuck() {
        if (
            guardRecovering
        ) {
            return;
        }

        if (
            !gmGet(
                'scriptEnabled',
                false
            )
        ) {
            return;
        }

        if (isLoginPage() || isChallengePage()) {
            return;
        }

        const now =
            Date.now();

        if (
            now -
                guardRecoverTime <
            GUARD.recoveryCooldown
        ) {
            return;
        }

        if (
            recoveryCount >=
            CONFIG.watchdog
                .maxRecoveryCount
        ) {
            console.warn(
                '[守护] 连续恢复次数过多，停止脚本'
            );

            gmSet(
                'scriptEnabled',
                false
            );

            gmSet(
                'shouldRunMain',
                false
            );

            ssSet(
                'autoRunning',
                false
            );

            clearRuntimeLock();

            updateRunningStatus(
                null
            );

            showMessage(
                '❌ 连续恢复失败，脚本已停止',
                6000
            );

            return;
        }

        guardRecovering =
            true;

        guardRecoverTime =
            now;

        recoveryCount++;

        isScrolling =
            false;

        const generation =
            getRunGeneration();

        try {
            clearRuntimeLock();

            const tasks =
                ssGet(
                    'tasks',
                    null
                );

            if (!tasks) {
                guardRecovering =
                    false;

                return;
            }

            if (
                tasks.accountIndex !==
                getCurrentAcctIdx()
            ) {
                console.warn(
                    '[守护] 账号已变化，取消恢复'
                );

                return;
            }

            await sleep(
                1000
            );

            if (
                !isGenerationAlive(
                    generation
                )
            ) {
                return;
            }

            // -------------------------------------------------
            // 帖子页
            // -------------------------------------------------

            if (
                isTopicPage()
            ) {
                console.log(
                    '[守护] 帖子页恢复'
                );

                tasks.processingTopicId =
                    null;

                tasks.processingStart =
                    null;

                ssSet(
                    'tasks',
                    tasks
                );

                const currentId =
                    getCurrentTopicId();

                if (
                    tasks.currentTopic &&
                    String(
                        tasks.currentTopic.id
                    ) !==
                        String(currentId)
                ) {
                    await softNavigateTo(
                        tasks.currentTopic.url,
                        tasks.currentTopic.id
                    );

                    return;
                }

                startAutoLikeFlow();

                return;
            }

            // -------------------------------------------------
            // 列表页
            // -------------------------------------------------

            console.log(
                '[守护] 列表页恢复'
            );

            const queue =
                ssGet(
                    'topicList',
                    []
                );

            let next =
                tasks.currentTopic ||
                queue[0];

            if (!next) {
                const fresh =
                    await buildQueue(
                        getSettings()
                            .topicsToRead
                    );

                if (
                    fresh.length === 0
                ) {
                    await handleAccountDone(
                        tasks
                    );

                    return;
                }

                next =
                    fresh[0];

                ssSet(
                    'topicList',
                    fresh.slice(1)
                );
            } else if (
                !tasks.currentTopic
            ) {
                queue.shift();

                ssSet(
                    'topicList',
                    queue
                );
            }

            const latest =
                ssGet(
                    'tasks',
                    null
                );

            if (
                !latest ||
                latest.accountIndex !==
                    getCurrentAcctIdx()
            ) {
                return;
            }

            latest.currentTopic =
                next;

            latest.processingTopicId =
                null;

            latest.processingStart =
                null;

            ssSet(
                'tasks',
                latest
            );

            await softNavigateTo(
                next.url,
                next.id
            );
        } catch (error) {
            console.error(
                '[守护] 恢复异常:',
                error
            );
        } finally {
            pageLoadTime =
                Date.now();

            lastPageUrl =
                location.href;

            guardRecovering =
                false;
        }
    }

    // =========================================================
    // 账号启动
    // =========================================================

    let accountStartRunning =
        false;

    let accountStartToken = 0;

    async function startAccountTask() {
        if (
            accountStartRunning
        ) {
            return;
        }

        accountStartRunning =
            true;
        const startToken = ++accountStartToken;

        try {
            await startAccountTaskInternal();
        } catch (error) {
            console.error(
                '[账号] 初始化异常:',
                error
            );

            showMessage(
                '⚠️ 账号初始化异常，准备恢复'
            );

            const retryGeneration = getRunGeneration();
            setTimeout(
                () => {
                    if (isGenerationAlive(retryGeneration)) {
                        startAccountTask();
                    }
                },
                3000
            );
        } finally {
            if (startToken === accountStartToken) {
                accountStartRunning = false;
            }
        }
    }

    async function startAccountTaskInternal() {
        const generation =
            getRunGeneration();

        const acctIdx =
            getCurrentAcctIdx();

        const settings =
            getSettings();

        if (
            acctIdx >=
            settings.accountCount
        ) {
            gmSet(
                'shouldRunMain',
                false
            );

            gmSet(
                'scriptEnabled',
                false
            );

            ssSet(
                'autoRunning',
                false
            );

            stopNavigationGuard();

            clearRuntimeLock();

            updateRunningStatus(
                null
            );

            showMessage(
                '🎉 所有账号任务已完成！'
            );

            return;
        }

        await loadReadTopics();

        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return;
        }

        const accountSwitch =
            ssGet(
                'accountSwitch',
                null
            );

        if (
            accountSwitch?.to ===
            acctIdx
        ) {
            ssSet(
                'accountSwitch',
                null
            );
        }

        // -----------------------------------------------------
        // 恢复任务
        // -----------------------------------------------------

        const savedTasks =
            ssGet(
                'tasks',
                null
            );

        const savedQueue =
            ssGet(
                'topicList',
                []
            );

        if (
            savedTasks?.accountIndex ===
                acctIdx &&
            savedTasks.remainingTopics <= 0
        ) {
            await handleAccountDone(savedTasks);
            return;
        }

        if (
            savedTasks?.accountIndex ===
                acctIdx
        ) {
            console.log(
                '[恢复] 恢复任务'
            );

            // 清理死锁
            if (
                savedTasks.processingStart &&
                Date.now() -
                    savedTasks.processingStart >
                CONFIG.watchdog
                    .processingTimeout
            ) {
                savedTasks.processingTopicId =
                    null;

                savedTasks.processingStart =
                    null;
            }

            ssSet(
                'tasks',
                savedTasks
            );

            startNavigationGuard();

            if (
                isTopicPage()
            ) {
                const currentTopicId =
                    getCurrentTopicId();

                const targetTopicId =
                    savedTasks
                        .currentTopic
                        ?.id;

                if (
                    targetTopicId &&
                    currentTopicId !==
                        String(
                            targetTopicId
                        )
                ) {
                    await softNavigateTo(
                        savedTasks
                            .currentTopic
                            .url,

                        savedTasks
                            .currentTopic
                            .id
                    );

                    return;
                }

                savedTasks.processingTopicId =
                    null;

                savedTasks.processingStart =
                    null;

                ssSet(
                    'tasks',
                    savedTasks
                );

                startAutoLikeFlow();

                return;
            }

            if (
                savedTasks.currentTopic
            ) {
                await softNavigateTo(
                    savedTasks
                        .currentTopic
                        .url,

                    savedTasks
                        .currentTopic
                        .id
                );

                return;
            }

            const next =
                await getNextTopic();

            if (next) {
                savedTasks.currentTopic =
                    next;

                ssSet(
                    'tasks',
                    savedTasks
                );

                await softNavigateTo(
                    next.url,
                    next.id
                );
            } else {
                await handleAccountDone(savedTasks);
            }

            return;
        }

        // -----------------------------------------------------
        // 新任务
        // -----------------------------------------------------

        updateRunningStatus(
            `🔄 账号 ${acctIdx + 1}/${settings.accountCount} 准备中...`
        );

        const queue =
            await buildQueue(
                settings.topicsToRead
            );

        if (
            !isGenerationAlive(
                generation
            )
        ) {
            return;
        }

        if (
            queue.length === 0
        ) {
            showMessage(
                `⚠️ 账号 ${acctIdx + 1} 无可用帖子，准备切换账号`
            );

            await handleAccountDone({
                remainingTopics:
                    settings.topicsToRead,

                stats: {
                    likesGiven: 0,
                    topicsRead: 0,
                    startTime:
                        Date.now(),
                },
            });

            return;
        }

        ssSet(
            'topicList',
            queue.slice(1)
        );

        ssSet(
            'autoRunning',
            true
        );

        ssSet(
            'tasks',
            {
                accountIndex:
                    acctIdx,

                remainingTopics:
                    settings.topicsToRead,

                remainingLikes:
                    settings.dailyLikesLimit,

                autoRead:
                    settings.autoRead,

                autoLike:
                    settings.autoLike,

                currentTopic:
                    queue[0],

                processingTopicId:
                    null,

                processingStart:
                    null,

                stats: {
                    topicsRead: 0,
                    likesGiven: 0,
                    startTime:
                        Date.now(),
                },
            }
        );

        clearRuntimeLock();

        startNavigationGuard();

        await softNavigateTo(
            queue[0].url,
            queue[0].id
        );
    }

    // =========================================================
    // SPA Hook
    // =========================================================

    (function hookSPA() {
        const pageWindow = getPageWindow();
        if (pageWindow.__tmSpaHooked) return;
        pageWindow.__tmSpaHooked = true;
        const pageHistory = pageWindow.history;
        const originalPush =
            pageHistory.pushState.bind(
                pageHistory
            );

        const originalReplace =
            pageHistory.replaceState.bind(
                pageHistory
            );

        pageHistory.pushState =
            function (...args) {
                originalPush(
                    ...args
                );

                scheduleRouteChange();
            };

        pageHistory.replaceState =
            function (...args) {
                originalReplace(
                    ...args
                );

                scheduleRouteChange();
            };

        window.addEventListener(
            'popstate',
            () =>
                scheduleRouteChange()
        );
    })();

    let routeChangeTimer = null;

    function scheduleRouteChange() {
        if (routeChangeTimer) {
            clearTimeout(routeChangeTimer);
        }
        routeChangeTimer = setTimeout(
            onRouteChange,
            50
        );
    }

    function onRouteChange() {
        if (
            !gmGet(
                'scriptEnabled',
                false
            )
        ) {
            return;
        }

        const tasks =
            ssGet(
                'tasks',
                null
            );

        if (!tasks) {
            return;
        }

        if (
            tasks.accountIndex !==
            getCurrentAcctIdx()
        ) {
            return;
        }

        if (
            isTopicPage()
        ) {
            startAutoLikeFlow();
        }
    }

    // ---------------------------------------------------------
    // URL保险检测
    // ---------------------------------------------------------

    let lastUrl =
        location.href;

    setInterval(() => {
        if (
            location.href !==
            lastUrl
        ) {
            lastUrl =
                location.href;

            scheduleRouteChange();
        }
    }, 1000);

    // =========================================================
    // 全局 Watchdog
    // =========================================================

    setInterval(() => {
        if (
            !gmGet(
                'scriptEnabled',
                false
            )
        ) {
            return;
        }

        const tasks =
            ssGet(
                'tasks',
                null
            );

        if (!tasks) {
            return;
        }

        if (
            tasks.accountIndex !==
            getCurrentAcctIdx()
        ) {
            return;
        }

        // processing锁过期（主流程运行中不算过期，完整阅读可达11分钟）
        if (
            !autoFlowRunning &&
            tasks.processingStart &&
            Date.now() -
                tasks.processingStart >
            CONFIG.watchdog
                .processingTimeout
        ) {
            console.warn(
                '[Watchdog] 清理过期 processing'
            );

            tasks.processingTopicId =
                null;

            tasks.processingStart =
                null;

            ssSet(
                'tasks',
                tasks
            );

            clearRuntimeLock();

            isScrolling =
                false;

            if (
                isTopicPage()
            ) {
                startAutoLikeFlow();
            } else {
                recoverFromStuck();
            }

            return;
        }

        // runtime lock过期
        if (
            isRuntimeLockStale()
        ) {
            console.warn(
                '[Watchdog] runtime lock过期'
            );

            clearRuntimeLock();

            isScrolling =
                false;

            tasks.processingTopicId =
                null;

            tasks.processingStart =
                null;

            ssSet(
                'tasks',
                tasks
            );

            recoverFromStuck();
        }
    }, CONFIG.watchdog.heartbeatInterval);

    // =========================================================
    // 启动 / 停止
    // =========================================================

    function toggleScript() {
        const enabled =
            !gmGet(
                'scriptEnabled',
                false
            );

        if (enabled) {
            bumpRunGeneration();

            gmSet(
                'scriptEnabled',
                true
            );

            gmSet(
                'shouldRunMain',
                true
            );

            showMessage(
                '脚本已启动 🚀'
            );

            const index =
                getCurrentAcctIdx();

            const total =
                getSettings()
                    .accountCount;

            if (
                index >= total
            ) {
                gmSet(
                    'accountIndex',
                    0
                );

                ssSet(
                    'tasks',
                    null
                );

                ssSet(
                    'topicList',
                    []
                );

                showMessage(
                    '🔄 已重置，从第一个账号开始'
                );
            }

            if (
                isLoggedIn()
            ) {
                startAccountTask();
            } else {
                location.href =
                    'https://linux.do/login';
            }
        } else {
            bumpRunGeneration();

            gmSet(
                'scriptEnabled',
                false
            );

            gmSet(
                'shouldRunMain',
                false
            );

            isScrolling =
                false;

            autoFlowToken++;
            autoFlowRunning =
                false;

            accountStartToken++;
            accountStartRunning =
                false;

            guardRecovering =
                false;

            ssSet(
                'autoRunning',
                false
            );

            clearRuntimeLock();

            stopNavigationGuard();

            updateRunningStatus(
                null
            );

            showMessage(
                '脚本已停止 ⏹'
            );
        }
    }

    // =========================================================
    // 页面加载入口
    // =========================================================

    async function pageEntry() {
            if (
                !gmGet(
                    'shouldRunMain',
                    false
                ) ||
                !gmGet(
                    'scriptEnabled',
                    false
                )
            ) {
                return;
            }

            const settings =
                getSettings();

            const acctIdx =
                getCurrentAcctIdx();

            const total =
                settings.accountCount;

            if (
                acctIdx >= total
            ) {
                gmSet(
                    'shouldRunMain',
                    false
                );

                gmSet(
                    'scriptEnabled',
                    false
                );

                gmSet(
                    'accountIndex',
                    0
                );

                ssSet(
                    'tasks',
                    null
                );

                ssSet(
                    'topicList',
                    []
                );

                clearRuntimeLock();

                updateRunningStatus(
                    null
                );

                showMessage(
                    '🎉 所有账号任务完成！'
                );

                return;
            }

            // challenge 页等用户过盾，不抢导航
            if (isChallengePage()) {
                return;
            }

            // -------------------------------------------------
            // 登录页
            // -------------------------------------------------

            if (
                isLoginPage()
            ) {
                waitAndTriggerPasskey();
                return;
            }

            // -------------------------------------------------
            // 已有任务
            // -------------------------------------------------

            const tasks =
                ssGet(
                    'tasks',
                    null
                );

            if (
                tasks &&
                ssGet(
                    'autoRunning',
                    false
                )
            ) {
                console.log(
                    '[入口] 恢复运行'
                );

                // 页面刷新后旧 JS 上下文已不存在，直接清理 processing 锁
                if (
                    tasks.accountIndex ===
                    acctIdx
                ) {
                    tasks.processingTopicId =
                        null;

                    tasks.processingStart =
                        null;

                    ssSet(
                        'tasks',
                        tasks
                    );
                }

                clearRuntimeLock();

                setTimeout(
                    () =>
                        startAccountTask(),
                    500
                );

                return;
            }

            // -------------------------------------------------
            // 已登录但无任务
            // -------------------------------------------------

            if (
                isLoggedIn()
            ) {
                updateRunningStatus(
                    `✅ 账号 ${acctIdx + 1}/${total} 登录成功`
                );

                showMessage(
                    `✅ 账号 ${acctIdx + 1} 开始任务`
                );

                setTimeout(
                    () =>
                        startAccountTask(),
                    500
                );

                return;
            }

            location.href =
                'https://linux.do/login';
    }

    if (document.readyState === 'complete') {
        pageEntry();
    } else {
        window.addEventListener('load', pageEntry);
    }

    // =========================================================
    // 页面初始化
    // =========================================================

    setTimeout(() => {
        if (
            gmGet(
                'scriptEnabled',
                false
            ) &&
            gmGet(
                'shouldRunMain',
                false
            )
        ) {
            const tasks =
                ssGet(
                    'tasks',
                    null
                );

            if (
                tasks &&
                tasks.accountIndex ===
                    getCurrentAcctIdx()
            ) {
                if (
                    tasks.processingStart &&
                    Date.now() -
                        tasks.processingStart >
                    CONFIG.watchdog
                        .processingTimeout
                ) {
                    tasks.processingTopicId =
                        null;

                    tasks.processingStart =
                        null;

                    ssSet(
                        'tasks',
                        tasks
                    );
                }

                clearRuntimeLock();
            }
        }
    }, 1500);

})();