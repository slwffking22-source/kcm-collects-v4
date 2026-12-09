
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEY = 'kcm-v42';

let db = JSON.parse(localStorage.getItem(KEY) || 'null');

if (!db) {
  const old = JSON.parse(localStorage.getItem('kcm-collects-v41') || 'null');
  db = old
    ? {
        profile: (old.profile && old.profile.name) || 'KCM Collector',
        owned: old.items || {},
        images: old.images || {},
        notes: old.notes || {},
        wish: old.wishlist || {},
        rarity: old.rarity || {},
        buy: old.buy || [],
        events: old.events || [],
        custom: old.custom || []
      }
    : {
        profile: 'KCM Collector',
        owned: {},
        images: {},
        notes: {},
        wish: {},
        rarity: {},
        buy: [],
        events: [],
        custom: []
      };
}

const all = () => [...window.KCM_CATALOGUE, ...db.custom];

const save = () => {
  localStorage.setItem(KEY, JSON.stringify(db));
  render();
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;',
  '"': '&quot;', "'": '&#39;'
}[c]));

const find = id => all().find(x => x.id === id);
const pic = id => db.images[id] || '';

const rarityXP = {
  Unrated: 0,
  Common: 5,
  Uncommon: 10,
  Rare: 20,
  Epic: 35,
  Legendary: 55,
  Mythic: 80
};

const rankList = [
  ['Rookie', 0],
  ['Bronze', 100],
  ['Silver', 300],
  ['Gold', 650],
  ['Platinum', 1100],
  ['Diamond', 1800],
  ['Legend', 2800],
  ['KCM Elite', 4200]
];

const rankColors = {
  Rookie: '#a8b8ce',
  Bronze: '#bd8252',
  Silver: '#c7d2df',
  Gold: '#f1c75d',
  Platinum: '#72d4d0',
  Diamond: '#70aaff',
  Legend: '#c49aff',
  'KCM Elite': '#ffdf78'
};

function badges(s) {
  return [
    { n: 'First Treasure', d: 'Own your first decoration.', x: 50, ok: s.types >= 1, e: '🏅' },
    { n: 'Ten Treasures', d: 'Own 10 decoration types.', x: 100, ok: s.types >= 10, e: '💎' },
    { n: 'Archive Hunter', d: 'Own 25 decoration types.', x: 180, ok: s.types >= 25, e: '🗺️' },
    { n: 'Halfway Hero', d: 'Complete 50% of the archive.', x: 250, ok: s.pct >= 50, e: '🛡️' },
    { n: 'Century Collector', d: 'Own 100 decoration types.', x: 500, ok: s.types >= 100, e: '👑' },
    { n: 'Story Keeper', d: 'Write notes for 10 decorations.', x: 100, ok: Object.values(db.notes).filter(Boolean).length >= 10, e: '📜' },
    { n: 'Wish Planner', d: 'Wishlist 10 decorations.', x: 100, ok: Object.values(db.wish).filter(Boolean).length >= 10, e: '🎯' },
    { n: 'Rarity Expert', d: 'Rate 10 decorations.', x: 150, ok: Object.values(db.rarity).filter(x => x && x !== 'Unrated').length >= 10, e: '🌟' },
    { n: 'Legend Hunter', d: 'Rate a decoration Mythic.', x: 100, ok: Object.values(db.rarity).includes('Mythic'), e: '🔥' }
  ];
}

function calc() {
  const active = all().filter(x =>
    !['Removed national flag', 'Unused asset'].includes(x.category)
  );

  const types = active.filter(x => (+db.owned[x.id] || 0) > 0).length;
  const copies = Object.values(db.owned).reduce((a, b) => a + (+b || 0), 0);
  const pct = active.length ? Math.round(types / active.length * 100) : 0;

  const rarityScore = Object.values(db.rarity)
    .reduce((sum, r) => sum + (rarityXP[r] || 0), 0);

  const badgeXP = badges({ types, pct })
    .filter(x => x.ok)
    .reduce((sum, x) => sum + x.x, 0);

  const noteXP = Object.values(db.notes).filter(Boolean).length * 3;
  const xp = pct * 4 + rarityScore + badgeXP + noteXP + copies * 2;

  const rank = rankList.filter(x => xp >= x[1]).at(-1);
  const next = rankList.find(x => x[1] > xp);

  return {
    active, types, copies, pct, xp,
    rarityScore, badgeXP,
    rank: rank[0],
    next: next ? next[1] - xp : 0
  };
}

