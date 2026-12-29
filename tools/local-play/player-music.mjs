// Local music destinations, not the S009–S017 effects. The handover names
// in SOUND.md work alongside the cue IDs; never guess from a partial name.
const tracks = [
  ['S027', 'Title and menus', 'Menu', 'Title'],
  ...['Borderland Keep', 'Blackwood Weald', 'Blighted Mire', 'Scorched Wastes',
    'Frostpeak Pass', 'Ashen Citadel', 'Gloaming Glade', 'Highdawn Terrace']
    .map((land, i) => ['S00' + (i + 1), 'Land ' + (i + 1) + ' · ' + land, 'Land ' + (i + 1) + ' ' + land, land]),
  ['S018', 'Boss fights', 'Boss'], ['S020', 'Lord fights', 'Lord'],
  ['S021', 'Dawn Archon'], ['S024', 'Victory', 'Win'], ['S026', 'Defeat', 'Loss'],
  ['S028', 'World Map'], ['S029', 'Store'], ['S032', 'Campaign ending', 'Ending'], ['S033', 'Credits'],
];
const names = new Map(tracks.flatMap(([id, ...places]) => places.map(place => [place.toLowerCase(), id])));
const format = /\.(mp3|wav|m4a|ogg|flac)$/i;

// Keep the native File untouched and the bytes unread until the cue fires.
export function musicFile(file, destination) {
  const extension = file.name.match(format)?.[0];
  if (!extension) return file;
  const place = /^Dusk Knight - Music - (.+)$/i.exec(file.name.slice(0, -extension.length))?.[1];
  const id = destination ?? (place && names.get(place.toLowerCase()));
  if (!id || !tracks.some(([code]) => code === id)) return file;
  return { name: id + extension, arrayBuffer: () => file.arrayBuffer() };
}

export function canAssign(file) {
  return format.test(file.name) && !/^[a-z]\d{3}\./i.test(file.name);
}

export function chooseMusic(doc, file, makeReader, done) {
  const dialog = doc.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'assign-music';
  dialog.setAttribute('aria-labelledby', 'music-heading');
  dialog.setAttribute('aria-describedby', 'music-file music-local');
  const style = doc.createElement('style');
  style.textContent = `
    dialog.assign-music { box-sizing:border-box; width:min(26rem,92vw); max-height:92dvh;
      padding:clamp(14px,4vmin,24px); border:3px double #c99548; border-radius:8px;
      background:linear-gradient(#2c2119,#100e0d); color:#fff0d1; font:500 17px/1.3 Vollkorn,serif }
    .assign-music::backdrop { background:#080605c9 }
    .assign-music h2 { margin:0; color:#ffd880; font:700 1.45em/1.15 Vollkorn,serif }
    .assign-music p { margin:4px 0 16px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
    .assign-music select, .assign-music button { box-sizing:border-box; min-height:46px; border:1px solid #b58b4c;
      background:#2b211a; color:inherit; font:inherit; border-radius:5px; padding:6px 10px; cursor:pointer; touch-action:manipulation }
    .assign-music select { display:block; width:100%; margin-top:5px; color-scheme:dark }
    .assign-music small { display:block; margin:10px 0 16px; color:#dcc6a3 }
    .assign-music footer { display:flex; gap:12px }
    .assign-music button { flex:1; font-weight:700 }
    .assign-music button:last-child { flex:1.3; color:#231506; background:linear-gradient(#ffe29b,#d28b2b) }
    .assign-music button:disabled { opacity:.48; cursor:default }
    .assign-music :focus-visible, .assign-music button:focus { outline:2px solid #ffe3a3; outline-offset:3px }
  `;
  const heading = doc.createElement('h2');
  heading.id = 'music-heading';
  heading.textContent = 'Assign music';
  const filename = doc.createElement('p');
  filename.id = 'music-file';
  filename.dir = 'auto';
  filename.textContent = file.name;
  const label = doc.createElement('label');
  label.textContent = 'Play during';
  const select = doc.createElement('select');
  for (const [id, place] of [['', 'Choose a destination'], ...tracks]) {
    const option = doc.createElement('option');
    option.value = id;
    option.textContent = place;
    select.append(option);
  }
  select.firstElementChild.disabled = true;
  select.value = '';
  label.append(select);
  const local = doc.createElement('small');
  local.id = 'music-local';
  local.textContent = 'This tab only. Your file stays on this device.';
  const actions = doc.createElement('footer');
  const cancel = doc.createElement('button');
  const apply = doc.createElement('button');
  cancel.textContent = 'Cancel';
  apply.textContent = 'Use track';
  apply.disabled = true;
  select.onchange = () => { apply.disabled = !select.value; };
  actions.append(cancel, apply);
  dialog.append(style, heading, filename, label, local, actions);
  const reader = makeReader?.();
  let device;
  function disarm() {
    reader?.forget();
    device = undefined;
  }
  function close(use = false) {
    if (!dialog.open) return;
    doc.defaultView.removeEventListener('blur', disarm);
    doc.removeEventListener('visibilitychange', disarm);
    dialog.close();
    dialog.remove();
    done(use && select.value ? musicFile(file, select.value) : undefined);
  }
  cancel.onclick = () => close();
  apply.onclick = () => close(true);
  dialog.oncancel = event => { event.preventDefault(); close(); };
  dialog.onkeydown = event => {
    event.stopPropagation();
    if (event.repeat && ['Enter', ' ', 'Escape'].includes(event.key)) event.preventDefault();
  };
  dialog.onkeyup = event => event.stopPropagation();
  doc.body.append(dialog);
  try { dialog.showModal(); }
  catch { dialog.remove(); return; }
  doc.defaultView.addEventListener('blur', disarm);
  doc.addEventListener('visibilitychange', disarm);
  return {
    cancel: () => close(),
    disconnect(pad) { if (device?.index === pad.index) disarm(); },
    poll(pad, bindings) {
      if (!reader || doc.hidden || !doc.hasFocus()) return;
      if (pad?.index !== device?.index || pad?.id !== device?.id) {
        reader.forget();
        device = pad;
      }
      if (!pad) return;
      const { intents } = reader.read(pad, false, false, bindings);
      if (intents.some(i => i.kind === 'back')) return close();
      const move = intents.find(i => i.kind === 'focus');
      if (move?.across) (move.step < 0 || apply.disabled ? cancel : apply).focus();
      else if (move) {
        select.focus();
        select.selectedIndex = Math.max(1, Math.min(tracks.length, select.selectedIndex + move.step));
        apply.disabled = false;
      } else if (intents.some(i => i.kind === 'confirm')) {
        if (doc.activeElement === cancel) close();
        else if (doc.activeElement === apply) close(true);
        else if (select.value) apply.focus();
      }
    },
  };
}
