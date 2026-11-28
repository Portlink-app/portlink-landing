/**
 * The pre-paint script of the brand contract (fix plan step 6). UnifiedShell renders it inline next to
 * the intro script, so it runs while the document is parsed, before first paint and before React:
 * - colours: copies the record's derived set (lib/customer-brand.ts, record v2) onto <html> as the
 *   --visitor-* variables and sets html[data-visitor-brand]; the mapping rule in app/master-palette.css
 *   re-points the primary tokens inside [data-brand-scope] only, so Portlink's own surfaces never move;
 * - name: sets html[data-visitor-named] and writes the name into every [data-visitor-name] span as the
 *   parser creates it (a MutationObserver, disconnected at DOMContentLoaded), so it is in the DOM text
 *   at DOMContentLoaded (E7) and VisitorName hydrates over it without a flash.
 * It does no colour math and trusts nothing: the key, age, version and every hex value are checked,
 * and the name passes the same rules as lib/acquisition-preferences.ts. Text only (textContent), never
 * markup. Nothing leaves the browser. Built from the same tables the app uses, so they cannot drift.
 */
import { BRAND_KEY, PREFERENCE_MAX_AGE_MS } from '@/lib/acquisition-preferences'
import { VISITOR_VARS } from '@/lib/customer-brand'

const MAP = JSON.stringify(VISITOR_VARS)

export const visitorScript = `(function(){try{var d=document.documentElement,r=localStorage.getItem(${JSON.stringify(BRAND_KEY)});if(!r||r.length>1024)return;var e=JSON.parse(r),t=Date.now();if(!e||e.version!==2||e.scope!=='brand'||typeof e.savedAt!=='number'||e.savedAt<0||e.savedAt>t||t-e.savedAt>=${PREFERENCE_MAX_AGE_MS})return;var b=e.brand||{},x=e.derived,H=/^#[0-9a-f]{6}$/,M=${MAP},k,ok=!!x&&H.test(b.brandColor||'');if(ok)for(k in M)if(!H.test(x[k]||''))ok=false;if(ok){for(k in M)d.style.setProperty(M[k],x[k]);d.setAttribute('data-visitor-brand','')}var n=typeof b.companyName==='string'?b.companyName:'';if(!n||n.length>100||/[<>\\u0000-\\u001f\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]/.test(n))return;d.setAttribute('data-visitor-named','');var f=function(el){if(el.textContent!==n){el.textContent=n;el.title=n}},w=function(root){if(root.nodeType!==1)return;if(root.hasAttribute('data-visitor-name'))f(root);var l=root.querySelectorAll('[data-visitor-name]');for(var i=0;i<l.length;i++)f(l[i])},o=new MutationObserver(function(m){for(var i=0;i<m.length;i++){var g=m[i].target;if(g.nodeType===1&&g.hasAttribute('data-visitor-name'))f(g);for(var j=0;j<m[i].addedNodes.length;j++)w(m[i].addedNodes[j])}});o.observe(d,{childList:true,subtree:true});w(d);document.addEventListener('DOMContentLoaded',function(){w(d);o.disconnect()})}catch(_){}})()`
