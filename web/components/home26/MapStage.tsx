"use client";
import { MapStill, wantsStill } from "./MapStill";
import { useEffect, useRef, useState } from "react";
import { MapFrame } from "@/components/MapFrame";
import { say } from "@/lib/back";
import { KINDS, PINS, mid, type Pin } from "@/lib/pins";

/*
 * The map of works, opening the results of 2026. It plays once: the map lands, the works stand up, then each work sinks into its province and the province
 * itself rises as an orange block (owner, 25 ธ.ค. รอบ 6: nothing is stuck on the map any more, no flags, signs or lines). More kids = a taller block.
 * The whole block is the button. Pressing a crowded spot goes in until every province there is big enough to carry its own name.
 * The blocks are the map's own 3D pieces (hooks window.__hhMap, dev/builds/map_app.py); clicks and keyboard stay the map's own marker buttons.
 * The map (heavy) is only loaded when the visitor comes near it.
 */
const HOLD = 2200;
type V3 = { x: number; y: number; z: number };
type Hook = {
  groups: Map<string, { scale: V3; children: { geometry: { getAttribute(n: string): { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } } }[] }>;
  camera: { zoom: number; top: number; bottom: number; left: number; right: number; matrixWorld: { elements: number[] }; matrixWorldInverse: { elements: number[] }; projectionMatrix: { elements: number[] } };
  controls: { maxZoom: number }; draw(): void; land?(now?: boolean): void; near?: number; rest?(t: number): boolean | number;
  paint?(all: { code: string; material: { color: { setHex(n: number): void }; emissive: { setHex(n: number): void } } }[]): void; ground?(x: number, z: number, id: string): number; fit?(ids: string[]): number; aim?(at: V3, ids: string[]): void;
};
type Work = { title: string; thumbnailUrl: string | null }; type Kid = { id: string; nickname: string; province: string; projects: Work[]; featuredProject?: Work | null };
// covers we keep ourselves
const OWN: Record<string, string> = Object.fromEntries([["Look At The Sky", "look-at-the-sky"], ["Player//Error", "player-error"], ["Micro Immersive SIM", "micro-immersive-sim"]].map(([t, d]) => [t, `/hamtercocol/map-app/projects/${d}/slide-1.png`]));
const THICK = 0.24; // how thick the map's pieces are, in its own units
const size = (w: number) => (w < 700 ? [54, 38] : [84, 57]);
// some clips were sent with a bar along the top: those are shown a little closer, from the lower left. What is wrong at a bottom edge (a bar, a stamp) lies behind the torn paper
const ZOOM: Record<string, string> = { "medical-flow-network": "1.08", easytax: "1.07", "trust-me-im-an-engineer": "1.05" };
const PIN_CSS = `
.map-marker :is(.award-decoration,.marker-core,.marker-ribbon,.building-label){opacity:0!important;visibility:hidden!important}
.award-constellation,.award-constellation *{animation:none!important}
html[data-far] *{animation-play-state:paused!important}html[data-far] .character-guides{visibility:hidden!important}
.map-stage{height:100%!important;min-height:0!important}
html,html[data-theme],html body,html[data-theme] body,html[data-theme] .map-preview{background:none!important}
:is([data-zoom] .map-canvas,.map-canvas[data-zoom]) canvas{-webkit-mask:linear-gradient(#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000),linear-gradient(90deg,#0000,#000 var(--f,0px),#000 calc(100% - var(--f,0px)),#0000);-webkit-mask-composite:source-in;mask-composite:intersect}
[data-zoom] .map-canvas canvas,.map-canvas[data-zoom] canvas{--f:90px}
body:has(.map-home) .character-guides{opacity:0!important}body:has(.map-home) .character-guides *{pointer-events:none!important}
[data-pins] .map-marker{pointer-events:none!important}[data-pins] .map-marker[data-edge]{visibility:hidden}
.pp-a{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible}.pp-a path{fill:transparent;stroke:transparent;stroke-width:6px;stroke-linejoin:round;pointer-events:all;cursor:pointer}
.pp-n{position:absolute;left:var(--lx,0px);bottom:calc(var(--h,0px) + var(--ly,0px));display:flex;flex-direction:column;align-items:center;translate:-50% 50%;opacity:0;white-space:nowrap;color:#1d1712;font:700 17px/1.15 "IBM Plex Sans Thai",sans-serif;paint-order:stroke;-webkit-text-stroke:4px #fff;transition:bottom .22s cubic-bezier(.3,1.6,.5,1),opacity .2s calc(var(--d,0s) + .45s)}
.pp-n b{display:none;font-weight:700}.pp-n em{font-style:normal;font-size:var(--fs,19px)}.pp-n i{display:none;font-style:normal}
.map-markers[data-pins]{z-index:9}[data-pins] .pp-n{opacity:1;pointer-events:auto;cursor:pointer}[data-zoomed] .pp-n b{display:block;font-size:var(--ns,22px)}[data-zoomed] .pp-n em{margin-top:4px;font-size:15px;color:#8f3d0c}[data-zoomed] .pp-n i,[data-many] .pp-n i{display:inline}[data-many]:not([data-zoomed] *) .pp-n i{font-size:.62em}.map-markers[data-shift] .pp-n{opacity:0;transition:none}
.map-marker{overflow:visible!important;-webkit-tap-highlight-color:transparent}
.pp{position:absolute;left:50%;bottom:50%;width:0;height:calc(12px + var(--lift,0px));perspective:420px;transform-origin:bottom center;pointer-events:none}
.pp::before{content:"";position:absolute;left:-1px;bottom:0;width:2px;height:var(--length,100%);transform-origin:bottom;rotate:var(--angle,0rad);background:#1d1712;transition:opacity .2s var(--d,0s)}
.pp-c{position:absolute;left:calc(-42px + var(--dx,0px));bottom:100%;width:84px;height:57px;padding:3px;box-sizing:border-box;background:#fff;box-shadow:0 8px 16px -8px rgba(60,35,10,.7);transform-origin:50% 100%;transition:scale .35s cubic-bezier(.5,0,.8,.4) var(--d,0s),translate .35s cubic-bezier(.5,0,.8,.4) var(--d,0s)}
.pp-c img,.pp-v img{display:block;width:100%;height:100%;object-fit:cover}
.pp-v{position:absolute;left:calc(var(--cw)/-2 + var(--vx,0px));bottom:calc(var(--h,0px) + var(--ly,0px) + 30px);width:var(--cw,440px);box-sizing:border-box;background:#fff6e2;box-shadow:0 22px 34px -16px rgba(60,35,10,.75),0 2px 6px rgba(60,35,10,.22);opacity:0;visibility:hidden;scale:.94;translate:0 8px;transform-origin:calc(50% - var(--vx,0px)) 100%;transition:opacity .14s,scale .2s,translate .2s,visibility 0s .2s}
.pp-v::after{content:"";position:absolute;left:calc(50% - var(--vx,0px) - 13px);top:calc(100% - 1px);border:13px solid transparent;border-top:15px solid #fff6e2;border-bottom:0}
.pp-v[data-under]{display:flex;flex-direction:column-reverse;bottom:auto;top:24px;transform-origin:calc(50% - var(--vx,0px)) 0}.pp-v[data-under]::after{top:auto;bottom:calc(100% - 1px);border:13px solid transparent;border-bottom:15px solid #fff6e2;border-top:0}
.pp-f{display:block;position:relative;aspect-ratio:600/338;overflow:hidden;background:#2b2358}.pp-f img{background:#2b2358 center/cover}.pp-f video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}.pp-f :is(img,video){scale:var(--z,1.02);transform-origin:0 100%}.pp-f video[data-on]{opacity:1}
.pp-f svg{position:absolute;left:0;bottom:-1px;width:100%;height:32px}
.pp-w{display:flex;align-items:center;gap:12px;padding:5px 18px 17px;text-align:left}.pp-w i{flex:none;padding:5px 9px 4px;background:#ffc93c;border:2.5px solid #2b2358;box-shadow:0 3px 0 #2b2358;color:#2b2358;font:700 17px/1.3 "IBM Plex Sans Thai",sans-serif;white-space:nowrap}.pp-w>span{flex:1;min-width:0}
.pp-v[data-under] .pp-w{padding:15px 18px 6px}.pp-v[data-under] .pp-f svg{bottom:auto;top:-1px;scale:1 -1}.pp-v[data-under] .pp-f :is(img,video){transform-origin:0 0}
.pp-v b{display:block;color:#2b2358;font:700 23px/1.25 "IBM Plex Sans Thai",sans-serif;text-wrap:balance}.pp-v em{display:block;margin-top:1px;color:#6b5a48;font:500 17px/1.4 "IBM Plex Sans Thai",sans-serif}.pp-v em[data-win]{color:#b4470f;font-weight:700}.pp-v em[data-win]{white-space:nowrap}.pp-w{position:relative}.pp-v small:not(:empty){position:absolute;right:14px;top:6px}.pp-v[data-under] small:not(:empty){top:14px}.pp-w:has(small:not(:empty)) b{padding-right:40px}.pp-v small{color:#8d7f86;font:500 13px/1.6 "IBM Plex Sans Thai",sans-serif}.pp-v small:empty{display:none}
.map-markers[data-pins]:has(.pp[data-look]){z-index:16}
body:has(.pp[data-look]) .character-guides{opacity:0!important}
[data-pins] .pp{height:0}[data-pins] .pp::before{opacity:0}
[data-pins] .pp-c{scale:0;translate:0 12px}
.map-marker:focus-visible,.map-canvas:focus-visible{outline:0!important}
@media (hover:hover){[data-pins] .map-marker:is(:hover,:focus-visible){z-index:60!important}
[data-pins] .map-marker:is(:hover,:focus-visible) .pp[data-look] .pp-v{opacity:1;visibility:visible;scale:1;translate:none;transition:opacity .14s,scale .28s cubic-bezier(.2,1.5,.4,1),translate .28s cubic-bezier(.2,1.5,.4,1)}}
.map-markers:not([data-up]) .pp{visibility:hidden}
@media (max-width:699px){.pp-n{font-size:15px}[data-zoomed] .pp-n b{font-size:var(--ns,16px)}[data-zoomed] .pp-n em{font-size:13px}.pp-c{left:calc(-27px + var(--dx,0px));width:54px;height:38px;padding:2px}}

.map-stage{isolation:isolate;overflow:clip}
.map-markers:not([data-up]) .map-marker,.map-markers:not([data-up]) .map-marker *{pointer-events:none!important;visibility:hidden!important}
body:has(.map-markers:not([data-pins])) :is(.character-guides,.map-events),
body:has(.map-home,.student-preview,.province-recipients:not([hidden])) .map-events{visibility:hidden!important;opacity:0!important;pointer-events:none!important}
body:has(.map-markers:not([data-pins])) :is(.character-guides,.map-events) *,
body:has(.map-home,.student-preview,.province-recipients:not([hidden])) .map-events *{pointer-events:none!important;visibility:hidden!important}
.character-guides{transition:opacity .22s}
.character-guides .explainer__caption{max-width:min(260px,calc(100vw - 100px));overflow-wrap:anywhere}
.map-markers[data-pins] .map-marker[data-edge] *{pointer-events:none!important}
.map-events{z-index:10}
body:has(.student-preview,.province-recipients:not([hidden]),.guide-panel) .map-markers,
body:has(.student-preview,.province-recipients:not([hidden]),.guide-panel) .map-markers *{pointer-events:none!important}
:is(.student-preview,.province-recipients,.guide-panel,.guide-chat__messages){overscroll-behavior:contain}
.explainer[data-visible=false] *{pointer-events:none!important}
.character-guides[data-stage=welcome] .guide-launcher{translate:0 var(--guide-shift,0px)}
.character-guides .guide-intro-bubble{pointer-events:none;max-width:min(260px,calc(100vw - 36px))}
.character-guides:has(.guide-panel){z-index:15}
body:has(.guide-panel) .map-events *{pointer-events:none!important}
body:has(.pp[data-look]) :is(.map-events,.map-events *){pointer-events:none!important}
.map-events .map-event-marker{isolation:isolate}
.pp-v{pointer-events:none}
.map-markers:not([data-pins]) .pp-c{pointer-events:auto;cursor:pointer}
@media (prefers-reduced-motion:reduce){.pp *{transition:none!important}}`;

