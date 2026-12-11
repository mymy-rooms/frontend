import { useId, useMemo, useState } from "react";
import { getFriends } from "../api/friendApi";

export default function CompanionPicker({ value, onChange }) {
  const [text, setText] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [friendKeyword, setFriendKeyword] = useState("");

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

  const filteredFriends = useMemo(() => {
    const k = friendKeyword.trim().toLowerCase();
    if (!k) return friends;
    return friends.filter((f) => f.nickname.toLowerCase().includes(k));
  }, [friends, friendKeyword]);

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
        className={`companion-toggle ${showFriends ? "is-open" : ""}`}
        onClick={toggleFriends}
        aria-expanded={showFriends}
      >
        <span>{showFriends ? "친구 목록 닫기" : "친구에서 선택"}</span>
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {showFriends && (
        <div className="companion-friends">
          {loading && <p className="companion-friends__msg">불러오는 중...</p>}
          {loadError && (
            <p className="companion-friends__msg" role="alert">
              {loadError}
            </p>
          )}
          {!loading && !loadError && !friends.length && (
            <p className="companion-friends__msg">아직 친구가 없어요.</p>
          )}

          {friends.length > 0 && (
            <>
              <input
                className="companion-friends__search"
                value={friendKeyword}
                onChange={(e) => setFriendKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                placeholder="친구 닉네임 검색"
                aria-label="친구 검색"
              />
              <ul className="companion-friends__list">
                {filteredFriends.map((f) => {
                  const selected = value.some(
                    (c) => c.friendUserId === f.userId,
                  );
                  return (
                    <li key={f.friendId}>
                      <button
                        type="button"
                        className={selected ? "is-selected" : ""}
                        onClick={() => addFriend(f)}
                        disabled={selected}
                      >
                        <span className="companion-friends__avatar">
                          {f.nickname.slice(0, 1)}
                        </span>
                        <span className="companion-friends__name">
                          {f.nickname}
                        </span>
                        <span className="companion-friends__state">
                          {selected ? "추가됨" : "추가"}
                        </span>
                      </button>
                    </li>
                  );
                })}
                {!filteredFriends.length && (
                  <li className="companion-friends__msg">
                    일치하는 친구가 없어요.
                  </li>
                )}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
