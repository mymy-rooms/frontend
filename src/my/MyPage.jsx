import { useState, useEffect, useCallback } from "react";
import Icon from "../diary/Icon";
import MyMenu from "./MyMenu";
import ProfileCard from "./ProfileCard";
import StatsCard from "./StatsCard";
import { favoriteCategories } from "./data";
import "./my.css";
import { getDiaries } from "../api/diaryApi";
import { getFriends } from "../api/friendApi";
import { getWishes } from "../api/wishApi";
import { getMe } from "../api/userApi";

export default function MyPage() {
  const [me, setMe] = useState(null);
  const [counts, setCounts] = useState({
    diaries: 0,
    friends: 0,
    wishes: 0,
    avg: "-",
  });
  const statItems = [
    { label: "총 기록", value: counts.diaries },
    { label: "위시", value: counts.wishes },
    { label: "평균 평점", value: counts.avg },
  ];

  const menuItems = [
    {
      icon: "archive",
      label: "내 기록 보관함",
      value: counts.diaries,
      to: "/archive",
    },
    {
      icon: "users",
      label: "친구 관리",
      value: counts.friends,
      to: "/explore?tab=friends",
    },
    { icon: "heart", label: "위시리스트", value: counts.wishes, to: "/wish" },
    { icon: "settings", label: "앱 설정", value: "", to: "/my" },
  ];
  const [status, setStatus] = useState("loading");
  const load = useCallback(() => {
    setStatus("loading");
    return Promise.all([getMe(), getDiaries(), getFriends(), getWishes()])
      .then(([m, d, f, w]) => {
        setMe(m);
        const rated = d.filter((x) => x.score != null);
        setCounts({
          diaries: d.length,
          friends: f.length,
          wishes: w.length,
          avg: rated.length
            ? (
                rated.reduce((s, x) => s + Number(x.score), 0) / rated.length
              ).toFixed(1)
            : "-",
        });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="app-page">
      <header className="app-header">
        <div>
          <small>My room</small>
          <h1>마이</h1>
          <p>나의 탈출 여정과 취향을 한눈에 확인하세요.</p>
        </div>
        <button className="round-button" type="button" aria-label="설정">
          <Icon name="settings" />
        </button>
      </header>

      <ProfileCard profile={{ nickname: me?.nickname ?? "" }} />
      {status === "error" && (
        <div className="empty-box" role="alert">
          정보를 불러오지 못했어요.
        </div>
      )}
      {status === "ready" && <StatsCard stats={statItems} />}
      <section className="page-section">
        <div className="section-heading">
          <small>나의 공간</small>
        </div>
        <MyMenu items={menuItems} />
      </section>

      <section className="favorite-card">
        <small>나의 최애 카테고리</small>
        <div className="tags">
          {favoriteCategories.map((category) => (
            <span key={category}>{category}</span>
          ))}
        </div>
      </section>
      <p className="app-version">ROOM:NOTE · version 1.0.0</p>
    </main>
  );
}