// The pages that open beside the map (owner, 3 ม.ค.: "UI UX ทั้งหมดในแผนที่"): the same torn sheet as everywhere, and the works first: every student is a picture of the work, large, with the name under it. data-work, data-pic, --pic: dressPanel.
const PANEL_CSS = `
html[data-embed][data-theme] body{--ink:#2b2358;--paper:#fff6e2}
html[data-embed][data-theme] body :is(.province-recipients,.student-preview__surface){background:none!important;box-shadow:none!important;overflow:visible!important;isolation:isolate;padding-bottom:30px!important}
html[data-embed][data-theme] body :is(.province-recipients,.student-preview__surface)::before{content:"";position:absolute;z-index:-1;top:0!important;bottom:0!important;left:-27px!important;right:0;width:auto!important;height:auto!important;background:var(--sheet,none) 0 0/100% 100% no-repeat!important;filter:drop-shadow(-3px 2px 6px #3c230f45);pointer-events:none}
html[data-embed][data-theme] body .province-recipients__header::after{display:none!important}
html[data-embed][data-theme] body .province-recipients__header{padding:26px 28px 12px 24px!important}
html[data-embed][data-theme] body .province-recipients__header h2{display:flex;flex-direction:column-reverse;gap:0;color:#6b5a48!important;font:500 18px/1.4 "IBM Plex Sans Thai",sans-serif!important}
html[data-embed][data-theme] body .province-recipients__header h2 strong{font:inherit!important;color:inherit!important;letter-spacing:0!important}
html[data-embed][data-theme] body .province-recipients__where{font:700 38px/1.2 "IBM Plex Sans Thai",sans-serif!important;color:var(--ink)!important;letter-spacing:-.01em!important}
html[data-embed][data-theme] body :is(.province-recipients__list,.competition-list ul){display:grid!important;grid-template-columns:minmax(0,1fr);gap:18px;align-content:start;margin:0!important;padding:10px 28px 40px 24px!important} html[data-embed][data-theme] body .competition-list ul{padding:6px 2px 14px!important}
html[data-embed][data-theme] body :is(.province-recipients__list,.competition-list) li{margin:0!important}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition){position:relative;display:grid!important;grid-template-columns:46% minmax(0,1fr);align-items:stretch!important;gap:0!important;width:100%;min-height:0!important;padding:0!important;background:#fffefa!important;border:0!important;border-radius:0!important;box-shadow:0 5px 0 #e2cda2!important;text-align:left;overflow:hidden;transform:none!important;transition:translate .16s,box-shadow .16s,background .2s!important}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition):is(:hover,:focus-visible){background:#ffc93c!important;translate:0 -3px;box-shadow:0 8px 0 #dd8f12!important;outline:0}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition):active{translate:0 5px!important;box-shadow:0 0 0 #dd8f12!important}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition)::before,html[data-embed][data-theme] body .presentation-media::before{content:attr(data-name);display:grid;place-content:center;box-sizing:border-box;width:100%;aspect-ratio:16/9;padding:0 12px;overflow:hidden;background:#ffdc8a;color:var(--ink);font:700 21px/1.25 "IBM Plex Sans Thai",sans-serif;text-align:center;overflow-wrap:anywhere;transition:scale .35s cubic-bezier(.2,.8,.3,1);transform-origin:50% 50%} /* a work that has sent no picture: its name on a plain cover, as large as the others */
html[data-embed][data-theme] body :is(.province-recipient,.student-competition)[data-pic]::before{content:"";background:var(--pic) 50% 30%/cover #2b2358}
html[data-embed][data-theme] body .presentation-media::before{position:absolute;inset:0;height:100%;font-size:38px} html[data-embed][data-theme] body .competition-presentation[data-pic] .presentation-media::before{display:none}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition):is(:hover,:focus-visible)::before{scale:1.04}
html[data-embed][data-theme] body :is(.province-recipient__badge,.province-recipient .recipient-portrait){display:none!important}
/* what it is above, who made it below, each with its own face: a name is never under somebody's game */
html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class])){position:relative;z-index:1;display:flex!important;flex-direction:column;justify-content:center;gap:3px;min-width:0;padding:8px 44px 8px 18px;background:inherit}
html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class]))::after{content:"";position:absolute;right:16px;top:50%;width:11px;height:11px;border:solid var(--ink);border-width:3px 3px 0 0;translate:0 -50%;rotate:45deg;transition:right .2s} html[data-embed][data-theme] body :is(.province-recipient,.student-competition):is(:hover,:focus-visible)>span::after{right:11px}
html[data-embed][data-theme] body .hh-what{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--ink)!important;font:700 21px/1.3 "IBM Plex Sans Thai",sans-serif!important}
html[data-embed][data-theme] body .hh-won{display:block!important;color:#b4470f!important;font:600 16px/1.35 "IBM Plex Sans Thai",sans-serif!important}
html[data-embed][data-theme] body .hh-who{display:flex!important;align-items:center;gap:8px;margin-top:6px;color:#5f4f40!important;font:500 17px/1.3 "IBM Plex Sans Thai",sans-serif!important} html[data-embed][data-theme] body .hh-who img{width:34px;height:34px;object-fit:contain;flex:none}
html[data-embed][data-theme] body .province-recipient:is(:hover,:focus-visible) :is(.hh-who,.hh-won){color:var(--ink)!important}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition):is(:hover,:focus-visible) :is(.hh-what,.student-competition__project,#no#no){color:var(--ink)!important} /* the map's own hover makes them pale, for a dark row */
html[data-embed][data-theme] body .province-recipient__identity>:not(.hh-what,.hh-won,.hh-who,.visually-hidden){display:none!important}
html[data-embed][data-theme] body .province-recipients[data-solo]{visibility:hidden!important} /* one student there: straight to the work */
html[data-embed][data-theme] body :is(.province-back-pill,.hh-back){pointer-events:auto!important;display:grid!important;place-items:center;box-sizing:border-box;width:48px!important;min-width:0!important;height:48px!important;padding:0!important} html[data-embed][data-theme] body .province-back-pill__label{display:none!important} html[data-embed][data-theme] body .province-back-pill svg{width:24px!important;height:24px!important;rotate:180deg;transform:none!important} html[data-embed][data-theme] body .hh-back svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
html[data-embed][data-theme] body :is(.province-back-pill,.discovery-back,.hh-back,.map-home,.student-profile-link,.student-project-link,#no#no){background:#ffc93c!important;color:var(--ink)!important;border:0!important;border-radius:0!important;box-shadow:0 5px 0 #dd8f12!important;font-weight:700!important;transition:translate .1s,box-shadow .1s,background .2s!important}
html[data-embed][data-theme] body :is(.province-back-pill,.discovery-back,.hh-back,.map-home,.student-profile-link,.student-project-link,#no#no) *{color:inherit!important}
html[data-embed][data-theme] body :is(.province-back-pill,.discovery-back,.hh-back,.map-home,.student-profile-link,.student-project-link,#no#no):is(:hover,:focus-visible){background:#ffdb70!important}
html[data-embed][data-theme] body :is(.province-back-pill,.discovery-back,.hh-back,.map-home,.student-profile-link,.student-project-link,#no#no):active{translate:0 5px;box-shadow:0 0 0 #dd8f12!important}
html[data-embed][data-theme] body :is(.student-profile-link,#no#no){background:#fffefa!important;box-shadow:0 5px 0 #d9c7a4!important} html[data-embed][data-theme] body :is(.student-profile-link,#no#no):active{box-shadow:none!important}
html[data-embed][data-theme] body .competition-bubble{display:none!important}
html[data-embed][data-theme] body button.student-project-link:disabled{display:none!important} /* a work without a page of its own: no dead button */
@media(min-width:901px){html[data-embed][data-theme] body :is(.student-preview .student-portrait,.student-preview__name,.student-preview .hh-back,.student-preview .discovery-back){translate:0 15px!important} html[data-embed][data-theme] body .province-back-pill{translate:0 10px} html[data-embed][data-theme] body .province-back-pill:active{translate:0 15px} html[data-embed][data-theme] body .student-preview .discovery-back:active,html[data-embed][data-theme] body .student-preview .hh-back:active{translate:0 20px}} /* clear of the torn top */
html[data-embed][data-theme] body :is(.map-home,#no#no){bottom:calc(26px + var(--below,0px))!important;padding:14px 22px!important;font-size:18px!important} /* --below: how much of the map lies under the edge of the screen */
html[data-embed][data-theme] body .student-competition strong{order:2;color:#5f4f40!important;font:500 16px/1.4 "IBM Plex Sans Thai",sans-serif!important;letter-spacing:0!important} html[data-embed][data-theme] body .student-competition .student-competition__project{margin:0!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--ink)!important;font:700 21px/1.3 "IBM Plex Sans Thai",sans-serif!important}
html[data-embed][data-theme] body .presentation-media{border:0!important;border-radius:0!important;background:var(--pic,none) center/cover #2b2358!important;box-sizing:border-box;overflow:hidden}
html[data-embed][data-theme] body .student-preview__fullname{font-size:0!important} html[data-embed][data-theme] body .student-preview__fullname::after{content:attr(data-where);font:500 16px/1.4 "IBM Plex Sans Thai",sans-serif;color:#6b5a48}
html[data-embed][data-theme] body .student-preview__name{background:none!important;box-shadow:none!important} html[data-embed][data-theme] body .student-preview__nickname{color:var(--ink)!important;font-family:"IBM Plex Sans Thai",sans-serif!important} html[data-embed][data-theme] body .student-preview__nickname::before{content:"น้อง"}
html[data-embed][data-theme] body :is(.competition-list>h3,.competition-list>.discovery-muted){display:none!important}
html[data-embed][data-theme] body :is(.student-competition__arrow,.student-competition__bg,.competition-featured){display:none!important}
html[data-embed][data-theme] body .student-preview__project-heading{display:flex;flex-direction:column-reverse} html[data-embed][data-theme] body .student-preview__project-heading h3{color:#6b5a48!important;font:500 17px/1.4 "IBM Plex Sans Thai",sans-serif!important;letter-spacing:0!important} html[data-embed][data-theme] body .student-preview__project-heading h4{color:var(--ink)!important;font:700 30px/1.25 "IBM Plex Sans Thai",sans-serif!important}
html[data-embed][data-theme] body .competition-presentation[data-pic] .presentation-unavailable{visibility:hidden}
html[data-embed][data-theme] body .hh-film{position:absolute!important;left:0;top:0;width:100%!important;height:auto!important;aspect-ratio:16/9;object-fit:cover;opacity:0;transition:opacity .3s,scale .35s cubic-bezier(.2,.8,.3,1);transform-origin:50% 100%;pointer-events:none} html[data-embed][data-theme] body .hh-film[data-on]{opacity:1} html[data-embed][data-theme] body .presentation-media{position:relative}
html[data-embed][data-theme] body .presentation-media>.hh-film{height:100%!important;aspect-ratio:auto} html[data-embed][data-theme] body .student-competition>.hh-film{width:46%!important} html[data-embed][data-theme] body .presentation-media>.hh-snd:has(~.presentation-unavailable){display:none} html[data-embed][data-theme] body .student-competition:is(:hover,:focus-visible)>.hh-film{scale:1.05}
html[data-embed][data-theme] body .pp-n{transition:scale .2s cubic-bezier(.2,1.6,.4,1)}
@media(hover:hover){html[data-embed][data-theme] body .map-marker:is(:hover,:focus-visible) .pp-n{scale:1.16}}
@media(max-width:900px){html[data-embed][data-theme] body :is(.province-recipients,.student-preview__surface){padding-bottom:0!important} html[data-embed][data-theme] body :is(.province-recipients,.student-preview__surface)::before{left:0!important;top:-27px!important;filter:drop-shadow(0 -3px 6px #3c230f45)}}
@media(max-width:700px){
html[data-embed][data-theme] body .province-recipients__header{padding:12px 16px 8px!important} html[data-embed][data-theme] body .province-recipients__where{font-size:28px!important} html[data-embed][data-theme] body .province-recipients__header h2{font-size:15px!important}
html[data-embed][data-theme] body :is(.province-recipients__list,.competition-list ul){gap:14px} html[data-embed][data-theme] body :is(.province-recipients__list,#no#no){padding:8px 16px 28px!important}
html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class])){gap:1px;padding:5px 32px 5px 13px} html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class]))::after{right:13px;width:9px;height:9px}
html[data-embed][data-theme] body :is(.hh-what,.student-competition .student-competition__project,#no#no){font-size:17px!important;line-height:1.28!important} html[data-embed][data-theme] body .hh-won{font-size:13px!important} html[data-embed][data-theme] body .hh-who{gap:6px;margin-top:3px;font-size:15px!important} html[data-embed][data-theme] body .hh-who img{width:26px;height:26px} html[data-embed][data-theme] body .student-competition strong{font-size:14px!important}
html[data-embed][data-theme] body :is(.province-recipient,.student-competition)::before{font-size:16px} html[data-embed][data-theme] body .presentation-media::before{font-size:26px} html[data-embed][data-theme] body .student-preview__fullname::after{font-size:14px}}
@media(max-width:700px){html[data-embed][data-theme] body :is(.province-recipient,.student-competition){grid-template-columns:44% minmax(0,1fr);height:100px} html[data-embed][data-theme] body :is(.province-recipient,.student-competition)::before{height:100%;aspect-ratio:auto} html[data-embed][data-theme] body .student-competition>.hh-film{width:44%!important;height:100%!important;aspect-ratio:auto} html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class])){padding-right:26px} html[data-embed][data-theme] body :is(.province-recipient__identity,.student-competition>span:not([class]))::after{right:11px}} html[data-embed][data-theme] body .province-recipient:has(.hh-won) :is(.province-recipient__identity,#no#no){padding-block:0;gap:0} html[data-embed][data-theme] body .province-recipient:has(.hh-won) :is(.hh-what,#no#no){line-height:1.2!important} html[data-embed][data-theme] body .province-recipient:has(.hh-won) :is(.hh-who,#no#no){margin-top:0} /* a phone: every row of one height, however long the name or the prize */
@media(prefers-reduced-motion:reduce){html[data-embed][data-theme] body :is(.province-recipient,.student-competition)::before{transition:none}}`;

