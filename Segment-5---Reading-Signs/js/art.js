/* Segment 6 artwork, drawn as inline SVG (no image files needed). */
'use strict';
const Art = (() => {
  // Small icons for the scanning steps and the place words.
  const icon = {
    key: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="20" r="7"/><path d="M21 20h14M30 20v5M35 20v4"/></svg>',
    eyes: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="13" cy="11" rx="6" ry="4"/><ellipse cx="27" cy="11" rx="6" ry="4"/><circle cx="13" cy="12" r="1.4" fill="currentColor"/><circle cx="27" cy="12" r="1.4" fill="currentColor"/><path d="M20 19v16M14 30l6 6 6-6"/></svg>',
    stop: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 22V10a2.5 2.5 0 0 1 5 0v9M18 18V7a2.5 2.5 0 0 1 5 0v11M23 18V9a2.5 2.5 0 0 1 5 0v11M28 20v-5a2.5 2.5 0 0 1 5 0v9a12 12 0 0 1-12 12h-2a10 10 0 0 1-8-4l-5-7a2.5 2.5 0 0 1 4-3l3 3"/></svg>',
    across: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h18M5 20h30M5 28h14"/><path d="M29 15l6 5-6 5"/></svg>',
    end: '<svg viewBox="0 0 60 30"><path d="M4 15h46" stroke="#6a7080" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="15" r="6" fill="#1f4fd8"/></svg>',
    between: '<svg viewBox="0 0 60 30"><circle cx="10" cy="15" r="6" fill="#9aa1ad"/><circle cx="30" cy="15" r="6" fill="#1f4fd8"/><circle cx="50" cy="15" r="6" fill="#9aa1ad"/></svg>',
    opposite: '<svg viewBox="0 0 60 30"><path d="M4 15h52" stroke="#6a7080" stroke-width="2" stroke-dasharray="4 4"/><circle cx="30" cy="5" r="5" fill="#9aa1ad"/><circle cx="30" cy="25" r="5" fill="#1f4fd8"/></svg>',
    ground: '<svg viewBox="0 0 60 30"><rect x="16" y="2" width="28" height="26" rx="5" fill="#1f4fd8"/><text x="30" y="21" font-size="16" font-weight="800" text-anchor="middle" fill="#fff" font-family="Outfit, sans-serif">G</text></svg>',
    clock: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="20" cy="20" r="15"/><path d="M20 11v9l6 4"/></svg>',
    hourglass: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5h24M12 43h24M15 5c0 10 18 12 18 19S15 33 15 43M33 5c0 10-18 12-18 19s18 9 18 19"/></svg>',
    star: '<svg viewBox="0 0 48 48"><path d="M24 4l6 12.6 13.6 1.8-10 9.5 2.6 13.6L24 34.8l-12.2 6.7 2.6-13.6-10-9.5 13.6-1.8z" fill="#f5b82e"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };

  return { icon };
})();
