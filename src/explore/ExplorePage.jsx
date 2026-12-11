import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import ExploreSearch from "./ExploreSearch";
import FriendRow from "./FriendRow";
import RoomResultCard from "./RoomResultCard";
import RoomForm from "./RoomForm";
import {
  getFriends,
  getReceivedRequests,
  getSentRequests,
} from "../api/friendApi";
import { getRooms } from "../api/roomApi";
import "./explore.css";
import Icon from "../diary/Icon";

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
  const loadSeq = useRef(0);
  const roomSeq = useRef(0);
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
    const seq = ++roomSeq.current;
    try {
      const data = await getRooms();
      if (seq === roomSeq.current) setRooms(data);
    } catch (e) {
      if (seq === roomSeq.current) setError(e.message);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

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

  const changeTab = (nextTab) => {
    setTab(nextTab);
    setQuery("");
    setError("");
  };

  return (
    <main className="app-page">
      <header className="app-header">
        <div>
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
          query={query}
          receivedCount={received.length}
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

function FriendResults({ friends, query, receivedCount }) {
  return (
    <section className="page-section compact">
      <div className="section-heading">
        <h2>내 친구</h2>
        <span>{friends.length}명</span>
      </div>

      {receivedCount > 0 && (
        <Link to="/friends" className="explore-request-banner">
          받은 친구 신청 {receivedCount}건 확인하기
        </Link>
      )}

      <div className="simple-list">
        {friends.map((friend) => (
          <Link
            key={friend.friendId}
            to={`/friends/${friend.friendId}`}
            className="friends-item__link"
          >
            <FriendRow friend={friend}>
              <Icon name="chevron" />
            </FriendRow>
          </Link>
        ))}
      </div>

      {!friends.length && (
        <div className="empty-box">
          {query ? (
            "일치하는 친구가 없어요."
          ) : (
            <>
              아직 친구가 없어요.{" "}
              <Link to="/friends?tab=add">친구 찾으러 가기</Link>
            </>
          )}
        </div>
      )}
    </section>
  );
}
