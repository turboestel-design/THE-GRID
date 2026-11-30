/* THE GRID — Cheats: the price, the code, and the paper money you have to find.
   Classic script: every file shares one global scope, loaded in the order used by
   index.html. Splitting this file cannot change behaviour. */
// ---- Cheats: taken out of the ordinary settings and put behind a price ------

// The cheat switches still live in SCHEMA under 'Cheats' — that is where their
// labels and their defaults belong — but the ordinary settings UI never draws
// them. buildCheatUI does, and only once they have been opened.
const CHEAT_KEYS = ['god', 'infAmmo', 'infShards', 'dimOpen', 'aimAssist', 'autoDoor', 'autoGun', 'quickResp'];
const CHEAT_PRICE = 5;
const CHEAT_CODES = ['TALLMAN', 'THETALLMAN'];   // six letters, and the man they belong to
const BUCK_CHANCE = 0.02;            // per realm entry: one in about 50 leaves a dollar behind
const BUCK_R = 1.7;
let buckGroup = null, buckRealm = -1, cheatNote = '';

function cheatsOpen(){ return !!progress.cheats; }
function bucks(){ return Math.max(0, Math.round((progress.bucks || 0) * 100) / 100); }
function cheatRows(){
  if (typeof SCHEMA === 'undefined') return [];
  const sec = SCHEMA.filter(s => s[0] === 'Cheats')[0];
  return sec ? sec[1] : [];
}

