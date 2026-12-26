/* Air and sunlight shared by every material (26 Dec 2026): drifting mist that lies low, haze that takes the colour of the
 * sun, and shadows that soften with the distance to what casts them. Written into three r160's own shader chunks, so that
 * bodies, ground, water and both co-op views get it without another pass. Visual choices, not a measured atmosphere. */
import * as THREE from 'three';

/* Plain objects on purpose: three clones colours and vectors for each material, and shares anything else. */
const vec4 = (x = 0, y = 0, z = 0, w = 0) => ({ x, y, z, w });
export const AIR = Object.freeze({
  uAirSun: { value: vec4(0, 1, 0, 0) },   // direction, how much the haze lights up toward it
  uAirLight: { value: vec4(1, 1, 1, 0) }, // colour of that light, mist density at ground level
  uAirMist: { value: vec4(.16, 0, 0, 0) } // how fast the mist thins with height, drift x / z, patchiness
});

const DECLARE = 'uniform vec4 uAirSun; uniform vec4 uAirLight; uniform vec4 uAirMist;';
const FOG = /* glsl */`
#ifdef USE_FOG
	float fogDistance = length( vFogRay );
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	// Mist: density falls with height, integrated along the ray; slow patches drift through it.
	if ( uAirLight.w > 0.0 ) {
		float climb = vFogRay.y * uAirMist.x;
		float along = abs( climb ) < 0.01 ? 1.0 : ( 1.0 - exp( - clamp( climb, -20.0, 20.0 ) ) ) / climb;
		vec2 at = ( cameraPosition.xz + vFogRay.xz * 0.7 ) * 0.035 + uAirMist.yz;
		float patchy = 0.5 + 0.25 * ( sin( at.x + 1.7 * sin( at.y * 0.8 ) ) + sin( at.y * 1.3 + 1.4 * sin( at.x * 0.7 ) ) );
		float mist = uAirLight.w * exp( - uAirMist.x * clamp( cameraPosition.y, 0.0, 40.0 ) ) * along * fogDistance * mix( 1.0, patchy * 1.6, uAirMist.w );
		fogFactor = 1.0 - ( 1.0 - fogFactor ) * exp( - max( 0.0, mist ) );
	}
	float airToward = max( 0.0, dot( vFogRay / max( 0.001, fogDistance ), uAirSun.xyz ) );
	float airGlow = pow( airToward, 10.0 ) * 0.55 + airToward * airToward * 0.16;
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor + uAirLight.rgb * airGlow * uAirSun.w, fogFactor );
#endif
`;

/* Percentage-closer soft shadows on the sun. A shadow radius above 2 carries the width of the penumbra per unit of depth. */
const SOFT = /* glsl */`
	float airNoise( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	vec2 airDisc( float i, float count, float turn ) { float r = sqrt( ( i + 0.5 ) / count ), a = i * 2.39996323 + turn; return vec2( cos( a ), sin( a ) ) * r; }
	float softShadow( sampler2D shadowMap, vec2 mapSize, float spread, vec3 at ) {
		float turn = airNoise( gl_FragCoord.xy ) * 6.2831853, texel = 1.0 / mapSize.x, blockers = 0.0, depth = 0.0, search = texel * 9.0;
		for ( int i = 0; i < 8; i ++ ) { float d = unpackRGBAToDepth( texture2D( shadowMap, at.xy + airDisc( float( i ), 8.0, turn ) * search ) ); if ( d < at.z ) { blockers += 1.0; depth += d; } }
		if ( blockers < 0.5 ) return 1.0;
		float radius = clamp( ( at.z - depth / blockers ) * spread, texel * 1.3, texel * 9.0 ), lit = 0.0;
		for ( int i = 0; i < 16; i ++ ) lit += texture2DCompare( shadowMap, at.xy + airDisc( float( i ), 16.0, turn ) * radius, at.z );
		return lit / 16.0;
	}
`;
/** Shadow radius for a sun of `angle` radians seen through this shadow camera. */
export const sunShadowRadius = ({ left, right, near, far }, angle = .05) => 2 + (far - near) * angle / (right - left);

let installed = false;
/** Before the first material compiles. */
export function installAtmosphericShading() {
  if (installed) return; installed = true;
  const chunk = THREE.ShaderChunk, change = (name, from, to) => { if (!chunk[name].includes(from)) throw new Error(`three changed: ${name}`); chunk[name] = chunk[name].replace(from, to); };
  change('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFogRay;');
  change('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z; vFogRay = mvPosition.xyz * mat3( viewMatrix );');
  change('fog_pars_fragment', 'varying float vFogDepth;', `varying float vFogDepth; varying vec3 vFogRay; ${DECLARE}`);
  chunk.fog_fragment = FOG;
  change('shadowmap_pars_fragment', 'float getShadow( sampler2D', `${SOFT}\n	float getShadow( sampler2D`);
  change('shadowmap_pars_fragment', '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n			if ( shadowRadius > 2.0 ) return softShadow( shadowMap, shadowMapSize, shadowRadius - 2.0, shadowCoord.xyz );');
  Object.assign(THREE.UniformsLib.fog, AIR);
  for (const shader of Object.values(THREE.ShaderLib)) if (shader.uniforms.fogColor) Object.assign(shader.uniforms, AIR);
}

/** @param sun unit vector, @param light linear colour, @param glow 0..1, @param mist density at ground level, @param wind metres drifted */
export function updateAir({ sun, light, glow = 0, mist = 0, thin = .16, wind = null, patchy = .6 }) {
  Object.assign(AIR.uAirSun.value, { x: sun.x, y: sun.y, z: sun.z, w: glow });
  Object.assign(AIR.uAirLight.value, { x: light.r, y: light.g, z: light.b, w: mist });
  Object.assign(AIR.uAirMist.value, { x: thin, y: (wind?.x ?? 0) * .02, z: (wind?.z ?? 0) * .02, w: patchy });
}
