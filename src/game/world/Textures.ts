import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function hash2d(x: number, y: number, seed = 17): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export interface HotelTextureLibrary {
  wallpaperLobby: THREE.CanvasTexture;
  wallpaperCorridor: THREE.CanvasTexture;
  wallpaperNorth: THREE.CanvasTexture;
  wallpaperRoomWarm: THREE.CanvasTexture;
  wallpaperRoomCold: THREE.CanvasTexture;
  exteriorTimber: THREE.CanvasTexture;
  exteriorStone: THREE.CanvasTexture;
  roofShingle: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  woodDark: THREE.CanvasTexture;
  carpetLobby: THREE.CanvasTexture;
  carpetCorridor: THREE.CanvasTexture;
  carpetRoom: THREE.CanvasTexture;
  tileCheckered: THREE.CanvasTexture;
  tileKitchen: THREE.CanvasTexture;
  concreteBasement: THREE.CanvasTexture;
  brickSecret: THREE.CanvasTexture;
  asphaltWet: THREE.CanvasTexture;
  grassMud: THREE.CanvasTexture;
  rustMetal: THREE.CanvasTexture;
  ceilingTile: THREE.CanvasTexture;
  fabricBed: THREE.CanvasTexture;
  mudStain: THREE.CanvasTexture;
  signMain: THREE.CanvasTexture;
  signReception: THREE.CanvasTexture;
  signRoom17: THREE.CanvasTexture;
  paintingMountain: THREE.CanvasTexture;
  paintingHotel: THREE.CanvasTexture;
  menuBoard: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  curtainFabric: THREE.CanvasTexture;
  tvScreen: THREE.CanvasTexture;
  calendar2010: THREE.CanvasTexture;
  elevatorDoor: THREE.CanvasTexture;
  elevatorSign: THREE.CanvasTexture;
  paperNote: THREE.CanvasTexture;
  paperTorn2010: THREE.CanvasTexture;
  paperLastPage: THREE.CanvasTexture;
  paperArchiveDoc: THREE.CanvasTexture;
  paperStack: THREE.CanvasTexture;
  corkBoard: THREE.CanvasTexture;
  bookCover: THREE.CanvasTexture;
  dispose: () => void;
}