// The sheet under those pages is one piece of paper, torn on every side that can be seen, drawn for the size it has (owner, 3 ม.ค.: "มีขอบตัดอะ": a strip of torn edge laid against a flat panel showed where they met, and top and bottom were cut straight). Beside the map: left, top and bottom; on a phone, where it reaches the foot of the screen: the top.
const SHEETS = new Map<string, string>();
const sheetOf = (w: number, h: number, phone: boolean) => {
  const key = `${w} ${h} ${phone}`, had = SHEETS.get(key); if (had) return had;
  let q = 11; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647 - .5), P: [number, number, number, number][] = []; // a point of the edge, and which way is in
  const wob = (i: number) => 4 * Math.sin(i * .35) + 3 * Math.sin(i * .83 + 2) + 6 * rnd(), side = (n: number, at: (i: number, w: number) => [number, number, number, number]) => { for (let i = 0; i < n; i++) P.push(at(i, wob(i))); };
  if (phone) side(Math.ceil(w / 10) + 3, (i, d) => [i * 10 - 10, 12 + d, 0, 1]);
  else { side(Math.floor(w / 10), (i, d) => [w + 20 - i * 10, 13 + d * .8, 0, 1]); P.push([17, 21, .7, .7]); side(Math.floor((h - 60) / 10), (i, d) => [12 + d, 32 + i * 10, 1, 0]); P.push([17, h - 24, .7, -.7]); side(Math.floor(w / 10), (i, d) => [30 + i * 10, h - 16 + d * .8, 0, -1]); }
  const draw = (rim: boolean) => `M${P.map(([x, y, dx, dy]) => { const k = rim ? 0 : 6.5 + 5 * rnd(); return `${(x + dx * k).toFixed(1)} ${(y + dy * k).toFixed(1)}`; }).join("L")}${phone ? `L${w + 20} ${h + 20}L-20 ${h + 20}Z` : `L${w + 20} ${h - 16}Z`}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path fill="#fffefa" d="${draw(true)}"/><path fill="#fff6e2" d="${draw(false)}"/></svg>`, url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`; SHEETS.set(key, url); return url;
};
// in a crowded place the best work first, then something that is no game and a game in turn (เก้น, 3 ม.ค.: "ดูเน้นเกมมากไป หาแนวอื่นเพิ่ม")
const mixed = (works: Pin[]) => { const f = works.filter((p) => p.clip || p.kind !== "game"), [a, ...rest] = f, other = rest.filter((p) => p.kind !== "game"), game = rest.filter((p) => p.kind === "game"), out = a ? [a] : []; while (other.length || game.length) out.push(...other.splice(0, 2), ...game.splice(0, 1)); return out; };
export function MapStage() {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);
  const [still, setStill] = useState(false), ask = useRef<number[] | null>(null); // a phone: pictures first (MapStill.tsx); ask = the place that was pressed

  useEffect(() => {
    // The map is built behind the loading screen, long before anybody gets to it, and waits above its place (data-wait on the iframe);
    // it falls the moment the visitor comes down to it (owner, 2 ม.ค.: "โหลดไว้ก่อน พอเลื่อนลงมาก็ตกลงมาเลย"). Built on arrival it froze a phone for most of a second and the works stood up after four.
    if (wantsStill()) { setStill(true); return; }
    if (document.getElementById("hhL") && !(window as unknown as { __hhSkip?: number }).__hhSkip) { setNear(true); return; }
    const t = setTimeout(() => setNear(true), 1800); // came from another page, no loading screen: once the first screen has settled
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!near) return;
    const el = root.current!, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const provOf = new Map<string, string>(), kids = new Map<string, Kid>(), title = el.querySelector<HTMLElement>(".mp-title")!;
    // the map runs under the title and keeps that much room free; so when the title leaves, nothing has to change size
    const room = () => { const f = el.querySelector("iframe"); if (!f) return; f.dataset.room = String(title.offsetHeight); }; room(); if (!calm) el.querySelector("iframe")!.dataset.wait = ""; const ro = new ResizeObserver(room); ro.observe(title);
    let sink = () => {}, stop = () => {}, unroll = () => {};
    let loaded = false, dead = false, up = false, lay = 0, fold = 0, sig = "", mo: MutationObserver | null = null, mo2: MutationObserver | null = null;
    const file = fetch("/hamtercocol/map-app/hall-of-fame.json").then((r) => r.json())
      .then((d: { kids: Kid[] }) => d.kids.forEach((k) => { provOf.set(k.id, k.province); kids.set(k.id, k); })).catch(() => {});
    // the fall waits until most of the map is really in view (it was over before slow scrollers got there; owner, 25 ธ.ค.)
    const away = () => { const r = el.getBoundingClientRect(); return document.hidden || Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < Math.min(r.height, innerHeight) * 0.5; };
    const esc = (e: KeyboardEvent) => { if (e.key !== "Escape") return; const d = el.querySelector("iframe")?.contentDocument; if (!d) return; if (e.view !== window) { e.preventDefault(); e.stopPropagation(); } d.querySelector<HTMLElement>(d.querySelector(".student-preview") ? ".student-preview .discovery-back" : d.querySelector(".province-recipients:not([hidden])") ? ".province-back-pill" : ".map-home")?.click(); };

    const setup = (doc: Document, box: HTMLElement, canvas: HTMLElement, hook: Hook) => {
      const css = doc.createElement("style"); css.textContent = PIN_CSS + PANEL_CSS; doc.head.append(css); room(); el.dataset.clear = "";
      const all = () => [...box.querySelectorAll<HTMLElement>(".map-marker")];
      const pp = (m: HTMLElement) => m.querySelector<HTMLElement>(":scope > .pp");
      // a single pin's id is a kid; a group's id is "cluster:[kids]"
      const workOf = (m: HTMLElement): Pin | undefined => {
        const id = m.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id];
        const provs = new Set(ids.map((i) => provOf.get(i)));
        return PINS.find((p) => provs.has(p.prov));
      };
      const dress = (m: HTMLElement) => {
        const w = workOf(m), key = `${w?.pic}|${m.getAttribute("aria-label")}`;
        if (m.dataset.key === key && pp(m)) return;
        m.dataset.key = key; delete m.dataset.sign; pp(m)?.remove(); if (!w) return;
        const e = doc.createElement("span"); e.className = "pp"; e.setAttribute("aria-hidden", "true");
        e.innerHTML = '<svg class="pp-a"><path/></svg><span class="pp-c"><img alt=""></span><span class="pp-n"><b></b><em></em></span><span class="pp-v"><span class="pp-f"><img alt=""><video muted playsinline preload="none"></video><svg viewBox="0 0 328 32" preserveAspectRatio="none"><path fill="#fffefa" d="M0 13.6L8 14.3L16 15.4L24 13.0L32 11.9L40 14.0L48 17.8L56 18.3L64 17.7L72 12.9L80 11.4L88 7.9L96 6.9L104 7.7L112 10.0L120 14.4L128 13.6L136 12.6L144 12.2L152 10.3L160 13.3L168 17.5L176 19.4L184 19.4L192 17.5L200 11.5L208 12.9L216 13.5L224 13.4L232 11.9L240 12.1L248 8.0L256 10.2L264 9.6L272 9.7L280 11.3L288 16.5L296 15.7L304 16.6L312 15.6L320 13.8L328 14.5L328 40L0 40Z"/><path fill="#fff6e2" d="M0 20.5L8 20.5L16 20.5L24 18.7L32 19.7L40 18.7L48 22.5L56 25.3L64 23.3L72 19.5L80 17.8L88 13.8L96 15.4L104 13.0L112 16.2L120 19.7L128 20.6L136 18.2L144 18.1L152 17.8L160 19.1L168 24.2L176 27.5L184 24.3L192 22.2L200 16.9L208 20.5L216 20.5L224 18.8L232 17.7L240 17.3L248 14.3L256 14.9L264 16.9L272 17.8L280 19.6L288 23.9L296 24.0L304 21.2L312 21.3L320 22.2L328 22.1L328 40L0 40Z"/></svg></span><span class="pp-w"><i></i><span><b></b><em></em></span><small></small></span></span>';
        e.querySelector<HTMLImageElement>(".pp-c img")!.src = w.pic;
        const label = m.getAttribute("aria-label") ?? "", n = Number(label.match(/\((\d+)/)?.[1] ?? 1);
        e.querySelector(".pp-n b")!.textContent = label.split("(")[0].trim(); e.querySelector(".pp-n em")!.innerHTML = `${n}<i> คน</i>`; e.toggleAttribute("data-many", n >= 10); e.style.setProperty("--fs", `${Math.min(30, 17 + n * 0.5)}px`);
        m.append(e);
        // the card: the best work of the place, playing (owner, 1 ม.ค.: "ผลงานเท่ๆ มีคลิปดีๆ"). Where many live, one work after another
        const id = m.dataset.id ?? "", here = new Set((id.startsWith("cluster:") ? JSON.parse(id.slice(8)) as string[] : [id]).map((i) => provOf.get(i))), works = PINS.filter((p) => here.has(p.prov)), films = mixed(works), vid = e.querySelector("video")!; let at = 0;
        let turn: ReturnType<typeof setTimeout> | undefined; const next = () => { if ("look" in e.dataset) show(films[at = (at + 1) % films.length]); };
        // the next work comes in only when its picture is there, so the card is never empty in between; its words come in with it
        let wanted = ""; const frame = e.querySelector<HTMLElement>(".pp-f")!, words = e.querySelector<HTMLElement>(".pp-w")!, im = e.querySelector<HTMLImageElement>(".pp-f img")!;
        vid.muted = true; const show = (p: Pin) => {
          const first = !wanted, small = films.length > 1 ? `${at + 1}/${films.length}` : ""; wanted = p.pic; clearTimeout(turn);
          const put = () => { if (wanted !== p.pic) return; im.style.backgroundImage = `url("${p.pic}")`; im.src = mid(p); frame.style.setProperty("--z", ZOOM[p.pic.split("/").at(-2)!] ?? "1.02"); const em = words.querySelector("em")!; words.querySelector("i")!.textContent = KINDS.find((k) => k.id === p.kind)!.word; words.querySelector("b")!.textContent = p.name; em.textContent = p.win ?? `น้อง${p.by}`; em.toggleAttribute("data-win", !!p.win); words.querySelector("small")!.textContent = small;
            if (!first && !calm) words.animate([{ opacity: 0, translate: "0 5px" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "ease-out" });
            delete vid.dataset.on; if (!p.clip || calm) { vid.removeAttribute("src"); if (!calm && films.length > 1 && (first || "look" in e.dataset)) turn = setTimeout(next, 3200); return; } vid.loop = films.length < 2; vid.src = p.clip; if (first || "look" in e.dataset) vid.play().catch(() => {}); };
          if (first) put(); else { const pre = new Image(); pre.src = mid(p); pre.decode().then(put, put); }
        };
        vid.onplaying = () => { vid.dataset.on = ""; }; vid.onended = next;
        const look = () => { // the picture is fetched on the first look, and kept inside the map
          const v = e.querySelector<HTMLElement>(".pp-v")!, x = parseFloat(m.style.left), W = canvas.clientWidth;
          if (!("look" in e.dataset)) { at = 0; show(films[0] ?? w); }
          // as large as the map has room for (owner, 3 ม.ค.: "ให้เห็นผลงานใหญ่กว่านี้"): over the province if it fits under the title, else under it, else over the title, which steps back
          const CH = canvas.clientHeight, cw = Math.round(Math.min(470, W - 40, Math.max(300, CH * .53))), tallCard = cw * .5633 + 96, y = parseFloat(m.style.top), over = y - (parseFloat(m.style.getPropertyValue("--h")) || 0) - 34 - tallCard, seen = Math.min(CH, innerHeight - el.querySelector("iframe")!.getBoundingClientRect().top), under = over < title.offsetHeight && y + 24 + tallCard < seen - 6;
          v.style.setProperty("--cw", `${cw}px`); v.style.setProperty("--vx", `${Math.max(0, cw / 2 + 8 - x) - Math.max(0, x + cw / 2 + 8 - W)}px`);
          v.toggleAttribute("data-under", under); el.toggleAttribute("data-covered", !under && over < title.offsetHeight);
          hot = m; e.dataset.look = ""; aim();
        };
        const leave = () => { delete e.dataset.look; delete el.dataset.covered; clearTimeout(turn); vid.pause(); if (hot === m) { hot = null; aim(); } };
        // not on the button itself: the map writes its own onpointerenter there on every frame
        e.onpointerenter = look; e.onpointerleave = leave; m.onfocus = look; m.onblur = leave;
      };
      // while the works are standing, those that would cover each other stand on a longer pole
      const layout = () => {
        if (box.hasAttribute("data-pins")) return;
        const ms = all().map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })).filter((p) => pp(p.m));
        const now = canvas.clientWidth + ":" + title.offsetHeight + ":" + ms.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join();
        if (now === sig) return;
        sig = now;
        const W = canvas.clientWidth, [w, h] = size(W), TALL = W < 700 ? 90 : 170, put: { x: number; b: number }[] = [];
        for (const p of ms.sort((a, b) => b.y - a.y)) {
          const ceiling = title.offsetHeight + 12;
          const initial = Math.min(canvas.clientHeight - 6, Math.max(ceiling + h, p.y - 12));
          let best = Infinity, x = p.x, b = initial;
          for (let offset = -3; offset <= 3; offset++) {
            const cx = Math.min(W - w/2 - 5, Math.max(w/2 + 5, p.x + offset * (w + 8) / 2));
            for (let dy = 0; dy <= TALL; dy += h + 9) {
              const bottom = initial - dy;
              if (bottom < ceiling + h) break;
              const cost = Math.abs(cx - p.x) + dy;
              if (cost >= best || put.some(q => Math.abs(q.x - cx) < w + 6 && Math.abs(q.b - bottom) < h + 6)) continue;
              best = cost; x = cx; b = bottom;
            }
          }
          put.push({x,b});
          const pin = pp(p.m)!;
          pin.style.setProperty("--lift", (p.y - b - 12) + "px");
          pin.style.setProperty("--dx", (x - p.x) + "px");
          pin.style.setProperty("--angle", Math.atan2(x - p.x, p.y - b) + "rad");
          pin.style.setProperty("--length", Math.hypot(x - p.x,p.y - b) + "px");
        }
      };
      // where a point of the map is on the screen
      const see = (x: number, y: number, z: number) => { const v = hook.camera.matrixWorldInverse.elements, p = hook.camera.projectionMatrix.elements, X = v[0] * x + v[4] * y + v[8] * z + v[12], Y = v[1] * x + v[5] * y + v[9] * z + v[13]; return [((p[0] * X + p[12] + 1) * canvas.clientWidth) / 2, ((1 - p[5] * Y - p[13]) * canvas.clientHeight) / 2]; };
      const px = () => ((canvas.clientHeight * hook.camera.zoom) / (hook.camera.top - hook.camera.bottom)) * hook.camera.matrixWorld.elements[5]; // px per unit of height
      // how high every province with works stands, in px: h moves to its goal like a spring
      const land = new Map<string, { h: number; v: number; goal: number; kids: number; at: number }>();
      provOf.forEach((c) => { const l = land.get(c); if (l) l.kids++; else if (hook.groups.has(c)) land.set(c, { h: 0, v: 0, goal: 0, kids: 1, at: 0 }); });
      const tall = (kids: number) => (canvas.clientWidth < 700 ? 0.7 : 1) * (11 + Math.min(20, kids * 1.7)), provs = (m: HTMLElement | null) => { const id = m?.dataset.id ?? "", ids: string[] = id.startsWith("cluster:") ? JSON.parse(id.slice(8)) : [id]; return new Set(ids.map((i) => provOf.get(i) ?? "")); };
      let hot: HTMLElement | null = null, spring = 0, last = 0;
      const move = (t: number) => {
        spring = 0; if (dead) return; const dt = Math.min(0.032, (t - last) / 1000 || 0.016); last = t; let busy = false;
        land.forEach((l) => { if (t < l.at) { busy = true; return; } if (calm) { l.h = l.goal; return; } l.v += ((l.goal - l.h) * 260 - l.v * 19) * dt; l.h += l.v * dt; if (Math.abs(l.goal - l.h) + Math.abs(l.v) * 0.05 > 0.15) busy = true; else { l.h = l.goal; l.v = 0; } });
        hook.draw(); if (busy) spring = requestAnimationFrame(move);
      };
      const aim = () => { if (!box.hasAttribute("data-pins")) return; if (hot && !hot.isConnected) hot = null; const up = provs(hot); land.forEach((l, c) => { l.goal = tall(l.kids) + (up.has(c) ? 9 : 0); }); if (!spring) { last = performance.now(); spring = requestAnimationFrame(move); } };
      // Once the works stand, a phone's map is a picture: it is drawn again only while a finger uses it and three seconds after (owner, 2 ม.ค.: "แล็คมาก"; its little scenes used to keep it drawing).
      // A computer nobody touches the map on draws it 30 times a second instead of 60 (its little scenes look the same). Any screen: nothing is drawn while the page itself moves. The number is how long the map may sleep before it asks again.
      const coarse = matchMedia("(pointer: coarse)").matches; let moved = 0, used = -9999;
      { const use = () => { used = performance.now(); }; ["pointerdown", "pointermove", "wheel"].forEach((e) => doc.addEventListener(e, use, { passive: true, capture: true })); const roll = () => { moved = performance.now(); }; window.addEventListener("scroll", roll, { passive: true }); unroll = () => window.removeEventListener("scroll", roll);
        let drawn = 0; hook.rest = (t) => { const now = performance.now(); if (now - moved < 180) return 120; if (!coarse) { if (!spring && now - used > 2500 && t - drawn < 30) return true; drawn = t; return false; } if (now - used > 3000) return 3000; if (t - drawn < 60) return true; drawn = t; return false; }; }
      hook.controls.maxZoom = 14; hook.near = canvas.clientWidth < 700 ? 38 : 28;
      hook.paint = (all) => {
        const k = px(), lit = provs(hot && hot.isConnected ? hot : null), chosen = canvas.dataset.selectedProvince;
        for (const { code, material } of all) {
          const l = land.get(code); if (!l) continue; hook.groups.get(code)!.scale.y = 1 + Math.max(0, l.h) / (THICK * k); if (!l.goal) continue;
          const on = lit.has(code) || chosen === code; material.color.setHex(on ? 0xffc93c : l.kids > 2 ? 0xff7a1a : 0xff9a45); material.emissive.setHex(on ? 0x7a5200 : l.kids > 2 ? 0x7a2c00 : 0x7a3a08);
        }
      };
      // the outlines of a province, as the map draws them, on the screen (top of the block)
      const rings = (code: string, y: number) => { const p = hook.groups.get(code)?.children[1]?.geometry.getAttribute("position"), out: number[][][] = []; if (!p) return out; let ex = NaN, ez = NaN; for (let i = 0; i < p.count; i += 2) { const x = p.getX(i), z = p.getZ(i); if (x !== ex || z !== ez) out.push([see(x, y, z)]); ex = p.getX(i + 1); ez = p.getZ(i + 1); out[out.length - 1].push(see(ex, y, ez)); } return out; };
      // the little scenes on the map (car, zombie, katana...) ask how high the ground under them is, so a raised province carries them on top.
      // Under a scene's whole footprint the highest province counts; it goes up at once with the land and comes down softly at a border.
      const shapes = new Map<string, number[][][]>(), shapeOf = (c: string) => { let o = shapes.get(c); if (o) return o; o = []; const p = hook.groups.get(c)?.children[1]?.geometry.getAttribute("position"); if (p) { let ex = NaN, ez = NaN; for (let i = 0; i < p.count; i += 2) { const x = p.getX(i), z = p.getZ(i); if (x !== ex || z !== ez) o.push([[x, z]]); ex = p.getX(i + 1); ez = p.getZ(i + 1); o[o.length - 1].push([ex, ez]); } } shapes.set(c, o); return o; };
      const inside = (c: string, x: number, z: number) => shapeOf(c).some((r) => { let odd = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd; return odd; });
      const stood = new Map<string, { y: number; x: number; z: number; under: string[] }>(), FOOT = [[0, 0], [.26, 0], [-.26, 0], [0, .26], [0, -.26], [.18, .18], [-.18, .18], [.18, -.18], [-.18, -.18]];
      // Once the map is zoomed in or a page is open they are gone: the car would lie over the names of the provinces (seen on the owner's screen, 3 ม.ค.)
      hook.ground = (x, z, id) => {
        if (doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])")) return -1e4;
        let s = stood.get(id); if (!s) stood.set(id, s = { y: 0, x: NaN, z: NaN, under: [] });
        if (!(Math.hypot(x - s.x, z - s.z) < .03)) { s.x = x; s.z = z; s.under = [...land.keys()].filter((c) => FOOT.some(([a, b]) => inside(c, x + a, z + b))); }
        let top = 0; for (const c of s.under) top = Math.max(top, THICK * (hook.groups.get(c)!.scale.y - 1)); s.y = top >= s.y ? top : top + (s.y - top) * .82; return s.y;
      };
      // pressing a crowded spot goes in until its provinces fill the frame, and puts them in the middle of it
      const frame = (ids: string[]) => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        new Set(ids.map((i) => provOf.get(i) ?? "")).forEach((c) => { const r = rings(c, THICK).sort((a, b) => b.length - a.length)[0]; if (!r) return; const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy); });
        const W = canvas.clientWidth, H = canvas.clientHeight; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom: Math.max(hook.camera.zoom * 1.7, Math.min(10, hook.camera.zoom * Math.min((W * (W < 700 ? 0.62 : 0.5)) / Math.max(20, x1 - x0), (H * 0.45) / Math.max(20, y1 - y0)))) };
      };
      hook.fit = (ids) => frame(ids).zoom;
      hook.aim = (at, ids) => { // the camera's window is not centred on its aim (the title needs room), and that error grows with the zoom
        const f = frame(ids), c = hook.camera, e = c.matrixWorld.elements, [x, y] = see(at.x, at.y, at.z), one = (canvas.clientHeight * c.zoom) / (c.top - c.bottom);
        const r = (f.x - x) / one - (c.left + c.right) / 2, u = -(f.y - y) / one - (c.top + c.bottom) / 2 + (44 * c.zoom) / (one * f.zoom);
        at.x += e[0] * r + e[4] * u; at.y += e[1] * r + e[5] * u; at.z += e[2] * r + e[6] * u;
      };
      // once the map has come to rest: the shape of every button, the names clear of each other, those on the faded rim gone
      let flat = "", was = "";
      const tidy = () => {
        if (!box.hasAttribute("data-pins")) return;
        const ms = all().filter(pp).map((m) => ({ m, x: parseFloat(m.style.left), y: parseFloat(m.style.top) })), W = canvas.clientWidth, H = canvas.clientHeight, zoom = !!doc.querySelector(".map-home");
        canvas.toggleAttribute("data-zoom", zoom); box.toggleAttribute("data-zoomed", zoom);
        const now = `${W},${H},${zoom}` + ms.map((p) => `${p.m.dataset.id}${Math.round(p.x)},${Math.round(p.y)}`).join(); if (now === flat) { delete box.dataset.shift; return; } if (now !== was && flat) { was = now; box.dataset.shift = ""; return; } flat = was = now; delete box.dataset.shift;
        hook.near = W < 700 ? 38 : 28; aim(); const k = px(), put: number[][] = [];
        ms.sort((a, b) => b.y - a.y).forEach((p) => {
          const out = zoom && (p.x < 50 || p.x > W - 60 || p.y < 95 || p.y > H - 45), mine = [...provs(p.m)], h = Math.max(...mine.map((c) => tall(land.get(c)?.kids ?? 1))); p.m.toggleAttribute("data-edge", out);
          let d = "", area = 0; for (const c of mine) for (const r of rings(c, THICK + tall(land.get(c)?.kids ?? 1) / k)) { if (r.length < 4) continue; const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]); area += (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); d += r.map((q, i) => `${i ? "L" : "M"}${(q[0] - p.x).toFixed(1)} ${(q[1] - p.y).toFixed(1)}`).join("") + "Z"; }
          p.m.querySelector(".pp-a path")!.setAttribute("d", d); p.m.style.zIndex = String(Math.max(1, 40 - Math.round(Math.log2(area + 1) * 2))); p.m.style.setProperty("--h", `${h}px`);
          if (out) return; const n = p.m.querySelector<HTMLElement>(".pp-n")!, w = n.offsetWidth / 2 + 3, t = n.offsetHeight / 2 + 1; let best = Infinity, at = [0, 0];
          for (let dy = -36; dy <= 36; dy += 6) for (let dx = -48; dx <= 48; dx += 8) { const b = [p.x + dx - w, p.y - h - dy - t, p.x + dx + w, p.y - h - dy + t]; let c = Math.hypot(dx, dy * 1.2); if (c >= best) continue; for (const q of put) c += Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])); if (c < best) { best = c; at = [dx, dy]; } }
          p.m.style.setProperty("--lx", `${at[0]}px`); p.m.style.setProperty("--ly", `${at[1]}px`); put.push([p.x + at[0] - w, p.y - h - at[1] - t, p.x + at[0] + w, p.y - h - at[1] + t]);
        });
      };
      const rise = () => {
        up = true; box.dataset.up = ""; el.dataset.up = "";
        const W = canvas.clientWidth, H = canvas.clientHeight;
        const ms = all().filter(pp).map((m) => ({ e: pp(m)!, x: parseFloat(m.style.left), far: Math.hypot(parseFloat(m.style.left) - W / 2, parseFloat(m.style.top) - H / 2) })).sort((a, b) => a.far - b.far);
        if (ask.current) { // the phone's picture stood here already: everything is in its place at once, the picture goes, and the pressed place opens
          const [x, y] = ask.current; box.dataset.pins = ""; tidy(); land.forEach((l) => { l.h = l.goal; l.v = 0; }); hook.draw();
          fold = window.setTimeout(() => {
            el.dataset.still = "gone"; const f = el.querySelector("iframe")!.getBoundingClientRect(); let best = 1e9, hit: HTMLElement | undefined;
            all().filter((m) => pp(m) && !m.hasAttribute("data-edge")).forEach((m) => { const r = m.querySelector(".pp-n")!.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 + f.left - x, r.top + r.height / 2 + f.top - y); if (d < best) { best = d; hit = m; } });
            hit?.click();
          }, 260);
          return;
        }
        if (calm) { box.dataset.pins = ""; tidy(); return; }
        ms.forEach(({ e }, i) => {
          e.animate([
            {transform:"scale(0.08)",opacity:0},
            {transform:"scale(1.06)",opacity:1,offset:0.74},
            {transform:"scale(1)",opacity:1}
          ], {duration:380,delay:60+i*38,easing:"ease-out",fill:"backwards"});
        });
        fold = window.setTimeout(() => {

          ms.sort((a, b) => a.x - b.x).forEach(({ e }, i) => {
            e.style.setProperty("--d", `${(i * 0.065).toFixed(2)}s`);
            provs(e.parentElement).forEach((c) => { const l = land.get(c); if (l) l.at = performance.now() + i * 65 + 300; }); // the work has sunk in, its province jumps up
          });
          box.dataset.pins = ""; tidy();
          fold = window.setTimeout(() => ms.forEach(({ e }) => e.style.removeProperty("--d")), 2600);
        }, 60 + ms.length * 38 + 380 + HOLD);
      };
      let inView = true;
      // The embedded renderer can already be settled after a resize or a restored tab.
      let entered = calm || canvas.dataset.landing === "falling";
      let landing: Animation | undefined;
      const tick = () => {
        if (dead || !loaded || document.hidden || !inView) return;
        if (up) { tidy(); return; }
        if (away()) return;
        const held = el.querySelector("iframe")!; if ("wait" in held.dataset) { if (!hook.land) return; delete held.dataset.wait; if (ask.current) entered = true; hook.land(!!ask.current); }
        layout();
        if (canvas.dataset.landing === "falling") entered = true;
        if (canvas.dataset.landing !== "settled" || !all().some(pp)) return;
        if (!entered) {
          entered = true;
          landing = canvas.animate([{transform:"translateY(-55%)", opacity:0},{transform:"translateY(1%)", opacity:1,offset:0.8},{transform:"none"}],{duration:740,easing:"ease-out"});
        }
        if (!landing || landing.playState === "finished") rise();
      };
      file.then(() => { if (dead) return; loaded = true; all().forEach(dress); tick(); });
      mo = new MutationObserver(() => { if (loaded) { all().forEach(dress); tick(); } }); mo.observe(box, { childList: true });
      // out of sight, or on a phone nobody touches (doze.ts), nothing in the map moves either: the hidden stars on its old pins never stopped
      const html = doc.documentElement, nap = () => { const far = !inView || document.documentElement.hasAttribute("data-doze"); if (far !== html.hasAttribute("data-far")) html.toggleAttribute("data-far", far); }; nap();
      const watch = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        clearInterval(lay);
        nap();
        if (inView) { adjust(); tick(); lay = window.setInterval(() => { if (up && performance.now() - moved < 180) return; nap(); tick(); sink(); }, 140); }
      });
      watch.observe(el);
      // The stage extends below the sticky viewport. Keep the guide and its speech together.
      let guide: HTMLElement | null = null;
      let shift = 0, guideFrame = 0;
      const placeGuide = () => {
        guideFrame = 0;
        if (!guide || !inView || dead || guide.closest(".character-guides")?.getAttribute("data-stage") !== "welcome") return;
        const bottom = guide.getBoundingClientRect().bottom - shift;
        const limit = Math.min(canvas.clientHeight, innerHeight - 76) - 16;
        shift = Math.min(0, Math.round(limit - bottom));
        guide.parentElement?.style.setProperty("--guide-shift", shift + "px");
      };
      const adjust = () => { if (!guideFrame && inView) guideFrame = window.setTimeout(placeGuide, 240); }; // reading its place on every frame made the page stick
      const position = new MutationObserver(adjust);
      const attachGuide = () => {
        if (guide?.isConnected) return;
        guide = doc.querySelector<HTMLElement>(".guide-launcher");
        if (!guide) return;
        shift = 0;
        position.disconnect();
        position.observe(guide, {attributes:true, attributeFilter:["style","data-moving","data-dragging"]});
        guide.addEventListener("transitionend", adjust);
        adjust();
      };
      window.addEventListener("resize", adjust);
      stop = () => {
        position.disconnect(); clearTimeout(guideFrame);
        guide?.removeEventListener("transitionend", adjust);
        window.removeEventListener("resize", adjust);
        watch.disconnect(); landing?.cancel(); cancelAnimationFrame(spring);
        doc.removeEventListener("keydown", esc, true); say("map", 0, () => {});

      };
      // the lists beside the map are the map's own; each of their rows is told which work it is for, and shows it (PANEL_CSS)
      const pinOf = (k: Kid) => PINS.find((p) => p.prov === k.province && p.by === k.nickname), picOf = (k: Kid, w?: Work | null) => { const p = pinOf(k); return p && (!w || w.title === k.featuredProject?.title) ? mid(p) : Object.entries(OWN).find(([t]) => w?.title.trim().startsWith(t))?.[1] ?? w?.thumbnailUrl ?? ""; };
      const mark = (b: HTMLElement, pic: string) => { if (b.dataset.pic === pic || !pic) return; b.style.setProperty("--pic", `url("${pic}")`); if (!/^https/.test(pic)) { b.dataset.pic = pic; return; } if (b.dataset.ask === pic) return; b.dataset.ask = pic; const t = new Image(); t.onload = () => { b.dataset.pic = pic; }; t.src = pic; }; // until the picture is here (or if it never comes) the work's name stands on a cover of the same size
      // and where there is a film of it, it plays by itself (owner, 3 ม.ค.: "ให้เล่นคลิปอัตโนมัติด้วยถ้ามี")
      const faceOf = (k: Kid) => (k as unknown as { avatarUrl?: string }).avatarUrl ?? "/hamtercocol/map-app/demo/avatars/avatar-1.png";
      const filmOf = (k: Kid, w: Work) => (w.title === k.featuredProject?.title ? pinOf(k)?.clip : undefined);
      const roll = (b: HTMLElement, clip?: string) => { const old = b.querySelector<HTMLVideoElement>(":scope > .hh-film"); if (!clip || matchMedia("(prefers-reduced-motion: reduce)").matches) { old?.remove(); return; } if (old?.getAttribute("src") === clip) return; old?.remove();
        const v = doc.createElement("video"); v.className = "hh-film"; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("aria-hidden", "true"); v.addEventListener("playing", () => { v.dataset.on = ""; }, { once: true }); v.src = clip; b.append(v); v.play().catch(() => {}); };
      let chosen: Kid | undefined;
      const dressPanel = () => {
        doc.querySelectorAll<HTMLElement>(".province-recipients,.student-preview__surface").forEach((b) => { const ph = doc.documentElement.clientWidth <= 900, w = b.offsetWidth + (ph ? 0 : 27), h = b.offsetHeight + (ph ? 27 : 0); if (!b.offsetWidth || b.dataset.size === `${w} ${h}`) return; b.dataset.size = `${w} ${h}`; b.style.setProperty("--sheet", sheetOf(w, h, ph)); });
        doc.querySelectorAll<HTMLElement>(".province-recipient:not([data-work])").forEach((b) => { const k = kids.get(b.dataset.recipientId ?? ""); b.dataset.work = ""; if (!k) return; const w = k.featuredProject ?? k.projects[0]; const what = b.dataset.name = pinOf(k)?.name ?? w?.title.split(/ ?[:—] /)[0] ?? "", win = pinOf(k)?.win, by = b.querySelector<HTMLElement>(".province-recipient__identity")!, put = (c: string, t: string) => { const n = doc.createElement("span"); n.className = c; n.textContent = t; by.append(n); return n; };
          put("hh-what", what); if (win) put("hh-won", innerWidth < 700 ? win.replace(" 2026 รับ", "") : win); const face = doc.createElement("img"); face.alt = ""; face.src = faceOf(k); put("hh-who", `น้อง${k.nickname}`).prepend(face); mark(b, picOf(k, w)); const at = PINS.indexOf(pinOf(k)!); b.parentElement!.style.order = String(at < 0 ? 99 : at); b.addEventListener("click", () => { chosen = k; }); });
        const full = doc.querySelector(".student-preview__nickname")?.textContent, box2 = doc.querySelector(".student-preview"); if (!box2) return;
        const src = box2.querySelector<HTMLImageElement>(".student-portrait img")?.getAttribute("src"); if (!chosen || chosen.nickname !== full) chosen = [...kids.values()].find((k) => k.nickname === full && (!src || (k as unknown as { avatarUrl?: string }).avatarUrl === src)) ?? [...kids.values()].find((k) => k.nickname === full); const k = chosen; if (!k) return;
        const work = (t?: string | null) => k.projects.find((w) => w.title === t?.trim()) ?? (k.projects.length === 1 ? k.projects[0] : undefined);
        box2.querySelectorAll<HTMLElement>(".student-competition").forEach((b) => { const w = work(b.querySelector(".student-competition__project")?.textContent); b.dataset.name = b.querySelector(".student-competition__project")?.textContent?.trim() ?? ""; if (w) { mark(b, picOf(k, w)); roll(b, filmOf(k, w)); } });
        const at = box2.querySelector<HTMLElement>(".student-preview__fullname"), where = doc.querySelector(".province-recipients__where")?.textContent; if (at && where && at.dataset.where !== where) at.dataset.where = where;
        const show = box2.querySelector<HTMLElement>(".competition-presentation"); box2.querySelectorAll<HTMLVideoElement>(".student-competition > .hh-film").forEach((v) => { if (show) v.pause(); else if (v.paused) v.play().catch(() => {}); }); if (show) { const mm = show.querySelector<HTMLElement>(".presentation-media"); if (mm) mm.dataset.name = show.querySelector("h4")?.textContent?.trim() ?? ""; const w = work(show.querySelector("h4")?.textContent); if (w) { mark(show, picOf(k, w)); const m = show.querySelector<HTMLElement>(".presentation-media"); if (m) roll(m, m.querySelector(".presentation-unavailable") ? filmOf(k, w) : undefined); } }
      };
      let previousOpen = false;
      // One press back = one step back, and no page with a single thing on it: a province with one student opens that student, a student with one work opens the work, and back jumps over the same pages (owner, 3 ม.ค.: "กดกลับแม่งออกมาเลย").
      let level = 0, zoomed = false; const one = (q: string) => doc.querySelectorAll(q).length === 1, press = (q: string) => doc.querySelector<HTMLElement>(q)?.click();
      const back = () => { if (doc.querySelector(".student-preview")) press(".student-preview .discovery-back"); else if (doc.querySelector(".province-recipients:not([hidden])")) press(".province-back-pill"); else press(".map-home"); };
      const steps = () => {
        const list = doc.querySelector<HTMLElement>(".province-recipients"), who = doc.querySelector(".student-preview"), now = who ? (who.querySelector(".competition-presentation") ? 3 : 2) : list && !list.hidden ? 1 : 0, was = level, home = !!doc.querySelector(".map-home");
        const solo = one(".province-recipient"), lone = one(".student-competition"); list?.toggleAttribute("data-solo", solo);
        if (!was) zoomed = home; level = now;
        say("map", now ? +zoomed + (now && !solo ? 1 : 0) + (now > 1 && !lone ? 1 : 0) + (now > 2 || (now === 2 && lone) ? 1 : 0) : +home, back);
        if (now === was) return;
        if (now > was) { if (now === 1 && solo) press(".province-recipient"); if (now === 2 && lone) press(".student-competition"); }
        else if (now === 2 && lone) press(".student-preview .discovery-back"); else if (now === 1 && solo) press(".province-back-pill");
      };
      let below = -1; sink = () => { const f = el.querySelector("iframe")!, d = Math.round(Math.max(0, Math.min(f.offsetHeight * .4, f.getBoundingClientRect().bottom - innerHeight)) / 10) * 10; if (d !== below) doc.documentElement.style.setProperty("--below", `${below = d}px`); }; sink(); // the way back stands on the edge of the screen, however much of the map is below it
      const look = () => { attachGuide(); dressPanel(); steps(); const o = !!doc.querySelector(".map-home, .student-preview, .province-recipients:not([hidden])"); if(o !== previousOpen){previousOpen = o; setOpen(o);} el.toggleAttribute("data-zoom", !!doc.querySelector(".map-home")); };
      look(); mo2 = new MutationObserver(look); mo2.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      doc.addEventListener("keydown", esc, true);
    };
    const wait = window.setInterval(() => {
      const frame = el.querySelector("iframe"), doc = frame?.contentDocument;

      const box = doc?.querySelector<HTMLElement>(".map-markers"), canvas = doc?.querySelector<HTMLElement>(".map-canvas");
      const hook = (frame?.contentWindow as (Window & { __hhMap?: Hook }) | null)?.__hhMap;
      if (doc && box && canvas && hook && provOf.size) {
        clearInterval(wait);
        setup(doc, box, canvas, hook);
      }
    }, 25);
    window.addEventListener("keydown", esc);
    return () => { dead = true; stop(); unroll(); ro.disconnect(); clearInterval(wait); clearInterval(lay); clearTimeout(fold); mo?.disconnect(); mo2?.disconnect(); window.removeEventListener("keydown", esc); };
  }, [near]);

  // laid out as on the current home (owner, 24 ธ.ค.): the title above, the map in the middle under it
  return (
    <section className="mp-map h26-mapsec" id="map" ref={root} data-still={still ? "" : undefined} data-open={open || undefined}>
      {near ? <MapFrame photo /> : <span className="h26-wait" />}
      {still && <MapStill onAsk={(x, y) => { ask.current = [x, y]; setNear(true); }} />}
      <div className="mp-title"><h2><i>Hams</i> for Thailand</h2><p>เลือกจังหวัดสีส้ม ดูผลงานน้องๆ</p></div>
    </section>
  );
}
