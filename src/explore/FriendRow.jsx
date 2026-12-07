export default function FriendRow({ friend, children }) {
  return (
    <article className="simple-row">
      <span className="simple-row__avatar">{friend.nickname.slice(0, 1)}</span>
      <div>
        <strong>{friend.nickname}</strong>
        <small>함께 아는 친구 {friend.mutual}명</small>
      </div>
      {children}
    </article>
  )
}
