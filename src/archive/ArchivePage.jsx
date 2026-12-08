import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import Icon from "../diary/Icon";
import { getDiaries } from "../api/diaryApi";
import DiaryCard from "../diary/DiaryCard";
import DiaryDetail from "../diary/DiaryDetail";
import { dateOf } from "../diary/date";
import "../diary/diary.css";
import "./archive.css";

const monthLabel = (key) => {
  if (!key) return "날짜 없음";
  const [y, m] = key.split("-");
  return `${y}년 ${Number(m)}월`;
};

export default function ArchivePage() {
  const [diaries, setDiaries] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [view, setView] = useState("date");
  const [order, setOrder] = useState("desc");
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      setDiaries(await getDiaries());
      setStatus("ready");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const groups = useMemo(() => {
    const dir = order === "desc" ? -1 : 1;

    if (view === "date") {
      const sorted = [...diaries].sort(
        (a, b) => dir * dateOf(a).localeCompare(dateOf(b)),
      );
      const map = new Map();
      for (const d of sorted) {
        const key = dateOf(d).slice(0, 7);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(d);
      }
      return [...map].map(([key, items]) => ({
        key,
        label: monthLabel(key),
        items,
      }));
    }

    const sorted = [...diaries].sort((a, b) => {
      if (a.score == null && b.score == null) return 0;
      if (a.score == null) return 1;
      if (b.score == null) return -1;
      return dir * (a.score - b.score) || dateOf(b).localeCompare(dateOf(a));
    });
    return [{ key: "all", label: "전체", items: sorted }];
  }, [diaries, view, order]);

  const orderLabels =
    view === "date"
      ? { desc: "최신순", asc: "오래된순" }
      : { desc: "높은 점수순", asc: "낮은 점수순" };

  return (
    <main className="diary-page">
      <div className="diary-container">
        <button
          type="button"
          className="back-button"
          aria-label="돌아가기"
          onClick={() => navigate("/my")}
        >
          <Icon name="back" />
        </button>
        <header className="diary-header">
          <div>
            <p>Archive</p>
            <h1>내 기록 보관함</h1>
            <span>총 {diaries.length}개의 기록을 모아봤어요.</span>
          </div>
        </header>

        <div className="archive-controls">
          <div className="archive-tabs" role="tablist">
            <button
              type="button"
              className={view === "date" ? "active" : ""}
              onClick={() => setView("date")}
            >
              날짜별
            </button>
            <button
              type="button"
              className={view === "score" ? "active" : ""}
              onClick={() => setView("score")}
            >
              점수별
            </button>
          </div>
          <button
            type="button"
            className="archive-order"
            onClick={() => setOrder((o) => (o === "desc" ? "asc" : "desc"))}
          >
            {orderLabels[order]}
          </button>
        </div>

        {status === "loading" && (
          <div className="diary-empty">
            <p>불러오는 중...</p>
          </div>
        )}
        {status === "error" && (
          <div className="diary-empty">
            <strong>기록을 불러오지 못했어요</strong>
            <p>{error}</p>
            <button type="button" onClick={load}>
              다시 불러오기
            </button>
          </div>
        )}
        {status === "ready" && !diaries.length && (
          <div className="diary-empty">
            <strong>아직 기록이 없어요</strong>
            <p>방탈출 기록을 남기면 여기에 모여요.</p>
          </div>
        )}

        {status === "ready" &&
          groups.map((group) => (
            <section key={group.key} className="archive-group">
              {view === "date" && (
                <div className="diary-list__heading">
                  <h2>{group.label}</h2>
                  <span>{group.items.length}개</span>
                </div>
              )}
              <div className="diary-list">
                {group.items.map((diary) => (
                  <DiaryCard
                    key={diary.diaryId}
                    diary={diary}
                    onClick={setSelected}
                  />
                ))}
              </div>
            </section>
          ))}
      </div>

      {selected && (
        <DiaryDetail diary={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
