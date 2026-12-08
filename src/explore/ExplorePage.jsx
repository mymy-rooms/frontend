import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "react-router";
import ExploreSearch from "./ExploreSearch";
import FriendRow from "./FriendRow";
import RoomResultCard from "./RoomResultCard";
import RoomForm from "./RoomForm";
import {
  acceptRequest,
  deleteFriend,
  getFriends,
  getReceivedRequests,
  getSentRequests,
  sentFriendRequest,
} from "../api/friendApi";
import { getRooms } from "../api/roomApi";
import "./explore.css";
import { searchByNickname } from "../api/userApi";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [error, setError] = useState("");
  const [rooms, setRooms] = useState([]);
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get("tab") === "friends" ? "friends" : "rooms",
  );
  const [search, setSearch] = useState({ keyword: "", results: [], error: "" });
  const loadSeq = useRef(0);
  const [isRoomFormOpen, setIsRoomFormOpen] = useState(false);

  const loadFriends = useCallback(async () => {
    const seq = ++loadSeq.current;
    try {
      const [f, r, s] = await Promise.all([
        getFriends(),
        getReceivedRequests(),
        getSentRequests(),
      ]);
      if (seq !== loadSeq.current) return;
      setFriends(f);
      setReceived(r);
      setSent(s);
    } catch (e) {
      if (seq === loadSeq.current) setError(e.message);
    }
  }, []);

  const loadRooms = useCallback(async () => {
    try {
      setRooms(await getRooms());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  useEffect(() => {
    if (tab !== "friends") return;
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
      } catch {
        if (!ignore) setSearch({ keyword, results: [], error: e.message });
      }
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, tab]);

  const roomResults = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return rooms;
    return rooms.filter((item) =>
      `${item.roomName} ${item.storeName} ${item.categories?.map((c) => c.name).join(" ") ?? ""}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [rooms, query]);

  const friendResults = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return friends;
    return friends.filter((f) => f.nickname.toLowerCase().includes(keyword));
  }, [friends, query]);

  const relationOf = (userId) => {
    if (friends.some((f) => f.userId === userId)) return { type: "friend" };
    const s = sent.find((f) => f.userId === userId);
    if (s) return { type: "pending", friendId: s.friendId };
    const r = received.find((f) => f.userId === userId);
    if (r) return { type: "received", friendId: r.friendId };
    return { type: "none" };
  };

  const changeTab = (nextTab) => {
    setTab(nextTab);
    setQuery("");
    setError("");
  };

  const run = async (action) => {
    setError("");
    try {
      await action();
      await loadFriends();
    } catch (e) {
      setError(e.message);
    }
  };

  const done = search.keyword === query.trim();
  const visible = done
    ? search.results.filter((u) => relationOf(u.userId).type !== "friend")
    : [];

  const handleAccept = (friendId) => run(() => acceptRequest(friendId));

  const handleRequest = (userId) => run(() => sentFriendRequest(userId));

  const handleCancel = (friendId) => run(() => deleteFriend(friendId));

  const handleReject = (friendId) => run(() => deleteFriend(friendId));

  return (
    <main className="app-page">
      <header className="app-header">
        <div>
          <small>Discover</small>
          <h1>둘러보기</h1>
          <p>가고 싶은 테마와 함께할 친구를 찾아보세요.</p>
        </div>
      </header>

      <ExploreSearch tab={tab} query={query} onChange={setQuery} />

      <div className="segmented-control">
        <button
          type="button"
          className={tab === "rooms" ? "active" : ""}
          onClick={() => changeTab("rooms")}
        >
          테마
        </button>
        <button
          type="button"
          className={tab === "friends" ? "active" : ""}
          onClick={() => changeTab("friends")}
        >
          친구
        </button>
      </div>
      {error && (
        <div className="empty-box" role="alert">
          {error}
        </div>
      )}

      {tab === "rooms" ? (
        <>
          <button
            type="button"
            className="room-add-button"
            onClick={() => setIsRoomFormOpen(true)}
          >
            + 테마 추가
          </button>
          <RoomResults rooms={roomResults} />
        </>
      ) : (
        <FriendResults
          friends={friendResults}
          received={received}
          search={search}
          query={query}
          relationOf={relationOf}
          onAccept={handleAccept}
          onReject={handleReject}
          onRequest={handleRequest}
          onCancel={handleCancel}
        />
      )}
      {isRoomFormOpen && (
        <RoomForm
          onClose={() => setIsRoomFormOpen(false)}
          onSaved={async () => {
            await loadRooms();
            setIsRoomFormOpen(false);
          }}
        />
      )}
    </main>
  );
}

function RoomResults({ rooms: roomResults }) {
  return (
    <section className="page-section compact">
      <div className="section-heading">
        <h2>활성 테마</h2>
        <span>{roomResults.length}개</span>
      </div>
      <div className="room-grid">
        {roomResults.map((room) => (
          <RoomResultCard key={room.roomId} room={room} />
        ))}
      </div>
      {!roomResults.length && (
        <div className="empty-box">검색 결과가 없어요.</div>
      )}
    </section>
  );
}

function FriendResults({
  friends,
  received,
  search,
  query,
  relationOf,
  onAccept,
  onReject,
  onRequest,
  onCancel,
}) {
  const done = search.keyword === query.trim();
  const visible = done
    ? search.results.filter((u) => relationOf(u.userId).type !== "friend")
    : [];

  return (
    <>
      {!!received.length && !query && (
        <section className="page-section compact">
          <div className="section-heading">
            <h2>받은 친구 신청</h2>
            <span>{received.length}명</span>
          </div>
          <div className="simple-list">
            {received.map((req) => (
              <FriendRow key={req.friendId} friend={req}>
                <button
                  type="button"
                  className="small-primary"
                  onClick={() => onAccept(req.friendId)}
                >
                  수락
                </button>
                <button type="button" onClick={() => onReject(req.friendId)}>
                  거절
                </button>
              </FriendRow>
            ))}
          </div>
        </section>
      )}

      {query && (
        <section className="page-section compact">
          <div className="section-heading">
            <h2>검색 결과</h2>
          </div>
          {visible.length ? (
            <div className="simple-list">
              {visible.map((user) => {
                const rel = relationOf(user.userId);
                return (
                  <FriendRow key={user.userId} friend={user}>
                    {rel.type === "received" ? (
                      <button
                        type="button"
                        className="small-primary"
                        onClick={() => onAccept(rel.friendId)}
                      >
                        수락
                      </button>
                    ) : rel.type === "pending" ? (
                      <button
                        type="button"
                        onClick={() => onCancel(rel.friendId)}
                      >
                        신청 취소
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="small-primary"
                        onClick={() => onRequest(user.userId)}
                      >
                        친구 추가
                      </button>
                    )}
                  </FriendRow>
                );
              })}
            </div>
          ) : done && search.error ? (
            <div className="empty-box" role="alert">
              {search.error}
            </div>
          ) : done ? (
            <div className="empty-box">검색 결과가 없어요.</div>
          ) : null}
        </section>
      )}

      <section className="page-section compact">
        <div className="section-heading">
          <h2>내 친구</h2>
          <span>{friends.length}명</span>
        </div>
        <div className="simple-list">
          {friends.map((friend) => (
            <FriendRow key={friend.friendId} friend={friend} />
          ))}
        </div>
        {!friends.length && (
          <div className="empty-box">
            {query
              ? "일치하는 친구가 없어요."
              : "아직 친구가 없어요. 닉네임으로 검색해보세요."}
          </div>
        )}
      </section>
    </>
  );
}
