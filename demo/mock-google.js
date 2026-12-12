/* Date Book demo backend.
 *
 * Loaded INSTEAD of Google's sign-in script (accounts.google.com/gsi/client) by demo/index.html.
 * It pretends to be Google: sign-in succeeds at once, and the Calendar, Tasks and Drive calls the app
 * makes are answered from a small in-memory store filled with MADE-UP data (a fictional teacher,
 * "Alex", and a fictional colleague, "Sam"). Nothing here talks to Google, and nothing is saved:
 * reload the page and the demo starts again.
 */
(function () {
  'use strict';

  /* ---------- date helpers (everything is relative to today, so the demo never goes stale) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  const TODAY = new Date();
  const T0 = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  const day = n => ymd(addDays(T0, n));
  const at = (n, h, m) => new Date(T0.getFullYear(), T0.getMonth(), T0.getDate() + n, h, m || 0).toISOString();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let nextId = 1000;
  const mkid = p => p + (nextId++);

  /* ---------- calendars ---------- */
  const JP_HOL = 'ja.japanese#holiday@group.v.calendar.google.com';
  const calendars = [
    { id: 'alex@example.com', summary: 'Alex (me)', primary: true, accessRole: 'owner', backgroundColor: '#2bd4ff', selected: true },
    { id: 'shared-studio', summary: 'Studio shared', accessRole: 'writer', backgroundColor: '#35e8b0', selected: true },
    { id: 'classes', summary: 'Classes', accessRole: 'owner', backgroundColor: '#ffb83d', selected: true },
    { id: JP_HOL, summary: 'Holidays in Japan', accessRole: 'reader', backgroundColor: '#ff6b7a', selected: true }
  ];

  const events = {};   // calId -> [event]
  calendars.forEach(c => (events[c.id] = []));
  function addEv(cal, id, summary, start, end, extra) {
    const e = Object.assign({ id, status: 'confirmed', summary, creator: { self: true, email: 'alex@example.com' } }, extra || {});
    if (start.length === 10) { e.start = { date: start }; e.end = { date: end }; }
    else { e.start = { dateTime: start, timeZone: tz }; e.end = { dateTime: end, timeZone: tz }; }
    events[cal].push(e);
  }

  /* recurring-looking pattern for 6 weeks back and 14 weeks ahead */
  for (let n = -42; n <= 100; n++) {
    const d = addDays(T0, n), w = d.getDay();
    if (w === 1 || w === 3) addEv('classes', 'ka' + n, 'Kids class A', at(n, 16, 30), at(n, 17, 30));
    if (w === 2 || w === 4) addEv('classes', 'ab' + n, 'Adult class B', at(n, 19, 0), at(n, 20, 15));
    if (w === 5) addEv('shared-studio', 'sm' + n, 'Staff meeting', at(n, 10, 0), at(n, 10, 45), { creator: { email: 'sam@example.com' } });
    if (w === 6) addEv('alex@example.com', 'wp' + n, 'Worksheet prep', at(n, 9, 30), at(n, 11, 0));
    if (w === 0 && n % 14 === 0) addEv('alex@example.com', 'lr' + n, 'Long run', at(n, 7, 30), at(n, 8, 30));
  }
  /* one-offs */
  addEv('alex@example.com', 'o1', 'Coffee with Sam', at(0, 12, 15), at(0, 13, 0), { location: 'Cafe Aoba' });
  addEv('alex@example.com', 'o2', 'Dentist', at(0, 14, 30), at(0, 15, 15), { location: 'Station Dental' });
  addEv('classes', 'o3', 'Level 1 test: Chapter 5', at(0, 18, 0), at(0, 18, 45));
  addEv('shared-studio', 'o4', 'Studio cleaning', at(1, 9, 0), at(1, 10, 0), { creator: { email: 'sam@example.com' } });
  addEv('alex@example.com', 'o5', 'Film Reel #12', at(1, 13, 0), at(1, 15, 0));
  addEv('alex@example.com', 'o6', 'Pay studio rent', day(3), day(4));
  addEv('classes', 'o7', 'Open day', at(4, 10, 0), at(4, 13, 0), { location: 'Main room' });
  addEv('alex@example.com', 'o8', 'Trip to Kamakura', day(8), day(10));
  addEv('classes', 'o9', 'Level 2 test: Chapter 9', at(11, 18, 0), at(11, 19, 0));
  addEv('alex@example.com', 'o10', 'Parent meeting', at(6, 15, 0), at(6, 15, 45));
  addEv('alex@example.com', 'o11', 'Dentist check-up', at(-3, 14, 30), at(-3, 15, 15));
  addEv('classes', 'o12', 'Winter party', at(18, 11, 0), at(18, 14, 0), { location: 'Main room' });
  /* a to-do from the other person: a calendar event whose title starts with the pin */
  addEv('shared-studio', 'p1', '📌 Print worksheets for class B', day(0), day(1), { creator: { email: 'sam@example.com' }, updated: new Date().toISOString() });
  addEv('shared-studio', 'p2', '📌 Order new markers', day(-2), day(-1), { creator: { email: 'sam@example.com' }, updated: new Date(Date.now() - 36e5 * 40).toISOString() });
  /* Japanese holidays (the ones that fall on a fixed date, plus the "Nth Monday" ones, for this year and next) */
  const nthMon = (y, m, n) => { const f = new Date(y, m - 1, 1), off = (8 - f.getDay()) % 7; return 1 + off + (n - 1) * 7; };
  [T0.getFullYear(), T0.getFullYear() + 1].forEach(y => {
    [[1, 1, "New Year's Day"], [1, nthMon(y, 1, 2), 'Coming of Age Day'], [2, 11, 'National Foundation Day'], [2, 23, "Emperor's Birthday"], [4, 29, 'Showa Day'],
     [5, 3, 'Constitution Memorial Day'], [5, 4, 'Greenery Day'], [5, 5, "Children's Day"], [7, nthMon(y, 7, 3), 'Marine Day'], [8, 11, 'Mountain Day'],
     [9, nthMon(y, 9, 3), 'Respect for the Aged Day'], [10, nthMon(y, 10, 2), 'Sports Day'], [11, 3, 'Culture Day'], [11, 23, 'Labor Thanksgiving Day']].forEach((h, i) => {
      const s0 = y + '-' + pad(h[0]) + '-' + pad(h[1]), e0 = ymd(addDays(new Date(y, h[0] - 1, h[1]), 1));
      addEv(JP_HOL, 'h' + y + '-' + i, h[2], s0, e0);
    });
  });

  /* ---------- tasks ---------- */
  const taskLists = [{ id: 'L1', title: 'My Tasks' }, { id: 'L2', title: 'Classes' }];
  const tasks = { L1: [], L2: [] };
  let pos = 0;
  function addTask(list, id, title, due, notes, done) {
    tasks[list].push({ id, title, notes: notes || '', due: due == null ? undefined : (day(due) + 'T00:00:00.000Z'), status: done ? 'completed' : 'needsAction', completed: done ? new Date().toISOString() : undefined, position: String(100000 + pos++) });
  }
  addTask('L1', 't1', 'Reply to the parent email about the schedule', -2, 'Mention the open day.');
  addTask('L1', 't2', 'Book the venue for the winter party', -1);
  addTask('L1', 't3', 'Write the Chapter 5 test', 0, 'Level 1. 20 questions, 4 choices each.');
  addTask('L1', 't4', 'Film Reel #12', 1, 'Topic: ordering food. Script is in Notes.');
  addTask('L1', 't5', 'Pay studio rent', 3);
  addTask('L1', 't6', 'Edit Reel #11 and post', 2);
  addTask('L1', 't7', 'Renew the internet contract', 6, 'Call: 0120-000-000 (demo number)');
  addTask('L1', 't8', 'Plan next month curriculum', 9);
  addTask('L1', 't9', 'Look into a new whiteboard', null);
  addTask('L1', 't10', 'Back up the planner (Tools → Backup)', null);
  addTask('L1', 't11', 'Send last month’s invoice', -6, '', true);
  addTask('L1', 't12', 'Update the worksheet template', -4, '', true);
  addTask('L2', 't20', 'Print Chapter 5 homework', 0);
  addTask('L2', 't21', 'Prepare flashcards for Kids class A', 1);
  addTask('L2', 't22', 'Mark Chapter 4 homework', 2);
  addTask('L2', 't23', 'Make the certificate for the winter party', 14);
  addTask('L2', 't24', 'Sub-task example: print page 1', 1);
  tasks.L2[tasks.L2.length - 1].parent = 't21';
  /* finished tasks over the past weeks, for the Stats page */
  const doneAgo = [[2,2,'t30','Mark Chapter 3 homework','teach',1],[3,3,'t31','Edit Reel #9','insta',2],[5,4,'t32','Pay phone bill','bills',2],[8,6,'t33','Write the Chapter 4 test','teach',3],[9,9,'t34','Film Reel #9','insta',2],[12,12,'t35','Order flashcards','work',1],[15,14,'t36','Update the website prices','work',2],[16,16,'t37','Dentist booking','personal',1],[20,21,'t38','Plan October curriculum','teach',2],[22,24,'t39','Send invoices','work',2],[27,29,'t40','Reel #8 post','insta',2],[30,30,'t41','Studio rent','bills',2],[33,34,'t42','Parent letters','teach',1],[38,39,'t43','Make flyers','work',2],[41,40,'t44','Chapter 2 homework','teach',1]];
  doneAgo.forEach(([ago, dueAgo, id, title]) => { addTask('L1', id, title, -dueAgo, '', true); const t = tasks.L1[tasks.L1.length - 1]; t.completed = new Date(T0.getTime() - ago * 864e5 + 15 * 36e5).toISOString(); });


  /* ---------- the app's own saved data (what it keeps in a hidden Drive file) ---------- */
  const U = Date.now();
  const log = (n, pattern) => { const o = {}; for (let i = 0; i < n; i++) if (pattern(i)) o[day(-i)] = 1; return o; };
  const appData = {
    v: 1, u: U,
    settings: { su: U, lang: 'en', theme: 'hud', weekStart: 1, h24: true, jpHol: true, defCal: 'primary', defList: 'L1', notify: false, hidden: [], clockTz: 'America/New_York', cur: '¥', budget: 60000, comp: 'alex' },
    meta: [
      ...[['t30','teach',1],['t31','insta',2],['t32','bills',2],['t33','teach',3],['t34','insta',2],['t35','work',1],['t36','work',2],['t37','personal',1],['t38','teach',2],['t39','work',2],['t40','insta',2],['t41','bills',2],['t42','teach',1],['t43','work',2],['t44','teach',1]].map(([id,cat,pri]) => ({ id, pri, tags: [], cat, est: 30, u: U })),
      { id: 't1', pri: 2, tags: ['parents'], cat: 'work', sub: 'Client A', est: 15, u: U },
      { id: 't2', pri: 3, tags: [], cat: 'work', sub: 'Client B', est: 30, star: true, u: U },
      { id: 't3', pri: 3, tags: ['tests'], cat: 'teach', est: 90, star: true, st: 'prog', u: U },
      { id: 't4', pri: 2, tags: ['reels'], cat: 'insta', est: 120, u: U },
      { id: 't5', pri: 2, tags: [], cat: 'bills', est: 10, rec: { t: 'm', n: 1 }, u: U },
      { id: 't6', pri: 1, tags: ['reels'], cat: 'insta', est: 60, st: 'wait', u: U },
      { id: 't7', pri: 1, tags: [], cat: 'personal', est: 20, u: U },
      { id: 't8', pri: 2, tags: [], cat: 'teach', est: 60, u: U },
      { id: 't20', pri: 2, tags: [], cat: 'teach', est: 20, u: U },
      { id: 't21', pri: 1, tags: [], cat: 'teach', est: 45, u: U },
      { id: 't22', pri: 2, tags: [], cat: 'teach', est: 40, u: U }
    ],
    countdowns: [
      { id: 'c1', c: U, name: 'Level 2 test', date: day(11), icon: '📝', start: day(-20), yearly: false, pin: true, u: U },
      { id: 'c2', c: U, name: 'Trip to Kamakura', date: day(8), icon: '🚃', start: day(-30), yearly: false, pin: true, u: U },
      { id: 'c3', c: U, name: 'Sam’s birthday', date: day(23), icon: '🎂', start: '', yearly: true, pin: true, u: U },
      { id: 'c4', c: U, name: 'Winter party', date: day(18), icon: '🎄', start: day(-10), yearly: false, pin: true, u: U }
    ],
    habits: [
      { id: 'h1', c: U, name: 'Stretch 10 min', log: log(25, i => i % 4 !== 3), u: U },
      { id: 'h2', c: U, name: 'Read 20 pages', log: log(25, i => i % 3 !== 2), u: U },
      { id: 'h3', c: U, name: 'Water 2L', log: log(25, i => i < 12 || i % 2 === 0), u: U },
      { id: 'h4', c: U, name: 'Study Japanese', log: log(25, i => i % 5 !== 4), u: U }
    ],
    notes: [
      { id: 'n1', title: 'Reel #12 script', body: 'Hook: "How do you order a coffee in English?"\n1. Good morning!\n2. Can I have a latte, please?\n3. For here or to go?', pin: true, u: U },
      { id: 'n2', title: 'Ideas for the winter party', body: 'Bingo, a quiz, secret Santa (gift under ¥500).', pin: false, u: U },
      { id: 'n3', title: 'Wi-Fi for the studio', body: 'Ask Sam to change the password. (demo note)', pin: false, u: U }
    ],
    inbox: [
      { id: 'i1', text: 'Ask about a bigger whiteboard', u: U },
      { id: 'i2', text: 'Call the printer about the flyers', u: U - 1 }
    ],
    trash: [], templates: [],
    timelog: [-6, -5, -4, -3, -2, -1, 0].flatMap((n, k) => [{ id: 'tl' + k + 'a', task: 't3', start: addDays(T0, n).getTime() + 9 * 36e5, sec: (25 + k * 5) * 60, u: U }, { id: 'tl' + k + 'b', task: 't4', start: addDays(T0, n).getTime() + 14 * 36e5, sec: (20 + (k % 3) * 10) * 60, u: U }]),
    top3: [{ id: day(0), slots: ['Finish the Chapter 5 test', 'Film Reel #12 script check', 'Walk 30 minutes'], done: [true, false, false], u: U }],
    goals: [
      { id: 'g1', name: 'Launch the new phonics course', due: day(60), ms: [{ t: 'Write the outline', done: true }, { t: 'Record the sounds', done: true }, { t: 'Test with 3 students', done: false }, { t: 'Publish', done: false }], pct: 0, u: U },
      { id: 'g2', name: 'Reach JLPT N3', due: day(200), ms: [], pct: 35, u: U }
    ],
    daily: [-6, -5, -4, -3, -2, -1, 0].map((n, k) => ({ id: day(n), mood: [3, 4, 4, 2, 4, 5, 4][k], water: [6, 8, 7, 5, 8, 8, 5][k], sleep: [6.5, 7, 7.5, 6, 7, 8, 7][k], exercise: [20, 0, 30, 0, 25, 40, 15][k], gratitude: n === 0 ? 'A quiet morning and good coffee.' : '', journal: '', u: U })),
    content: [
      { id: 'ct1', title: 'Ordering food', status: 'idea', date: day(10), caption: '', tags: '#english #cafe', link: '', notes: 'Use the cafe set.', u: U },
      { id: 'ct2', title: 'Reel #12: coffee English', status: 'editing', date: day(4), caption: 'Order your coffee like a pro ☕', tags: '#englishtips #learnenglish', link: '', notes: '', u: U },
      { id: 'ct3', title: 'Reel #11: directions', status: 'scheduled', date: day(2), caption: 'Lost? Say this.', tags: '#travelenglish', link: '', notes: '', u: U },
      { id: 'ct4', title: 'Reel #10: at the station', status: 'posted', date: day(-5), caption: 'Station English!', tags: '#english', link: '', notes: '', u: U }
    ],
    curric: [(function () { const d = new Date(T0.getFullYear(), T0.getMonth() + 1, 1), id = 'cm-' + d.getFullYear() + '-' + pad(d.getMonth() + 1); return { id, month: d.getFullYear() + '-' + pad(d.getMonth() + 1), theme: 'Food & Cooking', obj: 'Students can order food and talk about likes and dislikes.', test: ymd(new Date(d.getFullYear(), d.getMonth(), 24)), act: 'Role play: café. Matching game. Menu design.', notes: 'Use the picture cards.', lessons: [{ id: 'ls1', title: 'Lesson 1: At the café', date: ymd(new Date(d.getFullYear(), d.getMonth(), 6)), obj: 'Order a drink', act: 'Role play' }, { id: 'ls2', title: 'Lesson 2: Likes and dislikes', date: ymd(new Date(d.getFullYear(), d.getMonth(), 13)), obj: 'I like / I don’t like', act: 'Survey game' }], u: U }; })()],
    bills: [
      { id: 'b1', name: 'Studio rent', amt: 85000, day: 3, cycle: 'm', month: 1, kind: 'bill', note: '', paid: {}, u: U },
      { id: 'b2', name: 'Internet', amt: 5200, day: 15, cycle: 'm', month: 1, kind: 'bill', note: '', paid: {}, u: U },
      { id: 'b3', name: 'Phone', amt: 3900, day: 20, cycle: 'm', month: 1, kind: 'bill', note: '', paid: {}, u: U },
      { id: 'b4', name: 'Video editor', amt: 1800, day: 8, cycle: 'm', month: 1, kind: 'sub', note: '', paid: {}, u: U },
      { id: 'b5', name: 'Music streaming', amt: 980, day: 12, cycle: 'm', month: 1, kind: 'sub', note: '', paid: {}, u: U }
    ],
    expenses: [
      { id: 'x1', date: day(-1), amt: 1200, cat: 'food', note: 'Lunch', u: U }, { id: 'x2', date: day(-2), amt: 3400, cat: 'work', note: 'Printer ink', u: U },
      { id: 'x3', date: day(-3), amt: 640, cat: 'transport', note: 'Train', u: U }, { id: 'x4', date: day(-4), amt: 5800, cat: 'home', note: 'Groceries', u: U },
      { id: 'x5', date: day(-6), amt: 2200, cat: 'fun', note: 'Movie', u: U }, { id: 'x6', date: day(0), amt: 480, cat: 'food', note: 'Coffee', u: U }
    ],
    glists: [
      { id: 'gl1', name: 'Shopping', kind: 'shop', items: [{ id: 'a1', t: 'Milk', done: false }, { id: 'a2', t: 'Whiteboard markers', done: false }, { id: 'a3', t: 'Rice', done: true }] },
      { id: 'gl2', name: 'Kamakura packing', kind: 'pack', items: [{ id: 'a4', t: 'Rain jacket', done: false }, { id: 'a5', t: 'Camera', done: true }, { id: 'a6', t: 'Phone charger', done: false }] }
    ].map(l => Object.assign(l, { u: U })),
    contacts: [
      { id: 'k1', name: 'Sam (colleague)', tel: '090-0000-0001', bday: day(23).slice(0, 4) + '-' + day(23).slice(5), note: 'Demo contact', u: U },
      { id: 'k2', name: 'Station Dental', tel: '03-0000-0002', bday: '', note: 'Demo contact', u: U },
      { id: 'k3', name: 'Printer shop', tel: '03-0000-0003', bday: '', note: 'Demo contact', u: U }
    ],
    meals: [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(T0, i - ((T0.getDay() + 6) % 7)); return { id: ymd(d), b: ['Toast', 'Yogurt', 'Rice + egg', 'Toast', 'Oatmeal', 'Pancakes', 'Toast'][i], l: ['Pasta', 'Sandwich', 'Bento', 'Ramen', 'Salad', 'Curry', 'Leftovers'][i], d: ['Fish + miso', 'Stir-fry', 'Curry', 'Nabe', 'Pizza night', 'Tacos', 'Soba'][i], u: U }; })
  };
  const YM = T0.getFullYear() + '-' + pad(T0.getMonth() + 1);
  appData.bills.forEach(b => { if (b.id === 'b1' || b.id === 'b4' || b.id === 'b5') b.paid = { [YM]: 1 }; });
  const fileState = { id: 'demo-file', modifiedTime: new Date().toISOString(), body: JSON.stringify(appData) };

  /* ---------- fake Google sign-in ---------- */
  window.google = {
    accounts: {
      oauth2: {
        initTokenClient: cfg => ({
          requestAccessToken: () => setTimeout(() => cfg.callback({ access_token: 'demo-token', expires_in: 3600 }), 20)
        })
      }
    }
  };

  /* ---------- fake REST ---------- */
  const realFetch = window.fetch.bind(window);
  const json = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200, headers: { 'content-type': 'application/json' } });
  const none = () => new Response(null, { status: 204 });

  function listEvents(calId, q) {
    const tmin = new Date(q.get('timeMin')).getTime(), tmax = new Date(q.get('timeMax')).getTime();
    const items = (events[calId] || []).filter(e => {
      const s = e.start.dateTime ? new Date(e.start.dateTime).getTime() : new Date(e.start.date + 'T00:00:00').getTime();
      const en = e.end.dateTime ? new Date(e.end.dateTime).getTime() : new Date(e.end.date + 'T00:00:00').getTime();
      return en > tmin && s < tmax;
    });
    return json({ items });
  }

  function demoFetch(input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const method = ((init && init.method) || 'GET').toUpperCase();
    let body = null;
    if (init && init.body) { try { body = JSON.parse(init.body); } catch (e) { body = init.body; } }
    const u = new URL(url, location.href), p = u.pathname, q = u.searchParams;

    if (/\/oauth2\/v3\/userinfo/.test(p)) return Promise.resolve(json({ email: 'alex@example.com', given_name: 'Alex', name: 'Alex Demo' }));

    /* Drive: the hidden app-data file */
    if (/\/upload\/drive\/v3\/files/.test(p)) {
      if (typeof body === 'string' && body.indexOf('--dbk') === 0) { const m = body.split(/\r\n\r\n/); if (m[2]) fileState.body = m[2].split(/\r\n--dbk/)[0]; }
      else if (body) fileState.body = typeof body === 'string' ? body : JSON.stringify(body);
      fileState.modifiedTime = new Date().toISOString();
      return Promise.resolve(json({ id: fileState.id, modifiedTime: fileState.modifiedTime }));
    }
    if (/\/drive\/v3\/files\/demo-file$/.test(p) && q.get('alt') === 'media') return Promise.resolve(new Response(fileState.body, { status: 200, headers: { 'content-type': 'application/json' } }));
    if (/\/drive\/v3\/files$/.test(p) && method === 'GET') return Promise.resolve(json({ files: (q.get('q') || '').indexOf('planner-data') >= 0 ? [{ id: fileState.id, modifiedTime: fileState.modifiedTime }] : [] }));
    if (/\/drive\/v3\/files/.test(p)) return Promise.resolve(json({ id: 'demo-photo' }));

    /* Calendar */
    if (/\/calendar\/v3\/users\/me\/calendarList/.test(p)) return Promise.resolve(json({ items: calendars }));
    let m = p.match(/\/calendar\/v3\/calendars\/([^/]+)\/events(?:\/([^/]+))?$/);
    if (m) {
      const cal = decodeURIComponent(m[1]), id = m[2] && decodeURIComponent(m[2]);
      if (method === 'GET' && !id) return Promise.resolve(listEvents(cal, q));
      if (method === 'POST') { const e = Object.assign({ id: mkid('e'), status: 'confirmed', creator: { self: true, email: 'alex@example.com' }, updated: new Date().toISOString() }, body); (events[cal] = events[cal] || []).push(e); return Promise.resolve(json(e)); }
      const list = events[cal] || [], i = list.findIndex(e => e.id === id);
      if (method === 'DELETE') { if (i >= 0) list.splice(i, 1); return Promise.resolve(none()); }
      if (i >= 0 && (method === 'PATCH' || method === 'PUT')) { Object.assign(list[i], body, { updated: new Date().toISOString() }); return Promise.resolve(json(list[i])); }
      if (i >= 0) return Promise.resolve(json(list[i]));
      return Promise.resolve(json({}));
    }

    /* Tasks */
    if (/\/tasks\/v1\/users\/@me\/lists/.test(p)) return Promise.resolve(json({ items: taskLists }));
    m = p.match(/\/tasks\/v1\/lists\/([^/]+)\/tasks(?:\/([^/]+))?$/);
    if (m) {
      const lid = m[1], id = m[2], list = (tasks[lid] = tasks[lid] || []);
      if (method === 'GET' && !id) return Promise.resolve(json({ items: list }));
      if (method === 'POST') { const t = Object.assign({ id: mkid('t'), status: 'needsAction', position: String(100000 + pos++) }, body); if (q.get('parent')) t.parent = q.get('parent'); list.push(t); return Promise.resolve(json(t)); }
      const i = list.findIndex(t => t.id === id);
      if (method === 'DELETE') { if (i >= 0) list.splice(i, 1); return Promise.resolve(none()); }
      if (i >= 0 && (method === 'PATCH' || method === 'PUT')) { Object.assign(list[i], body); if (body && body.status === 'needsAction') delete list[i].completed; return Promise.resolve(json(list[i])); }
      return Promise.resolve(json(i >= 0 ? list[i] : {}));
    }

    /* The AI helper: a canned answer, so the demo works without a server or an API key */
    if (/ai\.php$/.test(p)) {
      return Promise.resolve(json({
        items: [
          { kind: 'event', title: 'Parent meeting', date: day(5), time: '15:00', endTime: '15:45', location: 'Main room', notes: '', quote: 'let’s meet on Friday at 3' },
          { kind: 'task', title: 'Send the new price list', date: day(2), notes: 'Ask Sam for the final PDF.', quote: 'could you send me the price list by Wednesday' },
          { kind: 'bill', title: 'Textbook order', date: day(9), amount: 4200, notes: '', quote: 'the invoice is ¥4,200', uncertain: 'The text does not say if this repeats.' }
        ]
      }));
    }
    return realFetch(input, init);
  }
  window.fetch = demoFetch;

  /* a small banner so nobody mistakes the demo for the real thing */
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#10233A;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:7px 12px;text-align:center';
    b.innerHTML = 'Demo with made-up data. Nothing is saved or sent to Google. Reload to start over. <a href="https://github.com/oo0speed0oo/date-book" style="color:#FDBA74">Code on GitHub</a>';
    document.body.appendChild(b);
  });
})();
