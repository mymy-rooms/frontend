export default function FriendRow({ friend, children }) {
  return (
    <article className="simple-row">
      <span className="simple-row__avatar">{friend.nickname.slice(0, 1)}</span>
      <div>
        <strong>{friend.nickname}</strong>
      </div>
      {children}
    </article>
  );
}