function render() {
  const s = calc();
  const colour = rankColors[s.rank];

  $('#pct').textContent = s.pct + '%';
  $('#types').textContent = s.types;
  $('#copies').textContent = s.copies;
  $('#xp').textContent = s.xp;

  $('#pname').textContent = db.profile;
  $('#rankline').textContent = `${s.rank} • ${s.xp} XP • ${
    s.next ? s.next + ' XP to next rank' : 'Top rank reached'
  }`;

  $('#prank').textContent = s.rank;
  $('#prank').style.color = colour;
  $('#pxp').textContent = s.xp;
  $('#powned').textContent = s.types;
  $('#pnext').textContent = s.next || 'MAX';

  $('#cardName').textContent = db.profile;
  $('#cardRank').textContent = s.rank.toUpperCase();
  $('#cardRank').style.color = colour;
  $('#cardXP').textContent = s.xp + ' XP';
  $('#cardStats').textContent =
    `${s.types} types • ${s.copies} copies • ${s.pct}% archive completion`;

  $('#badgeN').textContent = badges(s).filter(x => x.ok).length;
  $('#badgeXp').textContent = s.badgeXP;
  $('#wishN').textContent = Object.values(db.wish).filter(Boolean).length;
  $('#noteN').textContent = Object.values(db.notes).filter(Boolean).length;

  renderCards();
  renderBadges();
  renderBuy();
  renderEvents();
}

function renderCards() {
  const q = $('#search').value.toLowerCase();
  const cat = $('#cat').value;
  const f = $('#filter').value;

  let a = all().filter(x =>
    (x.name.toLowerCase().includes(q) || x.release.toLowerCase().includes(q)) &&
    (!cat || x.category === cat)
  );

  if (f === 'owned') a = a.filter(x => (+db.owned[x.id] || 0) > 0);
  if (f === 'missing') a = a.filter(x =>
    !(+db.owned[x.id] || 0) &&
    !['Removed national flag', 'Unused asset'].includes(x.category)
  );
  if (f === 'wish') a = a.filter(x => db.wish[x.id]);

  $('#resultCount').textContent =
    `${a.length} decorations in this view • Tap a card for details`;

  $('#catalogue').innerHTML = a.map(x => `
    <article class="deco" data-id="${esc(x.id)}">
      <div class="thumb">
        ${pic(x.id)
          ? `<img loading="lazy" src="${esc(pic(x.id))}">`
          : 'PICTURE NEEDED<br>Tap to upload'}
      </div>
      <div class="body">
        <div class="name">${esc(x.name)}</div>
        <div class="meta">${esc(x.category)} • ${esc(x.release)}</div>
        <div class="chips">
          <span class="chip gold">${esc(x.status)}</span>
          <span class="chip">${esc(db.rarity[x.id] || 'Unrated')}</span>
        </div>
        <div class="owned">
          <span>Owned</span>
          <b>${+db.owned[x.id] || 0}${x.max ? '/' + x.max : ''}</b>
        </div>
      </div>
    </article>
  `).join('');

  $$('.deco').forEach(e =>
    e.onclick = () => openItem(e.dataset.id)
  );
}

