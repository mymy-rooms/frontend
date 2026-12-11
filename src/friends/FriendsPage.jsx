import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Icon from "../diary/Icon";
import FriendRow from "../explore/FriendRow";
import {
  acceptRequest,
  deleteFriend,
  getFriends,
  getReceivedRequests,
  getSentRequests,
} from "../api/friendApi";
import { searchByNickname } from "../api/userApi";
import { sentFriendRequest } from "../api/friendApi";
import "./friends.css";

export default function FriendsPage() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(
    ["friends", "received", "sent", "add"].includes(searchParams.get("tab"))
      ? searchParams.get("tab")
      : "friends",
  );

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState({ keyword: "", results: [], error: "" });
  const seq = useRef(0);

  const load = useCallback(async () => {
    const my = ++seq.current;
    try {
      const [f, r, s] = await Promise.all([
        getFriends(),
        getReceivedRequests(),
        getSentRequests(),
      ]);
      if (my !== seq.current) return;
      setFriends(f);
      setReceived(r);
      setSent(s);
      setStatus("ready");
    } catch (e) {
      if (my !== seq.current) return;
      setError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab !== "add") return;
    const keyword = query.trim();
    if (!keyword) {
      setSearch({ keyword: "", results: [], error: "" });
      return;
    }
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const results = await searchByNickname(keyword);
        if (!ignore) setSearch({ keyword, results, error: "" });
      } catch (e) {
        if (!ignore) setSearch({ keyword, results: [], error: e.message });
      }
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, tab]);

  const relationOf = (userId) => {
    if (friends.some((f) => f.userId === userId)) return { type: "friend" };
    const s = sent.find((f) => f.userId === userId);
    if (s) return { type: "pending", friendId: s.friendId };
    const r = received.find((f) => f.userId === userId);
    if (r) return { type: "received", friendId: r.friendId };
    return { type: "none" };
  };

  const run = async (action) => {
    setError("");
    try {
      await action();
      setConfirmId(null);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const tabs = [
    { key: "friends", label: "친구", count: friends.length },
    { key: "received", label: "받은", count: received.length },
    { key: "sent", label: "보낸", count: sent.length },
    { key: "add", label: "찾기", count: 0 },
  ];

  return (
    <main className="app-page">
      <button
        type="button"
        className="page-back"
        onClick={() => navigate(-1)}
        aria-label="마이로 돌아가기"
      >
        <Icon name="back" />
      </button>

      <header className="app-header">
        <div>
          <small>Friends</small>
          <h1>친구 관리</h1>
          <p>친구를 확인하고 신청을 관리해요.</p>
        </div>
      </header>

      <div className="segmented-control">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={tab === t.key ? "active" : ""}
            onClick={() => {
              setTab(t.key);
              setConfirmId(null);
            }}
          >
            {t.label}
            {t.count > 0 && <em className="friends-badge">{t.count}</em>}
          </button>
        ))}
      </div>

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

      {status === "ready" && tab === "friends" && (
        <section className="page-section compact">
          <div className="simple-list">
            {friends.map((f) => (
              <div key={f.friendId} className="friends-item">
                <Link
                  to={`/friends/${f.friendId}`}
                  className="friends-item__link"
                >
                  <FriendRow friend={f}>
                    <Icon name="chevron" />
                  </FriendRow>
                </Link>
                {confirmId === f.friendId ? (
                  <div className="friends-confirm">
                    <span>{f.nickname}님을 친구에서 삭제할까요?</span>
                    <button type="button" onClick={() => setConfirmId(null)}>
                      취소
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => run(() => deleteFriend(f.friendId))}
                    >
                      삭제
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="friends-item__delete"
                    onClick={() => setConfirmId(f.friendId)}
                  >
                    삭제
                  </button>
                )}
              </div>
            ))}
          </div>
          {!friends.length && (
            <div className="empty-box">
              아직 친구가 없어요.{" "}
              <Link to="/explore?tab=friends">
                둘러보기에서 친구를 찾아보세요.
              </Link>
            </div>
          )}
        </section>
      )}

      {status === "ready" && tab === "add" && (
        <section className="page-section compact">
          <input
            className="friends-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="닉네임으로 검색"
            aria-label="닉네임 검색"
          />
          {(() => {
            const done = search.keyword === query.trim();
            const results = done ? search.results : [];
            return (
              <>
                <div className="simple-list">
                  {results.map((u) => {
                    const rel = relationOf(u.userId);
                    return (
                      <FriendRow key={u.userId} friend={u}>
                        {rel.type === "friend" ? (
                          <button type="button" disabled>
                            친구
                          </button>
                        ) : rel.type === "received" ? (
                          <button
                            type="button"
                            className="small-primary"
                            onClick={() =>
                              run(() => acceptRequest(rel.friendId))
                            }
                          >
                            수락
                          </button>
                        ) : rel.type === "pending" ? (
                          <button
                            type="button"
                            onClick={() =>
                              run(() => deleteFriend(rel.friendId))
                            }
                          >
                            신청 취소
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="small-primary"
                            onClick={() =>
                              run(() => sentFriendRequest(u.userId))
                            }
                          >
                            친구 추가
                          </button>
                        )}
                      </FriendRow>
                    );
                  })}
                </div>
                {done && search.error && (
                  <div className="empty-box" role="alert">
                    {search.error}
                  </div>
                )}
                {done && query.trim() && !search.error && !results.length && (
                  <div className="empty-box">검색 결과가 없어요.</div>
                )}
                {!query.trim() && (
                  <div className="empty-box">
                    닉네임을 입력해 친구를 찾아보세요.
                  </div>
                )}
              </>
            );
          })()}
        </section>
      )}

      {status === "ready" && tab === "received" && (
        <section className="page-section compact">
          <div className="simple-list">
            {received.map((r) => (
              <FriendRow key={r.friendId} friend={r}>
                <button
                  type="button"
                  className="small-primary"
                  onClick={() => run(() => acceptRequest(r.friendId))}
                >
                  수락
                </button>
                <button
                  type="button"
                  onClick={() => run(() => deleteFriend(r.friendId))}
                >
                  거절
                </button>
              </FriendRow>
            ))}
          </div>
          {!received.length && (
            <div className="empty-box">받은 신청이 없어요.</div>
          )}
        </section>
      )}

      {status === "ready" && tab === "sent" && (
        <section className="page-section compact">
          <div className="simple-list">
            {sent.map((s) => (
              <FriendRow key={s.friendId} friend={s}>
                <button
                  type="button"
                  onClick={() => run(() => deleteFriend(s.friendId))}
                >
                  신청 취소
                </button>
              </FriendRow>
            ))}
          </div>
          {!sent.length && <div className="empty-box">보낸 신청이 없어요.</div>}
        </section>
      )}
    </main>
  );
}
