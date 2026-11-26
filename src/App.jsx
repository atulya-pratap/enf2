import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Publishable key: safe to ship, with Row Level Security ON (public = read-only) for the student table.
const supabaseUrl = 'https://pzplzdgdlnjfwbklxbfd.supabase.co';
const supabaseAnonKey = 'sb_publishable_N3pli21Nl9PtLXeFkiuizg_W5Aw5MpM';
let supabase = null;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (err) {
  console.error('Supabase init failed:', err);
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Caveat:wght@600;700&display=swap';
const IMG = (id, w = 800) => `https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwIB7SEX1JvXWlqgSJJIGZ2YjHG2eBjlCVtG1i3ARTLS_eARKCKgi8uMc&s=10`;
// Ask Unsplash for a smaller file when the card is small (faster on mobile data).
const sized = (u, w) => (u && u.includes('unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u);
const hide = (e) => { e.currentTarget.style.display = 'none'; };

const APP_STYLES = `
  :root,
  [data-theme="dark"] {
    --bg: #0D1124;
    --card: #161B36;
    --ink: #EEF0FA;
    --muted: #9AA2C8;
    --blue: #8FA2FF;
    --on-blue: #0D1124;
    --red: #FF7B84;
    --yellow: #FFE14D;
    --rule: rgba(143, 162, 255, 0.2);
    --line: rgba(238, 240, 250, 0.17);
    --scrim: rgba(5, 7, 16, 0.74);
    --sans: "Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --hand: "Caveat", "Segoe Print", "Bradley Hand", cursive;
    color-scheme: dark;
  }

  [data-theme="light"] {
    --bg: #FAF7F0;
    --card: #FFFFFF;
    --ink: #1A1F36;
    --muted: #5C6382;
    --blue: #2338D0;
    --on-blue: #FFFFFF;
    --red: #D93848;
    --yellow: #FFE14D;
    --rule: rgba(35, 56, 208, 0.14);
    --line: rgba(26, 31, 54, 0.14);
    --scrim: rgba(15, 20, 40, 0.55);
    color-scheme: light;
  }

  html {
    scroll-padding-top: 68px;
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font: 400 1rem/1.6 var(--sans);
  }

  .app {
    min-height: 100vh;
    background: var(--bg);
    color: var(--ink);
    font-family: var(--sans);
    padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 64px);
  }

  .app *,
  .app *::before,
  .app *::after {
    box-sizing: border-box;
  }

  .wrap {
    max-width: 720px;
    margin: 0 auto;
    padding: 0 20px;
  }

  /* Sticky Top Bar */
  .bar {
    position: sticky;
    top: 0;
    z-index: 20;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
  }
  .bar .wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    height: 60px;
  }
  .brand {
    font: 800 1.2rem/1 var(--sans);
    letter-spacing: -0.03em;
    color: var(--blue);
    text-decoration: none;
  }
  .bar nav {
    display: none;
    gap: 16px;
    font-size: 0.88rem;
    font-weight: 500;
  }
  .bar nav a {
    text-decoration: none;
    color: var(--muted);
    transition: color 0.15s;
  }
  .bar nav a:hover,
  .bar nav a.on {
    color: var(--blue);
    font-weight: 700;
  }
  .theme {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: 2px solid var(--ink);
    border-radius: 8px;
    background: var(--card);
    color: var(--ink);
    font-size: 1rem;
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--ink);
    transition: transform 0.1s, box-shadow 0.1s;
  }
  .theme:active {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0 var(--ink);
  }

  /* Cover Hero */
  .hero {
    padding-top: 24px;
  }
  .cover {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 340px;
    margin-bottom: 22px;
    border-radius: 16px;
    border: 1px solid var(--line);
  }
  .cover img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cover::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(10, 13, 28, 0.88) 12%, rgba(10, 13, 28, 0.2) 65%, transparent);
    pointer-events: none;
  }
  .sticker {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 2;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--yellow);
    color: #141A3C;
    font: 800 0.78rem/1 var(--sans);
    letter-spacing: 0.02em;
    text-transform: uppercase;
    transform: rotate(3deg);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }
  .cover .in {
    position: relative;
    z-index: 2;
    padding: 24px 20px;
  }
  .note {
    display: inline-block;
    margin: 0 0 8px;
    font: 700 1.4rem/1 var(--hand);
    color: var(--red);
    transform: rotate(-2deg);
  }
  .cover .note {
    color: #FFE14D;
  }
  .app h1 {
    margin: 0;
    font: 800 clamp(3rem, 15vw, 4.5rem)/0.92 var(--sans);
    letter-spacing: -0.05em;
    color: #FFFFFF;
  }
  .lede {
    margin: 0 0 22px;
    max-width: 36ch;
    font-size: 1.12rem;
    line-height: 1.5;
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 46px;
    padding: 0 20px;
    border: 2px solid var(--ink);
    border-radius: 8px;
    background: var(--card);
    color: var(--ink);
    font: 700 0.94rem/1 var(--sans);
    text-decoration: none;
    cursor: pointer;
    box-shadow: 3px 3px 0 var(--ink);
    transition: transform 0.1s, box-shadow 0.1s;
  }
  .btn:active {
    transform: translate(2px, 2px);
    box-shadow: 1px 1px 0 var(--ink);
  }
  .btn.solid {
    background: var(--blue);
    color: var(--on-blue);
  }
  .btn.small {
    min-height: 38px;
    padding: 0 14px;
    font-size: 0.85rem;
  }

  /* Table of Contents */
  .toc {
    list-style: none;
    margin: 28px 0 0;
    padding: 0;
    border-top: 1px solid var(--line);
  }
  .toc li {
    border-bottom: 1px solid var(--line);
  }
  .toc a {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding: 12px 4px;
    color: var(--ink);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.15s, transform 0.15s;
  }
  .toc a:hover {
    color: var(--blue);
    transform: translateX(4px);
  }
  .toc b {
    font-size: 0.82rem;
    font-weight: 800;
    color: var(--blue);
    letter-spacing: 0.04em;
  }

  /* Autograph / Scribble Wall */
  .wall {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px 20px;
    margin-top: 32px;
    padding: 26px 16px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  .wall span {
    display: inline-block;
    font: 700 1.7rem/1.15 var(--hand);
    color: var(--c);
    opacity: 0;
    transform: rotate(var(--r)) scale(0.92);
    transition: opacity 0.45s ease, transform 0.45s ease;
    transition-delay: calc(var(--i, 0) * 50ms);
  }
  .wall.in span {
    opacity: 1;
    transform: rotate(var(--r)) scale(1);
  }

  /* Sections & Band */
  .sec {
    padding-top: 64px;
  }
  .band {
    margin-top: 64px;
    padding: 52px 0;
    background: var(--card);
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .page {
    padding-top: 28px;
  }
  .page .btn.small {
    margin-bottom: 18px;
  }
  .app h2 {
    margin: 0 0 6px;
    font: 800 clamp(2.2rem, 10vw, 3.2rem)/1 var(--sans);
    letter-spacing: -0.045em;
    color: var(--blue);
  }
  .app h3 {
    margin: 0 0 6px;
    font: 800 1.35rem/1.2 var(--sans);
    letter-spacing: -0.025em;
  }
  .sub {
    margin: 0 0 24px;
    color: var(--muted);
  }
  .more {
    display: flex;
    justify-content: center;
    margin-top: 30px;
  }

  /* Search Bar */
  .search-bar {
    width: 100%;
    min-height: 46px;
    padding: 0 16px;
    margin-bottom: 24px;
    border: 2px solid var(--ink);
    border-radius: 8px;
    background: var(--card);
    color: var(--ink);
    font: 500 0.95rem/1 var(--sans);
    box-shadow: 3px 3px 0 var(--ink);
    outline: none;
  }
  .search-bar::placeholder {
    color: var(--muted);
  }

  /* Placeholder & Striped Colors */
  .ph {
    background: repeating-linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.13) 0 9px,
        transparent 9px 18px
      ),
      var(--c, #2338D0);
    overflow: hidden;
  }
  .c1 { --c: #2338D0; }
  .c2 { --c: #E23B3B; }
  .c3 { --c: #16875A; }
  .c4 { --c: #7A3FD1; }
  .c5 { --c: #E58A00; }
  .c6 { --c: #0E8FA6; }

  /* Ruled Notebook Paper */
  .paper {
    position: relative;
    padding: 30px 18px 30px 56px;
    background: var(--card)
      repeating-linear-gradient(
        to bottom,
        transparent 0 29px,
        var(--rule) 29px 30px
      );
    border: 1px solid var(--line);
    border-radius: 4px;
    line-height: 30px;
  }
  .paper::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 38px;
    width: 2px;
    background: var(--red);
    opacity: 0.55;
  }
  .paper p {
    margin: 0 0 30px;
  }
  .paper p:last-child {
    margin-bottom: 0;
  }
  .hand {
    font: 700 1.65rem/30px var(--hand);
    color: var(--blue);
  }

  /* Lanyard ID Badges & Horizontal Swipe Row */
  .row {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 8px 2px 14px;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }
  .row .id {
    flex: 0 0 156px;
    scroll-snap-align: start;
  }
  .people {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px 14px;
  }
  .id {
    position: relative;
    display: block;
    padding: 24px 10px 14px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    text-align: center;
    text-decoration: none;
    color: var(--ink);
    transition: transform 0.2s ease;
  }
  .id:nth-child(odd) {
    transform: rotate(-1deg);
  }
  .id:nth-child(even) {
    transform: rotate(1deg);
  }
  .id:hover {
    transform: rotate(0deg) translateY(-2px);
  }
  .slot {
    position: absolute;
    top: 9px;
    left: 50%;
    width: 36px;
    height: 7px;
    margin-left: -18px;
    border-radius: 9px;
    background: var(--bg);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  .id .ph {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border-radius: 6px;
  }
  .id .ph img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .id .ph b {
    font: 800 3.2rem/1 var(--sans);
    color: rgba(255, 255, 255, 0.92);
  }
  .id strong {
    display: block;
    margin-top: 10px;
    font-size: 0.98rem;
    line-height: 1.2;
    font-weight: 700;
  }
  .id small {
    display: block;
    color: var(--muted);
    font-size: 0.78rem;
    margin-top: 2px;
  }
  .id em {
    display: block;
    margin-top: 4px;
    font: 700 1.2rem/1 var(--hand);
    font-style: normal;
    color: var(--red);
  }

  /* Skeleton Loading Cards */
  .id.sk {
    pointer-events: none;
  }
  .id.sk .blk {
    aspect-ratio: 1;
    border-radius: 6px;
    background: var(--line);
    animation: pulse 1.3s ease-in-out infinite;
  }
  .id.sk .l {
    display: block;
    height: 12px;
    margin: 10px auto 0;
    width: 75%;
    border-radius: 6px;
    background: var(--line);
    animation: pulse 1.3s ease-in-out infinite;
  }
  .id.sk .l.s {
    width: 50%;
    height: 10px;
    margin-top: 6px;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 0.9; }
  }

  /* Stories */
  .feature {
    display: block;
    margin-bottom: 18px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    color: var(--ink);
    text-decoration: none;
    transition: transform 0.2s ease;
  }
  .feature:hover {
    transform: translateY(-2px);
  }
  .feature .ph {
    aspect-ratio: 16 / 9;
  }
  .feature .ph img,
  .mini .ph img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .fb {
    padding: 18px 20px 20px;
  }
  .fb p {
    margin: 6px 0 12px;
    color: var(--muted);
    font-size: 0.95rem;
  }
  .chip {
    display: inline-block;
    margin-bottom: 8px;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--rule);
    color: var(--blue);
    font: 700 0.75rem/1 var(--sans);
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }
  .by {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--muted);
  }
  .minis {
    display: grid;
    gap: 14px;
  }
  .mini {
    display: grid;
    grid-template-columns: 92px 1fr;
    align-items: center;
    gap: 14px;
    padding: 12px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    color: var(--ink);
    text-decoration: none;
    transition: transform 0.2s ease;
  }
  .mini:hover {
    transform: translateY(-2px);
  }
  .mini .ph {
    aspect-ratio: 1;
    border-radius: 8px;
  }
  .mini h3 {
    font-size: 1.08rem;
    margin-bottom: 4px;
  }

  /* Polaroid Photos */
  .snaps {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px 16px;
    padding-top: 10px;
  }
  .snap {
    position: relative;
    display: block;
    padding: 8px 8px 36px;
    background: #FFFFFF;
    color: #2B2F55;
    text-decoration: none;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2), 0 12px 18px -12px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease;
  }
  .snap::before {
    content: "";
    position: absolute;
    top: -10px;
    left: 50%;
    width: 64px;
    height: 20px;
    margin-left: -32px;
    background: rgba(255, 225, 77, 0.78);
    transform: rotate(-3deg);
    z-index: 2;
  }
  .snap:nth-child(odd) {
    transform: rotate(-1.6deg);
  }
  .snap:nth-child(even) {
    transform: rotate(1.4deg);
  }
  .snap:hover {
    transform: rotate(0deg) translateY(-2px);
  }
  .snap:first-child {
    grid-column: span 2;
  }
  .snap .ph {
    aspect-ratio: 4 / 5;
  }
  .snap:first-child .ph {
    aspect-ratio: 16 / 10;
  }
  .snap .ph img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .snap span {
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: 7px;
    text-align: center;
    font: 700 1.2rem/1 var(--hand);
  }

  /* Creative Work */
  .works {
    display: grid;
    gap: 40px;
  }
  .work {
    display: block;
    color: inherit;
    text-decoration: none;
    transition: transform 0.2s ease;
  }
  .work:hover {
    transform: translateY(-2px);
  }
  .tab {
    position: absolute;
    top: -13px;
    left: 56px;
    padding: 7px 12px 6px;
    background: var(--yellow);
    color: #141A3C;
    font: 700 0.8rem/1 var(--sans);
    transform: rotate(-2deg);
  }
  .work h3 {
    margin: 0;
    font: 800 1.45rem/30px var(--sans);
    letter-spacing: -0.03em;
  }
  .art {
    height: 150px;
    margin: 0 0 24px;
    border-radius: 6px;
  }
  .submit {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 22px 20px;
    background: var(--card);
    border: 2px dashed var(--line);
    border-radius: 12px;
  }
  .submit span {
    color: var(--muted);
    font-size: 0.94rem;
    margin-bottom: 6px;
  }

  /* Footer */
  .foot {
    margin-top: 80px;
    padding: 40px 0 44px;
    border-top: 2px solid var(--blue);
  }
  .bye {
    margin: 0 0 4px;
    font: 800 clamp(2.2rem, 10vw, 3.2rem)/0.95 var(--sans);
    letter-spacing: -0.045em;
    color: var(--blue);
  }
  .sign {
    margin: 0 0 22px;
    font: 700 1.7rem/1 var(--hand);
    color: var(--red);
  }
  .foot nav {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    margin-bottom: 18px;
    font-weight: 600;
  }
  .foot nav a {
    text-decoration: none;
    color: var(--ink);
  }
  .fine {
    margin: 0;
    color: var(--muted);
    font-size: 0.85rem;
  }

  /* Mobile Bottom Dock */
  .dock {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 25;
    display: flex;
    justify-content: space-around;
    align-items: center;
    height: calc(56px + env(safe-area-inset-bottom, 0px));
    padding-bottom: env(safe-area-inset-bottom, 0px);
    background: var(--bg);
    border-top: 1px solid var(--line);
  }
  .dock a {
    padding: 8px 10px;
    color: var(--muted);
    text-decoration: none;
    font-size: 0.8rem;
    font-weight: 600;
  }
  .dock a.on {
    color: var(--blue);
    font-weight: 800;
  }

  /* Bottom Sheet / Reader Modal */
  .scrim {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: var(--scrim);
    backdrop-filter: blur(2px);
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 51;
    max-width: 600px;
    max-height: 88vh;
    margin: 0 auto;
    padding: 14px 22px calc(env(safe-area-inset-bottom, 0px) + 28px);
    overflow-y: auto;
    background: var(--card);
    color: var(--ink);
    border: 1px solid var(--line);
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.35);
  }
  .grip {
    width: 40px;
    height: 4px;
    margin: 0 auto 14px;
    border-radius: 99px;
    background: var(--line);
  }
  .x {
    position: absolute;
    top: 14px;
    right: 16px;
    width: 34px;
    height: 34px;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--bg);
    color: var(--ink);
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }
  .ph.big {
    display: grid;
    place-items: center;
    width: 112px;
    height: 112px;
    margin: 4px auto 14px;
    border-radius: 16px;
  }
  .ph.big img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .ph.big b {
    font: 800 3rem/1 var(--sans);
    color: rgba(255, 255, 255, 0.92);
  }
  .sheet h3 {
    margin: 0 0 4px;
    font: 800 1.45rem/1.2 var(--sans);
  }
  .sheet .q {
    margin: 12px 0 16px;
    font: 700 1.5rem/1.2 var(--hand);
    color: var(--red);
  }

  /* Toast */
  .toast {
    position: fixed;
    left: 50%;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 68px);
    z-index: 60;
    max-width: 90vw;
    padding: 12px 18px;
    border-radius: 8px;
    background: var(--ink);
    color: var(--bg);
    font-size: 0.9rem;
    font-weight: 600;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, 16px);
    transition: opacity 0.25s, transform 0.25s;
  }
  .toast.on {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  @media (min-width: 600px) {
    .app {
      padding-bottom: 0;
    }
    .bar nav {
      display: flex;
    }
    .dock {
      display: none;
    }
    .people,
    .snaps {
      grid-template-columns: repeat(3, 1fr);
    }
    .minis {
      grid-template-columns: 1fr 1fr;
    }
    .sheet {
      top: 50%;
      bottom: auto;
      border-radius: 18px;
      transform: translateY(-50%);
    }
    .toast {
      bottom: 24px;
    }
  }
`;

const siteData = {
  meta: {
    brand: 'The Chronicle',
    note: 'JNV Varanasi, 2025–26, with love',
    sticker: 'Edition 2025–26',
    headline: ['A year', 'worth', 'keeping.'],
    lede: 'A magazine of the people, places, and quiet spaces between the bells that made our school days ours.',
    cover: IMG('photo-1523050854058-8df90110c9f1', 1000), // replace with your best batch photo
    footerBye: 'The year ends.',
    footerSign: 'The memories don’t.',
    finePrint: 'Made with love by JNV Varanasi, Edition 2025–26.',
    submitUrl: '', // paste your Google Form URL here to enable direct submissions
  },
  contents: [
    { p: '02', t: 'A note from us', to: 'note' },
    { p: '04', t: 'The faces of the batch', to: 'people-preview' },
    { p: '08', t: 'Stories from between the bells', to: 'stories' },
    { p: '12', t: 'Moments we kept', to: 'photos' },
    { p: '16', t: 'Poems, essays and sketches', to: 'creative' },
  ],
  wallScribbles: [
    { text: 'stay in touch!!', color: '#E8384F', rotate: '-4deg', size: '2.1rem' },
    { text: 'mess menu says ‘special’', color: '#12A150', rotate: '3deg' },
    { text: 'last bench gang', color: '#8A4DFF', rotate: '-2deg' },
    { text: '5:30 AM PT whistle', color: '#E5780A', rotate: '4deg', size: '1.95rem' },
    { text: 'Page 47, open it silently', color: '#3B6CFF', rotate: '-3deg' },
    { text: 'second family', color: '#D6338A', rotate: '2deg' },
    { text: 'hostel charger = public property', color: '#0E8FA6', rotate: '-3deg', size: '1.9rem' },
    { text: 'don’t forget us', color: '#E8384F', rotate: '3deg' },
    { text: 'see you at the reunion', color: '#12A150', rotate: '-2deg' },
  ],
  intro: {
    greeting: 'Dear reader,',
    paragraphs: [
      'This wasn’t just another academic year. It was mornings that started too early, classrooms that got too loud, games that lasted longer than planned, and a hundred small moments nobody thought they’d remember.',
      'Twelve years of tiffin boxes, borrowed notebooks, and corridor laughter are turning into memories, and we didn’t want them to fade into a group chat that slowly goes quiet.',
      'So we made this: a small magazine of us. Our faces, our stories, our campus, and everything we created between the bells.',
    ],
    signOff: 'JNV Varanasi, with love',
  },
  // Shown only if the database is empty or offline. Initials cards, never stock photos of strangers.
  peopleFallback: [
    { id: 1, name: 'Aarav Sharma', role: 'School Captain', house: 'Aravali', roll_no: 1, quote: 'lead by example' },
    { id: 2, name: 'Neha Verma', role: 'Sports Secretary', house: 'Nilgiri', roll_no: 3, quote: 'leave it on the field' },
    { id: 3, name: 'Vikram R.', role: 'Cultural Secretary', house: 'Shivalik', roll_no: 4, quote: 'art speaks' },
    { id: 4, name: 'Ishita M.', role: 'Class XII', house: 'Udaigiri', roll_no: 5, quote: 'five more minutes' },
    { id: 5, name: 'Kabir S.', role: 'Class XII', house: 'Aravali', roll_no: 6, quote: 'mess duty survivor' },
    { id: 6, name: 'Saanvi G.', role: 'Class XII', house: 'Nilgiri', roll_no: 7, quote: 'page 47, silently' },
  ],
  stories: [
    {
      id: 1,
      title: 'The Quiet Before the Bell',
      category: 'Campus Life',
      author: 'Ananya S., Class XI',
      excerpt: 'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers.',
      body: [
        'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers. The assembly ground sits completely still, wet with dew, waiting for hundreds of footsteps to wake it up.',
        'If you step out of the hostel block five minutes early, you hear the neem trees rustling near the academic block and the faint clatter of steel vessels starting up in the mess kitchen.',
        'Those quiet ten minutes before the first bell were where half our plans for the day—and most of our best conversations—actually began.',
      ],
      image: IMG('photo-1503676260728-1c00da094a0b'),
      colorClass: 'c6',
    },
    {
      id: 2,
      title: 'Mess Duty Memoirs',
      category: 'Hostel Stories',
      author: 'Rahul M., Class XII',
      excerpt: 'Serving hundreds of students teaches you more about management than any textbook ever could.',
      body: [
        'Serving hundreds of students teaches you more about management than any textbook ever could. By 7:10 AM, the dining hall turns into an orchestra of steel plates, hurried footsteps, and negotiations for an extra spoon of halwa.',
        'When it is your house’s turn on mess duty, you learn quickly who takes two rotis, who asks for extra dal, and how to keep the line moving before the morning assembly bell rings.',
        'By the time you finally sit down to eat, the food is lukewarm—but somehow it always tasted better after surviving the rush together.',
      ],
      image: IMG('photo-1555939594-58d7cb561ad1'),
      colorClass: 'c5',
    },
    {
      id: 3,
      title: 'Beyond the Whiteboard',
      category: 'Academics',
      author: 'Priya V., Class X',
      excerpt: 'When the syllabus ends, the real learning begins. A look at our late-night study circles.',
      body: [
        'When the syllabus ends, the real learning begins. During night prep and exam weeks, small circles form around shared notebooks, half-finished diagrams, and one reliable desk lamp.',
        'Someone always has a shortcut for integration, someone else turns history dates into absurd mnemonics, and every doubt somehow turns into a debate that lasts until lights-out.',
        'Long after we forget the formulas, we will remember the people who stayed awake with us to help make sense of them.',
      ],
      image: IMG('photo-1497633762265-9d179a990aa6'),
      colorClass: 'c2',
    },
  ],
  photos: [
    { caption: 'the last assembly', note: 'Morning mist over the quadrangle before classes began.', image: IMG('photo-1497633762265-9d179a990aa6'), color: 'c6' },
    { caption: 'mess, 7:15 sharp', note: 'Breakfast rush before the morning bell.', image: IMG('photo-1555939594-58d7cb561ad1'), color: 'c5' },
    { caption: 'evening games', note: 'Drop your campus sports photo here.', color: 'c3' },
    { caption: 'hostel corridor', note: 'Drop a hostel corridor memory here.', color: 'c4' },
    { caption: 'the back bench', note: 'Drop a classroom snapshot here.', color: 'c2' },
  ],
  creativeWorks: [
    {
      category: 'Poem',
      title: 'The Last Bell',
      excerpt: '“The bell still rings inside my head, long after the corridors have emptied.”',
      body: [
        'The bell still rings inside my head,\nLong after the corridors have emptied,\nLong after the chalk dust settles\nOn benches carved with our initials.',
        'We counted days until the gate would open,\nNever knowing how heavy the key would feel,\nOr how a hundred ordinary mornings\nWould turn into the years we keep.',
      ],
      isPoem: true,
      author: 'JNV Student',
    },
    {
      category: 'Short story',
      title: 'The Missing Spoon',
      excerpt: '“In a hostel of five hundred residents, every steel spoon has a secret life of its own.”',
      body: [
        'In a hostel of five hundred residents, every steel spoon has a secret life of its own. Mine vanished on a Tuesday between lunch and evening tea, only to reappear three dorms away stirring instant coffee during pre-board week.',
        'By Friday, half the floor had joined the investigation—not because anyone needed the spoon, but because any excuse to delay revision was welcome.',
      ],
      author: 'JNV Student',
    },
    {
      category: 'Illustration',
      title: 'Courtyard at Dusk',
      excerpt: 'Pencil and watercolour, sketched between evening games and night prep.',
      body: [
        'Pencil and watercolour, sketched between evening games and night prep when the orange streetlight first flickers on near the main gate.',
      ],
      author: 'JNV Student',
      artColor: 'c5',
    },
    {
      category: 'Essay',
      title: 'On Sharing a Room with Fifty People',
      excerpt: '“You can live with five hundred people and somehow still lose your own toothpaste.”',
      body: [
        'You can live with five hundred people and somehow still lose your own toothpaste. Hostel life teaches you that privacy is mostly a state of mind—and that your trunk lock is only as strong as your memory of where you put the key.',
        'Yet in a room full of borrowed chargers, shared biscuits, and collective panic before inspection, you never once feel alone.',
      ],
      author: 'JNV Student',
    },
  ],
};

const badgeColors = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const links = [['Home', '#top', 'home'], ['People', '#people', 'people'], ['Stories', '#stories'], ['Photos', '#photos'], ['Creative', '#creative']];

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};
const getRollNumber = (p) => {
  const r = p?.roll_no ?? p?.roll ?? p?.rollNo ?? p?.roll_number ?? p?.rollnumber;
  return r === null || r === undefined || String(r).trim() === '' ? null : String(r).trim();
};
const sortStudents = (list) =>
  [...list].sort((a, b) => {
    const pa = getPhotoUrl(a) ? 1 : 0;
    const pb = getPhotoUrl(b) ? 1 : 0;
    if (pa !== pb) return pb - pa; // photos first
    return (a?.name || '').trim().localeCompare((b?.name || '').trim(), undefined, { sensitivity: 'base' });
  });
const tagline = (p) => p.quote || p.favourite_quote || 'batch of 2025–26';

function Photo({ person, w }) {
  const [bad, setBad] = useState(false);
  const url = bad ? null : getPhotoUrl(person);
  return url ? (
    <img src={sized(url, w)} alt={person.name} loading="lazy" decoding="async" onError={() => setBad(true)} />
  ) : (
    <b>{(person.name || '?').charAt(0).toUpperCase()}</b>
  );
}

function StudentCard({ person, index, onSelect }) {
  const roll = getRollNumber(person);
  const colorClass = badgeColors[index % badgeColors.length];
  const sub =
    [person.role || (person.class ? `Class ${person.class}` : ''), roll ? `Roll ${roll}` : ''].filter(Boolean).join(', ') ||
    'JNV Varanasi';
  return (
    <a
      className="id"
      href="#people"
      onClick={(e) => {
        e.preventDefault();
        onSelect({ ...person, sub, colorClass });
      }}
    >
      <i className="slot" />
      <div className={`ph ${colorClass}`}><Photo person={person} w={400} /></div>
      <strong>{person.name}</strong>
      <small>{sub}</small>
      <em>{tagline(person)}</em>
    </a>
  );
}

const Skeletons = ({ n }) =>
  Array.from({ length: n }, (_, i) => (
    <div className="id sk" key={i} aria-hidden="true">
      <i className="slot" /><div className="blk" /><i className="l" /><i className="l s" />
    </div>
  ));

function ModalShell({ label, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="grip" />
        <button className="x" onClick={onClose} aria-label="Close" autoFocus>×</button>
        {children}
      </div>
    </>
  );
}

function SheetNav({ onPrev, onNext, current, total }) {
  if (total <= 1) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '22px' }}>
      <button type="button" className="btn small" onClick={onPrev}>← Previous</button>
      <small style={{ color: 'var(--muted)' }}>{current + 1} / {total}</small>
      <button type="button" className="btn small" onClick={onNext}>Next →</button>
    </div>
  );
}

