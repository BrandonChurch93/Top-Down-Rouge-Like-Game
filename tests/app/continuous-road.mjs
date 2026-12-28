// Manual only. On a fresh disposable Vite origin, open
// /?mode=capture&scene=game&window=wide&save=page and run in the console:
// await (await import('/tests/app/continuous-road.mjs')).ride()
// Reload after Save and Leave at LA2.1, then repeat that call on the same origin.
// Uses real page saves. Do not run on a player's profile.
export async function ride(g = window.game) {
  await g.ready;
  const screen = () => g.screen().id;
  const state = () => g.state();
  const controls = () => g.controls().filter(c => c.enabled).map(c => c.id);
  const require = (ok, msg) => {
    if (!ok) throw new Error([msg, screen(), state()?.meta.start.level, controls()].join(' / '));
  };
  const press = async id => {
    await g.draw();
    require(controls().includes(id) && g.pressControl(id), 'Cannot press ' + id);
    g.advance(1);
  };
  const log = window.roadLog = [];
  const mark = msg => { log.push(msg); console.log(msg); };
  require(screen() === 'title', 'Start at title');
  await g.draw();
  const fresh = controls().includes('menu.title.ride');
  if (fresh) await press('menu.title.ride');
  else {
    for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume', 'run.pause.resume']) await press(id);
    require(state().meta.start.level === 'LA2.1' && state().meta.start.loadout.mount === 'mount_giant_boar', 'Wrong saved ride');
    mark('Restored LA2.1, Giant Boar');
  }
  for (const land of g.core.data.tables.levels) {
    if (!fresh && land.number === 1) continue;
    for (const row of land.levels) {
      const id = 'LA' + land.number + '.' + row.level;
      const s = state();
      require(s?.meta.start.level === id, 'Expected ' + id);
      const fights = g.core.data.level(id).fights;
      let next = 0;
      for (let i = 0; !s.run.end && i < 16000; ++i) {
        if (s.run.overlay) {
          const wait = s.run.overlay.inputFrom - s.run.gateTick;
          if (wait > 0) { g.advance(wait); continue; }
          await g.draw();
          const choice = controls().find(c => /^(card:0|run\.chest\.(skip|collect)|choice:0)$/.test(c));
          require(choice && g.pressControl(choice), 'Reward not taken');
        } else if (s.clock.held === 'none' && s.due.bossWarning === null && next < fights.length) {
          // Skip empty wave time, never a fight. The game's scheduler triggers each warning.
          s.clock.wave = Math.max(s.clock.wave, fights[next++].atS * g.core.data.stepHz - 1);
        }
        s.build.derived.damageMult = 100000;
        s.build.derived.areaMult = 24;
        g.advance(1);
      }
      require(screen() === 'victory' && s.fightsDone.length === fights.length, 'Not cleared ' + id);
      mark(id + ' ' + fights.length + ' fights ' + (s.stats.lordKilled?.card ?? ''));
      if (!s.stats.lordKilled) {
        await press('run.victory.next');
        await press('menu.loadout.ride_out');
        continue;
      }
      await press('run.victory.continue');
      require(screen() === 'mount_won', 'Mount missing');
      await press('menu.mount_won.continue');
      if (screen() === 'campaign_ending') {
        await press('menu.common.continue');
        await g.draw();
        require(screen() === 'credits' && id === 'LA8.10', 'Unexpected finale');
        mark('Credits');
        return;
      }
      await press('menu.map.enter');
      await press('menu.land.start');
      if (land.number === 1) await press('tile_mount_giant_boar');
      await press('menu.loadout.ride_out');
      if (land.number === 1) {
        require(state().meta.start.level === 'LA2.1', 'Wrong crossing');
        g.advance(120);
        for (const action of ['pause', 'run.pause.leave', 'run.pause.leave_save_btn']) await press(action);
        for (let i = 0; i < 100 && screen() !== 'main_menu'; i++) {
          await new Promise(resolve => setTimeout(resolve, 20));
          g.advance(1);
        }
        require(screen() === 'main_menu', 'Save and Leave failed');
        mark('LA2.1 saved; reload and repeat the console call');
        return;
      }
    }
  }
  throw new Error('Campaign ended without credits');
}