// ---- The dollars -----------------------------------------------------------
// There is no way to farm these and no way to buy them back. A dollar is a thing
// that is lying on the ground in one realm entry out of a few hundred, and if the
// die does not fall your way you get nothing at all — which is most weeks.
function buckMake(){
  if (buckGroup) return buckGroup;
  const g = new THREE.Group();
  const note = box(0.62, 0.02, 0.3, bBasic(0x9fd6a0), 0, 0, 0);
  const band = box(0.09, 0.025, 0.3, bBasic(0xe6f6e2), 0, 0, 0);
  const edge = box(0.66, 0.01, 0.34, bBasic(0x5d8a62), 0, -0.016, 0);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 5, 8, 1, true),
    new THREE.MeshBasicMaterial({color: 0x9fd6a0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
  beam.position.y = 2.4;
  note.rotation.z = 0.06;
  g.add(edge, note, band, beam);
  g.visible = false;
  scene.add(g);
  buckGroup = g;
  return g;
}
function buckClear(){
  buckRealm = realm;
  if (buckGroup) buckGroup.visible = false;
}
// seen, not found: close enough to read it, which is how the book learns about it
function buckSeen(r){
  if (!buckGroup || !buckGroup.visible) return false;
  return Math.hypot(camera.position.x - buckGroup.position.x, camera.position.z - buckGroup.position.z) < (r || 14);
}
function buckTrySpawn(){
  if (buckGroup) buckGroup.visible = false;
  if (!started || dead || heaven || teleporting || realm === 5) return false;
  if (Math.random() > BUCK_CHANCE) return false;
  const g = buckMake();
  const a = Math.random() * Math.PI * 2, r = 12 + Math.random() * 14;
  g.position.set(camera.position.x + Math.cos(a) * r, 0.55, camera.position.z + Math.sin(a) * r);
  g.visible = true;
  return true;
}
function buckScan(dt){
  if (!started) return;
  if (realm !== buckRealm) { buckRealm = realm; buckTrySpawn(); }
  if (!buckGroup || !buckGroup.visible) return;
  buckGroup.rotation.y += (dt || 0.016) * 0.9;
  buckGroup.position.y = 0.55 + Math.sin(time * 2) * 0.06;
  if (Math.hypot(camera.position.x - buckGroup.position.x, camera.position.z - buckGroup.position.z) > BUCK_R) return;
  buckGroup.visible = false;
  if (typeof almMark === 'function') almMark('dollar');
  progress.bucks = bucks() + 1;
  saveAll();
  say('A DOLLAR, ON THE GROUND  ·  $' + bucks() + ' OF ' + CHEAT_PRICE, 4200);
  sweepTone(700, 1500, 0.35, 0.42, 'triangle');
  if (document.getElementById('panelSettings').classList.contains('open')) buildCheatUI();
}

// ---- Opening them ----------------------------------------------------------
function cheatReveal(how){
  progress.cheats = true;
  saveAll();
  cheatNote = how === 'code' ? 'THE CODE HELD. THE CHEATS ARE YOURS.' : 'PAID IN FULL. THE CHEATS ARE YOURS.';
  applySettings();
  buildSettingsUI();
  say('CHEATS UNLOCKED', 2600);
  sweepTone(380, 1250, 0.5, 0.48, 'triangle');
}
function cheatCode(raw){
  const norm = String(raw || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  if (CHEAT_CODES.indexOf(norm) >= 0) { cheatReveal('code'); return true; }
  cheatNote = norm ? 'THAT IS NOT THE CODE. NOTHING HAPPENS.' : 'TYPE A CODE FIRST.';
  const el = document.getElementById('cheatCode');
  if (el) { el.value = ''; el.focus(); }
  sweepTone(220, 120, 0.25, 0.3, 'square');
  buildCheatUI();
  return false;
}
// The one button in here that is an action rather than a switch.
function cheatUnlockAll(){
  progress.max = 4;
  progress.cleared = true;
  for (const k of ['pistol', 'shotgun', 'rifle']) owned[k] = true;
  progress.owned = Object.assign({}, progress.owned, {pistol: true, shotgun: true, rifle: true});
  if (typeof buildWarp === 'function') buildWarp();
  if (typeof restoreProgress === 'function') restoreProgress();
  if (typeof refreshMenu === 'function') refreshMenu();
  say('EVERY WORLD OPEN. EVERY WEAPON. THE DIMENSION IS AWAKE.', 5200);
  saveAll();
  buildSettingsUI();
}

// ---- The panel -------------------------------------------------------------
function buildCheatUI(){
  const box = document.getElementById('cheatsBox');
  if (!box) return;
  box.innerHTML = '';
  const open = cheatsOpen();
  const head = document.createElement('div');
  head.className = 'cheatHead' + (open ? ' open' : '');
  const ttl = document.createElement('span'); ttl.textContent = 'Cheats';
  const price = document.createElement('b'); price.textContent = open ? 'OPEN' : '$' + CHEAT_PRICE;
  head.append(ttl, price);
  box.appendChild(head);

  if (!open) {
    const p = document.createElement('p');
    p.className = 'cheatPitch';
    p.textContent = 'Invincibility, infinite ammo, aim assist, the whole list — all of it sits behind one price. '
      + 'Dollars are not something you earn. They are something you find, and you will find very few.';
    box.appendChild(p);

    const bal = document.createElement('div');
    bal.className = 'cheatBal';
    bal.innerHTML = '<span>You have</span><b>$' + bucks().toFixed(2) + '</b>';
    box.appendChild(bal);

    const list = document.createElement('div');
    list.className = 'cheatList';
    cheatRows().forEach(r => {
      const row = document.createElement('div');
      row.className = 'cheatRow locked';
      row.innerHTML = '<span>' + String(r[2]).toUpperCase() + '</span><i>LOCKED</i>';
      list.appendChild(row);
    });
    box.appendChild(list);

    const buy = document.createElement('button');
    buy.id = 'cheatBuy';
    buy.textContent = 'Unlock the cheats — $' + CHEAT_PRICE + (bucks() < CHEAT_PRICE ? ' (' + '$' + (CHEAT_PRICE - bucks()).toFixed(2) + ' short)' : '');
    buy.disabled = bucks() < CHEAT_PRICE;
    buy.addEventListener('click', () => {
      if (bucks() < CHEAT_PRICE) { cheatNote = 'NOT ENOUGH DOLLARS.'; buildCheatUI(); return; }
      progress.bucks = bucks() - CHEAT_PRICE;
      cheatReveal('bought');
    });
    box.appendChild(buy);

    const codeRow = document.createElement('div');
    codeRow.className = 'cheatCode';
    const inp = document.createElement('input');
    inp.id = 'cheatCode'; inp.type = 'text'; inp.placeholder = 'CODE'; inp.maxLength = 32;
    inp.setAttribute('autocomplete', 'off'); inp.spellcheck = false;
    const go = document.createElement('button');
    go.id = 'cheatCodeBtn'; go.textContent = 'Enter';
    go.addEventListener('click', () => cheatCode(inp.value));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cheatCode(inp.value); } });
    codeRow.append(inp, go);
    box.appendChild(codeRow);

    if (cheatNote) {
      const n = document.createElement('p'); n.className = 'cheatNote'; n.textContent = cheatNote;
      box.appendChild(n);
    }
    const hint = document.createElement('p');
    hint.className = 'note';
    hint.textContent = 'Dollars turn up in the world about once a week of walking, if the world feels like it. '
      + 'Most weeks you find nothing at all. There is also a code \u2014 six letters and a man \u2014 for anyone who has worked it out.';
    box.appendChild(hint);
    return;
  }

  // unlocked: the switches themselves
  const p = document.createElement('p');
  p.className = 'cheatPitch';
  p.textContent = 'The cheats, such as they are. Turn them off again if the worlds stop being frightening.';
  box.appendChild(p);
  if (cheatNote) {
    const n = document.createElement('p'); n.className = 'cheatNote'; n.textContent = cheatNote;
    box.appendChild(n);
  }
  cheatRows().forEach(r => {
    const key = r[0];
    const l = document.createElement('label');
    l.className = 'chk';
    const i = document.createElement('input');
    i.type = 'checkbox'; i.id = 'cheat_' + key; i.checked = !!settings[key];
    i.addEventListener('input', () => { settings[key] = !!i.checked; applySettings(); saveAll(); });
    l.append(i, ' ' + String(r[2]).toUpperCase());
    box.appendChild(l);
  });
  const all = document.createElement('button');
  all.id = 'cheatAll';
  all.textContent = 'Unlock everything — worlds, weapons, the dimension';
  all.addEventListener('click', cheatUnlockAll);
  box.appendChild(all);
  const bal = document.createElement('div');
  bal.className = 'cheatBal';
  bal.innerHTML = '<span>You have</span><b>$' + bucks().toFixed(2) + '</b>';
  box.appendChild(bal);
}
