import Icon from '../diary/Icon'

export default function WishRow({ room, onRemove }) {
  return (
    <article className="simple-row">
      <span className="simple-row__avatar">{room.roomName.slice(0, 1)}</span>
      <div>
        <strong>{room.roomName}</strong>
        <small>{room.storeName}</small>
      </div>
      <button type="button" onClick={() => onRemove(room.roomId)} aria-label="위시 삭제">
        <Icon name="heart" className="is-filled" />
      </button>
    </article>
  )
}
