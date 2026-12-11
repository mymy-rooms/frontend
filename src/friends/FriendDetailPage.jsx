import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import Icon from "../diary/Icon";
import { getFriendDetail } from "../api/friendApi";
import "./friends.css";

export default function FriendDetailPage() {
  const { friendId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    getFriendDetail(friendId)
      .then((d) => {
        if (ignore) return;
        setData(d);
        setStatus("ready");
      })
      .catch((e) => {
        if (ignore) return;
        setError(e.message);
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [friendId]);

  const active = data?.wishes?.filter((w) => !w.isDone) ?? [];
  const done = data?.wishes?.filter((w) => w.isDone) ?? [];

  return (
    <main className="app-page">
      <button
        type="button"
        className="page-back"
        onClick={() => navigate(-1)}
        aria-label="친구 관리로 돌아가기"
      >
        <Icon name="back" />
      </button>

      {status === "loading" && <div className="empty-box">불러오는 중...</div>}
      {status === "error" && (
        <div className="empty-box" role="alert">
          {error}
        </div>
      )}

      {status === "ready" && (
        <>
          <header className="friend-profile">
            <span className="friend-profile__avatar">
              {data.nickname.slice(0, 1)}
            </span>
            <div>
              <h1>{data.nickname}</h1>
              <p>위시 {data.wishPublic ? active.length : "-"}개</p>
            </div>
          </header>

          <section className="page-section compact">
            <div className="section-heading">
              <h2>{data.nickname}님의 위시</h2>
            </div>

            {!data.wishPublic ? (
              <div className="empty-box">위시를 비공개로 설정했어요.</div>
            ) : (
              <>
                <div className="simple-list">
                  {active.map((w) => (
                    <article key={w.roomId} className="simple-row">
                      <span className="simple-row__avatar">
                        {w.roomName.slice(0, 1)}
                      </span>
                      <div>
                        <strong>{w.roomName}</strong>
                        <small>{w.storeName}</small>
                      </div>
                    </article>
                  ))}
                </div>
                {!active.length && (
                  <div className="empty-box">담아둔 위시가 없어요.</div>
                )}
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