function ActiveModal({ modal, setModal, onClose }) {
  if (!modal) return null;

  if (modal.type === 'person') {
    const { person } = modal;
    const house = person.house || person.house_name;
    const memory = person.favourite_memory || person.memory;
    const next = person.ambition || person.plan;
    return (
      <ModalShell label={person.name} onClose={onClose}>
        <div className={`ph big ${person.colorClass || 'c1'}`}><Photo person={person} w={800} /></div>
        <h3 style={{ textAlign: 'center' }}>{person.name}</h3>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '8px' }}>
          {[person.sub, house ? `${house} House` : ''].filter(Boolean).join(' · ')}
        </p>
        <p className="q" style={{ textAlign: 'center' }}>{tagline(person)}</p>
        {memory && <p><b>Favourite memory</b><br />{memory}</p>}
        {next && <p><b>Next up</b><br />{next}</p>}
      </ModalShell>
    );
  }

  if (modal.type === 'story') {
    const stories = siteData.stories;
    const idx = modal.index;
    const story = stories[idx];
    const paragraphs = story.body?.length ? story.body : [story.excerpt];
    return (
      <ModalShell label={story.title} onClose={onClose}>
        <div className={`ph ${story.colorClass || 'c1'}`} style={{ borderRadius: '10px', aspectRatio: '16 / 9', marginBottom: '16px' }}>
          {story.image && <img src={sized(story.image, 1000)} alt={story.title} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        </div>
        <span className="chip">{story.category}</span>
        <h3 style={{ marginTop: '8px' }}>{story.title}</h3>
        <p className="sub">{story.author}</p>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        <SheetNav
          current={idx}
          total={stories.length}
          onPrev={() => setModal({ type: 'story', index: (idx - 1 + stories.length) % stories.length })}
          onNext={() => setModal({ type: 'story', index: (idx + 1) % stories.length })}
        />
      </ModalShell>
    );
  }

  if (modal.type === 'photo') {
    const photos = siteData.photos;
    const idx = modal.index;
    const photo = photos[idx];
    return (
      <ModalShell label={photo.caption} onClose={onClose}>
        <div className={`ph ${photo.color || 'c1'}`} style={{ borderRadius: '10px', aspectRatio: '4 / 3', marginBottom: '16px' }}>
          {photo.image && <img src={sized(photo.image, 1200)} alt={photo.caption} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        </div>
        <h3>{photo.caption}</h3>
        {photo.note && <p className="sub">{photo.note}</p>}
        <SheetNav
          current={idx}
          total={photos.length}
          onPrev={() => setModal({ type: 'photo', index: (idx - 1 + photos.length) % photos.length })}
          onNext={() => setModal({ type: 'photo', index: (idx + 1) % photos.length })}
        />
      </ModalShell>
    );
  }

  if (modal.type === 'creative') {
    const works = siteData.creativeWorks;
    const idx = modal.index;
    const work = works[idx];
    const blocks = work.body?.length ? work.body : [work.excerpt];
    return (
      <ModalShell label={work.title} onClose={onClose}>
        <span className="chip">{work.category}</span>
        <h3 style={{ marginTop: '8px' }}>{work.title}</h3>
        <p className="sub">by {work.author}</p>
        {(work.artImage || work.artColor) && (
          <div className={`ph art ${work.artColor || 'c5'}`} style={{ marginBottom: '18px' }}>
            {work.artImage && <img src={sized(work.artImage, 1000)} alt={work.title} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
          </div>
        )}
        <div className="paper" style={{ marginTop: '12px' }}>
          {blocks.map((block, i) => (
            <p key={i} style={work.isPoem ? { whiteSpace: 'pre-line' } : undefined}>{block}</p>
          ))}
          <p className="hand">— {work.author}</p>
        </div>
        <SheetNav
          current={idx}
          total={works.length}
          onPrev={() => setModal({ type: 'creative', index: (idx - 1 + works.length) % works.length })}
          onNext={() => setModal({ type: 'creative', index: (idx + 1) % works.length })}
        />
      </ModalShell>
    );
  }

  return null;
}

export default function App() {
  const m = siteData.meta;
  const submitUrl = (m.submitUrl || '').trim();
  const [peopleData, setPeopleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const wallRef = useRef(null);

  // One theme system instead of a separate /light/ copy of the site.
  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (s) return s; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Tiny hash router: #people is a page, any other hash scrolls to a section on Home.
  const readHash = () => window.location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const f = () => setHash(readHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const page = hash === 'people' ? 'people' : 'home';
  useEffect(() => {
    if (page === 'people' || !hash || hash === 'top') { window.scrollTo({ top: 0 }); return undefined; }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 30);
    return () => clearTimeout(t);
  }, [hash, page]);

  useEffect(() => {
    document.title = `${m.brand}: JNV Varanasi, Edition 2025–26`;
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONTS;
      document.head.appendChild(l);
    }
  }, [m.brand]);

  useEffect(() => {
    (async () => {
      try {
        if (!supabase) throw new Error('Supabase client not initialized');
        const { data, error } = await supabase.from('student').select('*');
        if (error) throw error;
        setPeopleData(data && data.length ? data : siteData.peopleFallback);
      } catch (err) {
        console.error('Could not load students:', err);
        setPeopleData(siteData.peopleFallback);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // The scribbles write themselves in once, when the wall scrolls into view.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [page]);

  useEffect(() => {
    if (!toastOn) return undefined;
    const t = setTimeout(() => setToastOn(false), 2400);
    return () => clearTimeout(t);
  }, [toastOn, toast]);
  const say = (msg) => { setToast(msg); setToastOn(true); };
  const closeModal = useCallback(() => setModal(null), []);
  const openPerson = useCallback((person) => setModal({ type: 'person', person }), []);

  const people = useMemo(() => sortStudents(peopleData), [peopleData]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      [
        p.name,
        p.role,
        p.class,
        getRollNumber(p),
        p.house,
        p.house_name,
        p.quote,
        p.favourite_quote,
        p.favourite_memory,
        p.memory,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [people, query]);

  const [feature, ...minis] = siteData.stories;
  const navLink = ([label, href, pg]) => (
    <a key={label} href={href} className={pg && pg === page ? 'on' : ''}>{label}</a>
  );

  return (
    <div id="top" className="app">
      <style dangerouslySetInnerHTML={{ __html: APP_STYLES }} />

      <header className="bar">
        <div className="wrap">
          <a className="brand" href="#top">{m.brand}</a>
          <nav aria-label="Main">{links.slice(1).map(navLink)}</nav>
          <button
            className="theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      {page === 'people' ? (
        <main className="wrap page">
          <a href="#top" className="btn small">← Back to magazine</a>
          <p className="note">{loading ? 'the whole batch' : `${people.length} faces, A to Z`}</p>
          <h2>People</h2>
          <p className="sub">Everyone who made these years. Tap a card to meet them.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search by name, roll no., class, house, or quote…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search students"
          />
          {loading ? (
            <div className="people"><Skeletons n={6} /></div>
          ) : filtered.length === 0 ? (
            <p className="sub">No one matched “{query}”. Try a name, roll number, house, or quote.</p>
          ) : (
            <div className="people">
              {filtered.map((p, i) => (
                <StudentCard key={p.id || `${p.name}-${i}`} person={p} index={i} onSelect={openPerson} />
              ))}
            </div>
          )}
        </main>
      ) : (
        <main>
          <section className="wrap hero">
            <div className="cover ph c1">
              {m.cover && <img src={sized(m.cover, 1000)} alt="" onError={hide} />}
              <span className="sticker">{m.sticker}</span>
              <div className="in">
                <p className="note">{m.note}</p>
                <h1>
                  {m.headline.map((line, i) => (
                    <React.Fragment key={line}>{line}{i < m.headline.length - 1 && <br />}</React.Fragment>
                  ))}
                </h1>
              </div>
            </div>
            <p className="lede">{m.lede}</p>
            <div className="cta">
              <a className="btn solid" href="#people">Meet the batch</a>
              <a className="btn" href="#note">Read our note</a>
            </div>
            <ul className="toc" aria-label="Inside this issue">
              {siteData.contents.map((c) => (
                <li key={c.to}><a href={`#${c.to}`}><b>{c.p}</b>{c.t}</a></li>
              ))}
            </ul>
            <div className="wall" ref={wallRef} aria-label="Last-day messages and Navodayan memories">
              {siteData.wallScribbles.map((s, i) => (
                <span key={s.text} style={{ '--c': s.color, '--r': s.rotate, '--i': i, ...(s.size ? { fontSize: s.size } : {}) }}>
                  {s.text}
                </span>
              ))}
            </div>
          </section>

          <section id="note" className="band">
            <div className="wrap">
              <h2>A note from us</h2>
              <p className="sub">Written by all of us, on the last page of the year.</p>
              <article className="paper">
                <p className="hand">{siteData.intro.greeting}</p>
                {siteData.intro.paragraphs.map((t) => <p key={t}>{t}</p>)}
                <p className="hand">{siteData.intro.signOff}</p>
              </article>
            </div>
          </section>

          <section id="people-preview" className="sec">
            <div className="wrap">
              <h2>People</h2>
              <p className="sub">The faces behind the batch. Swipe, then tap to meet them.</p>
              <div className="row">
                {loading ? (
                  <Skeletons n={4} />
                ) : (
                  people.slice(0, 8).map((p, i) => (
                    <StudentCard key={p.id || `${p.name}-${i}`} person={p} index={i} onSelect={openPerson} />
                  ))
                )}
              </div>
              <div className="more">
                <a className="btn" href="#people">View all people{loading ? '' : ` (${people.length})`}</a>
              </div>
            </div>
          </section>

          <section id="stories" className="sec">
            <div className="wrap">
              <h2>Stories</h2>
              <p className="sub">Moments from between the bells, told by us.</p>
              <a
                className="feature"
                href="#stories"
                onClick={(e) => {
                  e.preventDefault();
                  setModal({ type: 'story', index: 0 });
                }}
              >
                <div className={`ph ${feature.colorClass}`}>
                  <img src={sized(feature.image, 800)} alt="" loading="lazy" onError={hide} />
                </div>
                <div className="fb">
                  <span className="chip">{feature.category}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.excerpt}</p>
                  <span className="by">{feature.author}</span>
                </div>
              </a>
              <div className="minis">
                {minis.map((s, i) => (
                  <a
                    className="mini"
                    key={s.id}
                    href="#stories"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'story', index: i + 1 });
                    }}
                  >
                    <div className={`ph ${s.colorClass}`}>
                      <img src={sized(s.image, 300)} alt="" loading="lazy" onError={hide} />
                    </div>
                    <div>
                      <span className="chip">{s.category}</span>
                      <h3>{s.title}</h3>
                      <span className="by">{s.author}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section id="photos" className="sec">
            <div className="wrap">
              <h2>Photos</h2>
              <p className="sub">Campus corners and small moments we want to keep.</p>
              <div className="snaps">
                {siteData.photos.map((p, i) => (
                  <a
                    className="snap"
                    key={p.caption}
                    href="#photos"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'photo', index: i });
                    }}
                  >
                    <div className={`ph ${p.color}`}>
                      {p.image && <img src={sized(p.image, 600)} alt={p.caption} loading="lazy" onError={hide} />}
                    </div>
                    <span>{p.caption}</span>
                  </a>
                ))}
              </div>
              <div className="more">
                <a
                  className="btn"
                  href="#photos"
                  onClick={(e) => {
                    e.preventDefault();
                    setModal({ type: 'photo', index: 0 });
                  }}
                >
                  View all photos ({siteData.photos.length})
                </a>
              </div>
            </div>
          </section>

          <section id="creative" className="sec">
            <div className="wrap">
              <h2>Creative work</h2>
              <p className="sub">Poems, stories and sketches from the margins of our notebooks.</p>
              <div className="works">
                {siteData.creativeWorks.map((w, i) => (
                  <a
                    className="paper work"
                    key={w.title}
                    href="#creative"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'creative', index: i });
                    }}
                  >
                    <span className="tab">{w.category}</span>
                    {w.artColor && <div className={`ph art ${w.artColor}`} />}
                    <h3>{w.title}</h3>
                    <p>{w.excerpt}</p>
                    <p className="hand">by {w.author}</p>
                  </a>
                ))}
                <div className="submit">
                  <b>Wrote, drew or made something?</b>
                  <span>Send it in and it could be in the next issue.</span>
                  {submitUrl ? (
                    <a className="btn solid small" href={submitUrl} target="_blank" rel="noopener noreferrer">Send your piece</a>
                  ) : (
                    <a
                      className="btn solid small"
                      href="#creative"
                      onClick={(e) => {
                        e.preventDefault();
                        say('Submissions open soon — ask the editorial team for the form link');
                      }}
                    >
                      Send your piece
                    </a>
                  )}
                </div>
              </div>
              <div className="more">
                <a
                  className="btn"
                  href="#creative"
                  onClick={(e) => {
                    e.preventDefault();
                    setModal({ type: 'creative', index: 0 });
                  }}
                >
                  View all work ({siteData.creativeWorks.length})
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="foot">
        <div className="wrap">
          <p className="bye">{m.footerBye}</p>
          <p className="sign">{m.footerSign}</p>
          <nav aria-label="Footer">{links.slice(1).map(navLink)}</nav>
          <p className="fine">{m.finePrint}</p>
        </div>
      </footer>

      <nav className="dock" aria-label="Quick navigation">{links.map(navLink)}</nav>
      <ActiveModal modal={modal} setModal={setModal} onClose={closeModal} />
      <div className={`toast ${toastOn ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
