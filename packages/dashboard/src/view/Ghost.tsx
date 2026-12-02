import type { Haunting } from '../types.js';

// REQ-DB-05: focusable, keyboard-activatable ghost (it is a <button>).
// REQ-DB-07: banished ghosts fade and carry a text label.
export function Ghost(props: {
  haunting: Haunting;
  opacity: number;
  selected: boolean;
  onSelect: (h: Haunting) => void;
}) {
  const { haunting, opacity, selected } = props;
  const banished = haunting.status === 'banished';
  const shapeStyle = banished ? undefined : { opacity };

  return (
    <button
      type="button"
      className={`ghost${banished ? ' ghost--banished' : ''}${selected ? ' ghost--selected' : ''}`}
      aria-label={`ghost: ${haunting.propertyId}, ${banished ? 'banished' : 'haunting'}, age shown by opacity`}
      aria-current={selected ? 'true' : undefined}
      onClick={() => props.onSelect(haunting)}
    >
      <span className="ghost-shape" aria-hidden="true">
        <span className="ghost-emoji" style={shapeStyle} aria-hidden="true">{banished ? '💤' : '👻'}</span>
      </span>
      <span className="ghost-name">{haunting.propertyId}</span>
      <span className="ghost-state">{banished ? 'banished' : 'haunting'}</span>
    </button>
  );
}
