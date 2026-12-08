import { useEffect, useState } from "react";
import { createStore, getStores } from "../api/storeApi";
import { createRoom } from "../api/roomApi";
import { getCategories } from "../api/categoryApi";

const NEW = "new";

export default function RoomForm({ onClose, onSaved }) {
  const [stores, setStores] = useState([]);
  const [categories, setCategories] = useState([]);
  const [storeId, setStoreId] = useState("");
  const [newStore, setNewStore] = useState({ storeName: "", location: "" });
  const [createdStoreId, setCreatedStoreId] = useState(null);
  const [roomName, setRoomName] = useState("");
  const [categoryIds, setCategoryIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getStores(), getCategories()])
      .then(([s, c]) => {
        setStores(s);
        setCategories(c);
      })
      .catch((e) => setError(e.message));
  }, []);

  const isNewStore = storeId === NEW;
  const canSubmit =
    roomName.trim() &&
    (isNewStore ? newStore.storeName.trim() : storeId) &&
    !submitting;

  const toggleCategory = (id) =>
    setCategoryIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      let id = isNewStore ? createdStoreId : Number(storeId);
      if (isNewStore && !id) {
        const store = await createStore({
          storeName: newStore.storeName.trim(),
          location: newStore.location.trim(),
        });
        id = store.storeId;
        setCreatedStoreId(id);
      }
      await createRoom({
        storeId: id,
        roomName: roomName.trim(),
        categoryIds,
      });
      await onSaved();
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div
      className="room-form-modal"
      role="dialog"
      aria-modal="true"
      aria-label="테마 추가"
    >
      <button
        className="room-form-backdrop"
        type="button"
        aria-label="닫기"
        onClick={onClose}
      />
      <form className="room-form-sheet" onSubmit={handleSubmit}>
        <header>
          <h2>테마 추가</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>

        <label className="room-form-field">
          <span>매장</span>
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            disabled={!!createdStoreId}
          >
            <option value="">매장을 선택해 주세요</option>
            {stores.map((s) => (
              <option key={s.storeId} value={s.storeId}>
                {s.storeName}
                {s.location ? ` (${s.location})` : ""}
              </option>
            ))}
            <option value={NEW}>+ 새 매장 추가</option>
          </select>
        </label>

        {isNewStore && (
          <div className="room-form-new-store">
            <label className="room-form-field">
              <span>매장 이름</span>
              <input
                value={newStore.storeName}
                maxLength={50}
                disabled={!!createdStoreId}
                onChange={(e) =>
                  setNewStore((c) => ({ ...c, storeName: e.target.value }))
                }
                placeholder="예: 비밀의방 강남점"
              />
            </label>
            <label className="room-form-field">
              <span>위치</span>
              <input
                value={newStore.location}
                maxLength={100}
                disabled={!!createdStoreId}
                onChange={(e) =>
                  setNewStore((c) => ({ ...c, location: e.target.value }))
                }
                placeholder="예: 강남, 홍대"
              />
            </label>
            {createdStoreId && (
              <p className="room-form-hint">
                매장은 등록됐어요. 테마만 다시 저장해 주세요.
              </p>
            )}
          </div>
        )}

        <label className="room-form-field">
          <span>테마 이름</span>
          <input
            value={roomName}
            maxLength={80}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="테마 이름을 입력해 주세요"
          />
        </label>

        <div className="room-form-field">
          <span>카테고리</span>
          <div className="room-form-chips">
            {categories.map((c) => (
              <button
                key={c.categoryId}
                type="button"
                className={
                  categoryIds.includes(c.categoryId) ? "is-selected" : ""
                }
                onClick={() => toggleCategory(c.categoryId)}
              >
                {c.name}
              </button>
            ))}
            {!categories.length && (
              <p className="room-form-hint">카테고리가 없어요.</p>
            )}
          </div>
        </div>

        {error && (
          <div className="room-form-error" role="alert">
            {error}
          </div>
        )}

        <button
          className="room-form-submit"
          type="submit"
          disabled={!canSubmit}
        >
          {submitting ? "저장 중..." : "테마 추가"}
        </button>
      </form>
    </div>
  );
}
