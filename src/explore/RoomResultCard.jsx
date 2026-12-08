export default function RoomResultCard({ room }) {
  return (
    <article className="room-card explore-card">
      <span className="room-card__initial">{room.roomName.slice(0, 1)}</span>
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
