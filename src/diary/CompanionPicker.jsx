import { useId, useState } from "react";
import { getFriends } from "../api/friendApi";

export default function CompanionPicker({ value, onChange }) {
  const [text, setText] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const inputId = useId();

  const addCustom = () => {
    const name = text.trim();
    if (!name) return;
    if (value.some((c) => !c.friendUserId && c.name === name)) {
      setText("");
      return;
    }
    onChange([...value, { friendUserId: null, name }]);
    setText("");
  };

  const addFriend = (friend) => {
    if (value.some((c) => c.friendUserId === friend.userId)) return;
    onChange([
      ...value,
      { friendUserId: friend.userId, name: friend.nickname },
    ]);
  };

  const remove = (index) => onChange(value.filter((_, i) => i !== index));

  const toggleFriends = async () => {
    const next = !showFriends;
    setShowFriends(next);
    if (!next || friends.length) return;
    setLoading(true);
    setLoadError("");
    try {
      setFriends(await getFriends());
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (event.nativeEvent.isComposing) return;
    addCustom();
  };

  return (
    <div className="diary-field companion-picker">
      <label htmlFor={inputId}>함께한 사람</label>

      {value.length > 0 && (
        <ul className="companion-chips">
          {value.map((c, i) => (
            <li
              key={`${c.friendUserId ?? "custom"}-${c.name}-${i}`}
              className={`companion-chip ${c.friendUserId ? "is-friend" : ""}`}
            >
              {c.name}
              <button
                type="button"
                aria-label={`${c.name} 삭제`}
                onClick={() => remove(i)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="companion-input">
        <input
          id={inputId}
          value={text}
          maxLength={50}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="이름을 입력하고 Enter"
        />
        <button type="button" onClick={addCustom} disabled={!text.trim()}>
          추가
        </button>
      </div>

      <button
        type="button"
        className="companion-toggle"
        onClick={toggleFriends}
      >
        {showFriends ? "친구 목록 닫기" : "친구에서 선택"}
      </button>

      {showFriends && (
        <div className="companion-friends">
          {loading && <p>불러오는 중...</p>}
          {loadError && <p role="alert">{loadError}</p>}
          {!loading && !loadError && !friends.length && (
            <p>아직 친구가 없어요.</p>
          )}
          {friends.map((f) => {
            const selected = value.some((c) => c.friendUserId === f.userId);
            return (
              <button
                key={f.friendId}
                type="button"
                disabled={selected}
                onClick={() => addFriend(f)}
              >
                {f.nickname}
                {selected && " ✓"}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
