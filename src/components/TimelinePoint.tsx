import React from 'react';

type Props = {
  idx: number;
  x: number;
  y: number;
  isActive: boolean;
  isHovered: boolean;
  rotation: number;
  onClick: () => void;
  onHover: () => void;
  onLeave: () => void;
};

const TimelinePoint: React.FC<Props> = ({ idx, x, y, isActive, isHovered, rotation, onClick, onHover, onLeave }) => (
  <button
    className={`dot ${isActive ? "active" : ""}`}
    style={{ left: `${x}px`, top: `${y}px` }}
    onMouseEnter={onHover}
    onMouseLeave={onLeave}
    onClick={onClick}
  >
    {(isActive || isHovered) && <span style={{ transform: `rotate(${-rotation}deg)` }}>{idx + 1}</span>}
  </button>
);

export default TimelinePoint;
