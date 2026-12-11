(function(){
  "use strict";

  /* =====================================================
     HELPERS
  ===================================================== */
  function escapeHTML(str){
    return String(str ?? "")
      .replace(/&/g,"&amp;")
      .replace(/</g,"&lt;")
      .replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;")
      .replace(/'/g,"&#39;");
  }

  function getInitials(name){
    return name.replace(/^Dr\.\s*/i,"").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  }

  /* =====================================================
     DATA
  ===================================================== */
  const ICONS = {
    general: '<path d="M6 20v-3a4 4 0 014-4h4a4 4 0 014 4v3M12 4a4 4 0 100 8 4 4 0 000-8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 20s-7-4.35-9.3-8.9C1.2 7.8 3 4.5 6.4 4.2c1.9-.2 3.6.9 4.6 2.5 1-1.6 2.7-2.7 4.6-2.5 3.4.3 5.2 3.6 3.7 6.9C19 15.65 12 20 12 20Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    skin: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M9 12h.01M12 9.5h.01M15 12h.01M10.5 15h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    bone: '<path d="M7 17 17 7M6.2 6.2a1.8 1.8 0 112.6 2.6L7.6 10a1.8 1.8 0 11-2.6-2.6l1.2-1.2ZM15.2 15.2a1.8 1.8 0 112.6 2.6l-1.2 1.2a1.8 1.8 0 11-2.6-2.6l1.2-1.2Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    child: '<circle cx="12" cy="7" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    tooth: '<path d="M12 3c-2.5 0-4.5 1.4-4.5 3.7 0 1-.3 1.7-.6 2.6-.4 1.2-.9 2.7-.5 5.4.3 2 1 4.3 2.1 4.3.9 0 1-1.7 1.2-3 .2-1.1.5-2 1.3-2s1.1.9 1.3 2c.2 1.3.3 3 1.2 3 1.1 0 1.8-2.3 2.1-4.3.4-2.7-.1-4.2-.5-5.4-.3-.9-.6-1.6-.6-2.6C16.5 4.4 14.5 3 12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };

  const DEPARTMENTS = [
    { id:"general", name:"General Medicine", blurb:"Everyday health concerns, check-ups and referrals.", icon:ICONS.general,
      doctors:[
        {id:"d-kapoor", name:"Dr. Meera Kapoor", title:"Family Medicine · 12 yrs exp", tone:"tone-1"},
        {id:"d-ford", name:"Dr. Alan Ford", title:"Internal Medicine · 9 yrs exp", tone:"tone-3"}
      ]},
    { id:"cardiology", name:"Cardiology", blurb:"Heart health, blood pressure and cardiac screening.", icon:ICONS.heart,
      doctors:[
        {id:"d-nair", name:"Dr. Priya Nair", title:"Cardiologist · 14 yrs exp", tone:"tone-2"},
        {id:"d-reyes", name:"Dr. Thomas Reyes", title:"Interventional Cardiology · 11 yrs exp", tone:"tone-1"}
      ]},
    { id:"dermatology", name:"Dermatology", blurb:"Skin, hair and nail conditions.", icon:ICONS.skin,
      doctors:[
        {id:"d-iqbal", name:"Dr. Sana Iqbal", title:"Dermatologist · 8 yrs exp", tone:"tone-4"}
      ]},
    { id:"orthopedics", name:"Orthopedics", blurb:"Bones, joints and sports injuries.", icon:ICONS.bone,
      doctors:[
        {id:"d-osei", name:"Dr. Kevin Osei", title:"Orthopedic Surgeon · 15 yrs exp", tone:"tone-3"},
        {id:"d-hartmann", name:"Dr. Lena Hartmann", title:"Sports Medicine · 10 yrs exp", tone:"tone-2"}
      ]},
    { id:"pediatrics", name:"Pediatrics", blurb:"Care for infants, children and teens.", icon:ICONS.child,
      doctors:[
        {id:"d-sharma", name:"Dr. Ravi Sharma", title:"Pediatrician · 13 yrs exp", tone:"tone-1"}
      ]},
    { id:"dental", name:"Dental Care", blurb:"Check-ups, cleaning and orthodontics.", icon:ICONS.tooth,
      doctors:[
        {id:"d-chen", name:"Dr. Wei Chen", title:"Dentist · 9 yrs exp", tone:"tone-4"},
        {id:"d-bello", name:"Dr. Aisha Bello", title:"Orthodontist · 11 yrs exp", tone:"tone-2"}
      ]}
  ];

  const REASON_SUGGESTIONS = [
    "Routine check-up",
    "Follow-up visit",
    "New symptoms",
    "Prescription review"
  ];

  const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map(d=>[d.id,d]));
  function findDoctor(id){
    for(const dept of DEPARTMENTS){
      const doc = dept.doctors.find(d=>d.id===id);
      if(doc) return {doctor:doc, dept};
    }
    return null;
  }

  const WORK_START = 9, WORK_END = 17; // 9am - 5pm
  const LUNCH_START = 13, LUNCH_END = 14;
  const SLOT_MIN = 30;

  /* =====================================================
     DATE HELPERS
  ===================================================== */
  const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  function toDateStr(d){
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function fromDateStr(s){
    const [y,m,d] = s.split("-").map(Number);
    return new Date(y, m-1, d);
  }
  function isWeekend(d){ const day = d.getDay(); return day===0 || day===6; }

  function nextAvailableDates(count){
    const out = [];
    let d = new Date();
    d.setDate(d.getDate()+1); // start tomorrow
    while(out.length < count){
      if(!isWeekend(d)) out.push(new Date(d));
      d.setDate(d.getDate()+1);
    }
    return out;
  }

  function generateTimes(){
    const times = [];
    for(let h=WORK_START; h<WORK_END; h++){
      if(h>=LUNCH_START && h<LUNCH_END) continue;
      for(let m=0; m<60; m+=SLOT_MIN){
        times.push(String(h).padStart(2,"0")+":"+String(m).padStart(2,"0"));
      }
    }
    return times;
  }
  const ALL_TIMES = generateTimes();

  function formatTime(t){
    const [h,m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12+":"+String(m).padStart(2,"0")+" "+period;
  }
  function formatDateLong(d){
    return DAY_NAMES[d.getDay()]+", "+MONTH_NAMES[d.getMonth()]+" "+d.getDate();
  }

  // Deterministic pseudo-random hash so "already busy" slots stay
  // consistent across renders without needing a backend.
  function hash(str){
    let h = 0;
    for(let i=0;i<str.length;i++){ h = (h<<5)-h+str.charCodeAt(i); h|=0; }
    return Math.abs(h);
  }
  function isSeedBusy(doctorId, dateStr, time){
    return hash(doctorId+dateStr+time) % 5 === 0; // ~20% pre-filled
  }

  /* =====================================================
     STORAGE
  ===================================================== */
  const LS_APPTS = "wm_appointments";
  const LS_TAKEN = "wm_taken_slots";
  const LS_THEME = "wm_theme";

  function loadAppointments(){
    try{ return JSON.parse(localStorage.getItem(LS_APPTS)) || []; }
    catch(e){ return []; }
  }
  function saveAppointments(list){
    try{ localStorage.setItem(LS_APPTS, JSON.stringify(list)); }catch(e){}
  }
  function loadTaken(){
    try{ return new Set(JSON.parse(localStorage.getItem(LS_TAKEN)) || []); }
    catch(e){ return new Set(); }
  }
  function saveTaken(set){
    try{ localStorage.setItem(LS_TAKEN, JSON.stringify([...set])); }catch(e){}
  }

  function slotKey(doctorId, dateStr, time){ return doctorId+"|"+dateStr+"|"+time; }

  function isSlotTaken(doctorId, dateStr, time){
    const key = slotKey(doctorId, dateStr, time);
    if(state.takenSlots.has(key)) return true;
    return isSeedBusy(doctorId, dateStr, time);
  }

  function countOpenSlots(doctorId, dateStr){
    let open = 0;
    for(const t of ALL_TIMES){
      if(!isSlotTaken(doctorId, dateStr, t)) open++;
    }
    return open;
  }

  /* =====================================================
     STATE
  ===================================================== */
  const state = {
    step: 1,
    maxReached: 1,
    deptId: null,
    doctorId: null,
    dateStr: null,
    time: null,
    patient: { name:"", phone:"", email:"", age:"", reason:"", consent:false },
    takenSlots: loadTaken(),
    appointments: loadAppointments(),
    activeTab: "book",
    apptFilter: "all",
    bookingComplete: false
  };

  /* =====================================================
     THEME TOGGLE
  ===================================================== */
  function initTheme(){
    let saved = null;
    try{ saved = localStorage.getItem(LS_THEME); }catch(e){}
    if(saved==="light" || saved==="dark"){
      document.documentElement.setAttribute("data-theme", saved);
    }
  }
  function toggleTheme(){
    const currentAttr = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = currentAttr ? currentAttr==="dark" : prefersDark;
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try{ localStorage.setItem(LS_THEME, next); }catch(e){}
    showToast(next==="dark" ? "Dark mode enabled" : "Light mode enabled");
  }
  initTheme();
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  /* =====================================================
     TOAST
  ===================================================== */
  let toastTimer = null;
  function showToast(msg){
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.classList.remove("show"), 2600);
  }

  /* =====================================================
     UPCOMING BADGE & TABS
  ===================================================== */
  function cutoffPassed(appt){
    const d = fromDateStr(appt.dateStr);
    const [h,m] = appt.time.split(":").map(Number);
    d.setHours(h,m,0,0);
    return d.getTime() < Date.now();
  }

  function updateUpcomingBadge(){
    const count = state.appointments.filter(a=>a.status==="upcoming" && !cutoffPassed(a)).length;
    const badge = document.getElementById("upcomingBadge");
    if(count > 0){
      badge.textContent = String(count);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function setTab(tab){
    state.activeTab = tab;
    document.querySelectorAll(".tab").forEach(b=>{
      const on = b.dataset.tab===tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true":"false");
    });
    document.getElementById("panel-book").classList.toggle("active", tab==="book");
    document.getElementById("panel-appointments").classList.toggle("active", tab==="appointments");
    if(tab==="appointments") renderAppointments();
  }
  document.querySelectorAll(".tab").forEach(b=>{
    b.addEventListener("click", ()=>setTab(b.dataset.tab));
  });
  document.getElementById("brandHome").addEventListener("click", (e)=>{
    e.preventDefault();
    setTab("book");
    if(state.bookingComplete) resetBookingFlow();
  });

  /* =====================================================
     STEPPER RENDER
  ===================================================== */
  function renderStepper(){
    document.querySelectorAll(".step").forEach(btn=>{
      const n = Number(btn.dataset.step);
      btn.classList.toggle("current", n===state.step);
      btn.classList.toggle("done", n<state.step);
      btn.classList.toggle("reachable", n<=state.maxReached && n!==state.step);
    });
  }
  document.getElementById("stepper").addEventListener("click", (e)=>{
    const btn = e.target.closest(".step");
    if(!btn) return;
    const n = Number(btn.dataset.step);
    if(n<=state.maxReached) goToStep(n);
  });

  /* =====================================================
     VALIDATION per step
  ===================================================== */
  function getPatientErrors(){
    const p = state.patient;
    const errors = {};
    if(!p.name.trim()) errors.name = "Enter the patient's full name.";
    if(!/^[0-9+\-\s()]{7,}$/.test(p.phone.trim())) errors.phone = "Enter a valid phone number.";
    if(p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) errors.email = "Enter a valid email, or leave it blank.";
    if(!p.age || Number(p.age) <= 0 || Number(p.age) > 120) errors.age = "Enter a valid age.";
    if(!p.reason.trim()) errors.reason = "Tell us the reason for the visit.";
    if(!p.consent) errors.consent = "Please confirm the details are correct.";
    return errors;
  }

  function canAdvanceFrom(step){
    if(step===1) return !!state.doctorId;
    if(step===2) return !!(state.dateStr && state.time);
    if(step===3) return Object.keys(getPatientErrors()).length === 0;
    return true;
  }

  function applyPatientErrors(){
    const errors = getPatientErrors();
    ["name","phone","email","age","reason","consent"].forEach(f=>{
      const errEl = document.querySelector(`[data-error-for="${f}"]`);
      if(errEl) errEl.textContent = errors[f] || "";
      const inputEl = document.getElementById(`f-${f}`);
      const fieldWrap = inputEl ? inputEl.closest(".field") : null;
      if(fieldWrap) fieldWrap.classList.toggle("has-error", !!errors[f]);
    });
    return Object.keys(errors).length === 0;
  }

  /* =====================================================
     LIVE ASIDE PREVIEW
  ===================================================== */
  function renderAside(){
    const aside = document.getElementById("bookingAside");
    const layout = document.getElementById("bookingLayout");
    const hero = document.getElementById("heroBanner");

    if(state.bookingComplete){
      aside.classList.add("hidden");
      layout.classList.add("full-width");
      hero.classList.add("compact");
      return;
    }

    aside.classList.remove("hidden");
    layout.classList.remove("full-width");
    hero.classList.toggle("compact", state.step > 1);

    const dept = state.deptId ? DEPT_BY_ID[state.deptId] : null;
    const docInfo = state.doctorId ? findDoctor(state.doctorId) : null;
    const dateVal = state.dateStr ? formatDateLong(fromDateStr(state.dateStr)) : null;
    const timeVal = state.time ? formatTime(state.time) : null;
    const patientName = state.patient.name.trim();

    aside.innerHTML = `
      <div class="aside-eyebrow">Live preview</div>
      <h3 class="aside-title">Your visit summary</h3>
      <div class="aside-items">
        <div class="aside-item ${dept?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 12h6M12 9v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Department</div>
            <div class="aside-v">${dept ? escapeHTML(dept.name) : "Not selected yet"}</div>
          </div>
        </div>

        <div class="aside-item ${docInfo?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M5 20a7 7 0 0114 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Clinician</div>
            <div class="aside-v">${docInfo ? escapeHTML(docInfo.doctor.name) : "Choose a clinician"}</div>
          </div>
        </div>

        <div class="aside-item ${dateVal && timeVal?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Date &amp; time</div>
            <div class="aside-v">${dateVal && timeVal ? `${dateVal} · ${timeVal}` : (dateVal ? `${dateVal} · Pick a time` : "Choose a slot")}</div>
          </div>
        </div>

        <div class="aside-item ${patientName?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Patient</div>
            <div class="aside-v">${patientName ? escapeHTML(patientName) : "Pending details"}</div>
          </div>
        </div>
      </div>
      <div class="aside-note">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v4l2.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span>Free cancellation anytime from My appointments.</span>
      </div>`;
  }

  /* =====================================================
     STEP RENDERERS
  ===================================================== */
  function renderStep(){
    renderStepper();
    renderAside();
    const c = document.getElementById("stepContent");
    let inner = "";
    if(state.step===1) inner = stepDeptDoctorHTML();
    else if(state.step===2) inner = stepDateTimeHTML();
    else if(state.step===3) inner = stepDetailsHTML();
    else if(state.step===4) inner = stepConfirmHTML();
    c.innerHTML = `<div class="step-animate">${inner}</div>`;
    bindStepEvents();
    updateFooter();
  }

  function stepDeptDoctorHTML(){
    let html = `
      <h2 class="step-heading">Choose a department</h2>
      <p class="step-sub">Pick the area of care you need, then select a clinician.</p>
      <div class="dept-grid">`;
    for(const dept of DEPARTMENTS){
      const docCount = dept.doctors.length;
      html += `
        <button type="button" class="dept-card ${dept.id===state.deptId?'selected':''}" data-dept="${dept.id}">
          <div class="dept-top">
            <span class="dept-icon-wrap">
              <svg class="dept-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dept.icon}</svg>
            </span>
            <span class="dept-count">${docCount} clinician${docCount===1?'':'s'}</span>
          </div>
          <div class="dept-name">${dept.name}</div>
          <div class="dept-blurb">${dept.blurb}</div>
        </button>`;
    }
    html += `</div>`;

    if(state.deptId){
      const dept = DEPT_BY_ID[state.deptId];
      const tomorrow = toDateStr(nextAvailableDates(1)[0]);
      html += `
        <div class="section-label">
          <span>Available clinicians &middot; ${dept.name}</span>
          <span class="sub-hint">Select one to continue</span>
        </div>
        <div class="doctor-list">`;
      for(const doc of dept.doctors){
        const initials = getInitials(doc.name);
        const openTomorrow = countOpenSlots(doc.id, tomorrow);
        const selected = doc.id===state.doctorId;
        html += `
          <button type="button" class="doctor-card ${selected?'selected':''}" data-doctor="${doc.id}">
            <div class="doctor-left">
              <span class="avatar ${doc.tone || 'tone-1'}">${initials}</span>
              <div class="doctor-info">
                <div class="doctor-name">${doc.name}</div>
                <div class="doctor-title">${doc.title}</div>
              </div>
            </div>
            <div class="doctor-meta">
              <span class="doc-tag">${openTomorrow} open tomorrow</span>
              <span class="radio-ring" aria-hidden="true">
                ${selected ? '<svg width="11" height="11" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}
              </span>
            </div>
          </button>`;
      }
      html += `</div>`;
    }
    return html;
  }

  function stepDateTimeHTML(){
    if(!state.doctorId) return `<p class="empty-note">Choose a clinician first.</p>`;
    const info = findDoctor(state.doctorId);
    const dates = nextAvailableDates(14);
    if(!state.dateStr) state.dateStr = toDateStr(dates[0]);

    let html = `
      <h2 class="step-heading">Pick a date and time</h2>
      <p class="step-sub">30-minute consultation slots for the next two weeks.</p>
      <div class="clinician-banner">
        <span class="avatar ${info.doctor.tone || 'tone-1'}">${getInitials(info.doctor.name)}</span>
        <div>
          <div class="clinician-banner-title">${info.doctor.name}</div>
          <div class="clinician-banner-sub">${info.dept.name} &middot; ${info.doctor.title}</div>
        </div>
      </div>
      <div class="date-row">`;
    for(const d of dates){
      const ds = toDateStr(d);
      const openCount = countOpenSlots(state.doctorId, ds);
      html += `
        <button type="button" class="date-chip ${ds===state.dateStr?'selected':''}" data-date="${ds}">
          <span class="d-month">${MONTH_NAMES[d.getMonth()]}</span>
          <span class="d1">${DAY_NAMES[d.getDay()]}</span>
          <span class="d2">${d.getDate()}</span>
          <span class="d-open">${openCount} open</span>
        </button>`;
    }
    html += `</div>`;

    const morning = ALL_TIMES.filter(t => Number(t.split(":")[0]) < LUNCH_START);
    const afternoon = ALL_TIMES.filter(t => Number(t.split(":")[0]) >= LUNCH_END);

    let anyOpen = false;
    const renderSlotGroup = (title, icon, list) => {
      let out = `<div class="slot-group"><div class="slot-group-head">${icon}<span>${title}</span></div><div class="slot-grid">`;
      for(const t of list){
        const taken = isSlotTaken(state.doctorId, state.dateStr, t);
        if(!taken) anyOpen = true;
        out += `
          <button type="button" class="slot-btn ${t===state.time?'selected':''}" data-time="${t}" ${taken?'disabled':''}>
            ${formatTime(t)}
          </button>`;
      }
      out += `</div></div>`;
      return out;
    };

    const sunIcon = `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.5v2M10 15.5v2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M2.5 10h2M15.5 10h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    const afternoonIcon = `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4v6l4 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.6"/></svg>`;

    html += `<div class="section-label"><span>Times for ${formatDateLong(fromDateStr(state.dateStr))}</span></div>`;
    html += renderSlotGroup("Morning (9:00 AM – 12:30 PM)", sunIcon, morning);
    html += renderSlotGroup("Afternoon (2:00 PM – 4:30 PM)", afternoonIcon, afternoon);

    if(!anyOpen) html += `<p class="empty-note">No open slots this day &mdash; try another date.</p>`;
    return html;
  }

  function stepDetailsHTML(){
    const p = state.patient;
    return `
      <h2 class="step-heading">Patient details</h2>
      <p class="step-sub">We'll use this to confirm and manage the appointment.</p>
      <div class="form-grid">
        <div class="field full">
          <label for="f-name">Full name</label>
          <input id="f-name" type="text" value="${escapeHTML(p.name)}" placeholder="e.g. Jordan Patel" autocomplete="name">
          <span class="err" data-error-for="name"></span>
        </div>
        <div class="field">
          <label for="f-phone">Phone number</label>
          <input id="f-phone" type="tel" value="${escapeHTML(p.phone)}" placeholder="e.g. (555) 234-5678" autocomplete="tel">
          <span class="err" data-error-for="phone"></span>
        </div>
        <div class="field">
          <label for="f-email">Email (optional)</label>
          <input id="f-email" type="email" value="${escapeHTML(p.email)}" placeholder="name@example.com" autocomplete="email">
          <span class="err" data-error-for="email"></span>
        </div>
        <div class="field">
          <label for="f-age">Patient age</label>
          <input id="f-age" type="number" min="1" max="120" value="${escapeHTML(p.age)}" placeholder="e.g. 32">
          <span class="err" data-error-for="age"></span>
        </div>
        <div class="field full">
          <label for="f-reason">Reason for visit</label>
          <div class="reason-chips" aria-label="Quick reason suggestions">
            ${REASON_SUGGESTIONS.map(s=>`<button type="button" class="reason-chip" data-reason-chip="${escapeHTML(s)}">${escapeHTML(s)}</button>`).join("")}
          </div>
          <textarea id="f-reason" rows="3" placeholder="Briefly describe symptoms, check-up goals, or questions...">${escapeHTML(p.reason)}</textarea>
          <span class="err" data-error-for="reason"></span>
        </div>
        <label class="consent-card">
          <input type="checkbox" id="f-consent" ${p.consent?'checked':''}>
          <span>I confirm these details are accurate and I'll be available at the selected date and time.</span>
        </label>
        <span class="err" data-error-for="consent" style="grid-column:1/-1;"></span>
      </div>`;
  }

  function stepConfirmHTML(){
    const info = findDoctor(state.doctorId);
    const p = state.patient;
    return `
      <h2 class="step-heading">Review &amp; confirm</h2>
      <p class="step-sub">Double-check your appointment pass before locking in your slot.</p>
      <div class="confirm-pass">
        <div class="confirm-pass-head">
          <div class="confirm-doc">
            <span class="avatar ${info.doctor.tone || 'tone-1'}">${getInitials(info.doctor.name)}</span>
            <div>
              <div class="confirm-doc-name">${escapeHTML(info.doctor.name)}</div>
              <div class="confirm-doc-dept">${escapeHTML(info.dept.name)} &middot; ${escapeHTML(info.doctor.title)}</div>
            </div>
          </div>
          <div class="confirm-when">
            <strong>${formatDateLong(fromDateStr(state.dateStr))}</strong>
            <span>${formatTime(state.time)} (30 min)</span>
          </div>
        </div>
        <div class="summary-card">
          <div class="summary-row"><span class="k">Patient</span><span class="v">${escapeHTML(p.name)} (${escapeHTML(p.age)} yrs)</span></div>
          <div class="summary-row"><span class="k">Phone</span><span class="v">${escapeHTML(p.phone)}</span></div>
          ${p.email.trim() ? `<div class="summary-row"><span class="k">Email</span><span class="v">${escapeHTML(p.email)}</span></div>` : ""}
          <div class="summary-row"><span class="k">Reason for visit</span><span class="v">${escapeHTML(p.reason)}</span></div>
        </div>
      </div>
      <div class="summary-edit-bar">
        <button type="button" class="mini-link" data-jump-step="1">Change clinician</button>
        <button type="button" class="mini-link" data-jump-step="2">Change date or time</button>
        <button type="button" class="mini-link" data-jump-step="3">Edit patient details</button>
      </div>`;
  }

  /* =====================================================
     EVENT BINDING for dynamic step content
  ===================================================== */
  function bindStepEvents(){
    document.querySelectorAll("[data-dept]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.deptId = btn.dataset.dept;
        state.doctorId = null;
        state.dateStr = null;
        state.time = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-doctor]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.doctorId = btn.dataset.doctor;
        state.dateStr = null; state.time = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-date]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.dateStr = btn.dataset.date;
        state.time = null;
        renderStep();
      });
    });
    document.querySelectorAll("[data-time]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        state.time = btn.dataset.time;
        renderStep();
      });
    });

    document.querySelectorAll("[data-jump-step]").forEach(btn=>{
      btn.addEventListener("click", ()=>goToStep(Number(btn.dataset.jumpStep)));
    });

    const nameEl = document.getElementById("f-name");
    if(nameEl){
      nameEl.addEventListener("input", e=>{ state.patient.name = e.target.value; updateFooter(); renderAside(); });
      document.getElementById("f-phone").addEventListener("input", e=>{ state.patient.phone = e.target.value; updateFooter(); });
      document.getElementById("f-email").addEventListener("input", e=>{ state.patient.email = e.target.value; updateFooter(); });
      document.getElementById("f-age").addEventListener("input", e=>{ state.patient.age = e.target.value; updateFooter(); });
      const reasonEl = document.getElementById("f-reason");
      reasonEl.addEventListener("input", e=>{ state.patient.reason = e.target.value; updateFooter(); });
      document.getElementById("f-consent").addEventListener("change", e=>{ state.patient.consent = e.target.checked; updateFooter(); });

      document.querySelectorAll("[data-reason-chip]").forEach(chip=>{
        chip.addEventListener("click", ()=>{
          const text = chip.dataset.reasonChip;
          reasonEl.value = text;
          state.patient.reason = text;
          reasonEl.focus();
          updateFooter();
        });
      });
    }
  }

  /* =====================================================
     NAVIGATION
  ===================================================== */
  function updateFooter(){
    const back = document.getElementById("btnBack");
    const next = document.getElementById("btnNext");
    const nextLabel = next.querySelector(".btn-label");
    back.style.visibility = state.step===1 ? "hidden" : "visible";
    nextLabel.textContent = state.step===4 ? "Confirm booking" : "Continue";
    next.disabled = !canAdvanceFrom(state.step);
  }

  function goToStep(n){
    state.step = n;
    renderStep();
  }

  document.getElementById("btnBack").addEventListener("click", ()=>{
    if(state.step>1) goToStep(state.step-1);
  });

  document.getElementById("btnNext").addEventListener("click", ()=>{
    if(state.step===3 && !applyPatientErrors()){
      return;
    }
    if(state.step===4){
      confirmBooking();
      return;
    }
    if(!canAdvanceFrom(state.step)) return;
    state.step += 1;
    state.maxReached = Math.max(state.maxReached, state.step);
    renderStep();
  });

  function genReference(){
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "WM-";
    for(let i=0;i<6;i++) s += chars[Math.floor(Math.random()*chars.length)];
    return s;
  }

  function downloadICS(appt){
    const [y,m,d] = appt.dateStr.split("-").map(Number);
    const [hh,mm] = appt.time.split(":").map(Number);
    const start = new Date(y, m-1, d, hh, mm, 0);
    const end = new Date(start.getTime() + SLOT_MIN * 60000);
    const fmt = (dt) =>
      dt.getFullYear() +
      String(dt.getMonth()+1).padStart(2,"0") +
      String(dt.getDate()).padStart(2,"0") + "T" +
      String(dt.getHours()).padStart(2,"0") +
      String(dt.getMinutes()).padStart(2,"0") + "00";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CityCare Clinic//Appointment//EN",
      "BEGIN:VEVENT",
      `UID:${appt.id}@citycare.local`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:CityCare Clinic — ${appt.doctorName} (${appt.deptName})`,
      `DESCRIPTION:Patient: ${appt.patientName}\\nReference: ${appt.id}\\nReason: ${appt.reason.replace(/\n/g," ")}`,
      "LOCATION:CityCare Clinic",
      "END:VEVENT",
      "END:VCALENDAR"
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citycare-${appt.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded");
  }

  function confirmBooking(){
    const info = findDoctor(state.doctorId);
    const p = state.patient;
    const appt = {
      id: genReference(),
      deptId: info.dept.id,
      deptName: info.dept.name,
      doctorId: state.doctorId,
      doctorName: info.doctor.name,
      dateStr: state.dateStr,
      time: state.time,
      patientName: p.name.trim(),
      phone: p.phone.trim(),
      email: p.email.trim(),
      age: p.age,
      reason: p.reason.trim(),
      status: "upcoming",
      createdAt: Date.now()
    };
    state.appointments.push(appt);
    saveAppointments(state.appointments);
    state.takenSlots.add(slotKey(state.doctorId, state.dateStr, state.time));
    saveTaken(state.takenSlots);
    state.bookingComplete = true;
    updateUpcomingBadge();
    renderAside();

    const c = document.getElementById("stepContent");
    c.innerHTML = `
      <div class="success-wrap">
        <div class="success-badge">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path class="success-check-path" d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h2 class="step-heading">Appointment confirmed</h2>
        <p class="step-sub">${escapeHTML(info.doctor.name)} &middot; ${formatDateLong(fromDateStr(appt.dateStr))} at ${formatTime(appt.time)}</p>
        <div class="success-ref-row">
          <span class="success-code">${appt.id}</span>
          <button type="button" class="copy-btn" id="btnCopyRef">Copy ID</button>
        </div>
        <div class="success-actions">
          <button class="btn btn-ghost" type="button" id="btnDownloadICS">Add to calendar</button>
          <button class="btn btn-ghost" type="button" id="btnBookAnother">Book another</button>
          <button class="btn btn-primary" type="button" id="btnViewAppts">View my appointments</button>
        </div>
      </div>`;
    document.getElementById("stepperWrap").style.display = "none";
    document.getElementById("stepFooter").style.display = "none";

    document.getElementById("btnCopyRef").addEventListener("click", ()=>{
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(appt.id).then(()=>showToast("Reference ID copied"));
      } else {
        showToast("Reference: " + appt.id);
      }
    });
    document.getElementById("btnDownloadICS").addEventListener("click", ()=>downloadICS(appt));
    document.getElementById("btnBookAnother").addEventListener("click", resetBookingFlow);
    document.getElementById("btnViewAppts").addEventListener("click", ()=>{ resetBookingFlow(); setTab("appointments"); });

    showToast("Appointment confirmed");
  }

  function resetBookingFlow(){
    state.step = 1; state.maxReached = 1;
    state.deptId = null; state.doctorId = null; state.dateStr = null; state.time = null;
    state.patient = { name:"", phone:"", email:"", age:"", reason:"", consent:false };
    state.bookingComplete = false;
    document.getElementById("stepperWrap").style.display = "";
    document.getElementById("stepFooter").style.display = "";
    renderStep();
  }

  /* =====================================================
     MY APPOINTMENTS
  ===================================================== */
  function renderAppointments(){
    const query = (document.getElementById("apptSearch").value || "").trim().toLowerCase();
    const all = state.appointments.filter(a=>{
      if(!query) return true;
      return (
        a.patientName.toLowerCase().includes(query) ||
        a.phone.toLowerCase().includes(query) ||
        a.doctorName.toLowerCase().includes(query) ||
        a.deptName.toLowerCase().includes(query) ||
        a.id.toLowerCase().includes(query)
      );
    });

    const upcoming = all.filter(a=>a.status==="upcoming" && !cutoffPassed(a))
      .sort((a,b)=> (a.dateStr+a.time).localeCompare(b.dateStr+b.time));
    const past = all.filter(a=>a.status==="cancelled" || cutoffPassed(a))
      .sort((a,b)=> (b.dateStr+b.time).localeCompare(a.dateStr+a.time));

    const stat = document.getElementById("apptStat");
    if(state.appointments.length===0){
      stat.textContent = "No appointments yet.";
    } else {
      const n = state.appointments.filter(a=>a.status==="upcoming" && !cutoffPassed(a)).length;
      stat.textContent = n===0 ? "No upcoming appointments." : `You have ${n} upcoming appointment${n===1?'':'s'}.`;
    }

    const upWrap = document.getElementById("apptUpcomingWrap");
    const pastWrap = document.getElementById("apptPastWrap");
    const upEl = document.getElementById("apptUpcoming");
    const pastEl = document.getElementById("apptPast");

    if(state.appointments.length===0){
      upWrap.style.display = "none";
      pastWrap.style.display = "block";
      pastEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-illustration" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
          <h3>No visits booked yet</h3>
          <p>Choose a department and clinician to reserve your first 30-minute consultation.</p>
          <button class="btn btn-primary" id="btnGoBook" type="button">Book your first visit</button>
        </div>`;
      document.getElementById("btnGoBook").addEventListener("click", ()=>setTab("book"));
      return;
    }

    const showUp = state.apptFilter==="all" || state.apptFilter==="upcoming";
    const showPast = state.apptFilter==="all" || state.apptFilter==="past";

    upWrap.style.display = showUp ? "block" : "none";
    upEl.innerHTML = upcoming.length ? upcoming.map(a=>apptCardHTML(a,true)).join("") : `<p class="empty-note">No upcoming appointments match your filter.</p>`;

    pastWrap.style.display = showPast && (past.length || state.apptFilter==="past") ? "block" : "none";
    pastEl.innerHTML = past.length ? past.map(a=>apptCardHTML(a,false)).join("") : `<p class="empty-note">No past or cancelled appointments.</p>`;

    document.querySelectorAll("[data-cancel]").forEach(btn=>{
      btn.addEventListener("click", ()=>cancelAppointment(btn.dataset.cancel));
    });
    document.querySelectorAll("[data-rebook]").forEach(btn=>{
      btn.addEventListener("click", ()=>rebookAppointment(btn.dataset.rebook));
    });
  }

  function apptCardHTML(a, showCancel=true){
    const status = a.status==="cancelled" ? "cancelled" : (cutoffPassed(a) ? "completed" : "upcoming");
    const badgeClass = status==="cancelled" ? "badge-cancelled" : status==="completed" ? "badge-completed" : "badge-upcoming";
    const label = status.charAt(0).toUpperCase()+status.slice(1);
    const dt = fromDateStr(a.dateStr);
    const mutedBox = status!=="upcoming" ? "muted" : "";

    return `
      <div class="appt-card">
        <div class="appt-main">
          <div class="appt-date-box ${mutedBox}" aria-hidden="true">
            <span class="appt-date-m">${MONTH_NAMES[dt.getMonth()]}</span>
            <span class="appt-date-d">${dt.getDate()}</span>
          </div>
          <div class="appt-info">
            <div class="who">${escapeHTML(a.doctorName)} &middot; ${escapeHTML(a.deptName)}</div>
            <div class="meta">${formatTime(a.time)} &middot; ${escapeHTML(a.patientName)} &middot; ${escapeHTML(a.id)}</div>
            ${a.reason ? `<div class="reason-line">${escapeHTML(a.reason)}</div>` : ""}
          </div>
        </div>
        <div class="appt-actions">
          <span class="badge ${badgeClass}">${label}</span>
          ${ (showCancel && status==="upcoming")
              ? `<button class="btn btn-danger" type="button" data-cancel="${escapeHTML(a.id)}">Cancel</button>`
              : `<button class="btn btn-soft" type="button" data-rebook="${escapeHTML(a.id)}">Book again</button>` }
        </div>
      </div>`;
  }

  function cancelAppointment(id){
    const appt = state.appointments.find(a=>a.id===id);
    if(!appt) return;
    appt.status = "cancelled";
    saveAppointments(state.appointments);
    state.takenSlots.delete(slotKey(appt.doctorId, appt.dateStr, appt.time));
    saveTaken(state.takenSlots);
    updateUpcomingBadge();
    renderAppointments();
    showToast("Appointment cancelled");
  }

  function rebookAppointment(id){
    const appt = state.appointments.find(a=>a.id===id);
    if(!appt) return;
    resetBookingFlow();
    const docInfo = findDoctor(appt.doctorId);
    if(docInfo){
      state.deptId = docInfo.dept.id;
      state.doctorId = docInfo.doctor.id;
      state.step = 2;
      state.maxReached = 2;
    }
    setTab("book");
    renderStep();
    showToast(`Rebooking with ${appt.doctorName}`);
  }

  document.getElementById("apptSearch").addEventListener("input", renderAppointments);
  document.getElementById("apptFilters").addEventListener("click", (e)=>{
    const pill = e.target.closest("[data-filter]");
    if(!pill) return;
    state.apptFilter = pill.dataset.filter;
    document.querySelectorAll("#apptFilters .filter-pill").forEach(p=>{
      p.classList.toggle("active", p===pill);
    });
    renderAppointments();
  });

  /* =====================================================
     INIT
  ===================================================== */
  updateUpcomingBadge();
  renderStep();
})();
