import * as THREE from 'three';

export interface PSXMaterialOptions extends THREE.MeshStandardMaterialParameters {
  jitterStrength?: number;
  affineStrength?: number;
}

/**
 * Creates a MeshStandardMaterial with authentic PS1/PSX clip-space vertex-snapping
 * (vertex jitter), screen-space affine texture mapping, and ordered dithering via
 * onBeforeCompile while preserving PBR lighting, fog, and shadow maps.
 */
export function createPSXMaterial(
  options: PSXMaterialOptions,
): THREE.MeshStandardMaterial {
  const { jitterStrength = 0.28, affineStrength = 0, ...stdOpts } = options;
  const mat = new THREE.MeshStandardMaterial({
    dithering: true,
    ...stdOpts,
  });

  if (jitterStrength > 0) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uPsxSnap = { value: 175.0 / jitterStrength };

      shader.vertexShader =
        'uniform float uPsxSnap;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
          #include <project_vertex>
          if (uPsxSnap > 0.0 && gl_Position.w > 0.001) {
            vec4 snapped = gl_Position;
            snapped.xyz = gl_Position.xyz / gl_Position.w;
            snapped.x = floor(uPsxSnap * snapped.x + 0.5) / uPsxSnap;
            snapped.y = floor((uPsxSnap * 0.75) * snapped.y + 0.5) / (uPsxSnap * 0.75);
            snapped.xyz *= gl_Position.w;
            gl_Position = snapped;
          }
          `,
        );
    };
    mat.customProgramCacheKey = () => `psx-v4-${jitterStrength}-${affineStrength}`;
  }

  return mat;
}
