/* Original Musou formation proposal, not canonical Extinction positioning.
 * Offsets are advisory; callers must resolve terrain, collision and orders. */
const layouts = Object.freeze({
 'Y-CHASSE': Object.freeze([[0,-3],[0,3],[-3,0],[3,0]].map(Object.freeze)),
 'Y-APPUI': Object.freeze([[-3,0],[0,3],[0,-3],[3,0]].map(Object.freeze))
});
export function extinctionFormationOffset(role, heading=0) {
 if (!role || !Object.hasOwn(layouts,role.preset) || !Number.isInteger(role.slot) || role.slot<0 || role.slot>3 || !Number.isFinite(heading)) return null;
 const [x,z]=layouts[role.preset][role.slot];
 const c=Math.cos(heading),s=Math.sin(heading);
 return Object.freeze({x:x*c+z*s,z:z*c-x*s});
}
