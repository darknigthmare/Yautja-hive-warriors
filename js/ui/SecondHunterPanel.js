import { combatReadabilityState } from './TacticalPresentation.js';

/** Split screen: the second hunter reads their own health, energy and front on their own half. */
export function updateSecondHunterPanel(player, { front = null, doc = globalThis.document } = {}) {
  const panel = doc?.getElementById('hud-second-hunter');
  if (!panel) return;
  panel.classList.toggle('hidden', !player);
  if (!player) return;
  const text = (id, value) => { const node = doc.getElementById(id); if (node && node.textContent !== value) node.textContent = value; };
  const bar = (id, ratio) => { const node = doc.getElementById(id); if (node) node.style.width = `${Math.round(Math.max(0, Math.min(1, ratio || 0)) * 100)}%`; };
  const state = combatReadabilityState(player.getCombatState?.(), player.getWeaponState?.());
  const maxEnergy = player.maxPlasmaEnergy ?? 100;
  text('hud-p2-name', `J2 · ${player.data?.name ?? 'CHASSEUR'}`);
  text('hud-p2-health-text', player.hp > 0 ? `${Math.ceil(player.hp)} / ${player.maxHp} PV` : 'À TERRE');
  bar('hud-p2-health', player.hp / player.maxHp); bar('hud-p2-energy', (player.plasmaEnergy ?? 0) / maxEnergy);
  text('hud-p2-state', `${state.costs} · ${state.status}`);
  doc.getElementById('hud-p2-state')?.classList.toggle('is-impaired', state.impaired);
  doc.getElementById('hud-p2-health')?.parentElement?.classList.toggle('is-in-acid', !!state.inAcid);
  if (front !== null) text('hud-p2-front', front);
}