function openItem(id) {
  const x = find(id);
  const root = $('#modal');

  root.innerHTML = `
    <div class="modalback" id="back">
      <div class="modal">
        <div class="mhead">
          <b class="rank">KCM</b>
          <h2>${esc(x.name)}</h2>
          <button class="close" id="close">✕</button>
        </div>

        <div class="mcontent">
          <div class="photo" id="photo">
            ${pic(id)
              ? `<img src="${esc(pic(id))}">`
              : 'Add a real decoration picture'}
          </div>

          <div class="row">
            <label class="btn secondary" for="upload">Upload picture</label>
            <input hidden id="upload" type="file" accept="image/*">
            <button class="btn ghost" id="url">Image URL</button>
            <a class="btn ghost" href="https://www.clashmetic.com/decorations" target="_blank">Find on ClashMetic ↗</a>
          </div>

          <div class="detailgrid">
            ${[
              ['Category', x.category],
              ['Release', x.release],
              ['Availability', x.status],
              ['Maximum copies / placement', x.max ?? 'Not specified'],
              ['Cost', x.cost || 'Not listed'],
              ['Unlock', x.unlock || 'Not listed']
            ].map(([a, b]) => `
              <div class="detail">
                <span>${a}</span>
                <b>${esc(b)}</b>
              </div>
            `).join('')}
          </div>

          <label class="small">Owned copies</label>
          <input class="field" id="qty" type="number" min="0"
            max="${x.max || 999}" value="${+db.owned[id] || 0}">

          <div class="row">
            <label class="small">
              <input type="checkbox" id="wish" ${db.wish[id] ? 'checked' : ''}>
              Wishlist
            </label>
            <span class="spacer"></span>
            <select id="rarity">
              ${['Unrated', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic']
                .map(r => `<option ${db.rarity[id] === r ? 'selected' : ''}>${r}</option>`)
                .join('')}
            </select>
          </div>

          <p class="small">Community rarity rating determines rarity XP.</p>

          <label class="small">Personal note / memory</label>
          <textarea class="field" id="note" rows="3"
            placeholder="When did you get it? Which event? Where is it placed?">${esc(db.notes[id] || '')}</textarea>

          <div class="actions">
            <button class="btn" id="saveClose">Save & close</button>
            <button class="btn secondary" id="download">Download deco card</button>
            <button class="btn ghost" id="cancel">Cancel</button>
          </div>

          <p class="small">
            Save & close saves your edits on this device.
            Download creates a colourful decoration card.
          </p>
        </div>
      </div>
    </div>
  `;

  $('#close').onclick = $('#cancel').onclick = () => root.innerHTML = '';
  $('#back').onclick = e => {
    if (e.target.id === 'back') root.innerHTML = '';
  };

  $('#upload').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;

    const data = await new Promise(resolve => {
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement('canvas');
          const k = Math.min(1, 900 / Math.max(im.width, im.height));
          c.width = im.width * k;
          c.height = im.height * k;
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', .8));
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(file);
    });

    db.images[id] = data;
    $('#photo').innerHTML = `<img src="${data}">`;
  };

  $('#url').onclick = () => {
    const u = prompt('Paste direct image URL');
    if (u && /^https?:\/\//i.test(u)) {
      db.images[id] = u;
      $('#photo').innerHTML = `<img src="${esc(u)}">`;
    }
  };

  $('#saveClose').onclick = () => {
    db.owned[id] = Math.max(0, +$('#qty').value || 0);
    db.wish[id] = $('#wish').checked;
    db.rarity[id] = $('#rarity').value;
    db.notes[id] = $('#note').value.trim();
    save();
    root.innerHTML = '';
  };

  $('#download').onclick = () => downloadCard(x, id);
}

function downloadCard(x, id) {
  const c = document.createElement('canvas');
  c.width = 1000;
  c.height = 1250;

  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 1000, 1250);
  gr.addColorStop(0, '#0b1729');
  gr.addColorStop(.55, '#294466');
  gr.addColorStop(1, '#0b1729');

  g.fillStyle = gr;
  g.fillRect(0, 0, 1000, 1250);
  g.strokeStyle = '#e8bd5d';
  g.lineWidth = 9;
  g.strokeRect(24, 24, 952, 1202);

  g.textAlign = 'center';
  g.fillStyle = '#f1d078';
  g.font = 'bold 38px Georgia';
  g.fillText('KCM COLLECTS', 500, 100);

  g.fillStyle = '#dce7f5';
  g.font = '22px system-ui';
  g.fillText('DECORATION COLLECTOR CARD', 500, 145);

  const draw = () => {
    g.fillStyle = '#fff';
    g.font = 'bold 46px Georgia';
    g.fillText(x.name, 500, 940);

    g.fillStyle = '#c6d4e7';
    g.font = '22px system-ui';
    g.fillText(x.category + ' • ' + x.release, 500, 990);
    g.fillText(
      'Owned: ' + (+db.owned[id] || 0) +
      ' • Rarity: ' + (db.rarity[id] || 'Unrated'),
      500, 1040
    );

    g.fillStyle = '#f1d078';
    g.font = '20px system-ui';
    g.fillText('A PERSONAL COLLECTION RECORD', 500, 1160);

    const a = document.createElement('a');
    a.download = 'KCM-' + x.id + '-card.png';
    a.href = c.toDataURL();
    a.click();
  };

  const src = db.images[id];

  if (src) {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(790 / im.width, 690 / im.height);
      const w = im.width * k;
      const h = im.height * k;
      g.drawImage(im, 500 - w / 2, 200 + (690 - h) / 2, w, h);
      draw();
    };
    im.onerror = () => {
      g.fillStyle = '#203752';
      g.fillRect(105, 200, 790, 690);
      draw();
    };
    im.src = src;
  } else {
    g.fillStyle = '#203752';
    g.fillRect(105, 200, 790, 690);
    g.fillStyle = '#e7c96e';
    g.font = '30px system-ui';
    g.fillText('UPLOAD AUTHENTIC PICTURE', 500, 650);
    draw();
  }
}

