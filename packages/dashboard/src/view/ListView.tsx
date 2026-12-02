import type { Haunting } from '../types.js';
import { groupIntoRooms } from '../lib/rooms.js';

// REQ-DB-08: text-equivalent list view, fully keyboard operable. The haunted
// view is never the only view.
export function ListView(props: {
  hauntings: Haunting[];
  selectedId: string | null;
  onSelect: (h: Haunting) => void;
}) {
  const rooms = groupIntoRooms(props.hauntings);

  return (
    <section className="list" aria-label="Hauntings list">
      {rooms.map((room) => (
        <div key={room.spec}>
          <h2 className="room-name">{room.spec}</h2>
          <table className="hauntings-table">
            <caption>Hauntings in room {room.spec}</caption>
            <thead>
              <tr>
                <th scope="col">Property</th>
                <th scope="col">Status</th>
                <th scope="col">First bad commit</th>
                <th scope="col">Author</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {room.hauntings.map((h) => (
                <tr
                  key={h.id}
                  className={props.selectedId === h.id ? 'row--selected' : undefined}
                >
                  <td>
                    <button
                      type="button"
                      className="row-button mono"
                      onClick={() => props.onSelect(h)}
                      aria-current={props.selectedId === h.id ? 'true' : undefined}
                    >
                      {h.propertyId}
                    </button>
                  </td>
                  <td>
                    {h.status === 'banished' ? '💤 banished' : '👻 haunting'}
                  </td>
                  <td className="mono">{h.firstBadCommit.sha.slice(0, 7)}</td>
                  <td>{h.firstBadCommit.author}</td>
                  <td>{h.firstBadCommit.date.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
