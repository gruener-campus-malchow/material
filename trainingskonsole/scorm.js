/* =====================================================================
   SCORM 1.2 – Rückmeldung an Moodle / Lernraum Berlin
   Tut nichts, wenn die Konsole nicht in einem LMS läuft.
   Gewertet werden Runden mit mindestens 8 Aufgaben (Mission, Duell nicht,
   Themen-Training). Ergebnis = Anteil der erreichten Punkte (Teilpunkte bei
   Erklär- und Abituraufgaben zählen anteilig). Ans LMS geht das beste
   Ergebnis (cmi.core.score.raw, 0–100). Ab der Bestehensgrenze (Standard
   60 %) „passed“, sonst „incomplete“.
   ===================================================================== */
'use strict';
const SCORM = {
  api: null, aktiv: false, start: Date.now(), MIN_AUFGABEN: 8,
  finde(w){
    for(let n = 0; w && n < 10; n++){ try{ if(w.API) return w.API; }catch(e){ return null; } if(w.parent === w) break; w = w.parent; }
    return null;
  },
  init(){
    this.api = this.finde(window) || (window.opener && this.finde(window.opener));
    if(!this.api) return;
    try{ this.aktiv = String(this.api.LMSInitialize('')) === 'true'; }catch(e){ this.aktiv = false; }
    if(!this.aktiv) return;
    const st = this.get('cmi.core.lesson_status');
    if(!st || st === 'not attempted') this.set('cmi.core.lesson_status', 'incomplete');
    this.set('cmi.core.score.min', '0'); this.set('cmi.core.score.max', '100');
    this.commit();
    Konsole.rundeHooks.push(G => this.runde(G));
    window.addEventListener('pagehide', () => this.ende());
    window.addEventListener('beforeunload', () => this.ende());
    document.documentElement.classList.add('im-lms');
  },
  get(k){ try{ return String(this.api.LMSGetValue(k)); }catch(e){ return ''; } },
  set(k, v){ try{ return this.api.LMSSetValue(k, String(v)); }catch(e){ return false; } },
  commit(){ try{ this.api.LMSCommit(''); }catch(e){} },
  mastery(){ const m = Konsole.scorm && Konsole.scorm.mastery; const lms = parseFloat(this.get('cmi.student_data.mastery_score')); return isFinite(lms) && lms > 0 ? lms : (m != null ? m : 60); },
  runde(G){
    if(!this.aktiv || !G || G.mode === 'duell' || G.qs.length < this.MIN_AUFGABEN) return;
    const summe = G.log.reduce((a, l) => a + (l.frac != null ? l.frac : l.ok ? 1 : 0), 0);
    const pct = Math.round(summe / G.qs.length * 100);
    const alt = parseFloat(this.get('cmi.core.score.raw'));
    const best = isFinite(alt) ? Math.max(alt, pct) : pct;
    this.set('cmi.core.score.raw', best);
    const st = this.get('cmi.core.lesson_status');
    if(best >= this.mastery()) this.set('cmi.core.lesson_status', 'passed');
    else if(st !== 'passed') this.set('cmi.core.lesson_status', 'incomplete');
    this.commit();
  },
  zeit(ms){ const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return String(h).padStart(4, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); },
  ende(){
    if(!this.aktiv) return;
    this.aktiv = false;
    this.set('cmi.core.session_time', this.zeit(Date.now() - this.start));
    this.set('cmi.core.exit', '');
    this.commit();
    try{ this.api.LMSFinish(''); }catch(e){}
  }
};
window.SCORM = SCORM;
document.addEventListener('DOMContentLoaded', () => SCORM.init());
