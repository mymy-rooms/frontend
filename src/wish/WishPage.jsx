import { useRef, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Icon from "../diary/Icon";
import { createDiary } from "../api/diaryApi";
import { getWishes, markDone } from "../api/wishApi";
import DiaryForm from "../diary/DiaryForm";
import { formatDate } from "../diary/date";
import { getMe, updateSettings } from "../api/userApi";
import "../diary/diary.css";
import "./wish.css";

export default function WishPage() {
  const [wishes, setWishes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("todo");
  const [confirming, setConfirming] = useState(null);
  const [writing, setWriting] = useState(null);
  const [wishPublic, setWishPublic] = useState(true);
  const [pendingDone, setPendingDone] = useState(null);
  const [settingsReady, setSettingsReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const serverValue = useRef(true);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      setWishes(await getWishes());
      setStatus("ready");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getMe()
      .then((m) => {
        const v = m.wishPublic ?? true;
        serverValue.current = v;
        setWishPublic(v);
      })
      .catch(() => {})
      .finally(() => setSettingsReady(true));
  }, []);

  const todo = wishes.filter((w) => !w.isDone);
  const done = wishes.filter((w) => w.isDone);
  const list = tab === "todo" ? todo : done;

  const finishWish = async (wishId) => {
    try {
      await markDone(wishId);
      setPendingDone(null);
      setError("");
      await load();
    } catch (e) {
      setPendingDone(wishId);
      setError(`기록은 저장됐지만 위시를 완료 처리하지 못했어요. ${e.message}`);
    }
  };

  const handleSave = async (form) => {
    const wish = writing;
    await createDiary(form);
    setWriting(null);
    await finishWish(wish.wishId);
  };

  const togglePublic = async () => {
    if (!settingsReady || saving) return;
    const next = !wishPublic;
    setWishPublic(next);
    setSaving(true);
    try {
      await updateSettings({ wishPublic: next });
      serverValue.current = next;
    } catch (e) {
      setWishPublic(serverValue.current);
      setSettingsError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="app-page">
      <button
        type="button"
        className="back-button"
        onClick={() => navigate(-1)}
      >
        <Icon name="back" />
      </button>
      <header className="app-header">
        <div>
          <h1>위시리스트</h1>
          <p>가고 싶은 테마를 다녀오면 바로 기록해 보세요.</p>
        </div>
      </header>
      <label className="wish-public">
        <span>
          <strong>친구에게 위시 공개</strong>
          <small>
            {wishPublic ? "친구가 내 위시를 볼 수 있어요" : "나만 볼 수 있어요"}
          </small>
        </span>
        <input
          type="checkbox"
          checked={wishPublic}
          disabled={!settingsReady || saving}
          onChange={togglePublic}
        />
      </label>

      <div className="segmented-control">
        <button
          type="button"
          className={tab === "todo" ? "active" : ""}
          onClick={() => setTab("todo")}
        >
          가고 싶어요 {todo.length}
        </button>
        <button
          type="button"
          className={tab === "done" ? "active" : ""}
          onClick={() => setTab("done")}
        >
          다녀왔어요 {done.length}
        </button>
      </div>
      {pendingDone && (
        <button type="button" onClick={() => finishWish(pendingDone)}>
          완료 처리 다시 시도
        </button>
      )}

      {error && (
        <div className="empty-box" role="alert">
          {error}
        </div>
      )}
      {status === "loading" && <div className="empty-box">불러오는 중...</div>}
      {status === "error" && (
        <div className="empty-box">
          <button type="button" onClick={load}>
            다시 불러오기
          </button>
        </div>
      )}

      {status === "ready" && (
        <section className="page-section compact">
          <div className="wish-list">
            {list.map((wish) => (
              <button
                key={wish.wishId}
                type="button"
                className="wish-card"
                disabled={tab === "done"}
                onClick={() => setConfirming(wish)}
              >
                <span className="wish-card__initial">
                  {wish.roomName.slice(0, 1)}
                </span>
                <span className="wish-card__text">
                  <strong>{wish.roomName}</strong>
                  <small>
                    {wish.storeName}
                    {tab === "done" &&
                      wish.doneAt &&
                      ` · ${formatDate(wish.doneAt)} 완료`}
                  </small>
                </span>
              </button>
            ))}
          </div>
          {!list.length && (
            <div className="empty-box">
              {tab === "todo"
                ? "담아둔 위시가 없어요. 둘러보기에서 하트를 눌러보세요."
                : "아직 다녀온 위시가 없어요."}
            </div>
          )}
        </section>
      )}

      <div className="diary-page is-overlay">
        {confirming && (
          <div
            className="diary-modal"
            role="dialog"
            aria-modal="true"
            aria-label="방탈출 확인"
          >
            <button
              className="diary-modal__backdrop"
              type="button"
              aria-label="닫기"
              onClick={() => setConfirming(null)}
            />
            <section className="diary-sheet wish-confirm">
              <p>{confirming.storeName}</p>
              <h2>{confirming.roomName}</h2>
              <strong>이 테마를 다녀오셨나요?</strong>
              <span>"다녀왔어요"를 누르면 바로 기록을 남길 수 있어요.</span>
              <div>
                <button type="button" onClick={() => setConfirming(null)}>
                  아직이요
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWriting(confirming);
                    setConfirming(null);
                  }}
                >
                  다녀왔어요
                </button>
              </div>
            </section>
          </div>
        )}

        {writing && (
          <DiaryForm
            prefill={{
              roomName: writing.roomName,
              storeName: writing.storeName,
              score: 2.5,
              scary: 2.5,
            }}
            onClose={() => setWriting(null)}
            onSubmit={handleSave}
          />
        )}
      </div>
    </main>
  );
}
