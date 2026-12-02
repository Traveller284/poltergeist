import { useEffect, useState } from 'react';
import type { Haunting } from '../types.js';
import { groupIntoRooms, ghostOpacity, type Room } from '../lib/rooms.js';
import { Ghost } from './Ghost.js';

// REQ-DB-05: each spec is a room; candle brightness = share of properties
// passing (banished). Ghosts are keyboard-operable buttons.
export function HauntedView(props: {
  hauntings: Haunting[];
  selectedId: string | null;
  onSelect: (h: Haunting) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const rooms = groupIntoRooms(props.hauntings);

  return (
    <section className="house" aria-label="Haunted house">
      {rooms.map((room) => (
        <RoomView
          key={room.spec}
          room={room}
          now={now}
          selectedId={props.selectedId}
          onSelect={props.onSelect}
        />
      ))}
      {rooms.length === 0 && <p className="empty">No rooms — nothing is haunted.</p>}
    </section>
  );
}

function RoomView(props: {
  room: Room;
  now: number;
  selectedId: string | null;
  onSelect: (h: Haunting) => void;
}) {
  const { room, now } = props;
  // Candle: brightness 0.25 (everything failing) → 1 (all banished/passing).
  const glow = 0.25 + 0.75 * room.passShare;
  return (
    <section className="room" aria-label={`Room ${room.spec}`}>
      <h2 className="room-name">{room.spec}</h2>
      <p className="room-status">
        <span
          className="candle"
          aria-hidden="true"
          style={{ opacity: glow }}
          data-lit={room.passShare >= 0.999 ? 'full' : 'dim'}
        >
          🕯
        </span>
        <span>
          {room.hauntings.filter((h) => h.status === 'banished').length}/
          {room.hauntings.length} properties passing in this room
        </span>
      </p>
      <ul className="ghosts">
        {room.hauntings.map((h) => (
          <li key={h.id}>
            <Ghost
              haunting={h}
              opacity={ghostOpacity(h.detectedAt, now)}
              selected={props.selectedId === h.id}
              onSelect={props.onSelect}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