function renderBadges() {
  const b = badges(calc());

  $('#badgeGrid').innerHTML = b.map(x => `
    <div class="panel">
      <div class="row">
        <span style="font-size:28px">${x.e}</span>
        <b>${x.n}</b>
        <span class="spacer"></span>
        <span class="chip gold">+${x.x} XP</span>
      </div>
      <p class="small">${x.d}</p>
      <span class="chip ${x.ok ? 'gold' : ''}">
        ${x.ok ? 'UNLOCKED' : 'LOCKED'}
      </span>
    </div>
  `).join('');
}

function renderBuy() {
  $('#buyItems').innerHTML = db.buy.map((x, i) => `
    <div class="row">
      <input type="checkbox" data-buy="${i}" ${x.done ? 'checked' : ''}>
      <span style="flex:1;${x.done ? 'text-decoration:line-through;color:#8192a8' : ''}">
        ${esc(x.text)}
      </span>
      <button class="btn ghost" data-del="${i}">×</button>
    </div>
  `).join('') || '<p class="small">No items yet. Add a decoration or event goal above.</p>';

  $$('[data-buy]').forEach(e => e.onchange = () => {
    db.buy[+e.dataset.buy].done = e.checked;
    save();
  });

  $$('[data-del]').forEach(e => e.onclick = () => {
    db.buy.splice(+e.dataset.del, 1);
    save();
  });
}

function renderEvents() {
  $('#eventsList').innerHTML = db.events.map((x, i) => `
    <div class="panel">
      <b>${esc(x.name)}</b>
      <p class="small">${esc(x.target)} • ${esc(x.date || 'No date')}</p>
      <button class="btn ghost" data-evdel="${i}">Remove</button>
    </div>
  `).join('') || '<p class="small">No events planned yet.</p>';

  $$('[data-evdel]').forEach(e => e.onclick = () => {
    db.events.splice(+e.dataset.evdel, 1);
    save();
  });
}

function exportJSON() {
  const a = document.createElement('a');
  const u = URL.createObjectURL(
    new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })
  );
  a.href = u;
  a.download = 'KCM-Collects-backup.json';
  a.click();
  URL.revokeObjectURL(u);
}

