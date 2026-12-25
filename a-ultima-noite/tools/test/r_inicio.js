export default async ({ p, foto, ev }) => {
  await foto('titulo'); await ev(() => { const g = window.jogo; g.newGame(); window.sim(5); }); await foto('acorda'); await ev(() => window.sim(5)); await foto('q07');
  console.log(await ev(() => { const g = jogo, p = g.player; g.mon.put(p.x, p.z - 2.2, Math.PI, 'script'); g.mon.lookP = 1; p.yaw = 0; p.pitch = .1; p.hasLight = p.light = true; g.sky = 1; sim(1); return JSON.stringify({ x: p.x, z: p.z, q: p.room.id, ch: g.ch, obj: g.story.obj, fps: g.r.T?.w }); })); await foto('monstro');
  await ev(() => { const g = jogo, p = g.player; p.place(12, -1.4, -Math.PI / 2); g.mon.put(16.5, -1.4, Math.PI / 2, 'script'); g.mon.walkTo([[13.5, -1.4]], 1.2); sim(1); }); await foto('monstro_anda'); await ev(() => { sim(.6); }); await foto('monstro_anda2');
  await ev(() => { const g = jogo, p = g.player; g.mon.pose = 'mata'; g.mon.reach = 1; g.mon.jawG = 1; g.mon.path = null; p.place(g.mon.x - 1.0, g.mon.z, -Math.PI / 2, .25); sim(.7); }); await foto('monstro_perto');
};
