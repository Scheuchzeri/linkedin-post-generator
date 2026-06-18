import { useState, useRef } from 'react';

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  scaleLabels: [string, string, string, string, string];
  disabled?: boolean;
}

export default function ScaleRegulator({ label, value, onChange, scaleLabels, disabled }: Props) {
  const [hoveredTick, setHoveredTick] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // Convert a clientX position into a 1–5 value
  const clientXToValue = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return value;
    const { left, width } = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - left) / width));
    return Math.round(ratio * 4) + 1; // maps 0–1 to 1–5
  };

  const handleTrackClick = (e: React.MouseEvent) => {
    if (disabled) return;
    onChange(clientXToValue(e.clientX));
  };

  const handleBallMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    e.preventDefault();
    setDragging(true);

    const onMouseMove = (mv: MouseEvent) => {
      onChange(clientXToValue(mv.clientX));
    };
    const onMouseUp = () => {
      setDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Ball position as a percentage along the track (0% = 1, 100% = 5)
  const ballPercent = ((value - 1) / 4) * 100;

  return (
    <div className={`regulator${disabled ? ' regulator--disabled' : ''}`}>
      <span className="regulator-label">{label}</span>

      <div className="regulator-track-wrap">
        {/* Clickable track */}
        <div
          ref={trackRef}
          className="regulator-track"
          onClick={handleTrackClick}
        >
          {/* Filled portion left of the ball */}
          <div className="regulator-fill" style={{ width: `${ballPercent}%` }} />

          {/* Draggable ball */}
          <div
            className={`regulator-ball${dragging ? ' dragging' : ''}`}
            style={{ left: `${ballPercent}%` }}
            onMouseDown={handleBallMouseDown}
          />
        </div>

        {/* Tick marks + labels */}
        <div className="regulator-ticks">
          {scaleLabels.map((tickLabel, i) => {
            const level = i + 1;
            const isActive = level === value;
            return (
              <div
                key={level}
                className={`regulator-tick${isActive ? ' active' : ''}`}
                onMouseEnter={() => setHoveredTick(level)}
                onMouseLeave={() => setHoveredTick(null)}
                onClick={() => { if (!disabled) onChange(level); }}
              >
                <span className="regulator-tick-num">{level}</span>
                <span className={`regulator-tooltip${hoveredTick === level ? ' visible' : ''}`}>
                  {tickLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
