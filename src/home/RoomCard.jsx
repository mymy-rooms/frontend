import Icon from "../diary/Icon";

export default function RoomCard({ room, onToggleWish }) {
  return (
    <article className="room-card">
      <span className="room-card__initial">{room.roomName.slice(0, 1)}</span>
      <button
        type="button"
        onClick={() => onToggleWish(room.roomId)}
        aria-label="위시 변경"
      >
        <Icon name="heart" className={room.wished ? "is-filled" : ""} />
      </button>
      <small>{room.storeName}</small>
      <h3>{room.roomName}</h3>
      <div className="tags">
        {room.categories?.map((category) => (
          <span key={category.categoryId}>{category.name}</span>
        ))}
      </div>
    </article>
  );
}
