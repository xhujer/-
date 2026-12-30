// ==UserScript==
// @name         LINUX.DO 阅航员
// @namespace    http://tampermonkey.net/
// @version      11.0.25
// @description  LINUX.DO 自动巡航阅读：多账号通行密钥切换、自动点赞、置顶折叠、蓝点检测
// @author       Linux.do
// @match        https://linux.do/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=linux.do
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @run-at       document-start
// @license      MIT
// ==/UserScript==
(function () {
    'use strict';
    const STORAGE_KEY = 'linux-do-collapse-pinned-topics';
    const TOGGLE_ROW_CLASS = 'linux-do-pinned-toggle-row';
    const TOGGLE_BUTTON_CLASS = 'linux-do-pinned-toggle-button';
    const CHAT_BUTTON_SELECTOR = 'li.chat-header-icon';
    const CHAT_LINK_SELECTOR = 'a[href="/chat"]';
    const TOPIC_TITLE_SELECTOR = '#topic-title, .fancy-title, h1[data-topic-id]';
    const LANGUAGE_SWITCHER_SELECTOR = 'li.header-dropdown-toggle.language-switcher';
    const STARTUP_ARTIFACT_SELECTOR = [
        'div.welcome-banner',
        'div.custom-search-banner-wrap',
        'div.global-notice',
    ].join(', ');
    const criticalStyle = document.createElement('style');
    criticalStyle.textContent = `
        ${STARTUP_ARTIFACT_SELECTOR} {
            display: none !important;
        }

        ${LANGUAGE_SWITCHER_SELECTOR} {
            display: none !important;
        }

        html:not(.ld-pinned-expanded) tbody.topic-list-body tr.pinned {
            display: none !important;
        }

        html.ld-pinned-expanded tbody.topic-list-body tr.pinned {
            display: table-row !important;
        }
    `;
    (document.head || document.documentElement).appendChild(criticalStyle);
    const FULL_STYLE_CSS = `
        :root {
            --ios-panel-width: 44px;
            --ios-panel-radius: 24px;
            --ios-btn-width: 36px;
            --ios-btn-height: 36px;
            --ios-blur: blur(14px) saturate(160%);
            --ios-border: 1px solid rgba(255,255,255,.45);
        }
        tbody.topic-list-body tr.pinned {
            background-color: var(--secondary,#fff) !important;
        }

        tr.${TOGGLE_ROW_CLASS} td {
            padding: 12px;
            border-bottom: 1px solid var(--primary-low,#e9ecef);
            background: var(--secondary,#fff);
        }

        .${TOGGLE_BUTTON_CLASS} {
            padding: 0;
            border: 0;
            background: transparent;
            color: var(--tertiary,#0ea5e9);
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
        }

        .${TOGGLE_BUTTON_CLASS}:hover {
            text-decoration: underline;
        }

        #linuxdo-helper-switch {
            opacity: 1 !important;
            transform: translateZ(0);
        }

        #ld-nav-panel {
            position: fixed;
            right: 20px;
            bottom: 140px;
            z-index: 99999;
            width: var(--ios-panel-width);
            padding: 8px 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            border: var(--ios-border);
            border-radius: var(--ios-panel-radius);
            background: linear-gradient(150deg, rgba(255,255,255,.55), rgba(255,255,255,.30));
            -webkit-backdrop-filter: var(--ios-blur);
            backdrop-filter: var(--ios-blur);
            box-shadow: 0 12px 36px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.8), inset 0 -1px 0 rgba(255,255,255,.25);
        }

        #ld-nav-panel.ld-nav-hidden {
            display: none !important;
        }

        .ld-nav-btn {
            width: var(--ios-btn-width) !important;
            height: var(--ios-btn-height) !important;
            border: none !important;
            border-radius: 50% !important;
            background: transparent !important;
            cursor: pointer !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important;
            margin: 0 !important;
            color: rgba(0,0,0,.7);
            transition: background .1s ease, color .1s ease;
        }

        .ld-nav-btn:hover {
            color: #000;
            background: rgba(0,0,0,.06);
        }

        .ld-nav-btn:active {
            background: rgba(0,0,0,.12);
        }

        .dark-mode #ld-nav-panel {
            background: linear-gradient(150deg, rgba(72,72,80,.50), rgba(32,32,38,.38));
            border: 1px solid rgba(255,255,255,.22);
            box-shadow: 0 12px 36px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
        }

        .dark-mode .ld-nav-btn {
            color: rgba(255,255,255,.8);
        }

        .dark-mode .ld-nav-btn:hover {
            color: #fff;
            background: rgba(255,255,255,.12);
        }

        .dark-mode .ld-nav-btn:active {
            background: rgba(255,255,255,.18);
        }

        html.ld-scroll-locked {
            overflow: hidden !important;
        }

        #ld-eye-protection-mask {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            z-index: 999999;
            opacity: 0;
            pointer-events: none;
            transform: translate3d(0,0,0);
            background: radial-gradient(circle at center, rgba(255,255,255,.35) 0%, rgba(232,241,255,.65) 100%);
            -webkit-backdrop-filter: blur(0px) saturate(100%);
            backdrop-filter: blur(0px) saturate(100%);
            will-change: opacity, backdrop-filter, -webkit-backdrop-filter;
            transition: opacity .2s ease, backdrop-filter .2s ease, -webkit-backdrop-filter .2s ease;
        }

        .dark-mode #ld-eye-protection-mask {
            background: radial-gradient(circle at center, rgba(14,14,17,.6) 0%, rgba(24,25,33,.8) 100%);
        }

        #ld-eye-protection-mask.mask-entering {
            opacity: 1;
            pointer-events: auto;
            -webkit-backdrop-filter: blur(55px) saturate(240%);
            backdrop-filter: blur(55px) saturate(240%);
        }

        #ld-eye-protection-mask.mask-leaving {
            opacity: 0;
            pointer-events: none;
            -webkit-backdrop-filter: blur(0px) saturate(100%);
            backdrop-filter: blur(0px) saturate(100%);
            transition: opacity .22s ease, backdrop-filter .22s ease, -webkit-backdrop-filter .22s ease;
        }

        html.ld-scroll-locked .d-header,
        html.ld-scroll-locked .d-header * {
            transition: none !important;
            animation: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }

        #tm-status-indicator {
            position: fixed !important;
            top: calc(env(safe-area-inset-top, 0px) + 20px) !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            z-index: 10000 !important;
            display: flex !important;
            align-items: center !important;
            gap: 12px !important;
            padding: 10px 20px !important;
            border-radius: 20px !important;
            background: linear-gradient(135deg, rgba(255,255,255,.72), rgba(255,255,255,.38)) !important;
            -webkit-backdrop-filter: blur(14px) saturate(160%) !important;
            backdrop-filter: blur(14px) saturate(160%) !important;
            border: 1px solid rgba(255,255,255,.62) !important;
            color: rgba(20,20,20,.86) !important;
            box-shadow: 0 10px 30px rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.75), inset 0 -1px 0 rgba(255,255,255,.22) !important;
            font-size: 14px !important;
            font-weight: 600 !important;
            line-height: 1.35 !important;
            pointer-events: none !important;
            overflow: hidden !important;
            isolation: isolate !important;
            animation: tm-pop-in .3s cubic-bezier(.175,.885,.32,1.275) !important;
        }

        #tm-status-indicator::before {
            content: "" !important;
            position: absolute !important;
            inset: 0 !important;
            border-radius: inherit !important;
            pointer-events: none !important;
            background: radial-gradient(circle at 18% 12%, rgba(255,255,255,.85), transparent 34%), linear-gradient(120deg, rgba(255,255,255,.42), transparent 45%) !important;
            opacity: .9 !important;
        }

        #tm-status-indicator::after {
            content: "" !important;
            position: absolute !important;
            left: 12px !important;
            right: 12px !important;
            top: 1px !important;
            height: 1px !important;
            border-radius: 999px !important;
            background: rgba(255,255,255,.9) !important;
            opacity: .9 !important;
        }

        #tm-status-indicator > * {
            position: relative !important;
            z-index: 1 !important;
        }

        @keyframes tm-pop-in {
            from { transform: translateX(-50%) translateY(-50px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }

        .tm-spinner {
            width: 16px !important;
            height: 16px !important;
            border: 2px solid rgba(20,20,20,.18) !important;
            border-top-color: rgba(20,20,20,.72) !important;
            border-radius: 50% !important;
            animation: tm-spin .8s linear infinite !important;
            flex: 0 0 auto !important;
        }

        .dark-mode #tm-status-indicator {
            background: linear-gradient(135deg, rgba(60,60,67,.68), rgba(28,28,30,.46)) !important;
            border: 1px solid rgba(255,255,255,.22) !important;
            color: rgba(255,255,255,.92) !important;
            box-shadow: 0 10px 30px rgba(0,0,0,.36), inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1px 0 rgba(255,255,255,.08) !important;
        }

        .dark-mode .tm-spinner {
            border: 2px solid rgba(255,255,255,.24) !important;
            border-top-color: rgba(255,255,255,.92) !important;
        }

        @keyframes tm-spin { to { transform: rotate(360deg); } }

        #tm-config-overlay {
            position: fixed;
            inset: 0;
            background: rgba(20,20,28,.20);
            -webkit-backdrop-filter: blur(10px) saturate(160%);
            backdrop-filter: blur(10px) saturate(160%);
            z-index: 99998;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: tm-fade-in .25s ease-out;
        }

        @keyframes tm-fade-in { from { opacity: 0; } to { opacity: 1; } }

        #tm-config {
            --lg-text: #1d1d1f;
            --lg-sub: rgba(60,60,67,.72);
            --lg-panel: rgba(250,250,252,.66);
            --lg-panel-strong: rgba(255,255,255,.82);
            --lg-rim: linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.18) 32%, rgba(255,255,255,.08) 58%, rgba(255,255,255,.55));
            --lg-section: #ffffff;
            --lg-section-border: rgba(17,17,20,.075);
            --lg-item: rgba(17,17,20,.05);
            --lg-item-border: rgba(17,17,20,.075);
            --lg-field: rgba(17,17,20,.06);
            --lg-field-border: rgba(17,17,20,.075);
            --lg-highlight: rgba(255,255,255,.9);
            --lg-btn-secondary: rgba(17,17,20,.05);
            --lg-glow: radial-gradient(340px 260px at 8% -4%, rgba(120,170,255,.13), transparent 70%), radial-gradient(320px 250px at 96% 2%, rgba(255,170,210,.10), transparent 70%), radial-gradient(360px 280px at 50% 108%, rgba(150,230,200,.08), transparent 70%);
            position: relative;
            box-sizing: border-box;
            background-image: var(--lg-glow), linear-gradient(var(--lg-panel), var(--lg-panel));
            -webkit-backdrop-filter: blur(18px) saturate(180%) brightness(1.03);
            backdrop-filter: blur(18px) saturate(180%) brightness(1.03);
            border: 1px solid transparent;
            padding: 22px 22px 14px;
            border-radius: 38px;
            box-shadow: 0 10px 34px rgba(20,20,28,.13), 0 2px 8px rgba(20,20,28,.07), inset 0 1px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(255,255,255,.35), inset 1px 0 0 rgba(255,255,255,.45), inset -1px 0 0 rgba(255,255,255,.45);
            width: 430px;
            max-width: 92vw;
            height: min(620px, 86vh);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            color: var(--lg-text);
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
            animation: tm-glass-in .35s cubic-bezier(.22,1.2,.36,1);
        }

        #tm-config::before {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: inherit;
            padding: 1px;
            background: var(--lg-rim);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask-composite: exclude;
            pointer-events: none;
        }

        @keyframes tm-glass-in {
            from { opacity: 0; transform: translateY(18px) scale(.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .dark-mode #tm-config {
            --lg-text: #fff;
            --lg-sub: rgba(235,235,245,.68);
            --lg-panel: rgba(26,26,30,.62);
            --lg-panel-strong: rgba(38,38,44,.78);
            --lg-rim: linear-gradient(145deg, rgba(255,255,255,.42), rgba(255,255,255,.10) 32%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.28));
            --lg-section: #1c1c20;
            --lg-section-border: rgba(255,255,255,.10);
            --lg-item: rgba(255,255,255,.10);
            --lg-item-border: rgba(255,255,255,.10);
            --lg-field: rgba(255,255,255,.12);
            --lg-field-border: rgba(255,255,255,.10);
            --lg-highlight: rgba(255,255,255,.20);
            --lg-btn-secondary: rgba(255,255,255,.10);
            --lg-glow: radial-gradient(340px 260px at 8% -4%, rgba(120,170,255,.10), transparent 70%), radial-gradient(320px 250px at 96% 2%, rgba(255,170,210,.08), transparent 70%), radial-gradient(360px 280px at 50% 108%, rgba(150,230,200,.06), transparent 70%);
            -webkit-backdrop-filter: blur(18px) saturate(150%) brightness(1.12);
            backdrop-filter: blur(18px) saturate(150%) brightness(1.12);
            box-shadow: 0 14px 40px rgba(0,0,0,.52), inset 0 1px 0 rgba(255,255,255,.20), inset 0 -1px 0 rgba(255,255,255,.08), inset 1px 0 0 rgba(255,255,255,.10), inset -1px 0 0 rgba(255,255,255,.10);
        }


        #tm-config h2 {
            margin: 0 0 12px;
            font-size: 20px;
            font-weight: 700;
            letter-spacing: .2px;
            color: var(--lg-text);
            text-align: center;
        }

        .tm-settings-section {
            background: var(--lg-section);
            border: 1px solid var(--lg-section-border);
            padding: 8px 16px 10px;
            border-radius: 26px;
            margin-bottom: 12px;
            box-shadow: 0 1px 2px rgba(20,20,28,.04), 0 8px 24px -16px rgba(20,20,28,.16);
        }

        .tm-settings-section h3 {
            margin: 8px 0 2px;
            font-size: 12px;
            color: var(--lg-sub);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: .6px;
        }

        .tm-settings-grid {
            display: flex;
            flex-direction: column;
        }

        .tm-setting-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8.5px 2px;
            min-height: 28px;
            border-bottom: 1px solid var(--lg-section-border);
            gap: 12px;
        }

        .tm-setting-item:last-child {
            border-bottom: 0;
        }

        .tm-setting-item:has(input:disabled),
        .tm-setting-item:has(textarea:disabled) {
            opacity: .45;
        }

        .tm-setting-item label {
            font-size: 14px;
            font-weight: 500;
            color: var(--lg-text);
            white-space: nowrap;
        }

        .tm-setting-item input[type="number"] {
            width: 64px;
            padding: 6px 8px;
            background: var(--lg-field) !important;
            border: 1px solid var(--lg-field-border) !important;
            box-shadow: inset 0 1px 3px rgba(0,0,0,.06), inset 0 1px 0 var(--lg-highlight);
            border-radius: 999px;
            font-size: 14px;
            color: var(--lg-text);
            text-align: center;
            outline: none;
            transition: border-color .2s, box-shadow .2s;
        }

        .tm-setting-item input[type="number"]:focus,
        .tm-setting-wide textarea:focus {
            border-color: rgba(0,122,255,.65);
            box-shadow: 0 0 0 3px rgba(0,122,255,.22), inset 0 1px 3px rgba(0,0,0,.06);
        }

        .tm-setting-item input[type="checkbox"] {
            -webkit-appearance: none;
            appearance: none;
            transform: none !important;
            flex: 0 0 auto;
            position: relative;
            width: 48px;
            height: 28px;
            margin: 0;
            border: none;
            border-radius: 999px;
            background: rgba(120,120,128,.32);
            box-shadow: inset 0 1px 3px rgba(0,0,0,.14), inset 0 0 0 1px rgba(255,255,255,.35);
            cursor: pointer;
            outline: none;
            transition: background .25s ease;
        }

        .tm-setting-item input[type="checkbox"]::after {
            content: "";
            position: absolute;
            top: 2px;
            left: 2px;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: linear-gradient(180deg, #fff, #f2f2f7);
            box-shadow: 0 3px 8px rgba(0,0,0,.25), 0 1px 2px rgba(0,0,0,.18), inset 0 1px 0 #fff;
            transition: transform .32s cubic-bezier(.34,1.56,.64,1);
        }

        .tm-setting-item input[type="checkbox"]:checked {
            background: #3291FF;
            box-shadow: inset 0 1px 3px rgba(0,0,0,.12), inset 0 0 0 1px rgba(255,255,255,.3);
        }

        .tm-setting-item input[type="checkbox"]:checked::after {
            transform: translateX(20px);
        }

        .tm-setting-item input[type="checkbox"]:disabled {
            opacity: .35;
            cursor: default;
        }

        .tm-setting-item input[type="checkbox"]:focus-visible {
            outline: 2px solid rgba(0,122,255,.65);
            outline-offset: 2px;
        }

        .tm-setting-wide {
            flex-direction: column;
            align-items: stretch;
        }

        .tm-setting-wide textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 8px 10px;
            background: var(--lg-field) !important;
            border: 1px solid var(--lg-field-border) !important;
            box-shadow: inset 0 1px 3px rgba(0,0,0,.06), inset 0 1px 0 var(--lg-highlight);
            border-radius: 16px;
            font-size: 14px;
            line-height: 1.5;
            color: var(--lg-text);
            outline: none;
            resize: vertical;
            transition: border-color .2s, box-shadow .2s;
        }

        .tm-setting-wide textarea::placeholder {
            color: var(--lg-sub);
        }



        .tm-pager-tabs {
            --pager-index: 0;
            --pager-stretch: 1;
            --pager-lift: 0;
            position: absolute;
            left: 50%;
            bottom: 76px;
            transform: translateX(-50%);
            z-index: 3;
            display: flex;
            width: min(334px, 86%);
            height: 56px;
            padding: 4px;
            box-sizing: border-box;
            background: linear-gradient(135deg, rgba(255,255,255,.42) 0%, rgba(255,255,255,.20) 50%, rgba(160,150,255,.22) 100%), rgba(250,250,252,.34);
            -webkit-backdrop-filter: blur(8px) saturate(180%) brightness(1.05);
            backdrop-filter: blur(8px) saturate(180%) brightness(1.05);
            border: 1px solid rgba(255,255,255,.32);
            border-radius: 999px;
            box-shadow: inset 0 1.5px 0 rgba(255,255,255,.70), inset 0 -1px 0 rgba(255,255,255,.12), inset 1px 0 0 rgba(255,255,255,.22), inset -1px 0 0 rgba(255,255,255,.12), 0 8px 24px rgba(0,0,0,.18);
            touch-action: manipulation;
            user-select: none;
            -webkit-user-select: none;
            -webkit-tap-highlight-color: transparent;
            cursor: pointer;
        }

        .dark-mode .tm-pager-tabs {
            background: rgba(18,18,20,.34);
            -webkit-backdrop-filter: blur(8px) saturate(150%) brightness(.92);
            backdrop-filter: blur(8px) saturate(150%) brightness(.92);
            border-color: rgba(255,255,255,.12);
            box-shadow: inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1px 0 rgba(0,0,0,.35), inset 1px 0 0 rgba(255,255,255,.05), inset -1px 0 0 rgba(255,255,255,.03), 0 8px 24px rgba(0,0,0,.35);
        }

        .tm-pager-tabs::before {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: inherit;
            padding: 1px;
            background: linear-gradient(145deg, rgba(255,255,255,.95), rgba(255,255,255,.25) 32%, rgba(255,255,255,.10) 58%, rgba(255,255,255,.60));
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask-composite: exclude;
            pointer-events: none;
        }

        .tm-pager-tabs::after {
            content: "";
            position: absolute;
            left: 12%;
            right: 12%;
            top: 1px;
            height: 2px;
            border-radius: 2px;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,.90), transparent);
            opacity: .85;
            pointer-events: none;
            z-index: 4;
        }

        .dark-mode .tm-pager-tabs::before {
            background: linear-gradient(145deg, rgba(255,255,255,.42), rgba(255,255,255,.10) 32%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.28));
        }

        .tm-pager-thumb {
            position: absolute;
            top: 4px;
            left: calc(4px + (100% - 8px) / 3 * .075);
            z-index: 1;
            width: calc((100% - 8px) / 3 * .85);
            height: calc(100% - 8px);
            border-radius: 999px;
            background: linear-gradient(135deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,.22) 50%, rgba(160,150,255,.28) 100%);
            border: 1px solid rgba(255,255,255,.55);
            box-shadow: inset 0 1.5px 0 rgba(255,255,255,.85), inset 0 -1px 0 rgba(255,255,255,.20), inset 1px 0 0 rgba(255,255,255,.30), inset -1px 0 0 rgba(255,255,255,.18), 0 4px 16px rgba(0,0,0,.14);
            transform: translate3d(calc(var(--pager-index) * 117.647%), 0, 0) scaleX(calc(var(--pager-stretch) * (1 + var(--pager-lift) * .10))) scaleY(calc(1 + var(--pager-lift) * .52));
            will-change: transform;
            transform-origin: center;
            transition: background .28s ease, box-shadow .28s ease, border-color .28s ease;
            pointer-events: none;
        }

        .dark-mode .tm-pager-thumb {
            background: rgba(255,255,255,.07);
            border-color: rgba(255,255,255,.12);
            -webkit-backdrop-filter: blur(8px) saturate(150%) brightness(.94);
            backdrop-filter: blur(8px) saturate(150%) brightness(.94);
            box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -1px 0 rgba(0,0,0,.30), inset 0 0 0 .5px rgba(255,255,255,.10), 0 2px 8px rgba(0,0,0,.25);
        }

        .tm-pager-thumb::before,
        .tm-pager-thumb::after {
            content: "";
            position: absolute;
            top: 8%;
            bottom: 8%;
            width: 12px;
            border-radius: 999px;
            opacity: 0;
            filter: blur(1px);
            transition: opacity .25s ease;
            pointer-events: none;
        }

        .tm-pager-thumb::before {
            left: 1px;
            background: linear-gradient(90deg, rgba(0,190,255,.55), transparent);
        }

        .tm-pager-thumb::after {
            right: 1px;
            background: linear-gradient(270deg, rgba(255,60,140,.45), transparent);
        }

        .tm-pager-tabs.tm-pager-live .tm-pager-thumb {
            background: linear-gradient(155deg, rgba(255,255,255,.44), rgba(255,255,255,.12) 45%, rgba(255,255,255,.26));
            -webkit-backdrop-filter: blur(1.5px) saturate(190%) brightness(1.14) contrast(1.03);
            backdrop-filter: blur(1.5px) saturate(190%) brightness(1.14) contrast(1.03);
            border-color: rgba(255,255,255,.85);
            box-shadow: 0 16px 38px rgba(20,20,28,.26), 0 0 0 1px rgba(0,0,0,.10), inset 0 1.5px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(255,255,255,.65), inset 1px 0 0 rgba(255,255,255,.70), inset -1px 0 0 rgba(255,255,255,.70), inset 0 0 22px rgba(255,255,255,.35);
            transition: background .22s ease, box-shadow .22s ease, border-color .22s ease;
        }

        .dark-mode .tm-pager-tabs.tm-pager-live .tm-pager-thumb {
            background: linear-gradient(155deg, rgba(255,255,255,.30), rgba(255,255,255,.08) 45%, rgba(255,255,255,.18));
            border-color: rgba(255,255,255,.55);
            box-shadow: 0 14px 34px rgba(0,0,0,.45), inset 0 1.5px 0 rgba(255,255,255,.75), inset 0 -1px 0 rgba(255,255,255,.30), inset 1px 0 0 rgba(255,255,255,.40), inset -1px 0 0 rgba(255,255,255,.40), inset 0 0 22px rgba(255,255,255,.16);
        }

        .tm-pager-tabs.tm-pager-live .tm-pager-thumb::before,
        .tm-pager-tabs.tm-pager-live .tm-pager-thumb::after {
            opacity: 1;
        }

        .tm-pager-tabs.tm-pager-live .tm-pager-thumb {
            z-index: 3;
        }

        .tm-pager-tabs.tm-pager-live.tm-pager-refract .tm-pager-thumb {
            background: linear-gradient(155deg, rgba(255,255,255,.06), rgba(255,255,255,0) 45%, rgba(255,255,255,.03));
            box-shadow: 0 16px 38px rgba(20,20,28,.22), 0 0 0 1px rgba(0,0,0,.08), inset 0 1.5px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.55), inset 1px 0 0 rgba(255,255,255,.60), inset -1px 0 0 rgba(255,255,255,.60);
            -webkit-backdrop-filter: blur(1.5px) saturate(190%) brightness(1.14) contrast(1.03);
            backdrop-filter: url(#tm-lens-refraction) blur(.4px) saturate(160%) brightness(1.02) contrast(1.02);
        }

        .dark-mode .tm-pager-tabs.tm-pager-live.tm-pager-refract .tm-pager-thumb {
            background: linear-gradient(155deg, rgba(255,255,255,.14), rgba(255,255,255,.03) 45%, rgba(255,255,255,.08));
            backdrop-filter: url(#tm-lens-refraction) blur(.4px) saturate(150%) brightness(1.12) contrast(1.03);
        }


        .tm-pager-tab {
            position: relative;
            z-index: 2;
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            border: 0;
            background: transparent;
            color: #111114;
            font-size: 11px;
            font-weight: 600;
            padding: 4px 0;
            border-radius: 999px;
            cursor: pointer;
            white-space: nowrap;
            transition: color .22s ease;
            will-change: transform;
        }

        .dark-mode .tm-pager-tab {
            color: #f5f5f7;
        }

        .tm-pager-tab svg {
            width: 24px;
            height: 24px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.8;
            stroke-linecap: round;
            stroke-linejoin: round;
            transition: fill .2s ease;
        }

        .tm-pager-tab.active {
            color: #007aff;
        }

        .dark-mode .tm-pager-tab.active {
            color: #0a84ff;
        }

        .tm-pager-tab.active svg {
            fill: currentColor;
            stroke-width: 1.1;
        }

        .tm-pager-viewport {
            flex: 1 1 auto;
            min-height: 0;
            margin: 0 -22px;
            overflow: hidden;
            position: relative;
            touch-action: pan-y;
        }

        .tm-pager-track {
            width: 100%;
            height: 100%;
        }

        .tm-pager-page {
            display: none;
            width: 100%;
            height: 100%;
            box-sizing: border-box;
            padding: 2px 22px 92px;
            overflow-y: auto;
            overflow-x: hidden;
            overscroll-behavior: contain;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
        }

        .tm-pager-page.tm-pager-page-active {
            display: block;
            animation: tm-pager-fade-in .12s ease-out;
        }

        @keyframes tm-pager-fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        .tm-pager-page::-webkit-scrollbar {
            display: none;
        }

        .tm-btn-container {
            display: flex;
            gap: 12px;
            margin: 12px -8px 0;
            flex: 0 0 auto;
        }

        .tm-btn {
            flex: 1;
            height: 48px;
            padding: 0 12px;
            border: 1px solid transparent;
            border-radius: 999px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: transform .15s ease, filter .2s ease, background .2s ease;
        }

        .tm-btn:active { transform: scale(.97); }

        .tm-btn-primary {
            background: #111114;
            border-color: rgba(255,255,255,.35);
            box-shadow: 0 4px 14px rgba(17,17,20,.18), inset 0 1px 0 rgba(255,255,255,.28);
            color: #fff;
        }
        .tm-btn-primary:hover { filter: brightness(1.25); }

        .dark-mode .tm-btn-primary {
            background: #f5f5f7;
            border-color: rgba(255,255,255,.5);
            box-shadow: 0 8px 22px rgba(0,0,0,.45), inset 0 1px 0 #fff;
            color: #111114;
        }

        .tm-btn-secondary {
            background: var(--lg-btn-secondary);
            border-color: var(--lg-item-border);
            box-shadow: inset 0 1px 0 var(--lg-highlight), 0 4px 14px rgba(0,0,0,.06);
            color: var(--lg-text);
        }
        .tm-btn-secondary:hover { filter: brightness(1.05); }

        .tm-hint {
            font-size: 12px;
            color: var(--lg-sub);
            text-align: center;
            margin-top: 12px;
            line-height: 1.6;
        }
    `;
    try {
        GM_addStyle(FULL_STYLE_CSS);
    }
    catch (error) {
        console.warn('[样式注入失败]', error);
    }
    const DEFAULT_SETTINGS = {
        topicsToRead: 1,
        multiTopicsToRead: 1,
        autoRead: true,
        fullRead: false,
        randomOrder: true,
        queueFetchPages: 3,
        betweenPostDelay: 2000,
        browseMinutes: 60,
        restMinutes: 10,
        normalReadSeconds: 25,
        fullReadMaxMinutes: 10,
        maxCommentLimit: 5000,
        multiAccount: false,
        accountCount: 1,
        accountNames: '',
        autoLike: true,
        dailyLikesLimit: 2,
    };
    const CONFIG = {
        scroll: {
            minStep: 5,
            maxStep: 10,
            frameDelayMin: 10,
            frameDelayMax: 15,
            fastScrollChance: 0.08,
            fastScrollMin: 80,
            fastScrollMax: 200,
            bottomHoldMs: 2800,
            bottomCheckInterval: 250,
        },
        article: {
            retryLimit: 3,
            topicReadRetryLimit: 2,
        },
    };
    const PAGE_INSTANCE_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const AUTH_CACHE_MS = 15000;
    const GUARD = {
        checkInterval: 5000,
        topicStuckTimeout: 60000,
        listStuckTimeout: 30000,
        pageLoadTimeout: 25000,
    };
    const CF_CONFIG = {
        ERROR_TEXTS: [
            '403 error',
            '我们无法加载该话题',
        ],
        DIALOG_SELECTOR: '.dialog-body',
        CHALLENGE_PATH: '/challenge',
        NOT_FOUND_REDIRECT_GUARD_KEY: 'linux_do_auto_challenge_nf_guard',
    };
    const SVG_ICONS = {
        top: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
        bottom: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    };
    let engineTimer = null;
    let cfCheckTimer = null;
    let shellObserver = null;
    let lastRecordedY = null;
    let taskStarting = false;
    let routeChangeToken = 0;
    let routeChangeTimer = null;
    let lastHandledRouteUrl = '';
    let lastHandledRouteAt = 0;
    let pendingTopicNavigation = null;
    let currentUsername = null;
    let authStateLoaded = false;
    let authCheckPromise = null;
    let lastAuthCheckAt = 0;
    let readTopics = null;
    let readTopicsKey = null;
    let readTopicsDirty = false;
    let readTopicsFlushTimer = null;
    const currentRunSkipped = new Set();
    let accumulatedTime = 0;
    let lastActionTime = Date.now();
    let lastAccumulatedTimeSaveAt = 0;
    let isScrolling = false;
    let scrollStartTime = 0;
    let scrollingOwnerToken = 0;
    let activeReadingTopicId = null;
    let activeReadingFlowToken = 0;
    let guardInterval = null;
    let pageLoadTime = Date.now();
    let lastPageUrl = location.href;
    let guardRecovering = false;
    let isResting = false;
    let listRecoverCount = 0;
    let settingsCache = null;
    let settingsCacheAt = 0;
    let readTopicsSet = new Set();
    let pinnedExpandedCache = null;
    let lastSwitchEnabledState = null;
    let guardRecoverTime = 0;
    let browseRunId = Number(sessionStorage.getItem('linuxdoBrowseRunId') || 0);
    let statusFlashUntil = 0;
    let statusFlashToken = 0;
    let statusPersistentText = '';
    let cachedMaxPostTopicId = null;
    let cachedMaxPostNumber = null;
    let passkeyTimer = null;
    let accountSwitchRunning = false;
    const runtimeCache = {
        scriptEnabled: null,
        autoRunning: null,
    };
    function registerMenu(name, callback) {
        try {
            GM_registerMenuCommand(name, callback);
        }
        catch (error) {
            console.warn('[菜单注册失败]', name, error);
        }
    }
    function gmGet(key, defaultValue) {
        if (key === 'scriptEnabled') {
            if (runtimeCache.scriptEnabled === null) {
                runtimeCache.scriptEnabled = GM_getValue(key, defaultValue);
            }
            return runtimeCache.scriptEnabled;
        }
        return GM_getValue(key, defaultValue);
    }
    function gmSet(key, value) {
        if (key === 'scriptEnabled')
            runtimeCache.scriptEnabled = value;
        GM_setValue(key, value);
    }
    function ssGet(key, defaultValue = null) {
        if (key === 'autoRunning') {
            if (runtimeCache.autoRunning === null) {
                try {
                    const rawValue = sessionStorage.getItem(key);
                    runtimeCache.autoRunning = rawValue !== null ? JSON.parse(rawValue) : defaultValue;
                }
                catch {
                    runtimeCache.autoRunning = defaultValue;
                }
            }
            return runtimeCache.autoRunning;
        }
        try {
            const value = sessionStorage.getItem(key);
            return value !== null ? JSON.parse(value) : defaultValue;
        }
        catch {
            return defaultValue;
        }
    }
    function ssSet(key, value) {
        if (key === 'autoRunning')
            runtimeCache.autoRunning = value;
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        }
        catch (error) {
            console.error('[sessionStorage 写入失败]', key, error);
        }
    }
    function migrateSettingsFor1077() {
        const migrationKey = 'linuxdo_settings_migrated_10_7_7';
        if (gmGet(migrationKey, false))
            return;
        const saved = gmGet('globalSettings', {});
        const oldValue = Number(saved.normalReadSeconds);
        if (saved.normalReadSeconds == null ||
            oldValue === 10 ||
            oldValue === 18) {
            gmSet('globalSettings', {
                ...saved,
                normalReadSeconds: 25,
            });
        }
        gmSet(migrationKey, true);
    }
    migrateSettingsFor1077();
    function accountSessionKey(name) {
        return `linuxdo:${currentUsername || 'guest'}:${name}`;
    }
    function accountSsGet(name, defaultValue = null) {
        return ssGet(accountSessionKey(name), defaultValue);
    }
    function accountSsSet(name, value) {
        ssSet(accountSessionKey(name), value);
    }
    function accountGmKey(name) {
        return `${name}_${currentUsername || 'guest'}`;
    }
    function getAccountNames(settings = getSettings()) {
        const seen = new Set();
        return String(settings.accountNames || '')
            .split(/[\n,，]+/)
            .map(name => name.trim())
            .filter(name => {
                if (!name || seen.has(name))
                    return false;
                seen.add(name);
                return true;
            });
    }
    function getAccountTotal(settings = getSettings()) {
        const names = getAccountNames(settings);
        if (names.length)
            return names.length;
        const count = Number(settings.accountCount);
        return Number.isFinite(count) ? Math.min(20, Math.max(1, Math.round(count))) : 3;
    }
    function getCurrentAcctIdx() {
        const index = Number(gmGet('accountIndex', 0));
        return Number.isFinite(index) && index > 0 ? Math.floor(index) : 0;
    }
    function isMultiRunActive() {
        return Boolean(gmGet('scriptEnabled', false) && gmGet('shouldRunMain', false));
    }
    function isMultiAccountMode(settings = getSettings()) {
        return Boolean(settings.multiAccount);
    }
    function getTopicsToRead(settings = getSettings()) {
        return settings.multiAccount ? settings.multiTopicsToRead : settings.topicsToRead;
    }
    function shouldContinueMultiFlow() {
        return isMultiAccountMode() || Boolean(ssGet('accountSwitch', null));
    }
    function findAccountNameIndex(username) {
        if (!username)
            return -1;
        const target = String(username).toLowerCase();
        return getAccountNames().findIndex(name => name.toLowerCase() === target);
    }
    function getDisplayAccountIndex() {
        const index = findAccountNameIndex(currentUsername);
        return index >= 0 ? index : getCurrentAcctIdx();
    }
    function syncAccountIndexWithUsername() {
        if (!currentUsername || !isMultiAccountMode())
            return;
        const index = findAccountNameIndex(currentUsername);
        if (index >= 0)
            gmSet('accountIndex', index);
    }
    function todayKey() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    }
    function getCompletedAccounts() {
        const record = gmGet('completedAccounts', null);
        if (!record || record.date !== todayKey() || !Array.isArray(record.names)) {
            if (record)
                gmSet('completedAccounts', { date: todayKey(), names: [] });
            return [];
        }
        return record.names.filter(name => typeof name === 'string' && name);
    }
    function markAccountCompleted(username) {
        if (!username)
            return;
        const names = getCompletedAccounts();
        if (!names.includes(username)) {
            names.push(username);
            gmSet('completedAccounts', { date: todayKey(), names });
        }
    }
    function isAccountCompleted(username) {
        return Boolean(username) && getCompletedAccounts().includes(username);
    }
    function allNamedAccountsCompleted(settings = getSettings()) {
        const names = getAccountNames(settings);
        if (!names.length)
            return false;
        const completed = getCompletedAccounts();
        return names.every(name => completed.includes(name));
    }
    async function validateAccountSwitch() {
        const accountSwitch = ssGet('accountSwitch', null);
        if (isMultiAccountMode() && isMultiRunActive() && currentUsername &&
            isAccountCompleted(currentUsername)) {
            const savedTasks = accountSsGet('tasks', null);
            const runningCurrent = savedTasks && savedTasks.username === currentUsername &&
                savedTasks.remainingTopics > 0;
            if (!runningCurrent) {
                if (allNamedAccountsCompleted()) {
                    ssSet('accountSwitch', null);
                    ssSet('wrongLoginCount', 0);
                    gmSet('accountIndex', 0);
                    stopScriptFlags();
                    showStatusFlash('🎉 名单账号今日已全部执行，脚本已停止', 8000);
                    return false;
                }
                const wrongCount = Number(ssGet('wrongLoginCount', 0) || 0) + 1;
                ssSet('wrongLoginCount', wrongCount);
                if (wrongCount > 5) {
                    ssSet('accountSwitch', null);
                    ssSet('wrongLoginCount', 0);
                    stopScriptFlags();
                    showStatusFlash('❌ 连续登错已执行账号超过 5 次，脚本已停止，请手动确认账号后重新启动', 10000);
                    return false;
                }
                const names = getAccountNames();
                const nextIndex = names.findIndex(name => !isAccountCompleted(name));
                const targetIndex = nextIndex >= 0 ? nextIndex : getCurrentAcctIdx();
                gmSet('accountIndex', targetIndex);
                ssSet('accountSwitch', {
                    from: accountSwitch ? Number(accountSwitch.from) : targetIndex,
                    to: targetIndex,
                    startedAt: Date.now(),
                });
                ssSet('passkeyLastClickAt', 0);
                bumpBrowseRunId();
                ssSet('autoRunning', false);
                stopNavigationGuard();
                showStatusFlash(`⚠️ 该账号今日已执行，请选择下一个账号（第 ${wrongCount} 次）`, 6000);
                await sleep(400);
                if (!isMultiRunActive())
                    return false;
                let loggedOut = await logout();
                if (!loggedOut && (currentUsername || document.querySelector('#toggle-current-user'))) {
                    await sleep(300);
                    loggedOut = await logout();
                }
                if (!isMultiRunActive())
                    return false;
                if (!loggedOut && (currentUsername || document.querySelector('#toggle-current-user'))) {
                    ssSet('accountSwitch', null);
                    stopScriptFlags();
                    showStatusFlash('❌ 退出已执行账号失败，脚本已停止，请手动退出后重新启动', 10000);
                    return false;
                }
                ssSet('passkeyLastClickAt', 0);
                await sleep(300);
                if (!isMultiRunActive())
                    return false;
                location.replace('https://linux.do/login');
                return false;
            }
        }
        syncAccountIndexWithUsername();
        if (!accountSwitch)
            return true;
        const expected = getAccountNames()[Number(accountSwitch.to)];
        ssSet('accountSwitch', null);
        if (expected && currentUsername && expected.toLowerCase() !== currentUsername.toLowerCase()) {
            gmSet('shouldRunMain', false);
            stopScriptFlags();
            showStatusFlash(`❌ 登录账号 ${currentUsername} 与名单第 ${Number(accountSwitch.to) + 1} 个 ${expected} 不一致，脚本已停止`, 10000);
            return false;
        }
        ssSet('wrongLoginCount', 0);
        return true;
    }
    function resetAccountProgress() {
        bumpBrowseRunId();
        gmSet('accountIndex', 0);
        gmSet('shouldRunMain', false);
        gmSet('completedAccounts', { date: todayKey(), names: [] });
        ssSet('accountSwitch', null);
        ssSet('wrongLoginCount', 0);
        ssSet('passkeyLastClickAt', 0);
        try {
            const keys = [];
            for (let index = 0; index < sessionStorage.length; index++) {
                const key = sessionStorage.key(index);
                if (key && /^linuxdo:[^:]+:(tasks|topicList|accumulatedTime|blockedTopicId)$/.test(key))
                    keys.push(key);
            }
            keys.forEach(key => sessionStorage.removeItem(key));
        }
        catch { }
        currentRunSkipped.clear();
        stopScriptFlags();
        showStatusFlash('🔄 账号进度已重置', 2200);
    }
    function bumpBrowseRunId() {
        browseRunId++;
        sessionStorage.setItem('linuxdoBrowseRunId', String(browseRunId));
        return browseRunId;
    }
    function isBrowseRunActive(runId) {
        return isRuntimeEnabled() && runId === browseRunId;
    }
    function isTopicFlowActive(runId, topicId, flowToken) {
        return isBrowseRunActive(runId) &&
            activeReadingFlowToken === flowToken &&
            activeReadingTopicId === topicId &&
            getCurrentTopicId() === topicId;
    }
    function randInt(minimum, maximum) {
        return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
    }
    function sleep(milliseconds) {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }
    function randomDelay(minimum, maximum) {
        return sleep(randInt(minimum, maximum));
    }
    function getSettings() {
        const now = Date.now();
        if (settingsCache && now - settingsCacheAt < 5000)
            return settingsCache;
        const storedSettings = gmGet('globalSettings', {}) || {};
        settingsCache = {
            ...DEFAULT_SETTINGS,
            ...storedSettings,
        };
        const accountCount = Number(settingsCache.accountCount);
        settingsCache.accountCount = Number.isFinite(accountCount)
            ? Math.min(20, Math.max(1, Math.round(accountCount)))
            : DEFAULT_SETTINGS.accountCount;
        const dailyLikesLimit = Number(settingsCache.dailyLikesLimit);
        settingsCache.dailyLikesLimit = Number.isFinite(dailyLikesLimit)
            ? Math.min(50, Math.max(1, Math.round(dailyLikesLimit)))
            : DEFAULT_SETTINGS.dailyLikesLimit;
        settingsCache.accountNames = String(settingsCache.accountNames || '');
        const topicsToRead = Number(settingsCache.topicsToRead);
        settingsCache.topicsToRead = Number.isFinite(topicsToRead)
            ? Math.min(200, Math.max(1, Math.round(topicsToRead)))
            : DEFAULT_SETTINGS.topicsToRead;
        const multiTopicsToRead = storedSettings.multiTopicsToRead === undefined
            ? settingsCache.topicsToRead
            : Number(settingsCache.multiTopicsToRead);
        settingsCache.multiTopicsToRead = Number.isFinite(multiTopicsToRead)
            ? Math.min(200, Math.max(1, Math.round(multiTopicsToRead)))
            : settingsCache.topicsToRead;
        settingsCache.multiAccount = storedSettings.multiAccount === undefined
            ? settingsCache.accountCount > 1 || getAccountNames(settingsCache).length > 0
            : Boolean(storedSettings.multiAccount);
        settingsCache.autoLike = Boolean(settingsCache.autoLike);
        settingsCacheAt = now;
        return settingsCache;
    }
    function getBrowseTimeMs() {
        return Math.max(1, Number(getSettings().browseMinutes || DEFAULT_SETTINGS.browseMinutes)) * 60000;
    }
    function getRestTimeMs() {
        return Math.max(1, Number(getSettings().restMinutes || DEFAULT_SETTINGS.restMinutes)) * 60000;
    }
    function getNormalReadMaxMs() {
        return Math.max(3, Number(getSettings().normalReadSeconds || DEFAULT_SETTINGS.normalReadSeconds)) * 1000;
    }
    function getFullReadMaxMs() {
        return Math.max(1, Number(getSettings().fullReadMaxMinutes || DEFAULT_SETTINGS.fullReadMaxMinutes)) * 60000;
    }
    function getToday() {
        const now = new Date();
        return [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, '0'),
            String(now.getDate()).padStart(2, '0'),
        ].join('-');
    }
    function isLoginPage() {
        if (location.pathname.startsWith('/login'))
            return true;
        return isVisibleElement(document.querySelector('.login-form, #login-account-name, #login-account-password'));
    }
    function isAuthenticated() {
        return Boolean(currentUsername);
    }
    function isRuntimeEnabled() {
        return isAuthenticated() &&
            gmGet('scriptEnabled', false) &&
            ssGet('autoRunning', false);
    }
    function isTopicPage() {
        return location.pathname.includes('/t/');
    }
    function getCurrentTopicId() {
        const match = location.pathname.match(/^\/t\/(?:[^/]+\/)?(\d+)(?:\/|$)/);
        return match ? match[1] : null;
    }
    function isVisibleElement(element) {
        if (!element)
            return false;
        const style = window.getComputedStyle(element);
        const rectangle = element.getBoundingClientRect();
        return style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity || 1) > 0.05 &&
            rectangle.width > 0 &&
            rectangle.height > 0;
    }
    function getTopicPostElements() {
        const fast = document.querySelectorAll('.topic-post');
        if (fast.length)
            return Array.from(fast);
        const selectors = [
            '.topic-post',
            'article[data-post-id]',
            'article[id^="post_"]',
            '.post-stream .topic-body',
            '.topic-area .topic-body',
        ];
        const seen = new Set();
        const result = [];
        for (const selector of selectors) {
            document.querySelectorAll(selector).forEach(element => {
                const article = element.matches('article')
                    ? element
                    : element.closest('article') || element;
                if (!seen.has(article)) {
                    seen.add(article);
                    result.push(article);
                }
            });
        }
        return result;
    }
    function getTopicContentSignature() {
        const firstPost = getTopicPostElements()[0];
        const postId = firstPost?.getAttribute('data-post-id') || '';
        const title = (document.querySelector(TOPIC_TITLE_SELECTOR)?.textContent || '').trim();
        return postId || title
            ? `${postId}|${title}`
            : null;
    }
    function hasRenderedTopicContent(expectedTopicId = null) {
        if (expectedTopicId && getCurrentTopicId() !== String(expectedTopicId))
            return false;
        if (pendingTopicNavigation &&
            Date.now() - Number(pendingTopicNavigation.createdAt || 0) > 30000)
            pendingTopicNavigation = null;
        if (expectedTopicId &&
            pendingTopicNavigation?.topicId === String(expectedTopicId)) {
            const currentSignature = getTopicContentSignature();
            if (!currentSignature ||
                currentSignature === pendingTopicNavigation.previousSignature) {
                return false;
            }
        }
        const posts = getTopicPostElements();
        if (posts.some(element => {
            const rectangle = element.getBoundingClientRect();
            return rectangle.width > 0 && rectangle.height > 20;
        })) {
            return true;
        }
        const topicRoot = document.querySelector('#topic, .topic-area, #main-outlet');
        const topicTitle = document.querySelector(TOPIC_TITLE_SELECTOR);
        return Boolean(topicRoot && topicTitle && topicRoot.getBoundingClientRect().height > 80);
    }
    function isTopicDeletedOrMissing() {
        if (document.querySelector('.topic-post, .post-stream'))
            return false;
        if (document.querySelector('.not-found, .error-page, .page-not-found'))
            return true;
        const text = document.body ? document.body.textContent : '';
        return /该话题不存在|话题已被删除|帖子已被删除|页面不存在|找不到该页面/.test(text);
    }
    function getScrollingElement() {
        return document.scrollingElement || document.documentElement || document.body;
    }
    function getScrollTop() {
        const scrollingElement = getScrollingElement();
        return Math.max(Number(window.scrollY || 0), Number(scrollingElement?.scrollTop || 0));
    }
    function getScrollHeight() {
        const scrollingElement = getScrollingElement();
        return Math.max(Number(scrollingElement?.scrollHeight || 0), Number(document.documentElement?.scrollHeight || 0), Number(document.body?.scrollHeight || 0));
    }
    function getMaxScrollY() {
        return Math.max(0, getScrollHeight() - window.innerHeight);
    }
    function isPageScrollable() {
        return getScrollHeight() > window.innerHeight + 2;
    }
    function isNearBottom() {
        return getScrollTop() + window.innerHeight >= getScrollHeight() - 200;
    }
    function shuffleArray(array) {
        const copy = [...array];
        for (let index = copy.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
        }
        return copy;
    }
    async function ensureAuthState(force = false) {
        const now = Date.now();
        if (!force && authStateLoaded && now - lastAuthCheckAt < AUTH_CACHE_MS) {
            return currentUsername;
        }
        if (authCheckPromise)
            return authCheckPromise;
        authCheckPromise = (async () => {
            let nextUsername = currentUsername;
            let requestSucceeded = false;
            try {
                const response = await fetchWithTimeout('/session/current.json', {
                    credentials: 'include',
                    cache: 'no-store',
                });
                if (response.ok) {
                    const data = await response.json();
                    nextUsername = data?.current_user?.username || null;
                    requestSucceeded = true;
                }
                else if (response.status === 401) {
                    nextUsername = null;
                    requestSucceeded = true;
                }
            }
            catch (error) {
                console.warn('[登录状态检查失败]', error);
            }
            if (requestSucceeded) {
                const previousUsername = currentUsername;
                currentUsername = nextUsername;
                authStateLoaded = true;
                lastAuthCheckAt = Date.now();
                if (previousUsername !== currentUsername) {
                    const switchedAccount = Boolean(previousUsername &&
                        currentUsername &&
                        previousUsername !== currentUsername);
                    flushReadTopics();
                    readTopics = null;
                    readTopicsKey = null;
                    currentRunSkipped.clear();
                    cachedMaxPostTopicId = null;
                    cachedMaxPostNumber = null;
                    accumulatedTime = 0;
                    statusPersistentText = '';
                    if (switchedAccount && !(isMultiRunActive() && ssGet('accountSwitch', null))) {
                        gmSet('scriptEnabled', false);
                        gmSet('shouldRunMain', false);
                        ssSet('autoRunning', false);
                        isScrolling = false;
                        stopNavigationGuard();
                        setStatusIndicatorText(null);
                    }
                }
            }
            return currentUsername;
        })().finally(() => {
            authCheckPromise = null;
        });
        return authCheckPromise;
    }
    function setStatusIndicatorText(text) {
        if (!document.body)
            return;
        let element = document.getElementById('tm-status-indicator');
        if (!text) {
            element?.remove();
            return;
        }
        if (!element) {
            element = document.createElement('div');
            element.id = 'tm-status-indicator';
            element.innerHTML = '<div class="tm-spinner"></div><span id="tm-status-text"></span>';
            document.body.appendChild(element);
        }
        const textElement = element.querySelector('#tm-status-text');
        if (textElement)
            textElement.textContent = text;
    }
    function updateRunningStatus(text) {
        if (!document.body)
            return;
        if (!text) {
            statusPersistentText = '';
            if (Date.now() >= statusFlashUntil)
                setStatusIndicatorText(null);
            return;
        }
        const runtimeActive = isRuntimeEnabled();
        if (!runtimeActive) {
            statusPersistentText = '';
            if (Date.now() >= statusFlashUntil)
                setStatusIndicatorText(null);
            return;
        }
        statusPersistentText = text;
        if (Date.now() >= statusFlashUntil)
            setStatusIndicatorText(text);
    }
    function showStatusFlash(text, timeout = 2200) {
        const flashToken = ++statusFlashToken;
        statusFlashUntil = Date.now() + timeout;
        setStatusIndicatorText(text);
        setTimeout(() => {
            if (flashToken !== statusFlashToken)
                return;
            statusFlashUntil = 0;
            const runtimeActive = isRuntimeEnabled();
            if (runtimeActive && statusPersistentText) {
                setStatusIndicatorText(statusPersistentText);
            }
            else {
                setStatusIndicatorText(null);
            }
        }, timeout);
    }
    function clearProcessingLock(expectedTopicId = null, expectedInstanceId = null) {
        if (!currentUsername)
            return;
        const tasks = accountSsGet('tasks', null);
        if (!tasks)
            return;
        if (expectedTopicId && tasks.processingTopicId !== expectedTopicId)
            return;
        if (expectedInstanceId && tasks.processingInstanceId !== expectedInstanceId)
            return;
        tasks.processingTopicId = null;
        tasks.processingStart = null;
        tasks.processingInstanceId = null;
        accountSsSet('tasks', tasks);
    }
    function resetReadingLocks() {
        activeReadingFlowToken++;
        activeReadingTopicId = null;
        scrollingOwnerToken = 0;
        isScrolling = false;
    }
    function stopRuntime() {
        resetReadingLocks();
        isResting = false;
        ssSet('autoRunning', false);
        stopNavigationGuard();
        clearProcessingLock();
        flushReadTopics();
        updateRunningStatus(null);
    }
    function stopScriptFlags() {
        gmSet('scriptEnabled', false);
        gmSet('shouldRunMain', false);
        stopRuntime();
        updateSwitchButtonState();
    }
    async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { ...options, signal: controller.signal });
        }
        finally {
            clearTimeout(timer);
        }
    }
    function createHttpError(status, message, retryAfterMs = 0) {
        const error = new Error(message || `HTTP ${status}`);
        error.status = status;
        error.retryAfterMs = retryAfterMs;
        return error;
    }
    function redirectToChallenge() {
        try {
            location.href = CF_CONFIG.CHALLENGE_PATH + '?redirect=' + encodeURIComponent(location.href);
        }
        catch { }
    }
    function tryRedirectToChallenge() {
        if (location.pathname.startsWith(CF_CONFIG.CHALLENGE_PATH))
            return false;
        const guardKey = 'linux_do_auto_challenge_redirect_guard';
        const now = Date.now();
        let guard = null;
        try {
            guard = JSON.parse(sessionStorage.getItem(guardKey) || 'null');
        }
        catch { }
        const sameUrl = guard?.url === location.href;
        if (sameUrl && now - Number(guard.time || 0) < 10000)
            return false;
        const redirectCount = sameUrl && now - Number(guard.time || 0) < 600000
            ? Number(guard.count || 0) + 1
            : 1;
        if (redirectCount > 3)
            return false;
        try {
            sessionStorage.setItem(guardKey, JSON.stringify({
                url: location.href,
                time: now,
                count: redirectCount,
            }));
        }
        catch { }
        shellObserver?.disconnect();
        redirectToChallenge();
        return true;
    }
    function handleChallengePage() {
        if (!location.pathname.startsWith(CF_CONFIG.CHALLENGE_PATH))
            return false;
        const isNotFoundPage = () => Boolean(document.querySelector('.page-not-found'));
        const getRedirectParamUrl = () => {
            try {
                const rawValue = new URLSearchParams(location.search).get('redirect');
                if (!rawValue)
                    return undefined;
                const url = new URL(rawValue, location.origin);
                return url.origin === location.origin ? url.href : undefined;
            }
            catch {
                return undefined;
            }
        };
        const redirectFromNotFoundPage = () => {
            const fallback = location.origin + '/';
            const target = getRedirectParamUrl() || fallback;
            const now = Date.now();
            let guardTimestamp = 0;
            try {
                guardTimestamp = Number(sessionStorage.getItem(CF_CONFIG.NOT_FOUND_REDIRECT_GUARD_KEY)) || 0;
            }
            catch { }
            if (guardTimestamp && now - guardTimestamp < 5000)
                return;
            try {
                sessionStorage.setItem(CF_CONFIG.NOT_FOUND_REDIRECT_GUARD_KEY, String(now));
            }
            catch { }
            location.replace(target === location.href ? fallback : target);
        };
        const runChallengeGuard = () => {
            if (isNotFoundPage())
                redirectFromNotFoundPage();
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runChallengeGuard, { once: true });
        }
        else {
            runChallengeGuard();
        }
        return true;
    }
    if (handleChallengePage())
        return;
    function checkAndRedirect() {
        try {
            if (location.pathname.startsWith(CF_CONFIG.CHALLENGE_PATH))
                return false;
            const dialogs = Array.from(document.querySelectorAll(CF_CONFIG.DIALOG_SELECTOR));
            if (!dialogs.length)
                return false;
            const matchedDialog = dialogs.find(element => {
                if (!isVisibleElement(element))
                    return false;
                const text = element.textContent || '';
                return CF_CONFIG.ERROR_TEXTS.some(item => text.includes(item));
            });
            if (!matchedDialog)
                return false;
            return tryRedirectToChallenge();
        }
        catch { }
        return false;
    }
    function scheduleChallengeCheck(delay = 250) {
        clearTimeout(cfCheckTimer);
        cfCheckTimer = setTimeout(checkAndRedirect, delay);
    }
    function isPinnedExpanded() {
        if (pinnedExpandedCache === null)
            pinnedExpandedCache = localStorage.getItem(STORAGE_KEY) === 'expanded';
        return pinnedExpandedCache;
    }
    function syncExpandedClass() {
        document.documentElement.classList.toggle('ld-pinned-expanded', isPinnedExpanded());
    }
    syncExpandedClass();
    function smoothScrollWithMask(targetY) {
        if (!document.body || targetY == null)
            return;
        document.documentElement.classList.add('ld-scroll-locked');
        let mask = document.getElementById('ld-eye-protection-mask');
        if (!mask) {
            mask = document.createElement('div');
            mask.id = 'ld-eye-protection-mask';
            document.body.appendChild(mask);
        }
        mask.classList.remove('mask-leaving');
        mask.classList.add('mask-entering');
        clearTimeout(mask.safetyTimer);
        if (mask.cleanupHandler)
            mask.removeEventListener('transitionend', mask.cleanupHandler);
        const forceCleanUp = () => {
            document.documentElement.classList.remove('ld-scroll-locked');
            mask?.remove();
        };
        setTimeout(() => {
            requestAnimationFrame(() => {
                scrollTo({ top: targetY, behavior: 'auto' });
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        mask.classList.remove('mask-entering');
                        mask.classList.add('mask-leaving');
                        document.documentElement.classList.remove('ld-scroll-locked');
                        const onTransitionEnd = event => {
                            if (event.propertyName === 'opacity' && mask.classList.contains('mask-leaving')) {
                                forceCleanUp();
                                mask.removeEventListener('transitionend', onTransitionEnd);
                            }
                        };
                        mask.cleanupHandler = onTransitionEnd;
                        mask.addEventListener('transitionend', onTransitionEnd);
                        mask.safetyTimer = setTimeout(forceCleanUp, 350);
                    });
                });
            });
        }, 240);
    }
    function renderPinnedTopics() {
        const tableBody = document.querySelector('tbody.topic-list-body');
        if (!tableBody) {
            document.querySelector(`tr.${TOGGLE_ROW_CLASS}`)?.remove();
            return;
        }
        const pinnedRows = [];
        for (const row of tableBody.children) {
            if (row.tagName !== 'TR' || row.classList.contains(TOGGLE_ROW_CLASS))
                continue;
            if (!row.classList.contains('pinned'))
                break;
            pinnedRows.push(row);
        }
        if (!pinnedRows.length) {
            document.querySelector(`tr.${TOGGLE_ROW_CLASS}`)?.remove();
            return;
        }
        let toggleRow = tableBody.querySelector(`:scope > tr.${TOGGLE_ROW_CLASS}`);
        if (!toggleRow) {
            toggleRow = document.createElement('tr');
            toggleRow.className = TOGGLE_ROW_CLASS;
            toggleRow.innerHTML = `<td colspan="10"><button type="button" class="${TOGGLE_BUTTON_CLASS}"></button></td>`;
            tableBody.insertBefore(toggleRow, pinnedRows[0]);
        }
        const button = toggleRow.querySelector('button');
        if (button) {
            const action = !isPinnedExpanded() ? '显示' : '折叠';
            button.textContent = `${action}置顶话题 (${pinnedRows.length})`;
        }
    }
    function processNavPanel() {
        if (!document.body)
            return;
        let panel = document.getElementById('ld-nav-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'ld-nav-panel';
            panel.className = 'ld-nav-hidden';
            [
                { action: 'top', title: '回到顶部（记录原坐标）', svg: SVG_ICONS.top },
                { action: 'bottom', title: '返回原位 / 未读分割线 / 去页尾', svg: SVG_ICONS.bottom },
            ].forEach(item => {
                const button = document.createElement('button');
                button.className = 'ld-nav-btn';
                button.dataset.action = item.action;
                button.title = item.title;
                button.setAttribute('aria-label', item.title);
                button.innerHTML = item.svg;
                panel.appendChild(button);
            });
            document.body.appendChild(panel);
        }
        const topicPage = isTopicPage() || document.getElementById('topic-title');
        panel.classList.toggle('ld-nav-hidden', !topicPage);
    }
    function handleBottomClick() {
        if (lastRecordedY !== null) {
            smoothScrollWithMask(lastRecordedY);
            lastRecordedY = null;
            return;
        }
        const unreadBar = document.querySelector('.unread-highlighter,.topic-avatar.unread');
        smoothScrollWithMask(unreadBar
            ? unreadBar.getBoundingClientRect().top + scrollY - 100
            : document.documentElement.scrollHeight);
    }
    function processFastArtifacts(root = document) {
        if (root.nodeType === Node.ELEMENT_NODE &&
            root.matches?.(`${LANGUAGE_SWITCHER_SELECTOR}, div.global-notice`)) {
            root.remove();
            return;
        }
        root.querySelectorAll?.(`${LANGUAGE_SWITCHER_SELECTOR}, div.global-notice`)
            .forEach(element => element.remove());
    }
    function executeEngine() {
        processFastArtifacts(document);
        processNavPanel();
        renderPinnedTopics();
        ensureSwitchIcon();
    }
    document.addEventListener('click', event => {
        const navButton = event.target.closest?.('.ld-nav-btn');
        if (navButton) {
            if (navButton.dataset.action === 'top') {
                lastRecordedY = scrollY;
                smoothScrollWithMask(0);
            }
            else {
                handleBottomClick();
            }
            return;
        }
        if (event.target.classList?.contains(TOGGLE_BUTTON_CLASS)) {
            pinnedExpandedCache = !isPinnedExpanded();
            localStorage.setItem(STORAGE_KEY, pinnedExpandedCache ? 'expanded' : 'collapsed');
            syncExpandedClass();
            executeEngine();
        }
    });
    function createSVGIcon(iconHref) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'fa d-icon d-icon-rocket svg-icon prefix-icon svg-string');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', iconHref);
        svg.appendChild(use);
        return svg;
    }
    function createSwitchButton() {
        const iconItem = document.createElement('li');
        iconItem.id = 'linuxdo-helper-switch';
        iconItem.dataset.linuxdoHelperSwitch = 'true';
        iconItem.className = 'header-dropdown-toggle';
        iconItem.setAttribute('aria-hidden', 'false');
        const iconLink = document.createElement('a');
        iconLink.href = '#';
        iconLink.className = 'btn no-text icon btn-flat';
        iconLink.tabIndex = 0;
        const enabled = gmGet('scriptEnabled', false);
        iconLink.title = enabled ? '暂停Linuxdo助手' : '启动Linuxdo助手';
        iconLink.appendChild(createSVGIcon(enabled ? '#pause' : '#play'));
        iconItem.appendChild(iconLink);
        iconLink.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            toggleScript();
        });
        return iconItem;
    }
    function removeSwitchIcon() {
        document.querySelectorAll('#linuxdo-helper-switch, li[data-linuxdo-helper-switch="true"]').forEach(element => element.remove());
    }
    function updateSwitchButtonState(enabledOverride) {
        const iconItem = document.getElementById('linuxdo-helper-switch');
        if (!iconItem)
            return;
        const iconLink = iconItem.querySelector('a');
        const use = iconItem.querySelector('use');
        const enabled = enabledOverride !== undefined
            ? enabledOverride
            : gmGet('scriptEnabled', false);
        if (lastSwitchEnabledState === enabled && use?.getAttribute('href'))
            return;
        lastSwitchEnabledState = enabled;
        use?.setAttribute('href', enabled ? '#pause' : '#play');
        if (iconLink) {
            iconLink.title = enabled ? '暂停Linuxdo助手' : '启动Linuxdo助手';
            iconLink.classList.toggle('active', enabled);
        }
    }
    function getChatButtonElement() {
        return document.querySelector(CHAT_BUTTON_SELECTOR) ||
            document.querySelector(CHAT_LINK_SELECTOR)?.closest('li');
    }
    function insertSwitchButton(buttonElement) {
        const chatButton = getChatButtonElement();
        if (!chatButton?.parentNode)
            return false;
        if (chatButton.nextSibling !== buttonElement) {
            chatButton.parentNode.insertBefore(buttonElement, chatButton.nextSibling);
        }
        return true;
    }
    function ensureSwitchIcon() {
        if (isLoginPage() || !getChatButtonElement()) {
            removeSwitchIcon();
            return null;
        }
        const buttons = Array.from(document.querySelectorAll('#linuxdo-helper-switch'));
        if (buttons.length > 1)
            buttons.slice(1).forEach(element => element.remove());
        let iconItem = buttons[0] || null;
        if (!iconItem)
            iconItem = createSwitchButton();
        iconItem.setAttribute('aria-hidden', 'false');
        const iconLink = iconItem.querySelector('a');
        if (iconLink)
            iconLink.tabIndex = 0;
        if (!insertSwitchButton(iconItem)) {
            if (!iconItem.isConnected)
                iconItem.remove();
            return null;
        }
        updateSwitchButtonState();
        return iconItem;
    }
    function openConfig() {
        if (!document.body) {
            alert('页面还没加载完成，请稍后再打开设置。');
            return;
        }
        if (document.getElementById('tm-config-overlay'))
            return;
        const settings = getSettings();
        const accountNamesText = String(settings.accountNames || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tm-config-overlay">
                <div id="tm-config">
                    <h2>⚙️ 自动浏览设置</h2>

                    <div class="tm-pager-viewport" id="tm-pager-viewport">
                    <div class="tm-pager-track" id="tm-pager-track">
                    <div class="tm-pager-page">
                    <div class="tm-settings-section">
                        <h3>阅读任务</h3>
                        <div class="tm-settings-grid">
                            <div class="tm-setting-item">
                                <label>单账号帖子数</label>
                                <input type="number" id="tm-topics-count" value="${settings.topicsToRead}" min="1" max="200" ${settings.multiAccount ? 'disabled' : ''}>
                            </div>
                            <div class="tm-setting-item">
                                <label style="font-size:12px">多账号每号帖子数</label>
                                <input type="number" id="tm-multi-topics-count" value="${settings.multiTopicsToRead}" min="1" max="200" ${settings.multiAccount ? '' : 'disabled'}>
                            </div>
                            <div class="tm-setting-item">
                                <label>队列页数</label>
                                <input type="number" id="tm-queue-pages" value="${settings.queueFetchPages}" min="1" max="30">
                            </div>
                            <div class="tm-setting-item">
                                <label>自动阅读</label>
                                <input type="checkbox" id="tm-auto-read" ${settings.autoRead ? 'checked' : ''} style="transform:scale(1.3)">
                            </div>
                            <div class="tm-setting-item">
                                <label>完整阅读</label>
                                <input type="checkbox" id="tm-full-read" ${settings.fullRead ? 'checked' : ''} ${settings.autoRead ? '' : 'disabled'} style="transform:scale(1.3)">
                            </div>
                            <div class="tm-setting-item">
                                <label>随机顺序</label>
                                <input type="checkbox" id="tm-random-order" ${settings.randomOrder ? 'checked' : ''} style="transform:scale(1.3)">
                            </div>
                            <div class="tm-setting-item">
                                <label>帖子间隔(秒)</label>
                                <input type="number" id="tm-post-interval" value="${Math.round(settings.betweenPostDelay / 1000)}" min="1" max="120">
                            </div>
                            <div class="tm-setting-item">
                                <label>跳过回复≥N的帖</label>
                                <input type="number" id="tm-max-comment-limit" value="${settings.maxCommentLimit}" min="0" max="100000" step="500">
                            </div>
                        </div>
                    </div>
                    </div>

                    <div class="tm-pager-page">
                    <div class="tm-settings-section">
                        <h3>多账号与点赞</h3>
                        <div class="tm-settings-grid">
                            <div class="tm-setting-item">
                                <label>多账号模式</label>
                                <input type="checkbox" id="tm-multi-account" ${settings.multiAccount ? 'checked' : ''} style="transform:scale(1.3)">
                            </div>
                            <div class="tm-setting-item">
                                <label>账号数量</label>
                                <input type="number" id="tm-account-count" value="${settings.accountCount}" min="1" max="20" ${settings.multiAccount ? '' : 'disabled'}>
                            </div>
                            <div class="tm-setting-item">
                                <label>自动点赞</label>
                                <input type="checkbox" id="tm-auto-like" ${settings.autoLike ? 'checked' : ''} style="transform:scale(1.3)">
                            </div>
                            <div class="tm-setting-item">
                                <label>每日点赞上限</label>
                                <input type="number" id="tm-likes-limit" value="${settings.dailyLikesLimit}" min="1" max="50">
                            </div>
                            <div class="tm-setting-item tm-setting-wide">
                                <label>账号名单(每行一个用户名，可空)</label>
                                <textarea id="tm-account-names" rows="3" ${settings.multiAccount ? '' : 'disabled'} placeholder="填了以名单数量为准，增删行即增删账号">${accountNamesText}</textarea>
                            </div>
                        </div>
                    </div>
                    </div>

                    <div class="tm-pager-page">
                    <div class="tm-settings-section">
                        <h3>休息机制</h3>
                        <div class="tm-settings-grid">
                            <div class="tm-setting-item">
                                <label>连续浏览(分钟)</label>
                                <input type="number" id="tm-browse-minutes" value="${settings.browseMinutes}" min="1" max="600">
                            </div>
                            <div class="tm-setting-item">
                                <label>休息时间(分钟)</label>
                                <input type="number" id="tm-rest-minutes" value="${settings.restMinutes}" min="1" max="180">
                            </div>
                        </div>
                    </div>

                    <div class="tm-settings-section">
                        <h3>阅读超时</h3>
                        <div class="tm-settings-grid">
                            <div class="tm-setting-item">
                                <label>普通阅读秒数</label>
                                <input type="number" id="tm-normal-read-seconds" value="${settings.normalReadSeconds}" min="3" max="300">
                            </div>
                            <div class="tm-setting-item">
                                <label>完整阅读分钟</label>
                                <input type="number" id="tm-full-read-max-minutes" value="${settings.fullReadMaxMinutes}" min="1" max="120">
                            </div>
                        </div>
                    </div>

                    <p class="tm-hint">
                        滚动采用随机步幅与短暂停顿，模拟自然阅读。<br>
                        队列来源：新帖(new) → 最新(latest)<br>
                        跳过回复≥N的帖：设为 0 表示不跳过任何帖子<br>
                        多账号模式开：每账号读完自动退出，通行密钥登录下一个；关：只读当前账号，不退出不切号
                    </p>
                    </div>
                    </div>
                    </div>

                    <div class="tm-pager-tabs" id="tm-pager-tabs">
                        <span class="tm-pager-thumb"></span>
                        <button type="button" class="tm-pager-tab active" data-page="0" aria-label="阅读"><svg viewBox="0 0 24 24"><path d="M12 5.5C10 4 7.2 3.4 4 3.4v15.2c3.2 0 6 .6 8 2.1 2-1.5 4.8-2.1 8-2.1V3.4c-3.2 0-6 .6-8 2.1z"/><path d="M12 5.5v15.2"/></svg><span>阅读</span></button>
                        <button type="button" class="tm-pager-tab" data-page="1" aria-label="多账号"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.6"/><path d="M2.8 20.2c.7-3.4 3.1-5.2 6.2-5.2s5.5 1.8 6.2 5.2z"/><circle cx="17.6" cy="9" r="2.9"/><path d="M16.9 15.1c2.3.3 4 1.9 4.6 4.4l-3.2.4c-.3-1.9-1-3.5-2.2-4.6z"/></svg><span>多账号</span></button>
                        <button type="button" class="tm-pager-tab" data-page="2" aria-label="休息"><svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><span>休息</span></button>
                    </div>

                    <div class="tm-btn-container">
                        <button id="tm-save-config" class="tm-btn tm-btn-primary">保存</button>
                        <button id="tm-close-config" class="tm-btn tm-btn-secondary">取消</button>
                    </div>
                </div>
            </div>
        `);
        const pagerPages = Array.from(document.querySelectorAll('.tm-pager-page'));
        const pagerTabs = Array.from(document.querySelectorAll('.tm-pager-tab'));
        const pagerTabsBar = document.getElementById('tm-pager-tabs');
        const setupLensRefraction = () => {
            const ua = navigator.userAgent || '';
            const isChromium = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
            if (!isChromium || !window.CSS?.supports?.('backdrop-filter', 'url("#tm-lens-refraction") blur(1px)'))
                return;
            const thumb = pagerTabsBar.querySelector('.tm-pager-thumb');
            if (!thumb)
                return;
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('width', '0');
            svg.setAttribute('height', '0');
            svg.setAttribute('aria-hidden', 'true');
            svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
            pagerTabsBar.appendChild(svg);
            let lastWidth = 0;
            let lastHeight = 0;
            const buildFilter = () => {
                const width = Math.round(thumb.offsetWidth);
                const height = Math.round(thumb.offsetHeight);
                if (!width || !height || (width === lastWidth && height === lastHeight))
                    return;
                lastWidth = width;
                lastHeight = height;
                const baseScale = 36;
                const canvas = document.createElement('canvas');
                canvas.width = width * 2;
                canvas.height = height * 2;
                const context = canvas.getContext('2d');
                const image = context.createImageData(canvas.width, canvas.height);
                for (let y = 0; y < canvas.height; y++) {
                    for (let x = 0; x < canvas.width; x++) {
                        const u = (x + 0.5) / canvas.width * 2 - 1;
                        const v = (y + 0.5) / canvas.height * 2 - 1;
                        const radius = Math.min(1, Math.pow(Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4), 0.25));
                        const bend = 0.30 + 0.70 * Math.pow(radius, 3);
                        const offsetX = u * width * 0.12 * bend;
                        const offsetY = v * height * 0.18 * bend;
                        const index = (y * canvas.width + x) * 4;
                        image.data[index] = Math.max(0, Math.min(255, Math.round(255 * (0.5 - offsetX / baseScale))));
                        image.data[index + 1] = Math.max(0, Math.min(255, Math.round(255 * (0.5 - offsetY / baseScale))));
                        image.data[index + 2] = 128;
                        image.data[index + 3] = 255;
                    }
                }
                context.putImageData(image, 0, 0);
                const mapUrl = canvas.toDataURL();
                svg.innerHTML = `<filter id="tm-lens-refraction" x="-30%" y="-80%" width="160%" height="260%" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`
                    + `<feImage href="${mapUrl}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>`
                    + '<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="red"/>'
                    + '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 1" result="green"/>'
                    + '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 1" result="blue"/>'
                    + '<feDisplacementMap in="red" in2="map" scale="38" xChannelSelector="R" yChannelSelector="G" result="redDisp"/>'
                    + '<feDisplacementMap in="green" in2="map" scale="36" xChannelSelector="R" yChannelSelector="G" result="greenDisp"/>'
                    + '<feDisplacementMap in="blue" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" result="blueDisp"/>'
                    + '<feComposite in="redDisp" in2="greenDisp" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="rg"/>'
                    + '<feComposite in="rg" in2="blueDisp" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>'
                    + '</filter>';
                pagerTabsBar.classList.add('tm-pager-refract');
            };
            buildFilter();
            if (window.ResizeObserver) {
                const observer = new ResizeObserver(() => {
                    if (!pagerTabsBar.isConnected) {
                        observer.disconnect();
                        return;
                    }
                    buildFilter();
                });
                observer.observe(pagerTabsBar);
            }
        };
        setupLensRefraction();
        let pagerActiveIndex = 0;
        let pagerProgress = 0;
        let pagerAnimating = false;
        let pagerPendingIndex = null;
        let pagerRafId = 0;
        const setPagerActive = index => {
            pagerActiveIndex = Math.max(0, Math.min(2, index));
            pagerTabs.forEach((tab, tabIndex) => tab.classList.toggle('active', tabIndex === pagerActiveIndex));
        };
        const showPagerPage = index => {
            pagerPages.forEach((page, pageIndex) => page.classList.toggle('tm-pager-page-active', pageIndex === index));
        };
        const updatePagerVisual = (progress, lift, stretch) => {
            pagerTabsBar.style.setProperty('--pager-index', progress.toFixed(4));
            pagerTabsBar.style.setProperty('--pager-stretch', stretch.toFixed(4));
            pagerTabsBar.style.setProperty('--pager-lift', lift.toFixed(4));
            pagerTabs.forEach((tab, tabIndex) => {
                const zoom = 1 + Math.max(0, 1 - Math.abs(progress - tabIndex)) * 0.22 * lift;
                tab.style.transform = zoom > 1.005 ? `scale(${zoom.toFixed(3)})` : '';
            });
        };
        const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
        const springEase = t => {
            const c = 1.35;
            return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
        };
        const goToPagerPage = index => {
            const target = Math.max(0, Math.min(2, index));
            if (pagerAnimating) {
                pagerPendingIndex = target;
                return;
            }
            const from = pagerProgress;
            const distance = target - from;
            pagerAnimating = true;
            setPagerActive(target);
            pagerTabsBar.classList.add('tm-pager-live');
            showPagerPage(target);
            const duration = distance === 0 ? 420 : 460 + Math.abs(distance) * 140;
            const startAt = performance.now();
            let lastProgress = from;
            const frame = now => {
                const t = Math.min(1, (now - startAt) / duration);
                const eased = distance === 0 ? 0 : springEase(t);
                const progress = from + distance * eased;
                const lift = t < 0.18 ? easeOutCubic(t / 0.18)
                    : t > 0.72 ? Math.max(0, 1 - easeOutCubic((t - 0.72) / 0.28))
                    : 1;
                const velocity = Math.abs(progress - lastProgress);
                lastProgress = progress;
                const stretch = 1 + Math.min(0.16, velocity * 1.15) * lift;
                pagerProgress = progress;
                updatePagerVisual(progress, lift, stretch);
                if (t < 1) {
                    pagerRafId = requestAnimationFrame(frame);
                    return;
                }
                pagerProgress = target;
                updatePagerVisual(target, 0, 1);
                pagerTabsBar.classList.remove('tm-pager-live');
                pagerAnimating = false;
                if (pagerPendingIndex !== null && pagerPendingIndex !== target) {
                    const pending = pagerPendingIndex;
                    pagerPendingIndex = null;
                    goToPagerPage(pending);
                } else {
                    pagerPendingIndex = null;
                }
            };
            cancelAnimationFrame(pagerRafId);
            pagerRafId = requestAnimationFrame(frame);
        };
        pagerTabs.forEach(tab => tab.addEventListener('click', () => {
            goToPagerPage(Number(tab.dataset.page));
        }));
        showPagerPage(0);
        updatePagerVisual(0, 0, 1);
        document.getElementById('tm-save-config').addEventListener('click', saveConfig);
        document.getElementById('tm-close-config').addEventListener('click', () => {
            document.getElementById('tm-config-overlay')?.remove();
        });
        document.getElementById('tm-auto-read').addEventListener('change', event => {
            document.getElementById('tm-full-read').disabled = !event.target.checked;
        });
        document.getElementById('tm-multi-account').addEventListener('change', event => {
            document.getElementById('tm-account-count').disabled = !event.target.checked;
            document.getElementById('tm-account-names').disabled = !event.target.checked;
            document.getElementById('tm-topics-count').disabled = event.target.checked;
            document.getElementById('tm-multi-topics-count').disabled = !event.target.checked;
        });
        document.getElementById('tm-config-overlay').addEventListener('click', event => {
            if (event.target.id === 'tm-config-overlay')
                event.target.remove();
        });
    }
    function readNumberInput(id, fallback, minimum, maximum) {
        const element = document.getElementById(id);
        const rawValue = element?.value ?? '';
        let value = rawValue === '' ? fallback : Number(rawValue);
        if (!Number.isFinite(value))
            value = fallback;
        if (typeof minimum === 'number')
            value = Math.max(minimum, value);
        if (typeof maximum === 'number')
            value = Math.min(maximum, value);
        return value;
    }
    function saveConfig() {
        const previousMultiAccount = isMultiAccountMode();
        const multiAccount = document.getElementById('tm-multi-account').checked;
        const postSeconds = readNumberInput('tm-post-interval', 2, 1, 120);
        const autoRead = document.getElementById('tm-auto-read').checked;
        gmSet('globalSettings', {
            topicsToRead: Math.round(readNumberInput('tm-topics-count', 1, 1, 200)),
            multiTopicsToRead: Math.round(readNumberInput('tm-multi-topics-count', 1, 1, 200)),
            queueFetchPages: Math.round(readNumberInput('tm-queue-pages', 3, 1, 30)),
            autoRead,
            fullRead: autoRead ? document.getElementById('tm-full-read').checked : false,
            randomOrder: document.getElementById('tm-random-order').checked,
            betweenPostDelay: Math.round(postSeconds * 1000),
            browseMinutes: Math.round(readNumberInput('tm-browse-minutes', 60, 1, 600)),
            restMinutes: Math.round(readNumberInput('tm-rest-minutes', 10, 1, 180)),
            normalReadSeconds: Math.round(readNumberInput('tm-normal-read-seconds', 25, 3, 300)),
            fullReadMaxMinutes: Math.round(readNumberInput('tm-full-read-max-minutes', 10, 1, 120)),
            maxCommentLimit: Math.round(readNumberInput('tm-max-comment-limit', 5000, 0, 100000)),
            multiAccount,
            accountCount: Math.round(readNumberInput('tm-account-count', 1, 1, 20)),
            accountNames: document.getElementById('tm-account-names').value.trim(),
            autoLike: document.getElementById('tm-auto-like').checked,
            dailyLikesLimit: Math.round(readNumberInput('tm-likes-limit', 2, 1, 50)),
        });
        settingsCache = null;
        document.getElementById('tm-config-overlay')?.remove();
        showStatusFlash(multiAccount !== previousMultiAccount && gmGet('scriptEnabled', false)
            ? '设置已保存，多账号模式下轮生效'
            : '设置已保存', 2200);
    }
    async function loadReadTopics() {
        await ensureAuthState();
        if (!currentUsername) {
            readTopics = [];
            readTopicsKey = null;
            return;
        }
        readTopicsKey = `readTopics_${currentUsername}`;
        readTopics = gmGet(readTopicsKey, []);
        if (!Array.isArray(readTopics))
            readTopics = [];
        readTopicsSet = new Set(readTopics.map(String));
        clearReadTopicsIfNewDay();
        console.log(`[已读] 加载用户 ${currentUsername} 阅读历史：${readTopics.length} 篇`);
    }
    function isTopicRead(topicId) {
        return readTopicsSet.has(String(topicId));
    }
    function flushReadTopics() {
        if (readTopicsFlushTimer) {
            clearTimeout(readTopicsFlushTimer);
            readTopicsFlushTimer = null;
        }
        if (!readTopicsDirty)
            return;
        readTopicsDirty = false;
        if (readTopicsKey && Array.isArray(readTopics)) {
            try {
                gmSet(readTopicsKey, readTopics);
            }
            catch (error) {
                console.warn('[已读] 写入失败', error);
            }
        }
    }
    function markTopicRead(topicId) {
        if (!Array.isArray(readTopics) || !readTopicsKey)
            return;
        const id = String(topicId);
        if (readTopicsSet.has(id))
            return;
        readTopicsSet.add(id);
        readTopics.push(id);
        if (readTopics.length > 1000) {
            readTopics = readTopics.slice(-1000);
            readTopicsSet = new Set(readTopics.map(String));
        }
        readTopicsDirty = true;
        if (!readTopicsFlushTimer)
            readTopicsFlushTimer = setTimeout(flushReadTopics, 30000);
        console.log(`[已读] 标记帖子 ${id}`);
    }
    function clearReadTopicsIfNewDay() {
        if (!currentUsername)
            return;
        const dayKey = accountGmKey('readTopicsDay');
        const lastDay = gmGet(dayKey, null);
        const today = getToday();
        if (lastDay !== today) {
            flushReadTopics();
            if (readTopicsKey)
                gmSet(readTopicsKey, []);
            readTopics = [];
            readTopicsSet = new Set();
            gmSet(dayKey, today);
        }
    }
    const RequestManager = {
        lastRequestAt: 0,
        inFlight: new Map(),
        async run(key, callback, { minInterval = 1200, retries = 2, backoffBase = 1200, jitter = 250 } = {}) {
            if (this.inFlight.has(key))
                return this.inFlight.get(key);
            const runner = (async () => {
                for (let attempt = 0; attempt <= retries; attempt++) {
                    const wait = minInterval - (Date.now() - this.lastRequestAt) + randInt(0, jitter);
                    if (wait > 0)
                        await sleep(wait);
                    try {
                        this.lastRequestAt = Date.now();
                        return await callback();
                    }
                    catch (error) {
                        if (error?.status === 401)
                            throw error;
                        if (attempt >= retries)
                            throw error;
                        const delay = error?.retryAfterMs > 0
                            ? error.retryAfterMs
                            : backoffBase * Math.pow(2, attempt) + randInt(100, 600);
                        await sleep(delay);
                    }
                }
                return null;
            })();
            this.inFlight.set(key, runner);
            try {
                return await runner;
            }
            finally {
                this.inFlight.delete(key);
            }
        },
    };
    function getLastFetchedPage() {
        return accountSsGet('lastFetchedPage', 0);
    }
    function saveLastFetchedPage(page) {
        accountSsSet('lastFetchedPage', page);
    }
    function getStartPage() {
        const last = getLastFetchedPage();
        return last > 0 ? last + 1 : 0;
    }
    function resetPageProgress() {
        accountSsSet('lastFetchedPage', 0);
    }
    async function fetchTopicListPage(endpoint, page) {
        const response = await fetchWithTimeout(`/${endpoint}.json?no_definitions=true&page=${page}`, {
            credentials: 'include',
            cache: 'no-store',
        });
        if (response.status === 401) {
            throw createHttpError(response.status, '登录状态已失效');
        }
        if (response.status === 403) {
            throw createHttpError(403, '请求被拦截(403)');
        }
        if (response.status === 429) {
            const retryAfterSeconds = Number(response.headers.get('Retry-After')) || 3;
            throw createHttpError(429, '请求过于频繁', retryAfterSeconds * 1000);
        }
        if (response.status >= 500) {
            throw createHttpError(response.status, `服务器错误 ${response.status}`);
        }
        if (!response.ok) {
            throw createHttpError(response.status, `请求失败 ${response.status}`);
        }
        return response.json();
    }
    async function buildQueue(desiredCount) {
        updateRunningStatus('正在获取帖子...');
        const settings = getSettings();
        const maxPages = Math.max(1, settings.queueFetchPages || DEFAULT_SETTINGS.queueFetchPages);
        let startPage = getStartPage();
        let page = startPage;
        let maxPage = startPage + maxPages - 1;
        let topicList = [];
        let emptyCount = 0;
        let retryCount = 0;
        let totalSkipped = 0;
        const seenIds = new Set();
        function filterTopics(topics) {
            const commentLimit = Number(settings.maxCommentLimit ?? DEFAULT_SETTINGS.maxCommentLimit);
            return topics.filter(topic => {
                const id = String(topic.id);
                if (seenIds.has(id))
                    return false;
                seenIds.add(id);
                if (isTopicRead(id) || currentRunSkipped.has(id)) {
                    totalSkipped++;
                    return false;
                }
                if (topic.pinned || topic.closed || topic.archived || topic.visible === false) {
                    totalSkipped++;
                    return false;
                }
                if (commentLimit > 0 && topic.posts_count >= commentLimit) {
                    totalSkipped++;
                    return false;
                }
                return true;
            });
        }
        async function requestPage(endpoint, currentPage) {
            return RequestManager.run(`${currentUsername}:${endpoint}-p${currentPage}`, () => fetchTopicListPage(endpoint, currentPage), {
                minInterval: 800,
                retries: 0,
            });
        }
        async function handleFetchError(error) {
            if (error?.status === 401) {
                currentUsername = null;
                authStateLoaded = true;
                stopScriptFlags();
                removeSwitchIcon();
                showStatusFlash('登录状态已失效，请重新登录', 3000);
                return 'stop';
            }
            if (error?.status === 429) {
                showStatusFlash('请求过于频繁，正在稍后重试', 1800);
            }
            retryCount++;
            if (error?.retryAfterMs > 0)
                await sleep(error.retryAfterMs);
            else
                await randomDelay(1000, 2000);
            return 'retry';
        }
        async function fetchPageLoop(endpoint, label, pageLimit, allowStartPageFallback, showSkipped) {
            while (topicList.length < desiredCount &&
                retryCount < CONFIG.article.retryLimit &&
                page <= pageLimit) {
                try {
                    const data = await requestPage(endpoint, page);
                    const topics = data?.topic_list?.topics || [];
                    if (topics.length === 0) {
                        emptyCount++;
                        if (emptyCount >= 3)
                            break;
                        if (allowStartPageFallback && startPage > 0 && topicList.length < desiredCount) {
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
                    updateRunningStatus(`${label} ${topicList.length}/${desiredCount}` +
                        (showSkipped ? `（跳过 ${totalSkipped}）` : ''));
                    page++;
                    if (topicList.length < desiredCount && page <= pageLimit)
                        await randomDelay(300, 600);
                }
                catch (error) {
                    if (await handleFetchError(error) === 'stop')
                        return 'stop';
                }
            }
            return 'ok';
        }
        if (await fetchPageLoop('new', '新帖', maxPage, true, true) === 'stop')
            return [];
        saveLastFetchedPage(page - 1);
        if (topicList.length < desiredCount) {
            showStatusFlash(topicList.length === 0 ? '无新帖，切换最新...' : '新帖不足，补充最新...');
            page = 0;
            emptyCount = 0;
            retryCount = 0;
            if (await fetchPageLoop('latest', '最新', maxPages - 1, false, false) === 'stop')
                return [];
        }
        if (settings.randomOrder && topicList.length > 1) {
            topicList = shuffleArray(topicList);
        }
        const result = topicList.slice(0, desiredCount);
        console.log(`[队列] 获取 ${result.length} 篇，跳过 ${totalSkipped} 篇`);
        return result;
    }
    async function getNextTopic() {
        let queue = accountSsGet('topicList', []);
        let queueChanged = false;
        while (queue.length > 0) {
            const topic = queue.shift();
            queueChanged = true;
            if (!isTopicRead(topic.id) &&
                !currentRunSkipped.has(String(topic.id))) {
                accountSsSet('topicList', queue);
                return topic;
            }
        }
        if (queueChanged)
            accountSsSet('topicList', queue);
        const tasks = accountSsGet('tasks', null);
        const desiredCount = Math.max(1, tasks?.remainingTopics || tasks?.topicsToRead || getTopicsToRead());
        const newQueue = await buildQueue(desiredCount);
        if (newQueue.length === 0)
            return null;
        const topic = newQueue.shift();
        accountSsSet('topicList', newQueue);
        return topic;
    }
    function getPageWindow() {
        try {
            if (typeof unsafeWindow !== 'undefined' && unsafeWindow)
                return unsafeWindow;
        }
        catch { }
        return window;
    }
    async function waitForTopicNavigation(targetId, timeout = 5000) {
        const start = Date.now();
        const target = String(targetId);
        while (Date.now() - start < timeout) {
            if (hasRenderedTopicContent(target))
                return true;
            await sleep(120);
        }
        return false;
    }
    async function softNavigateTo(url, topicId) {
        const path = new URL(url, location.href).pathname;
        const pageWindow = getPageWindow();
        let routed = false;
        if (!routed) {
            try {
                const container = pageWindow.Discourse?.__container__;
                const router = container?.lookup?.('router:main') || container?.lookup?.('service:router');
                if (router?.transitionTo) {
                    router.transitionTo(path);
                    routed = true;
                }
            }
            catch { }
        }
        if (!routed) {
            try {
                const existingLink = Array.from(document.querySelectorAll('a[href*="/t/"]')).find(element => {
                    try {
                        const segments = new URL(element.getAttribute('href'), location.href).pathname.split('/');
                        return segments.includes(String(topicId));
                    }
                    catch {
                        return false;
                    }
                });
                if (existingLink) {
                    existingLink.click();
                    routed = true;
                }
            }
            catch { }
        }
        if (routed && await waitForTopicNavigation(topicId, 3500))
            return true;
        location.assign(url);
        return false;
    }
    function getElementPostNumber(element) {
        const id = element.id || element.closest('[id^="post_"]')?.id || '';
        const match = id.match(/post_(\d+)/);
        const fromId = match ? parseInt(match[1], 10) : 0;
        return Number.isFinite(fromId) && fromId > 0 ? fromId : 0;
    }
    function getLoadedMaxPostNumber() {
        return getTopicPostElements().reduce((maximum, element) => {
            return Math.max(maximum, getElementPostNumber(element));
        }, 0);
    }
    async function getCurrentTopicMaxPostNumber() {
        const topicId = getCurrentTopicId();
        if (!topicId)
            return getLoadedMaxPostNumber();
        if (cachedMaxPostTopicId === topicId && Number.isFinite(cachedMaxPostNumber)) {
            return cachedMaxPostNumber;
        }
        try {
            const response = await fetchWithTimeout(`/t/${topicId}.json`, {
                credentials: 'include',
                cache: 'no-store',
            });
            const data = response.ok ? await response.json() : null;
            const maximum = Number(data?.highest_post_number || data?.posts_count || 0);
            cachedMaxPostTopicId = topicId;
            cachedMaxPostNumber = Number.isFinite(maximum) && maximum > 0
                ? maximum
                : getLoadedMaxPostNumber();
            return cachedMaxPostNumber;
        }
        catch {
            return getLoadedMaxPostNumber();
        }
    }
    function getTopicProgressSnapshot() {
        return {
            scrollHeight: getScrollHeight(),
            postCount: getTopicPostElements().length,
            maxLoadedPostNumber: getLoadedMaxPostNumber(),
        };
    }
    function hasTopicProgressChanged(previous, current) {
        return current.scrollHeight > previous.scrollHeight + 50 ||
            current.postCount > previous.postCount ||
            current.maxLoadedPostNumber > previous.maxLoadedPostNumber;
    }
    function parseCssPixels(value) {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    function isBlueTimelineColor(value) {
        const rgb = String(value || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
        if (!rgb)
            return false;
        const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]);
        return alpha > 0.35 && Number(rgb[3]) >= 120 && Number(rgb[2]) >= 90 && Number(rgb[1]) <= 100;
    }
    function isBlueDotStyle(style, rect = null) {
        if (!style || style.display === 'none' || style.visibility === 'hidden')
            return false;
        if (Number(style.opacity || 1) < 0.2)
            return false;
        const width = parseCssPixels(style.width) || rect?.width || 0;
        const height = parseCssPixels(style.height) || rect?.height || 0;
        const radius = parseCssPixels(style.borderTopLeftRadius);
        if (width < 4 || width > 18 || height < 4 || height > 18 ||
            Math.abs(width - height) > 6 || radius < Math.min(width, height) * 0.35)
            return false;
        return [style.backgroundColor, style.borderColor, style.color].some(isBlueTimelineColor);
    }
    function hasUnreadTimelineBlueDot() {
        const containers = Array.from(document.querySelectorAll(
            '.topic-timeline, .timeline-scrollarea, .timeline-container, .timeline-replies, .topic-navigation'
        ));
        if (!containers.length)
            return false;
        const roots = containers.filter(container =>
            !containers.some(other => other !== container && other.contains(container)));
        return roots.some(container =>
            Array.from(container.querySelectorAll('*')).some(element => {
                const rect = element.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0)
                    return false;
                if (isBlueDotStyle(getComputedStyle(element), rect))
                    return true;
                return ['::before', '::after'].some(pseudo => {
                    const style = getComputedStyle(element, pseudo);
                    return style?.content !== 'none' && isBlueDotStyle(style);
                });
            }));
    }
    async function waitForBlueDotDisappear(topicId, runId, flowToken, timeoutMs = 5000) {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            if (!hasUnreadTimelineBlueDot())
                return true;
            if (!isTopicFlowActive(runId, topicId, flowToken))
                return false;
            await sleep(500);
        }
        return !hasUnreadTimelineBlueDot();
    }
    async function waitForStableBottom(topicId, runId, flowToken, requireFullContent, normalDeadlineAt = Number.POSITIVE_INFINITY) {
        const targetMaximum = requireFullContent
            ? await getCurrentTopicMaxPostNumber()
            : 0;
        let stableSince = 0;
        let previous = getTopicProgressSnapshot();
        while (isTopicFlowActive(runId, topicId, flowToken)) {
            if (!isScrolling || scrollingOwnerToken !== flowToken)
                return false;
            if (!isNearBottom())
                return false;
            const current = getTopicProgressSnapshot();
            const progressChanged = hasTopicProgressChanged(previous, current);
            const fullContentReady = !requireFullContent ||
                targetMaximum <= 0 ||
                current.maxLoadedPostNumber >= targetMaximum;
            if (progressChanged || !fullContentReady)
                return false;
            if (!stableSince)
                stableSince = Date.now();
            if (!requireFullContent && Date.now() >= normalDeadlineAt)
                return true;
            if (Date.now() - stableSince >= CONFIG.scroll.bottomHoldMs)
                return true;
            previous = current;
            await sleep(CONFIG.scroll.bottomCheckInterval);
        }
        return false;
    }
    function getScrollPlan() {
        return {
            step: randInt(CONFIG.scroll.minStep, CONFIG.scroll.maxStep),
            delay: randInt(CONFIG.scroll.frameDelayMin, CONFIG.scroll.frameDelayMax),
        };
    }
    function accumulateTime() {
        const now = Date.now();
        accumulatedTime += now - lastActionTime;
        lastActionTime = now;
        if (now - lastAccumulatedTimeSaveAt >= 5000) {
            accountSsSet('accumulatedTime', accumulatedTime);
            lastAccumulatedTimeSaveAt = now;
        }
        if (accumulatedTime >= getBrowseTimeMs()) {
            accumulatedTime = 0;
            accountSsSet('accumulatedTime', 0);
            lastAccumulatedTimeSaveAt = now;
            return true;
        }
        return false;
    }
    async function pauseForRest() {
        isScrolling = false;
        isResting = true;
        const restMs = getRestTimeMs();
        const minutes = Math.max(1, Math.floor(restMs / 60000));
        updateRunningStatus(`休息中，${minutes} 分钟后继续...`);
        const restEndAt = Date.now() + restMs;
        while (Date.now() < restEndAt) {
            if (!gmGet('scriptEnabled', false) || !ssGet('autoRunning', false)) {
                isResting = false;
                updateRunningStatus(null);
                return false;
            }
            await sleep(Math.min(1000, restEndAt - Date.now()));
        }
        isResting = false;
        if (!gmGet('scriptEnabled', false) || !ssGet('autoRunning', false)) {
            updateRunningStatus(null);
            return false;
        }
        lastActionTime = Date.now();
        showStatusFlash('继续阅读', 1200);
        updateRunningStatus('阅读中...');
        return true;
    }
    async function waitForTopicReady(topicId, runId, flowToken, timeout = 15000) {
        const startedAt = Date.now();
        let readySince = 0;
        updateRunningStatus('等待帖子加载...');
        while (Date.now() - startedAt < timeout) {
            if (!isTopicFlowActive(runId, topicId, flowToken)) {
                return { status: 'cancelled', reason: 'flow-inactive' };
            }
            if (isTopicDeletedOrMissing())
                return { status: 'failed', reason: 'topic-deleted' };
            const contentReady = hasRenderedTopicContent(topicId);
            if (contentReady) {
                if (!readySince)
                    readySince = Date.now();
                if (Date.now() - readySince >= 400) {
                    if (pendingTopicNavigation?.topicId === topicId)
                        pendingTopicNavigation = null;
                    return { status: 'ready', reason: 'topic-content-ready' };
                }
            }
            else {
                readySince = 0;
            }
            await sleep(200);
        }
        return { status: 'failed', reason: 'topic-content-not-ready' };
    }
    async function simulateReading(topicId, runId, flowToken) {
        if (isScrolling) {
            console.log('[阅读] 已有阅读流程运行，忽略本次重复调用');
            return { status: 'busy', reason: 'scrolling-busy' };
        }
        const readyResult = await waitForTopicReady(topicId, runId, flowToken);
        if (readyResult.status !== 'ready')
            return readyResult;
        if (!isTopicFlowActive(runId, topicId, flowToken)) {
            return { status: 'cancelled', reason: 'flow-inactive' };
        }
        const settings = getSettings();
        const fullRead = settings.fullRead;
        const normalTargetMs = getNormalReadMaxMs();
        const hardLimitMs = fullRead
            ? getFullReadMaxMs()
            : Math.max(normalTargetMs + 15000, normalTargetMs * 2);
        scrollingOwnerToken = flowToken;
        isScrolling = true;
        scrollStartTime = Date.now();
        lastActionTime = Date.now();
        updateRunningStatus('阅读中...');
        try {
            if (fullRead) {
                window.scrollTo({ top: 0, behavior: 'auto' });
                await sleep(300);
            }
            let normalDeadlineAt = scrollStartTime + normalTargetMs;
            let lastObservedScrollTop = getScrollTop();
            let lastProgressScrollTop = lastObservedScrollTop;
            let lastProgressAt = Date.now();
            let hasMovedDown = false;
            let maxReachedScrollTop = lastObservedScrollTop;
            let lastScrollHeight = getScrollHeight();
            let lastGuardCheckAt = 0;
            let lastBottomCheckAt = 0;
            let nearBottom = false;
            let lastRestCheckAt = Date.now();
            let loops = 0;
            while (isScrolling && scrollingOwnerToken === flowToken) {
                loops++;
                if (!isTopicFlowActive(runId, topicId, flowToken)) {
                    return { status: 'cancelled', reason: 'flow-inactive' };
                }
                const elapsed = Date.now() - scrollStartTime;
                if (elapsed > hardLimitMs || loops > Math.ceil(hardLimitMs / 10) + 1000) {
                    console.warn('[阅读] 超时或循环次数超限');
                    return { status: 'failed', reason: 'read-timeout' };
                }
                const plan = getScrollPlan();
                window.scrollBy({ top: plan.step, behavior: 'smooth' });
                const currentScrollTop = getScrollTop();
                if (Date.now() - lastGuardCheckAt >= 200) {
                    lastGuardCheckAt = Date.now();
                    const scrollHeightNow = getScrollHeight();
                    if (scrollHeightNow < lastScrollHeight - 50) {
                        maxReachedScrollTop = Math.max(currentScrollTop,
                            maxReachedScrollTop - (lastScrollHeight - scrollHeightNow));
                    }
                    lastScrollHeight = scrollHeightNow;
                    if (currentScrollTop > maxReachedScrollTop) {
                        maxReachedScrollTop = currentScrollTop;
                    }
                    else if (maxReachedScrollTop - currentScrollTop > 160 &&
                        currentScrollTop < getMaxScrollY() - 160) {
                        window.scrollTo(0, Math.min(maxReachedScrollTop, getMaxScrollY()));
                    }
                }
                if (currentScrollTop > lastObservedScrollTop + 1)
                    hasMovedDown = true;
                lastObservedScrollTop = currentScrollTop;
                if (currentScrollTop > lastProgressScrollTop + 2) {
                    lastProgressScrollTop = currentScrollTop;
                    lastProgressAt = Date.now();
                }
                else if (Date.now() - lastProgressAt > 15000 && hasUnreadTimelineBlueDot()) {
                    return { status: 'failed', reason: 'blue-dot-blocked' };
                }
                if (Date.now() - lastBottomCheckAt >= 200) {
                    lastBottomCheckAt = Date.now();
                    nearBottom = isNearBottom();
                }
                const canStartBottomHold = hasMovedDown || !isPageScrollable();
                if (canStartBottomHold && nearBottom) {
                    const bottomStable = await waitForStableBottom(topicId, runId, flowToken, fullRead, normalDeadlineAt);
                    if (!isTopicFlowActive(runId, topicId, flowToken)) {
                        return { status: 'cancelled', reason: 'flow-inactive' };
                    }
                    if (bottomStable) {
                        const blueDotCleared = await waitForBlueDotDisappear(topicId, runId, flowToken, 5000);
                        if (!isTopicFlowActive(runId, topicId, flowToken)) {
                            return { status: 'cancelled', reason: 'flow-inactive' };
                        }
                        if (!blueDotCleared) {
                            return { status: 'failed', reason: 'blue-dot-blocked' };
                        }
                        return {
                            status: 'success',
                            reason: fullRead
                                ? 'full-bottom-hold-complete'
                                : 'normal-bottom-hold-complete',
                        };
                    }
                }
                if (!fullRead && elapsed >= normalTargetMs) {
                    return { status: 'success', reason: 'normal-time-complete' };
                }
                await sleep(plan.delay);
                if (!isTopicFlowActive(runId, topicId, flowToken)) {
                    return { status: 'cancelled', reason: 'flow-inactive' };
                }
                if (Math.random() < CONFIG.scroll.fastScrollChance) {
                    window.scrollBy({
                        top: randInt(CONFIG.scroll.fastScrollMin, CONFIG.scroll.fastScrollMax),
                        behavior: 'smooth',
                    });
                    await sleep(200);
                    if (!isTopicFlowActive(runId, topicId, flowToken)) {
                        return { status: 'cancelled', reason: 'flow-inactive' };
                    }
                }
                if (Date.now() - lastRestCheckAt >= 500 &&
                    (lastRestCheckAt = Date.now(), accumulateTime())) {
                    if (!await pauseForRest()) {
                        return { status: 'cancelled', reason: 'rest-cancelled' };
                    }
                    if (!isTopicFlowActive(runId, topicId, flowToken)) {
                        return { status: 'cancelled', reason: 'flow-inactive' };
                    }
                    isScrolling = true;
                    scrollingOwnerToken = flowToken;
                    scrollStartTime = Date.now();
                    normalDeadlineAt = scrollStartTime + normalTargetMs;
                    lastProgressScrollTop = getScrollTop();
                    lastProgressAt = Date.now();
                    maxReachedScrollTop = lastProgressScrollTop;
                    lastScrollHeight = getScrollHeight();
                }
            }
            return { status: 'cancelled', reason: 'scrolling-stopped' };
        }
        catch (error) {
            console.error('[阅读] 异常:', error);
            return { status: 'failed', reason: 'exception', error };
        }
        finally {
            if (scrollingOwnerToken === flowToken) {
                scrollingOwnerToken = 0;
                isScrolling = false;
            }
        }
    }
    function triggerPasskey() {
        const buttons = document.querySelectorAll('button, .btn, [role="button"]');
        for (const button of buttons) {
            const text = (button.textContent || '').trim();
            if (/通行密钥|passkey/i.test(text) && !button.disabled && isVisibleElement(button)) {
                button.click();
                ssSet('passkeyLastClickAt', Date.now());
                return true;
            }
        }
        return false;
    }
    function waitAndTriggerPasskey(force = false) {
        if (passkeyTimer || !shouldContinueMultiFlow())
            return;
        if (!force && Date.now() - Number(ssGet('passkeyLastClickAt', 0) || 0) < 60000)
            return;
        const settings = getSettings();
        const accountIndex = getCurrentAcctIdx();
        const total = getAccountTotal(settings);
        showStatusFlash(`🔑 账号 ${accountIndex + 1}/${total}，请完成通行密钥验证`, 10000);
        if (isLoginPage() && triggerPasskey())
            return;
        let attempts = 0;
        passkeyTimer = setInterval(() => {
            attempts++;
            if (!isMultiRunActive() || !isLoginPage() || triggerPasskey() || attempts >= 600) {
                clearInterval(passkeyTimer);
                passkeyTimer = null;
                return;
            }
            if (attempts % 100 === 0)
                showStatusFlash(`🔑 账号 ${accountIndex + 1}/${total}，请完成通行密钥验证`, 10000);
        }, 100);
    }
    function waitForElement(selector, timeout = 6000) {
        return new Promise(resolve => {
            const existing = document.querySelector(selector);
            if (existing) {
                resolve(existing);
                return;
            }
            const startedAt = Date.now();
            const timer = setInterval(() => {
                const element = document.querySelector(selector);
                if (element) {
                    clearInterval(timer);
                    resolve(element);
                }
                else if (Date.now() - startedAt >= timeout) {
                    clearInterval(timer);
                    resolve(null);
                }
            }, 50);
        });
    }
    function findLogoutButton() {
        return document.querySelector('.logout .profile-tab-btn') ||
            Array.from(document.querySelectorAll('button, a, [role="button"]'))
                .find(element => ['退出', '退出登录', '登出'].includes((element.textContent || '').trim())) ||
            null;
    }
    async function logout() {
        if (!document.querySelector('#toggle-current-user')) {
            await ensureAuthState(true);
            return !currentUsername;
        }
        const deadline = Date.now() + 20000;
        const avatar = await waitForElement('#toggle-current-user', 6000);
        if (!avatar)
            return false;
        try {
            avatar.click();
        }
        catch {
            return false;
        }
        let logoutButton = null;
        let tabClicked = false;
        const menuDeadline = Date.now() + 9000;
        while (Date.now() < menuDeadline && !logoutButton) {
            logoutButton = findLogoutButton();
            if (logoutButton)
                break;
            if (!tabClicked) {
                const tab = document.querySelector('.bottom-tabs .user-menu-tab');
                if (tab) {
                    tabClicked = true;
                    try {
                        tab.click();
                    }
                    catch {
                        return false;
                    }
                    continue;
                }
            }
            await sleep(50);
        }
        if (!logoutButton)
            return false;
        try {
            logoutButton.click();
        }
        catch {
            return false;
        }
        while (Date.now() < deadline && document.querySelector('#toggle-current-user'))
            await sleep(50);
        await ensureAuthState(true);
        return !currentUsername && !document.querySelector('#toggle-current-user');
    }
    function isLiked(likeButton) {
        if (!likeButton)
            return false;
        const title = likeButton.getAttribute('title') || '';
        return likeButton.classList.contains('has-like') ||
            likeButton.getAttribute('aria-pressed') === 'true' ||
            title.includes('删除') ||
            title.includes('移除');
    }
    async function tryLike(runId, topicId) {
        const deadline = Date.now() + 8000;
        const selector = '.discourse-reactions-reaction-button button.btn-toggle-reaction-like';
        try {
            const tasks = accountSsGet('tasks', null);
            if (!tasks || tasks.username !== currentUsername || !tasks.autoLike || !(tasks.remainingLikes > 0))
                return;
            if (Math.random() < 0.5)
                return;
            await randomDelay(800, 1500);
            if (!isBrowseRunActive(runId) || getCurrentTopicId() !== topicId || Date.now() > deadline)
                return;
            const posts = shuffleArray(Array.from(document.querySelectorAll('.topic-post'))
                .filter(post => {
                    const button = post.querySelector(selector);
                    return button && !isLiked(button) &&
                        button.getBoundingClientRect().top >= -40;
                }));
            for (const post of posts) {
                if (!isBrowseRunActive(runId) || getCurrentTopicId() !== topicId || Date.now() > deadline)
                    return;
                const current = accountSsGet('tasks', null);
                if (!current || !(current.remainingLikes > 0))
                    return;
                const likeButton = post.querySelector(selector);
                if (!likeButton || isLiked(likeButton))
                    continue;
                if (likeButton.getBoundingClientRect().bottom > window.innerHeight)
                    likeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                await randomDelay(800, 1200);
                if (!isBrowseRunActive(runId) || getCurrentTopicId() !== topicId || Date.now() > deadline)
                    return;
                const freshTasks = accountSsGet('tasks', null);
                if (!freshTasks || !(freshTasks.remainingLikes > 0))
                    return;
                const freshButton = post.querySelector(selector);
                if (!freshButton || isLiked(freshButton))
                    continue;
                freshButton.click();
                await randomDelay(800, 1200);
                const verifyButton = post.querySelector(selector);
                if (verifyButton && isLiked(verifyButton)) {
                    const latest = accountSsGet('tasks', null);
                    if (latest && latest.remainingLikes > 0) {
                        latest.remainingLikes--;
                        latest.stats = latest.stats || { startTime: Date.now() };
                        latest.stats.likesGiven = (latest.stats.likesGiven || 0) + 1;
                        accountSsSet('tasks', latest);
                        showStatusFlash(`👍 点赞成功！剩余 ${latest.remainingLikes} 次`, 2200);
                    }
                }
                await randomDelay(1000, 1500);
                break;
            }
        }
        catch (error) {
            console.warn('[点赞] 异常:', error);
        }
    }
    function startNavigationGuard() {
        stopNavigationGuard();
        pageLoadTime = Date.now();
        lastPageUrl = location.href;
        guardInterval = setInterval(async () => {
            if (!gmGet('scriptEnabled', false) || !ssGet('autoRunning', false)) {
                stopNavigationGuard();
                updateRunningStatus(null);
                return;
            }
            if (guardRecovering) {
                if (Date.now() - guardRecoverTime > 30000) {
                    guardRecovering = false;
                    resetReadingLocks();
                }
                else {
                    return;
                }
            }
            const now = Date.now();
            const currentUrl = location.href;
            if (currentUrl !== lastPageUrl) {
                pageLoadTime = now;
                lastPageUrl = currentUrl;
                return;
            }
            const timeOnPage = now - pageLoadTime;
            if (isResting)
                return;
            if (isTopicPage() && timeOnPage > GUARD.pageLoadTimeout && !hasRenderedTopicContent()) {
                if (isTopicDeletedOrMissing()) {
                    await recoverFromStuck();
                    return;
                }
                stopScriptFlags();
                showStatusFlash('帖子正文加载超时，已停止', 2500);
                return;
            }
            if (isTopicPage() && timeOnPage > GUARD.topicStuckTimeout && !isScrolling) {
                await recoverFromStuck();
            }
            if (!isTopicPage() && timeOnPage > GUARD.listStuckTimeout) {
                await recoverFromStuck();
            }
        }, GUARD.checkInterval);
    }
    function stopNavigationGuard() {
        if (guardInterval) {
            clearInterval(guardInterval);
            guardInterval = null;
        }
    }
    async function recoverFromStuck() {
        if (guardRecovering)
            return;
        guardRecovering = true;
        guardRecoverTime = Date.now();
        resetReadingLocks();
        try {
            await sleep(1000);
            if (!gmGet('scriptEnabled', false) || !ssGet('autoRunning', false)) {
                updateRunningStatus(null);
                return;
            }
            if (isTopicPage()) {
                clearProcessingLock();
                await startAutoReadFlow();
            }
            else {
                const next = await getNextTopic();
                if (!gmGet('scriptEnabled', false) || !ssGet('autoRunning', false))
                    return;
                if (next) {
                    listRecoverCount = 0;
                    await softNavigateTo(next.url, next.id);
                }
                else if (++listRecoverCount > 3) {
                    listRecoverCount = 0;
                    const tasks = accountSsGet('tasks', null);
                    if (tasks)
                        await handleTaskDone(tasks);
                    else {
                        stopScriptFlags();
                        showStatusFlash('无可用帖子，已停止', 2500);
                    }
                }
                else {
                    location.href = 'https://linux.do/new';
                }
            }
        }
        catch (error) {
            console.error('[守护] 恢复异常:', error);
        }
        finally {
            pageLoadTime = Date.now();
            guardRecovering = false;
        }
    }
    async function navigateToNextTopic(runId, delayMs = 0) {
        if (delayMs > 0)
            await sleep(delayMs);
        if (!isBrowseRunActive(runId))
            return;
        const next = await getNextTopic();
        if (!isBrowseRunActive(runId))
            return;
        if (next) {
            await softNavigateTo(next.url, next.id);
            return;
        }
        const tasks = accountSsGet('tasks', null);
        if (tasks)
            await handleTaskDone(tasks);
    }
    function scheduleTopicRetry(topicId, runId, delay = 1200) {
        setTimeout(() => {
            if (!isBrowseRunActive(runId))
                return;
            if (getCurrentTopicId() !== topicId)
                return;
            startAutoReadFlow();
        }, delay);
    }
    async function startAutoReadFlow() {
        const runId = browseRunId;
        if (!isBrowseRunActive(runId)) {
            updateRunningStatus(null);
            return;
        }
        const tasks = accountSsGet('tasks', null);
        if (!tasks || tasks.username !== currentUsername || !isTopicPage())
            return;
        const currentTopicId = getCurrentTopicId();
        if (!currentTopicId)
            return;
        if (tasks.remainingTopics <= 0) {
            await handleTaskDone(tasks);
            return;
        }
        if (String(accountSsGet('blockedTopicId', '')) === currentTopicId) {
            accountSsSet('blockedTopicId', null);
            currentRunSkipped.add(currentTopicId);
            markTopicRead(currentTopicId);
            showStatusFlash('过盾成功，跳过此帖读下一篇', 2200);
            await navigateToNextTopic(runId, getSettings().betweenPostDelay);
            return;
        }
        if (activeReadingTopicId === currentTopicId) {
            console.log(`[主流程] 帖子 ${currentTopicId} 已在阅读，忽略重复触发`);
            return;
        }
        if (tasks.processingTopicId === currentTopicId &&
            tasks.processingInstanceId === PAGE_INSTANCE_ID &&
            tasks.processingStart &&
            Date.now() - tasks.processingStart < 300000) {
            return;
        }
        const flowToken = ++activeReadingFlowToken;
        activeReadingTopicId = currentTopicId;
        tasks.processingTopicId = currentTopicId;
        tasks.processingStart = Date.now();
        tasks.processingInstanceId = PAGE_INSTANCE_ID;
        tasks.retryCounts = tasks.retryCounts || {};
        accountSsSet('tasks', tasks);
        try {
            await randomDelay(600, 1800);
            if (!isTopicFlowActive(runId, currentTopicId, flowToken)) {
                clearProcessingLock(currentTopicId, PAGE_INSTANCE_ID);
                return;
            }
            let readResult;
            if (tasks.autoRead) {
                readResult = await simulateReading(currentTopicId, runId, flowToken);
            }
            else {
                const readyResult = await waitForTopicReady(currentTopicId, runId, flowToken);
                if (readyResult.status !== 'ready') {
                    readResult = readyResult;
                }
                else {
                    updateRunningStatus('停留阅读中...');
                    await sleep(Math.min(5000, getNormalReadMaxMs()));
                    readResult = isTopicFlowActive(runId, currentTopicId, flowToken)
                        ? { status: 'success', reason: 'stay-complete' }
                        : { status: 'cancelled', reason: 'flow-inactive' };
                }
            }
            if (!isBrowseRunActive(runId)) {
                clearProcessingLock(currentTopicId, PAGE_INSTANCE_ID);
                updateRunningStatus(null);
                return;
            }
            const currentTasks = accountSsGet('tasks', null);
            if (!currentTasks || currentTasks.username !== currentUsername)
                return;
            if (currentTasks.processingTopicId !== currentTopicId ||
                currentTasks.processingInstanceId !== PAGE_INSTANCE_ID) {
                return;
            }
            currentTasks.processingTopicId = null;
            currentTasks.processingStart = null;
            currentTasks.processingInstanceId = null;
            currentTasks.retryCounts = currentTasks.retryCounts || {};
            if (readResult.status === 'busy' || readResult.status === 'cancelled') {
                accountSsSet('tasks', currentTasks);
                if (getCurrentTopicId() === currentTopicId && isBrowseRunActive(runId)) {
                    scheduleTopicRetry(currentTopicId, runId, 600);
                }
                return;
            }
            if (readResult.status !== 'success') {
                if (readResult.reason === 'blue-dot-blocked') {
                    delete currentTasks.retryCounts[currentTopicId];
                    accountSsSet('tasks', currentTasks);
                    accountSsSet('blockedTopicId', currentTopicId);
                    showStatusFlash('蓝点未消失，跳转过盾...', 3000);
                    if (tryRedirectToChallenge())
                        return;
                    accountSsSet('blockedTopicId', null);
                    currentRunSkipped.add(currentTopicId);
                    markTopicRead(currentTopicId);
                    showStatusFlash('过盾跳转太频繁，跳过此帖读下一篇', 2200);
                    await navigateToNextTopic(runId, getSettings().betweenPostDelay);
                    return;
                }
                if (readResult.reason === 'topic-deleted') {
                    delete currentTasks.retryCounts[currentTopicId];
                    accountSsSet('tasks', currentTasks);
                    currentRunSkipped.add(currentTopicId);
                    markTopicRead(currentTopicId);
                    showStatusFlash('帖子已删除，跳过读下一篇', 2200);
                    await navigateToNextTopic(runId, getSettings().betweenPostDelay);
                    return;
                }
                const retryCount = (currentTasks.retryCounts[currentTopicId] || 0) + 1;
                currentTasks.retryCounts[currentTopicId] = retryCount;
                if (retryCount <= CONFIG.article.topicReadRetryLimit) {
                    accountSsSet('tasks', currentTasks);
                    showStatusFlash(`页面尚未就绪，稍后重试（${retryCount}/${CONFIG.article.topicReadRetryLimit}）`, 1800);
                    scheduleTopicRetry(currentTopicId, runId, 1500);
                    return;
                }
                delete currentTasks.retryCounts[currentTopicId];
                accountSsSet('tasks', currentTasks);
                currentRunSkipped.add(currentTopicId);
                showStatusFlash('当前帖子多次阅读失败，已跳过', 2200);
                await navigateToNextTopic(runId, getSettings().betweenPostDelay);
                return;
            }
            delete currentTasks.retryCounts[currentTopicId];
            currentTasks.remainingTopics--;
            currentTasks.stats = currentTasks.stats || { startTime: Date.now() };
            currentTasks.stats.topicsRead = (currentTasks.stats.topicsRead || 0) + 1;
            accountSsSet('tasks', currentTasks);
            markTopicRead(currentTopicId);
            await tryLike(runId, currentTopicId);
            const latestTasks = accountSsGet('tasks', null);
            if (latestTasks) {
                currentTasks.remainingLikes = latestTasks.remainingLikes;
                currentTasks.stats = latestTasks.stats;
            }
            if (!isBrowseRunActive(runId)) {
                updateRunningStatus(null);
                return;
            }
            const total = currentTasks.totalTopics;
            const done = total - currentTasks.remainingTopics;
            const elapsed = Math.round((Date.now() - currentTasks.stats.startTime) / 60000);
            updateRunningStatus(`${currentTasks.multiAccount ? `账号 ${getDisplayAccountIndex() + 1}/${getAccountTotal()}` : '单账号'} | ${done}/${total} 篇 | 赞 ${currentTasks.stats.likesGiven || 0} 次 | ${elapsed} 分钟`);
            if (currentTasks.remainingTopics <= 0) {
                await handleTaskDone(currentTasks);
                return;
            }
            const settings = getSettings();
            const delay = Math.round(settings.betweenPostDelay * (0.7 + Math.random() * 0.6));
            await navigateToNextTopic(runId, delay);
        }
        catch (error) {
            console.error('[主流程] 异常:', error);
            if (scrollingOwnerToken === flowToken) {
                scrollingOwnerToken = 0;
                isScrolling = false;
            }
            clearProcessingLock(currentTopicId, PAGE_INSTANCE_ID);
            if (isBrowseRunActive(runId)) {
                showStatusFlash('异常，尝试恢复...', 2200);
                await sleep(3000);
                if (isBrowseRunActive(runId))
                    await recoverFromStuck();
            }
            else {
                updateRunningStatus(null);
            }
        }
        finally {
            if (activeReadingFlowToken === flowToken &&
                activeReadingTopicId === currentTopicId) {
                activeReadingTopicId = null;
            }
        }
    }
    async function handleTaskDone(tasks) {
        if (accountSwitchRunning)
            return;
        accountSwitchRunning = true;
        try {
            const settings = getSettings();
            const multiAccount = tasks.multiAccount != null
                ? Boolean(tasks.multiAccount)
                : isMultiAccountMode(settings);
            const total = tasks.totalTopics || tasks.topicsToRead ||
                (multiAccount ? settings.multiTopicsToRead : settings.topicsToRead);
            const done = Math.max(0, total - (tasks.remainingTopics || 0));
            const elapsed = tasks.stats
                ? Math.round((Date.now() - tasks.stats.startTime) / 60000)
                : 0;
            const likes = tasks.stats?.likesGiven || 0;
            const owner = tasks.username || currentUsername;
            flushReadTopics();
            if (owner) {
                ssSet(`linuxdo:${owner}:tasks`, null);
                ssSet(`linuxdo:${owner}:topicList`, []);
                ssSet(`linuxdo:${owner}:accumulatedTime`, 0);
                ssSet(`linuxdo:${owner}:lastFetchedPage`, 0);
                ssSet(`linuxdo:${owner}:blockedTopicId`, null);
            }
            currentRunSkipped.clear();
            stopNavigationGuard();
            resetReadingLocks();
            isResting = false;
            if (!multiAccount || !isMultiRunActive()) {
                stopScriptFlags();
                showStatusFlash(`完成 ${done} 篇，用时 ${elapsed} 分钟`, 3500);
                return;
            }
            markAccountCompleted(owner);
            ssSet('wrongLoginCount', 0);
            const ownerIndex = findAccountNameIndex(owner);
            const accountIndex = ownerIndex >= 0 ? ownerIndex : getCurrentAcctIdx();
            if (ownerIndex >= 0)
                gmSet('accountIndex', ownerIndex);
            const totalAccounts = getAccountTotal(settings);
            if (allNamedAccountsCompleted(settings)) {
                gmSet('accountIndex', 0);
                ssSet('accountSwitch', null);
                stopScriptFlags();
                showStatusFlash(`🎉 名单账号今日已全部执行！最后账号读 ${done} 篇，赞 ${likes} 次，耗时 ${elapsed} 分钟`, 8000);
                return;
            }
            if (accountIndex + 1 >= totalAccounts) {
                gmSet('accountIndex', 0);
                ssSet('accountSwitch', null);
                stopScriptFlags();
                showStatusFlash(`🎉 所有账号任务已完成！最后账号读 ${done} 篇，赞 ${likes} 次，耗时 ${elapsed} 分钟`, 8000);
                return;
            }
            showStatusFlash(`✅ 账号 ${accountIndex + 1}/${totalAccounts} 完成！读 ${done} 篇，赞 ${likes} 次，耗时 ${elapsed} 分钟`, 6000);
            bumpBrowseRunId();
            ssSet('autoRunning', false);
            await sleep(400);
            if (!isMultiRunActive())
                return;
            showStatusFlash('任务完成，正在退出切换账号...', 6000);
            let loggedOut = await logout();
            if (!loggedOut && (currentUsername || document.querySelector('#toggle-current-user'))) {
                await sleep(300);
                loggedOut = await logout();
            }
            if (!isMultiRunActive())
                return;
            if (!loggedOut && (currentUsername || document.querySelector('#toggle-current-user'))) {
                ssSet('accountSwitch', null);
                stopScriptFlags();
                showStatusFlash('❌ 退出登录失败，脚本已停止，请手动退出后重新启动', 10000);
                return;
            }
            const nextAccountIndex = accountIndex + 1;
            gmSet('accountIndex', nextAccountIndex);
            ssSet('accountSwitch', {
                from: accountIndex,
                to: nextAccountIndex,
                startedAt: Date.now(),
            });
            ssSet('passkeyLastClickAt', 0);
            await sleep(300);
            if (!isMultiRunActive())
                return;
            location.replace('https://linux.do/login');
        }
        finally {
            accountSwitchRunning = false;
        }
    }
    async function startSingleTask() {
        if (taskStarting || accountSwitchRunning)
            return;
        taskStarting = true;
        try {
            const runId = browseRunId;
            if (!isBrowseRunActive(runId)) {
                updateRunningStatus(null);
                return;
            }
            if (!await validateAccountSwitch())
                return;
            await loadReadTopics();
            if (!isBrowseRunActive(runId)) {
                updateRunningStatus(null);
                return;
            }
            const settings = getSettings();
            accumulatedTime = accountSsGet('accumulatedTime', 0);
            lastActionTime = Date.now();
            let savedTasks = accountSsGet('tasks', null);
            if (savedTasks && savedTasks.username !== currentUsername) {
                accountSsSet('tasks', null);
                accountSsSet('topicList', []);
                accountSsSet('accumulatedTime', 0);
                savedTasks = null;
            }
            if (savedTasks && savedTasks.remainingTopics <= 0) {
                await handleTaskDone(savedTasks);
                return;
            }
            if (savedTasks) {
                savedTasks.processingTopicId = null;
                savedTasks.processingStart = null;
                savedTasks.processingInstanceId = null;
                savedTasks.retryCounts = savedTasks.retryCounts || {};
                if (savedTasks.multiAccount == null)
                    savedTasks.multiAccount = settings.multiAccount;
                if (savedTasks.topicsToRead == null)
                    savedTasks.topicsToRead = savedTasks.totalTopics ||
                        (savedTasks.multiAccount ? settings.multiTopicsToRead : settings.topicsToRead);
                savedTasks.accountIndex = getDisplayAccountIndex();
                if (savedTasks.remainingLikes == null)
                    savedTasks.remainingLikes = settings.dailyLikesLimit;
                if (savedTasks.autoLike == null)
                    savedTasks.autoLike = settings.autoLike;
                savedTasks.stats = savedTasks.stats || { startTime: Date.now() };
                if (savedTasks.stats.likesGiven == null)
                    savedTasks.stats.likesGiven = 0;
                accountSsSet('tasks', savedTasks);
                startNavigationGuard();
                if (isTopicPage()) {
                    await startAutoReadFlow();
                }
                else {
                    await navigateToNextTopic(runId);
                }
                return;
            }
            const topicsToRead = getTopicsToRead(settings);
            updateRunningStatus(settings.multiAccount ? `账号 ${getDisplayAccountIndex() + 1}/${getAccountTotal(settings)} 准备中...` : '单账号准备中...');
            const queue = await buildQueue(topicsToRead);
            if (!isBrowseRunActive(runId)) {
                updateRunningStatus(null);
                return;
            }
            if (queue.length === 0) {
                if (gmGet('scriptEnabled', false))
                    showStatusFlash(settings.multiAccount ? '无可用帖子，准备切换账号' : '无可用帖子', 2200);
                await handleTaskDone({
                    multiAccount: settings.multiAccount,
                    username: currentUsername,
                    topicsToRead,
                    totalTopics: topicsToRead,
                    remainingTopics: topicsToRead,
                    stats: { startTime: Date.now(), likesGiven: 0 },
                });
                return;
            }
            accountSsSet('topicList', queue.slice(1));
            accountSsSet('accumulatedTime', accumulatedTime);
            accountSsSet('tasks', {
                username: currentUsername,
                multiAccount: settings.multiAccount,
                accountIndex: getDisplayAccountIndex(),
                topicsToRead,
                totalTopics: topicsToRead,
                remainingTopics: topicsToRead,
                remainingLikes: settings.dailyLikesLimit,
                autoRead: settings.autoRead,
                autoLike: settings.autoLike,
                processingTopicId: null,
                processingStart: null,
                processingInstanceId: null,
                retryCounts: {},
                stats: { startTime: Date.now(), likesGiven: 0, topicsRead: 0 },
            });
            startNavigationGuard();
            await softNavigateTo(queue[0].url, queue[0].id);
        }
        finally {
            taskStarting = false;
        }
    }
    async function toggleScript() {
        const enabled = !gmGet('scriptEnabled', false);
        const runId = bumpBrowseRunId();
        updateSwitchButtonState(enabled);
        if (!enabled) {
            gmSet('scriptEnabled', false);
            gmSet('shouldRunMain', false);
            ssSet('accountSwitch', null);
            stopRuntime();
            showStatusFlash('脚本已暂停', 1800);
            return;
        }
        if (!isAuthenticated())
            await ensureAuthState(false);
        gmSet('scriptEnabled', true);
        gmSet('shouldRunMain', true);
        updateSwitchButtonState();
        if (!isAuthenticated()) {
            ssSet('autoRunning', false);
            if (!isMultiAccountMode()) {
                gmSet('scriptEnabled', false);
                gmSet('shouldRunMain', false);
                updateSwitchButtonState();
                showStatusFlash('单账号模式：请先登录再启动', 3000);
                return;
            }
            showStatusFlash('请完成通行密钥登录', 3000);
            if (isLoginPage())
                waitAndTriggerPasskey(true);
            else
                location.href = 'https://linux.do/login';
            return;
        }
        if (isMultiAccountMode()) {
            syncAccountIndexWithUsername();
            if (getCurrentAcctIdx() >= getAccountTotal()) {
                gmSet('accountIndex', 0);
                showStatusFlash('🔄 已重置，从第一个账号开始', 2200);
            }
        }
        else {
            gmSet('accountIndex', 0);
            ssSet('accountSwitch', null);
        }
        ssSet('autoRunning', true);
        showStatusFlash(isMultiAccountMode() ? '脚本已启动（多账号模式）' : '脚本已启动（单账号模式）', 1800);
        setTimeout(() => {
            if (isBrowseRunActive(runId))
                startSingleTask();
        }, 100);
    }
    async function onRouteChange() {
        const routeUrl = location.href;
        const now = Date.now();
        if (routeUrl === lastHandledRouteUrl && now - lastHandledRouteAt < 800)
            return;
        lastHandledRouteUrl = routeUrl;
        lastHandledRouteAt = now;
        const token = ++routeChangeToken;
        await ensureAuthState(false);
        if (token !== routeChangeToken)
            return;
        executeEngine();
        if (accountSwitchRunning)
            return;
        if (isLoginPage() || !isAuthenticated()) {
            if (isMultiRunActive() && shouldContinueMultiFlow()) {
                if (isLoginPage())
                    waitAndTriggerPasskey();
                else if (!location.pathname.startsWith(CF_CONFIG.CHALLENGE_PATH))
                    location.replace('https://linux.do/login');
                return;
            }
            gmSet('scriptEnabled', false);
            gmSet('shouldRunMain', false);
            stopRuntime();
            return;
        }
        if (accountSsGet('tasks', null) &&
            gmGet('scriptEnabled', false) &&
            ssGet('autoRunning', false)) {
            await startAutoReadFlow();
        }
        else if (isMultiRunActive()) {
            ssSet('autoRunning', true);
            await startSingleTask();
        }
        else if (!gmGet('scriptEnabled', false)) {
            updateRunningStatus(null);
        }
    }
    function scheduleRouteChange(delay = 80) {
        clearTimeout(routeChangeTimer);
        routeChangeTimer = setTimeout(onRouteChange, delay);
    }
    (function hookSPA() {
        const pageHistory = getPageWindow().history;
        if (pageHistory.__ldYuehangyuanHooked)
            return;
        pageHistory.__ldYuehangyuanHooked = true;
        const originalPushState = pageHistory.pushState.bind(pageHistory);
        const originalReplaceState = pageHistory.replaceState.bind(pageHistory);
        const handleHistoryChange = (originalMethod, argumentsList) => {
            const previousTopicId = getCurrentTopicId();
            const previousSignature = getTopicContentSignature();
            originalMethod(...argumentsList);
            const nextTopicId = getCurrentTopicId();
            if (nextTopicId && nextTopicId !== previousTopicId) {
                pendingTopicNavigation = {
                    topicId: nextTopicId,
                    previousSignature,
                    createdAt: Date.now(),
                };
            }
            scheduleRouteChange();
        };
        pageHistory.pushState = function (...argumentsList) {
            handleHistoryChange(originalPushState, argumentsList);
        };
        pageHistory.replaceState = function (...argumentsList) {
            handleHistoryChange(originalReplaceState, argumentsList);
        };
        window.addEventListener('popstate', () => scheduleRouteChange());
    })();
    const INTERNAL_MUTATION_SELECTOR = '#tm-status-indicator, #tm-config-overlay, #ld-nav-panel, ' +
        '#linuxdo-helper-switch, #ld-eye-protection-mask, .' + TOGGLE_ROW_CLASS;
    function getMutationElement(node) {
        return node?.nodeType === Node.ELEMENT_NODE
            ? node
            : node?.parentElement || null;
    }
    function isInternalNode(node) {
        const element = getMutationElement(node);
        if (!element)
            return false;
        return Boolean(
            element.matches?.(INTERNAL_MUTATION_SELECTOR) ||
            element.closest?.(INTERNAL_MUTATION_SELECTOR) ||
            element.querySelector?.(INTERNAL_MUTATION_SELECTOR)
        );
    }
    function isInternalMutation(mutation) {
        const target = getMutationElement(mutation.target);
        if (target?.closest?.(INTERNAL_MUTATION_SELECTOR))
            return true;
        const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes];
        return changedNodes.length > 0 && changedNodes.every(isInternalNode);
    }
    function scheduleUiRefresh(delay = 40) {
        if (engineTimer)
            return;
        engineTimer = setTimeout(() => {
            engineTimer = null;
            executeEngine();
        }, delay);
    }
    function processAddedNodesImmediately(mutations) {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE)
                    continue;
                processFastArtifacts(node);
            }
        }
    }
    function mutationsContainNewDialog(mutations) {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE)
                    continue;
                if (node.matches?.(CF_CONFIG.DIALOG_SELECTOR) ||
                    node.querySelector?.(CF_CONFIG.DIALOG_SELECTOR)) {
                    return true;
                }
            }
        }
        return false;
    }
    function startShellObserver() {
        shellObserver?.disconnect();
        try {
            shellObserver = new MutationObserver(mutations => {
                processAddedNodesImmediately(mutations);
                if (mutationsContainNewDialog(mutations))
                    scheduleChallengeCheck(0);
                if (mutations.some(mutation => !isInternalMutation(mutation)))
                    scheduleUiRefresh(isScrolling ? 1000 : 200);
            });
            shellObserver.observe(document.documentElement, {
                childList: true,
                subtree: true,
            });
        }
        catch { }
    }
    window.addEventListener('pagehide', flushReadTopics);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden')
            flushReadTopics();
    });
    startShellObserver();
    executeEngine();
    registerMenu('▶️ 启动 / 停止自动浏览', toggleScript);
    registerMenu('⚙️ 自动浏览设置', openConfig);
    registerMenu('🛡️ 手动触发 CloudFlare / Challenge 跳转', redirectToChallenge);
    registerMenu('🔑 触发通行密钥登录', () => {
        if (isLoginPage())
            triggerPasskey();
        else
            location.href = 'https://linux.do/login';
    });
    registerMenu('🔄 重置账号进度', resetAccountProgress);
    async function mainEntry() {
        executeEngine();
        scheduleChallengeCheck(0);
        await ensureAuthState(true);
        if (isLoginPage() || !isAuthenticated()) {
            if (isMultiRunActive() && shouldContinueMultiFlow()) {
                if (isLoginPage())
                    waitAndTriggerPasskey();
                else if (!location.pathname.startsWith(CF_CONFIG.CHALLENGE_PATH))
                    location.replace('https://linux.do/login');
                updateSwitchButtonState();
                return;
            }
            gmSet('scriptEnabled', false);
            gmSet('shouldRunMain', false);
            stopRuntime();
            return;
        }
        if (!gmGet('scriptEnabled', false)) {
            ssSet('autoRunning', false);
            updateRunningStatus(null);
            updateSwitchButtonState();
            return;
        }
        if (gmGet('shouldRunMain', false)) {
            ssSet('autoRunning', true);
            updateSwitchButtonState();
            await startSingleTask();
            updateSwitchButtonState();
            return;
        }
        const tasks = accountSsGet('tasks', null);
        if (tasks?.username === currentUsername) {
            ssSet('autoRunning', true);
            await loadReadTopics();
            accumulatedTime = accountSsGet('accumulatedTime', 0);
            lastActionTime = Date.now();
            startNavigationGuard();
            if (isTopicPage()) {
                await startAutoReadFlow();
            }
            else {
                await startSingleTask();
            }
        }
        updateSwitchButtonState();
    }
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(mainEntry, 0);
    }
    else {
        document.addEventListener('DOMContentLoaded', mainEntry, { once: true });
    }
})();
