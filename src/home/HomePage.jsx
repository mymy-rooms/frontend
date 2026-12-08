import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import Icon from "../diary/Icon";
import HomeHero from "./HomeHero";
import RoomCard from "./RoomCard";
import WishRow from "./WishRow";
import { getRooms } from "../api/roomApi";
import { createWish, deleteWish, getWishes } from "../api/wishApi";
import { getDiaries } from "../api/diaryApi";
import "./home.css";

export default function HomePage() {
  const [rooms, setRooms] = useState([]);
  const [wishes, setWishes] = useState([]);
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const wishSeq = useRef(0);

  const loadWishes = useCallback(async () => {
    const seq = ++wishSeq.current;
    const data = await getWishes();
    if (seq === wishSeq.current) setWishes(data);
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([getRooms(), getWishes(), getDiaries()])
      .then(([r, w, d]) => {
        if (ignore) return;
        setRooms(r);
        setWishes(w);
        setDiaries(d);
      })
      .catch((e) => !ignore && setError(e.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  const wishedIds = useMemo(
    () => new Set(wishes.map((w) => w.roomId)),
    [wishes],
  );

  const roomsWithWish = useMemo(
    () =>
      rooms.map((room) => ({ ...room, wished: wishedIds.has(room.roomId) })),
    [rooms, wishedIds],
  );

  const toggleWish = async (roomId) => {
    setError("");
    try {
      if (wishedIds.has(roomId)) await deleteWish(roomId);
      else await createWish(roomId);
    } catch (e) {
      setError(e.message);
      return;
    }
    try {
      await loadWishes();
    } catch (e) {
      setError(`위시 목록을 새로고침하지 못했어요. ${e.message}`);
    }
  };

  return (
    <main className="app-page">
      <header className="app-header">
        <div>
          <small>Room note</small>
          <h1>
            오늘은 어디로
            <br />
            탈출할까요?
          </h1>
          <p>새로운 테마와 나의 다음 기록을 만나보세요.</p>
        </div>
        <button className="round-button" type="button" aria-label="알림">
          <Icon name="bell" />
        </button>
      </header>
      {error && (
        <div className="empty-box" role="alert">
          {error}
        </div>
      )}

      <HomeHero diaries={diaries} />

      <section className="page-section">
        <div className="section-heading">
          <div>
            <small>FOR YOU</small>
            <h2>추천 테마</h2>
          </div>
          <Link to="/explore">전체 보기</Link>
        </div>
        {loading ? (
          <div className="empty-box">불러오는 중...</div>
        ) : (
          <div className="room-grid">
            {roomsWithWish.slice(0, 2).map((room) => (
              <RoomCard
                key={room.roomId}
                room={room}
                onToggleWish={toggleWish}
              />
            ))}
          </div>
        )}
      </section>

      <section className="page-section">
        <div className="section-heading">
          <h2>나의 위시</h2>
          <span>{wishes.length}개</span>
        </div>
        <div className="simple-list">
          {wishes.map((wish) => (
            <WishRow key={wish.wishId} room={wish} onRemove={toggleWish} />
          ))}
        </div>
      </section>
    </main>
  );
}