function pdf() {
  const s = calc();
  const rows = all()
    .filter(x => (+db.owned[x.id] || 0) > 0)
    .map(x => `
      <tr>
        <td>${esc(x.name)}</td>
        <td>${esc(x.category)}</td>
        <td>${+db.owned[x.id] || 0}</td>
        <td>${esc(db.rarity[x.id] || 'Unrated')}</td>
      </tr>
    `).join('');

  const colour = rankColors[s.rank];
  const w = open('', '_blank');

  w.document.write(`
    <html>
    <head>
      <title>KCM Collects Report</title>
      <style>
        body{font:14px Arial;margin:35px;color:#17253b}
        header{background:#10213a;color:#f4d47b;padding:28px;border:5px double ${colour}}
        h1{margin:8px 0}
        table{width:100%;border-collapse:collapse;margin-top:25px}
        td,th{border:1px solid #cbd3df;padding:8px;text-align:left}
        th{background:#e9edf3}
        .rank{font-size:23px;color:${colour}}
        @media print{button{display:none}}
      </style>
    </head>
    <body>
      <header>
        <div>KCM COLLECTS • PRIVATE COLLECTION ARCHIVE</div>
        <h1>Decoration Collection Report</h1>
        <div>${esc(db.profile)} • ${new Date().toLocaleDateString()}</div>
      </header>
      <h2 class="rank">${s.rank} • ${s.xp} XP</h2>
      <p>Progress ${s.pct}% • ${s.types} types owned • ${s.copies} copies</p>
      <h2>Owned decorations</h2>
      <table>
        <tr><th>Decoration</th><th>Category</th><th>Copies</th><th>Community rarity</th></tr>
        ${rows}
      </table>
      <p>Independent fan-made companion; not affiliated with Supercell.</p>
      <button onclick="print()">Print / Save as PDF</button>
    </body>
    </html>
  `);

  w.document.close();
}

$('#nav').onclick = e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;

  $$('nav button').forEach(x =>
    x.classList.toggle('active', x === b)
  );

  ['collection', 'profile', 'events', 'achievements', 'tools']
    .forEach(t =>
      $('#' + t).classList.toggle('hidden', t !== b.dataset.tab)
    );
};

$('#newDeco').onclick = () => {
  const n = prompt('New decoration name');
  if (!n) return;

  const x = {
    id: 'custom-' + Date.now(),
    name: n,
    category: 'Custom entry',
    release: 'Added by you',
    cost: 'Unknown',
    max: null,
    unlock: 'Unknown',
    status: 'User-added'
  };

  db.custom.push(x);
  save();
  openItem(x.id);
};

$('#search').oninput = renderCards;
$('#cat').onchange = renderCards;
$('#filter').onchange = renderCards;

$('#cat').innerHTML += [...new Set(all().map(x => x.category))]
  .sort()
  .map(x => `<option>${esc(x)}</option>`)
  .join('');

$('#editName').onclick = () => {
  const n = prompt('Collector display name', db.profile);
  if (n !== null) {
    db.profile = n.trim() || 'Collector';
    save();
  }
};

$('#buyAdd').onclick = () => {
  const v = $('#buyText').value.trim();
  if (v) {
    db.buy.push({ text: v, done: false });
    $('#buyText').value = '';
    save();
  }
};

$('#evAdd').onclick = () => {
  const n = $('#evName').value.trim();
  if (n) {
    db.events.push({
      name: n,
      target: $('#evTarget').value,
      date: $('#evDate').value
    });

    $('#evName').value = '';
    $('#evTarget').value = '';
    $('#evDate').value = '';
    save();
  }
};

$('#jsonOut').onclick = exportJSON;
$('#pdfOut').onclick = pdf;

$('#jsonIn').onchange = async e => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (!d.owned || !d.profile) throw 0;
    db = d;
    save();
    alert('Backup imported.');
  } catch {
    alert('Invalid KCM backup file.');
  }
};

$('#downloadProfile').onclick = () => {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 700;

  const g = c.getContext('2d');
  const s = calc();
  const colour = rankColors[s.rank];

  g.fillStyle = '#0c1a2d';
  g.fillRect(0, 0, 1200, 700);
  g.strokeStyle = colour;
  g.lineWidth = 10;
  g.strokeRect(25, 25, 1150, 650);

  g.textAlign = 'center';
  g.fillStyle = colour;
  g.font = 'bold 48px Georgia';
  g.fillText('KCM COLLECTS', 600, 130);

  g.fillStyle = '#fff';
  g.font = 'bold 55px system-ui';
  g.fillText(db.profile, 600, 290);

  g.fillStyle = colour;
  g.font = 'bold 42px system-ui';
  g.fillText(s.rank.toUpperCase(), 600, 390);

  g.fillStyle = '#d5e0f0';
  g.font = '27px system-ui';
  g.fillText(
    `${s.types} types • ${s.copies} copies • ${s.pct}% • ${s.xp} XP`,
    600, 480
  );

  const a = document.createElement('a');
  a.download = 'KCM-collector-profile.png';
  a.href = c.toDataURL();
  a.click();
};

render();
