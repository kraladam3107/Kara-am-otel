import React from 'react';
import { InventoryItem } from '../types/game';

interface ItemIllustrationProps {
  item: Pick<InventoryItem, 'id' | 'icon' | 'category'>;
  size?: 'sm' | 'lg';
}

export const ItemIllustration: React.FC<ItemIllustrationProps> = ({
  item,
  size = 'sm',
}) => {
  const cls = size === 'lg' ? 'w-24 h-24' : 'w-11 h-11';
  const pixelStyle: React.CSSProperties = { imageRendering: 'pixelated' };

  if (item.id === 'anahtar_17') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        style={pixelStyle}
        className={cls}
        aria-hidden="true"
      >
        <rect width="32" height="32" fill="#0d0b0a" />
        <rect x="4" y="9" width="8" height="8" fill="#a87b2d" />
        <rect x="6" y="11" width="4" height="4" fill="#0d0b0a" />
        <rect x="12" y="12" width="15" height="3" fill="#c29038" />
        <rect x="12" y="12" width="15" height="1" fill="#e0b660" />
        <rect x="21" y="15" width="2" height="4" fill="#a87b2d" />
        <rect x="25" y="15" width="2" height="5" fill="#a87b2d" />
        <rect x="6" y="21" width="12" height="7" fill="#5e1616" />
        <rect x="7" y="22" width="10" height="5" fill="#7d1f1f" />
        <text
          x="12"
          y="26.5"
          textAnchor="middle"
          fill="#d9c698"
          fontSize="5.5"
          fontFamily="monospace"
          fontWeight="bold"
        >
          17
        </text>
      </svg>
    );
  }

  if (item.id === 'kadir_kaseti' || item.id === 'onyedinci_kayit_kaseti' || item.icon === 'tape') {
    const isRed = item.id === 'onyedinci_kayit_kaseti';
    const isMiniDv = item.id === 'berk_kaset_kaydi';
    const labelColor = isRed ? '#7f1b1b' : isMiniDv ? '#2d4d5e' : '#8f7b56';
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        style={pixelStyle}
        className={cls}
        aria-hidden="true"
      >
        <rect width="32" height="32" fill="#0b0b0c" />
        <rect x="3" y="8" width="26" height="16" fill="#222021" />
        <rect x="4" y="9" width="24" height="14" fill="#171617" />
        <rect x="5" y="10" width="22" height="7" fill={labelColor} />
        <rect x="8" y="12" width="16" height="4" fill="#0c0c0d" />
        <rect x="10" y="13" width="2" height="2" fill="#bdb5a6" />
        <rect x="20" y="13" width="2" height="2" fill="#bdb5a6" />
        <rect x="13" y="13" width="6" height="2" fill="#3a2a20" />
        <rect x="7" y="20" width="18" height="3" fill="#101012" />
        <rect x="10" y="21" width="2" height="1" fill="#6b6862" />
        <rect x="20" y="21" width="2" height="1" fill="#6b6862" />
      </svg>
    );
  }

  if (item.id === 'eski_fotograf_2010') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        style={pixelStyle}
        className={cls}
        aria-hidden="true"
      >
        <rect width="32" height="32" fill="#0c0b0a" />
        <rect x="6" y="4" width="20" height="24" fill="#bfb6a0" />
        <rect x="7" y="5" width="18" height="22" fill="#cfc7b2" />
        <rect x="8" y="6" width="16" height="15" fill="#1c1f21" />
        <rect x="10" y="11" width="3" height="3" fill="#a88664" />
        <rect x="9" y="14" width="5" height="7" fill="#3e2c22" />
        <rect x="15" y="10" width="3" height="3" fill="#b89878" />
        <rect x="14" y="13" width="4" height="8" fill="#591f1f" />
        <rect x="19" y="12" width="3" height="3" fill="#9c7e5d" />
        <rect x="19" y="15" width="4" height="6" fill="#28343a" />
        <rect x="10" y="23" width="12" height="1" fill="#5e5648" />
      </svg>
    );
  }

  if (item.id === 'eski_personel_karti') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        style={pixelStyle}
        className={cls}
        aria-hidden="true"
      >
        <rect width="32" height="32" fill="#0b0c0d" />
        <rect x="4" y="7" width="24" height="18" fill="#c7bfa8" />
        <rect x="4" y="7" width="24" height="4" fill="#253b31" />
        <rect x="6" y="13" width="6" height="9" fill="#2b3338" />
        <rect x="8" y="15" width="2" height="2" fill="#b59272" />
        <rect x="7" y="18" width="4" height="4" fill="#591f1f" />
        <rect x="14" y="14" width="11" height="2" fill="#292622" />
        <rect x="14" y="18" width="9" height="1" fill="#5c554b" />
        <rect x="14" y="20" width="10" height="2" fill="#7a2121" />
      </svg>
    );
  }

  if (item.id === 'son_sayfa') {
    return (
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        style={pixelStyle}
        className={cls}
        aria-hidden="true"
      >
        <rect width="32" height="32" fill="#0d0a0a" />
        <rect x="7" y="4" width="18" height="24" fill="#cfc3a3" />
        <rect x="22" y="4" width="3" height="3" fill="#0d0a0a" />
        <rect x="22" y="4" width="1" height="1" fill="#9c8d6a" />
        <rect x="9" y="8" width="11" height="2" fill="#6b1d1d" />
        <rect x="9" y="12" width="13" height="1" fill="#3b3428" />
        <rect x="9" y="15" width="11" height="1" fill="#3b3428" />
        <rect x="9" y="18" width="12" height="1" fill="#3b3428" />
        <rect x="9" y="21" width="9" height="1" fill="#781c1c" />
        <rect x="19" y="21" width="4" height="4" fill="#821e1e" />
      </svg>
    );
  }

  switch (item.icon) {
    case 'flashlight':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0a0c0d" />
          <rect x="21" y="9" width="8" height="14" fill="#3d351e" />
          <rect x="5" y="13" width="12" height="6" fill="#474d52" />
          <rect x="6" y="14" width="10" height="2" fill="#687078" />
          <rect x="17" y="11" width="5" height="10" fill="#5e666e" />
          <rect x="21" y="12" width="2" height="8" fill="#d9bf71" />
          <rect x="9" y="12" width="3" height="2" fill="#8f2424" />
        </svg>
      );

    case 'key':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0c0b0a" />
          <rect x="5" y="9" width="8" height="8" fill="#a8843b" />
          <rect x="7" y="11" width="4" height="4" fill="#0c0b0a" />
          <rect x="13" y="12" width="13" height="3" fill="#c29b48" />
          <rect x="20" y="15" width="2" height="4" fill="#a8843b" />
          <rect x="24" y="15" width="2" height="5" fill="#a8843b" />
          <rect x="6" y="21" width="11" height="5" fill="#4f331c" />
          <rect x="7" y="22" width="9" height="3" fill="#6b4628" />
        </svg>
      );

    case 'broom':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0c0a09" />
          <rect x="22" y="4" width="3" height="3" fill="#78522e" />
          <rect x="20" y="7" width="3" height="3" fill="#78522e" />
          <rect x="18" y="10" width="3" height="3" fill="#78522e" />
          <rect x="16" y="13" width="3" height="3" fill="#78522e" />
          <rect x="14" y="16" width="3" height="3" fill="#78522e" />
          <rect x="10" y="18" width="6" height="2" fill="#5e211b" />
          <rect x="7" y="20" width="9" height="4" fill="#9c8049" />
          <rect x="5" y="24" width="9" height="4" fill="#786135" />
        </svg>
      );

    case 'mop':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0a0c0e" />
          <rect x="14" y="17" width="12" height="10" fill="#424e54" />
          <rect x="15" y="18" width="10" height="2" fill="#2c5973" />
          <rect x="9" y="5" width="2" height="14" fill="#7a5632" />
          <rect x="7" y="19" width="7" height="3" fill="#bdb8ad" />
        </svg>
      );

    case 'cloth':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0a0d0f" />
          <rect x="7" y="9" width="18" height="14" fill="#2f5e78" />
          <rect x="9" y="11" width="14" height="10" fill="#244a5e" />
          <rect x="10" y="10" width="2" height="12" fill="#4f88a8" />
        </svg>
      );

    case 'fuse':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0c0b0a" />
          <rect x="11" y="5" width="10" height="22" fill="#b8b09c" />
          <rect x="10" y="5" width="12" height="4" fill="#826c34" />
          <rect x="10" y="23" width="12" height="4" fill="#826c34" />
          <rect x="13" y="14" width="6" height="4" fill="#7a1d1d" />
        </svg>
      );

    case 'bulb':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0d0b09" />
          <rect x="11" y="6" width="10" height="12" fill="#bfa14a" />
          <rect x="13" y="8" width="6" height="8" fill="#dbbf67" />
          <rect x="13" y="18" width="6" height="7" fill="#6f7578" />
          <rect x="13" y="21" width="6" height="1" fill="#3a3d40" />
          <rect x="13" y="23" width="6" height="1" fill="#3a3d40" />
        </svg>
      );

    case 'fuel':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0d0909" />
          <rect x="8" y="8" width="16" height="19" fill="#751d17" />
          <rect x="11" y="5" width="7" height="3" fill="#52130f" />
          <rect x="20" y="5" width="4" height="3" fill="#9c7a2c" />
          <rect x="11" y="13" width="10" height="9" fill="#4f120e" />
          <rect x="13" y="15" width="6" height="5" fill="#751d17" />
        </svg>
      );

    case 'towel':
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0b0c0d" />
          <rect x="6" y="17" width="20" height="7" fill="#b8b3a8" />
          <rect x="8" y="11" width="16" height="6" fill="#cfc9bc" />
          <rect x="8" y="14" width="16" height="1" fill="#5e736c" />
        </svg>
      );

    case 'doc':
    default:
      return (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          style={pixelStyle}
          className={cls}
          aria-hidden="true"
        >
          <rect width="32" height="32" fill="#0d0b0a" />
          <rect x="7" y="5" width="18" height="22" fill="#bfb59c" />
          <rect x="10" y="9" width="12" height="2" fill="#362e25" />
          <rect x="10" y="13" width="11" height="1" fill="#544a3c" />
          <rect x="10" y="16" width="12" height="1" fill="#544a3c" />
          <rect x="10" y="19" width="9" height="1" fill="#544a3c" />
          <rect x="10" y="22" width="10" height="1" fill="#75251d" />
        </svg>
      );
  }
};