export function createHotelTextures(maxAniso: number): HotelTextureLibrary {
  const all: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Peeling lobby wallpaper with oak wainscoting & trim (128x128)
  const wallpaperLobby = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#3b3329';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#473d31' : '#322b23';
      ctx.fillRect(x, 0, 4, 86);
      if (x % 16 === 0) {
        ctx.fillStyle = '#524638';
        ctx.fillRect(x + 1, 0, 1, 86);
      }
    }
    ctx.fillStyle = '#241811';
    ctx.fillRect(0, 0, 128, 5);
    ctx.fillStyle = '#5c4129';
    ctx.fillRect(0, 5, 128, 2);
    ctx.fillStyle = '#231710';
    ctx.fillRect(0, 86, 128, 42);
    ctx.fillStyle = '#563c27';
    ctx.fillRect(0, 84, 128, 3);
    for (let px = 4; px < 128; px += 32) {
      ctx.fillStyle = '#2f1f16';
      ctx.fillRect(px, 91, 24, 30);
      ctx.strokeStyle = '#180f0a';
      ctx.strokeRect(px, 91, 24, 30);
    }
    for (let y = 8; y < 82; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        if (hash2d(x, y, 1) > 0.86) {
          ctx.fillStyle = 'rgba(18, 14, 10, 0.25)';
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    ctx.fillStyle = 'rgba(20, 17, 12, 0.36)';
    ctx.fillRect(16, 14, 24, 30);
    ctx.fillRect(78, 26, 18, 22);
    return reg(finalizeTexture(c, 2, 1, maxAniso));
  })();

  // 2. Corridor olive-ochre patterned wallpaper (128x128)
  const wallpaperCorridor = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#363b30';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 4; y < 88; y += 16) {
      for (let x = 4; x < 128; x += 16) {
        ctx.fillStyle = '#414739';
        ctx.fillRect(x + 2, y + 2, 4, 6);
        ctx.fillStyle = '#2c3027';
        ctx.fillRect(x + 8, y + 8, 3, 5);
      }
    }
    ctx.fillStyle = '#1f1712';
    ctx.fillRect(0, 88, 128, 40);
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(0, 86, 128, 3);
    ctx.fillStyle = '#24221d';
    ctx.fillRect(44, 22, 18, 26);
    ctx.fillStyle = '#4b453a';
    ctx.fillRect(42, 22, 2, 26);
    return reg(finalizeTexture(c, 2, 1, maxAniso));
  })();

  // 3. North Wing decaying damp wallpaper (128x128)
  const wallpaperNorth = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#232622';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 92; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const r = hash2d(x, y, 3);
        if (r > 0.72) {
          ctx.fillStyle = r > 0.88 ? '#151815' : '#2d3129';
          ctx.fillRect(x, y, 4, 6);
        }
      }
    }
    for (const sx of [18, 62, 102]) {
      ctx.fillStyle = 'rgba(10, 12, 10, 0.45)';
      ctx.fillRect(sx, 0, 6, 88);
    }
    ctx.fillStyle = '#151210';
    ctx.fillRect(0, 92, 128, 36);
    ctx.fillStyle = '#2f241c';
    ctx.fillRect(0, 90, 128, 2);
    return reg(finalizeTexture(c, 2, 1, maxAniso));
  })();

  // 4. Warm guest room wallpaper
  const wallpaperRoomWarm = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#45382e';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? '#4e4035' : '#3d3128';
      ctx.fillRect(x, 0, 6, 90);
    }
    for (let y = 10; y < 86; y += 20) {
      for (let x = 6; x < 128; x += 24) {
        ctx.fillStyle = '#5c4b3d';
        ctx.fillRect(x, y, 4, 4);
        ctx.fillRect(x - 2, y + 4, 8, 2);
      }
    }
    ctx.fillStyle = '#291a12';
    ctx.fillRect(0, 90, 128, 38);
    ctx.fillStyle = '#62452e';
    ctx.fillRect(0, 88, 128, 3);
    return reg(finalizeTexture(c, 2, 1, maxAniso));
  })();

  // 5. Cold teal-slate guest room wallpaper
  const wallpaperRoomCold = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#2d3738';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#344042' : '#262f30';
      ctx.fillRect(x, 0, 4, 90);
    }
    ctx.fillStyle = '#1b2022';
    ctx.fillRect(0, 90, 128, 38);
    ctx.fillStyle = '#3b4240';
    ctx.fillRect(0, 88, 128, 3);
    ctx.fillStyle = 'rgba(12, 16, 18, 0.35)';
    ctx.fillRect(36, 18, 22, 34);
    return reg(finalizeTexture(c, 2, 1, maxAniso));
  })();

  // 6. Exterior dark timber mountain lodge siding
  const exteriorTimber = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#2e2219';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? '#38291e' : '#291e16';
      ctx.fillRect(0, y, 128, 14);
      ctx.fillStyle = '#473527';
      ctx.fillRect(0, y + 1, 128, 2);
      ctx.fillStyle = '#17100b';
      ctx.fillRect(0, y + 14, 128, 2);
      for (let x = 0; x < 128; x += 8) {
        if (hash2d(x, y, 6) > 0.7) {
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.fillRect(x, y + 4, 6, 4);
        }
      }
    }
    return reg(finalizeTexture(c, 4, 2, maxAniso));
  })();

  // 7. Exterior stone plinth masonry
  const exteriorStone = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#262524';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      const shift = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 128; x += 32) {
        const shade = 52 + Math.floor(hash2d(x, y, 7) * 26);
        ctx.fillStyle = `rgb(${shade + 4},${shade + 2},${shade - 2})`;
        ctx.fillRect(x + shift + 2, y + 2, 28, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + shift + 2, y + 2, 28, 2);
      }
    }
    return reg(finalizeTexture(c, 4, 1, maxAniso));
  })();

  // 8. Dark slate roof shingles
  const roofShingle = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#1b1d20';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      const off = (y / 16) % 2 === 0 ? 0 : 8;
      for (let x = -8; x < 128; x += 16) {
        const v = 26 + Math.floor(hash2d(x, y, 8) * 14);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x + off + 1, y + 1, 14, 13);
      }
      ctx.fillStyle = '#111315';
      ctx.fillRect(0, y + 14, 128, 2);
    }
    return reg(finalizeTexture(c, 6, 6, maxAniso));
  })();

  // 9. Wood floor planks
  const woodFloor = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#483020';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      const baseR = 72 + ((y / 16) % 2) * 10;
      const baseG = 48 + ((y / 16) % 2) * 6;
      const baseB = 32 + ((y / 16) % 2) * 4;
      ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      ctx.fillRect(0, y, 128, 15);
      ctx.fillStyle = 'rgba(28, 16, 10, 0.22)';
      ctx.fillRect(0, y + 4, 128, 1);
      ctx.fillRect(0, y + 10, 128, 1);
      ctx.fillStyle = '#22140c';
      ctx.fillRect(0, y + 15, 128, 1);
      const splitX = ((y * 13) % 96) + 16;
      ctx.fillRect(splitX, y, 2, 15);
    }
    return reg(finalizeTexture(c, 4, 4, maxAniso));
  })();

  // 10. Dark walnut wood for furniture & doors
  const woodDark = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#2d1c13';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? '#372318' : '#24150e';
      ctx.fillRect(x, 0, 2, 128);
    }
    for (let y = 0; y < 128; y += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y, 128, 2);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 11. Lobby ornate woven carpet
  const carpetLobby = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#4e1f22';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#7d5f37';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 116, 116);
    ctx.strokeStyle = '#301012';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 100, 100);
    ctx.strokeStyle = '#7d5f37';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 80, 80);
    ctx.fillStyle = '#68342d';
    ctx.fillRect(46, 46, 36, 36);
    ctx.strokeStyle = '#8b6a3b';
    ctx.strokeRect(50, 50, 28, 28);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        if (hash2d(x, y, 11) > 0.7) {
          ctx.fillStyle = 'rgba(0,0,0,0.16)';
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 12. Corridor runner carpet
  const carpetCorridor = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#421d1d';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#735733';
    ctx.fillRect(6, 0, 4, 128);
    ctx.fillRect(118, 0, 4, 128);
    ctx.fillStyle = '#2d1212';
    ctx.fillRect(14, 0, 4, 128);
    ctx.fillRect(110, 0, 4, 128);
    for (let y = 0; y < 128; y += 16) {
      ctx.fillStyle = '#572826';
      ctx.fillRect(48, y + 2, 32, 10);
      ctx.fillStyle = '#735733';
      ctx.fillRect(58, y + 5, 12, 4);
    }
    return reg(finalizeTexture(c, 1, 6, maxAniso));
  })();

  // 13. Bedroom woven rug
  const carpetRoom = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#333b39';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#685943';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 112, 112);
    for (let y = 16; y < 112; y += 16) {
      for (let x = 16; x < 112; x += 16) {
        ctx.fillStyle = (x + y) % 32 === 0 ? '#404a47' : '#2b3230';
        ctx.fillRect(x, y, 12, 12);
      }
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 14. Checkered lobby/reception stone tile (aged PSX tone, never blows out white)
  const tileCheckered = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const dark = (x + y) % 2 === 0;
        ctx.fillStyle = dark ? '#20201e' : '#4a4740';
        ctx.fillRect(x * 32, y * 32, 32, 32);
        ctx.fillStyle = dark ? '#292926' : '#565249';
        ctx.fillRect(x * 32 + 4, y * 32 + 5, 10, 6);
        ctx.fillStyle = '#151513';
        ctx.fillRect(x * 32, y * 32, 32, 2);
        ctx.fillRect(x * 32, y * 32, 2, 32);
      }
    }
    return reg(finalizeTexture(c, 4, 4, maxAniso));
  })();

  // 15. Kitchen & Laundry ceramic tile
  const tileKitchen = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#6f746d';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#383c36';
    for (let i = 0; i <= 128; i += 32) {
      ctx.fillRect(i, 0, 2, 128);
      ctx.fillRect(0, i, 128, 2);
    }
    ctx.fillStyle = 'rgba(30, 24, 18, 0.28)';
    ctx.fillRect(36, 44, 24, 18);
    ctx.fillRect(88, 16, 16, 14);
    return reg(finalizeTexture(c, 3, 3, maxAniso));
  })();

  // 16. Concrete basement
  const concreteBasement = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#373937';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const shade = 44 + Math.floor(hash2d(x, y, 16) * 24);
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
    ctx.fillStyle = '#252725';
    ctx.fillRect(0, 62, 128, 2);
    ctx.fillStyle = '#1e201e';
    ctx.fillRect(0, 106, 128, 22);
    return reg(finalizeTexture(c, 3, 2, maxAniso));
  })();

  // 17. Brick secret passage
  const brickSecret = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#221917';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 128; x += 32) {
        ctx.fillStyle = ((x + y) % 48 === 0) ? '#3e2621' : '#4d3029';
        ctx.fillRect(x + offset + 2, y + 2, 28, 12);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + offset + 2, y + 12, 28, 2);
      }
    }
    return reg(finalizeTexture(c, 2, 2, maxAniso));
  })();

  // 18. Wet Asphalt
  const asphaltWet = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#191b1f';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const v = 20 + Math.floor(hash2d(x, y, 18) * 20);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.fillStyle = '#252b36';
    ctx.fillRect(24, 30, 38, 24);
    ctx.fillRect(78, 76, 26, 20);
    return reg(finalizeTexture(c, 10, 10, maxAniso));
  })();

  // 19. Grass & Mud backyard
  const grassMud = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#1b2418';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const r = hash2d(x, y, 19);
        ctx.fillStyle = r > 0.65 ? '#263420' : r < 0.25 ? '#161a12' : '#1e271a';
        ctx.fillRect(x, y, 4, 3);
      }
    }
    return reg(finalizeTexture(c, 12, 12, maxAniso));
  })();

  // 20. Rust Metal
  const rustMetal = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#35383a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#4e2d1d';
    ctx.fillRect(10, 18, 42, 34);
    ctx.fillRect(72, 70, 38, 42);
    ctx.fillStyle = '#242729';
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 124, 128, 4);
    ctx.fillStyle = '#595e61';
    for (let rx = 8; rx < 128; rx += 24) {
      ctx.fillRect(rx, 8, 4, 4);
      ctx.fillRect(rx, 116, 4, 4);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 21. Acoustic Ceiling Tile
  const ceilingTile = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#54534d';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#3a3934';
    ctx.fillRect(0, 0, 128, 3);
    ctx.fillRect(0, 0, 3, 128);
    ctx.fillRect(63, 0, 2, 128);
    ctx.fillRect(0, 63, 128, 2);
    return reg(finalizeTexture(c, 4, 4, maxAniso));
  })();

  // 22. Bed Fabric
  const fabricBed = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#4a5248';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#5c665a';
    for (let y = 0; y < 128; y += 8) {
      ctx.fillRect(0, y, 128, 2);
    }
    ctx.fillStyle = '#3d443b';
    for (let x = 0; x < 128; x += 16) {
      ctx.fillRect(x, 0, 1, 128);
    }
    return reg(finalizeTexture(c, 2, 2, maxAniso));
  })();

  // 23. Mud / Grime Spill Decal
  const mudStain = (() => {
    const [c, ctx] = makeCanvas(64, 64);
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = 'rgba(34, 24, 16, 0.88)';
    ctx.beginPath();
    ctx.arc(32, 32, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(20, 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(44, 40, 12, 0, Math.PI * 2);
    ctx.fill();
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 24. Main Hotel Sign
  const signMain = (() => {
    const [c, ctx] = makeCanvas(256, 64);
    ctx.fillStyle = '#151210';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#7a5228';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = '#e07a38';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KARAÇAM OTELİ', 128, 33);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 25. Reception Sign
  const signReception = (() => {
    const [c, ctx] = makeCanvas(128, 32);
    ctx.fillStyle = '#1c1510';
    ctx.fillRect(0, 0, 128, 32);
    ctx.strokeStyle = '#8b6a3b';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 124, 28);
    ctx.fillStyle = '#d9b578';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESEPSİYON', 64, 17);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 26. Room 17 Warning Sign
  const signRoom17 = (() => {
    const [c, ctx] = makeCanvas(128, 48);
    ctx.fillStyle = '#1a1111';
    ctx.fillRect(0, 0, 128, 48);
    ctx.strokeStyle = '#662020';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 44);
    ctx.fillStyle = '#b83232';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BÖLÜM 17', 64, 25);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 27. Framed Mountain Landscape Painting
  const paintingMountain = (() => {
    const [c, ctx] = makeCanvas(128, 96);
    ctx.fillStyle = '#16202c';
    ctx.fillRect(0, 0, 128, 96);
    ctx.fillStyle = '#2d3b46';
    ctx.fillRect(0, 32, 128, 22);
    ctx.fillStyle = '#d8d5c2';
    ctx.fillRect(92, 14, 10, 10);
    ctx.fillStyle = '#1e2824';
    ctx.beginPath();
    ctx.moveTo(0, 74);
    ctx.lineTo(36, 36);
    ctx.lineTo(74, 64);
    ctx.lineTo(104, 30);
    ctx.lineTo(128, 66);
    ctx.lineTo(128, 96);
    ctx.lineTo(0, 96);
    ctx.fill();
    ctx.fillStyle = '#0e1611';
    ctx.fillRect(0, 72, 128, 24);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 28. Vintage Karaçam Hotel Painting
  const paintingHotel = (() => {
    const [c, ctx] = makeCanvas(128, 96);
    ctx.fillStyle = '#32291f';
    ctx.fillRect(0, 0, 128, 96);
    ctx.fillStyle = '#4c3f30';
    ctx.fillRect(0, 0, 128, 48);
    ctx.fillStyle = '#211912';
    ctx.fillRect(28, 36, 72, 42);
    ctx.beginPath();
    ctx.moveTo(22, 36);
    ctx.lineTo(64, 18);
    ctx.lineTo(106, 36);
    ctx.fill();
    ctx.fillStyle = '#b38b4d';
    for (const wx of [38, 52, 68, 82]) {
      ctx.fillRect(wx, 44, 6, 8);
      ctx.fillRect(wx, 58, 6, 8);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 29. Restaurant Menu Board ("GECE MENÜSÜ")
  const menuBoard = (() => {
    const [c, ctx] = makeCanvas(128, 96);
    ctx.fillStyle = '#181a17';
    ctx.fillRect(0, 0, 128, 96);
    ctx.strokeStyle = '#5c4028';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 122, 90);
    ctx.fillStyle = '#d4b375';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GECE MENÜSÜ', 64, 20);
    ctx.fillStyle = '#c2beb2';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('• Mercimek Çorbası', 12, 40);
    ctx.fillText('• Kulüp Sandviç', 12, 54);
    ctx.fillText('• Peynirli Tost', 12, 68);
    ctx.fillText('• Demli Çay / Kahve', 12, 82);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 30. Wall Clock Face
  const clockFace = (() => {
    const [c, ctx] = makeCanvas(64, 64);
    ctx.fillStyle = '#cfc7b0';
    ctx.beginPath();
    ctx.arc(32, 32, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#261b12';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#1f1b16';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillRect(31 + Math.sin(a) * 23, 31 - Math.cos(a) * 23, 3, 3);
    }
    ctx.strokeStyle = '#181512';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(44, 22);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(50, 38);
    ctx.stroke();
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 31. Curtain Drape Fabric
  const curtainFabric = (() => {
    const [c, ctx] = makeCanvas(64, 64);
    ctx.fillStyle = '#471e20';
    ctx.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 64; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#5c282b' : '#311315';
      ctx.fillRect(x, 0, 4, 64);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 32. Old CRT TV Static Screen
  const tvScreen = (() => {
    const [c, ctx] = makeCanvas(64, 48);
    for (let y = 0; y < 48; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const v = 35 + Math.floor(hash2d(x, y, 32) * 75);
        ctx.fillStyle = `rgb(${v},${v + 8},${v + 12})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.fillStyle = 'rgba(180,220,210,0.18)';
    ctx.fillRect(0, 14, 64, 4);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 33. Frozen November 2010 Wall Calendar
  const calendar2010 = (() => {
    const [c, ctx] = makeCanvas(96, 128);
    ctx.fillStyle = '#d9d0b8';
    ctx.fillRect(0, 0, 96, 128);
    ctx.fillStyle = '#6f2222';
    ctx.fillRect(0, 0, 96, 36);
    ctx.fillStyle = '#efe9d8';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KASIM 2010', 48, 22);
    ctx.fillStyle = '#221f1c';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('14', 48, 84);
    ctx.strokeStyle = '#8b2424';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 50, 52, 46);
    ctx.fillStyle = '#4a4339';
    ctx.font = '10px monospace';
    ctx.fillText('PAZAR', 48, 114);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 34. Ribbed brushed-steel Service Elevator Door texture
  const elevatorDoor = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#3c4042';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#484d50' : '#313537';
      ctx.fillRect(x, 0, 4, 128);
    }
    ctx.fillStyle = '#25282a';
    ctx.fillRect(0, 0, 128, 5);
    ctx.fillRect(0, 122, 128, 6);
    ctx.fillStyle = 'rgba(72, 38, 22, 0.36)';
    ctx.fillRect(10, 86, 36, 32);
    ctx.fillRect(88, 18, 24, 28);
    for (let y = 12; y < 120; y += 20) {
      ctx.fillStyle = '#62686b';
      ctx.fillRect(6, y, 3, 3);
      ctx.fillRect(119, y, 3, 3);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 35. Service Elevator Header Plaque
  const elevatorSign = (() => {
    const [c, ctx] = makeCanvas(160, 40);
    ctx.fillStyle = '#161718';
    ctx.fillRect(0, 0, 160, 40);
    ctx.strokeStyle = '#6f5c39';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 156, 36);
    ctx.fillStyle = '#d4b475';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SERVİS ASANSÖRÜ', 80, 14);
    ctx.fillStyle = '#b83232';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('ARIZALI', 80, 29);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 36. Aged handwritten paper note (Nihat's counter note)
  const paperNote = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#d3c59e';
    ctx.fillRect(0, 0, 64, 80);
    // Aged edges & coffee ring smear
    ctx.fillStyle = 'rgba(72, 48, 22, 0.22)';
    ctx.fillRect(0, 0, 64, 3);
    ctx.fillRect(0, 76, 64, 4);
    ctx.fillRect(42, 54, 14, 12);
    ctx.fillStyle = '#9b9176';
    for (let y = 14; y < 74; y += 8) {
      ctx.fillRect(6, y, 52, 1);
    }
    ctx.fillStyle = '#242731';
    for (let y = 11; y < 64; y += 8) {
      const len = 22 + ((y * 13) % 26);
      ctx.fillRect(8, y, len, 2);
    }
    ctx.fillStyle = 'rgba(110, 26, 22, 0.52)';
    ctx.fillRect(8, 6, 32, 3);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 36b. Damp stained torn 2010 ledger page (Dumpster)
  const paperTorn2010 = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#a99a78';
    ctx.fillRect(0, 0, 64, 80);
    // Damp dark blotches
    ctx.fillStyle = 'rgba(28, 26, 18, 0.42)';
    ctx.fillRect(4, 52, 26, 24);
    ctx.fillRect(38, 6, 22, 20);
    // Crimson ledger margin rule
    ctx.fillStyle = '#732222';
    ctx.fillRect(10, 4, 2, 72);
    ctx.fillStyle = '#474236';
    for (let y = 14; y < 72; y += 8) {
      ctx.fillRect(4, y, 54, 1);
    }
    // Rushed dark & crimson note strokes
    ctx.fillStyle = '#241d17';
    ctx.fillRect(16, 18, 34, 2);
    ctx.fillRect(16, 26, 28, 2);
    ctx.fillStyle = '#6f1818';
    ctx.fillRect(16, 44, 38, 2);
    ctx.fillRect(16, 52, 30, 2);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 36c. Missing Room 17 Last Ledger Page (1987-2010)
  const paperLastPage = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#cab98c';
    ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = 'rgba(54, 34, 16, 0.25)';
    ctx.fillRect(0, 38, 64, 3); // Center fold crease
    ctx.fillStyle = '#7d2020';
    ctx.fillRect(11, 4, 2, 72);
    ctx.fillRect(14, 4, 1, 72);
    ctx.fillStyle = '#695f4a';
    for (let y = 12; y < 74; y += 7) {
      ctx.fillRect(6, y, 52, 1);
    }
    ctx.fillStyle = '#231c15';
    for (let y = 15; y < 52; y += 7) {
      ctx.fillRect(18, y, 36 - ((y * 5) % 12), 2);
    }
    // Red 2010 seal & Aysel's bottom line
    ctx.strokeStyle = '#7c1a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 6, 22, 10);
    ctx.fillStyle = '#731717';
    ctx.fillRect(18, 64, 34, 2);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 36d. Official Archive Report / Typewritten Dossier
  const paperArchiveDoc = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#c4ba9d';
    ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = '#241e18';
    ctx.fillRect(8, 10, 30, 3);
    for (let y = 20; y < 66; y += 7) {
      ctx.fillRect(8, y, 44 - ((y * 7) % 16), 2);
    }
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 56, 22, 12);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 36e. Aged office document stack
  const paperStack = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#cfc5a9';
    ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = '#7d735c';
    ctx.strokeRect(6, 6, 52, 68);
    ctx.fillStyle = '#2c251d';
    ctx.fillRect(12, 14, 28, 3);
    for (let y = 24; y < 66; y += 7) {
      ctx.fillRect(12, y, 38 - ((y * 11) % 14), 2);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 37. Personel Corkboard with pinned memos
  const corkBoard = (() => {
    const [c, ctx] = makeCanvas(128, 96);
    ctx.fillStyle = '#6e4e32';
    ctx.fillRect(0, 0, 128, 96);
    for (let y = 0; y < 96; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        if (hash2d(x, y, 37) > 0.6) {
          ctx.fillStyle = 'rgba(40, 25, 14, 0.25)';
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }
    const notes: [number, number, number, number, string][] = [
      [14, 14, 34, 38, '#dfd8c0'],
      [58, 12, 32, 28, '#d4c37a'],
      [94, 22, 22, 34, '#cfc9b8'],
      [28, 56, 40, 28, '#dfd8c0'],
    ];
    for (const [nx, ny, nw, nh, col] of notes) {
      ctx.fillStyle = col;
      ctx.fillRect(nx, ny, nw, nh);
      ctx.fillStyle = '#2a2622';
      ctx.fillRect(nx + 4, ny + 8, nw - 8, 2);
      ctx.fillRect(nx + 4, ny + 14, nw - 12, 2);
      ctx.fillStyle = '#992222';
      ctx.fillRect(nx + Math.floor(nw / 2) - 2, ny + 2, 4, 4);
    }
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  // 38. Leather Hotel Ledger / Logbook cover
  const bookCover = (() => {
    const [c, ctx] = makeCanvas(64, 80);
    ctx.fillStyle = '#331d19';
    ctx.fillRect(0, 0, 64, 80);
    ctx.fillStyle = '#21110f';
    ctx.fillRect(0, 0, 10, 80);
    ctx.strokeStyle = '#9a7a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 6, 44, 68);
    ctx.fillStyle = '#9a7a3c';
    ctx.fillRect(22, 20, 28, 8);
    return reg(finalizeTexture(c, 1, 1, maxAniso));
  })();

  return {
    wallpaperLobby,
    wallpaperCorridor,
    wallpaperNorth,
    wallpaperRoomWarm,
    wallpaperRoomCold,
    exteriorTimber,
    exteriorStone,
    roofShingle,
    woodFloor,
    woodDark,
    carpetLobby,
    carpetCorridor,
    carpetRoom,
    tileCheckered,
    tileKitchen,
    concreteBasement,
    brickSecret,
    asphaltWet,
    grassMud,
    rustMetal,
    ceilingTile,
    fabricBed,
    mudStain,
    signMain,
    signReception,
    signRoom17,
    paintingMountain,
    paintingHotel,
    menuBoard,
    clockFace,
    curtainFabric,
    tvScreen,
    calendar2010,
    elevatorDoor,
    elevatorSign,
    paperNote,
    paperTorn2010,
    paperLastPage,
    paperArchiveDoc,
    paperStack,
    corkBoard,
    bookCover,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
