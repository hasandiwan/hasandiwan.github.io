// ==UserScript==
// @name         Uber Exact Title Ride Notifier
// @namespace    http://tampermonkey.net
// @version      1.7
// @match        https://m.uber.com/*
// @match        https://uber.com*
// @grant        GM_notification
// ==/UserScript==

(function() {
    'use strict';
    const PENDING_TITLE = 'Requesting your trip with Uber';
    const IGNORED_TITLES = [
        /^Uber$/i,
        /^Plan your ride/i,
        /^Where to/i,
        /^Ride with Uber/i
    ];

    let lastTitle = document.title.trim();
    let wasRequesting = (lastTitle === PENDING_TITLE);

    function handleTitleChange() {
        const currentTitle = document.title.trim();
        if (!currentTitle || currentTitle === lastTitle) return;
        if (currentTitle === PENDING_TITLE) {
            wasRequesting = true;
        } else if (wasRequesting) {
            wasRequesting = false;

            const isIdlePage = IGNORED_TITLES.some(rx => rx.test(currentTitle));
            if (!isIdlePage) {
                GM_notification({
                    title: 'Uber Ride Found',
                    text: currentTitle,
                    timeout: 15000,
                    onclick: function() {
                        window.focus();
                    }
                });
            }
        }

        lastTitle = currentTitle;
    }

    const titleEl = document.querySelector('title');
    if (titleEl) {
        new MutationObserver(handleTitleChange).observe(titleEl, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }

    new MutationObserver(handleTitleChange).observe(document.head, {
        childList: true
    });
})();

