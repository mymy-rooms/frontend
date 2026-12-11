import { useCallback, useEffect, useMemo, useState } from "react";
import DiaryCard from "./DiaryCard";
import DiaryDetail from "./DiaryDetail";
import DiaryForm from "./DiaryForm";
import Icon from "./Icon";
import {
  createDiary,
  deleteDiary,
  getDiaries,
  updateDiary,
} from "../api/diaryApi";
import "./diary.css";
import { withNumbers } from "./date";

export default function DiaryPage() {
  const [diaries, setDiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedDiary, setSelectedDiary] = useState(null);
  const [editingDiary, setEditingDiary] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const loadDiaries = useCallback(async () => {
    setLoadError("");
    try {
      setDiaries(await getDiaries());
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const numbered = useMemo(() => withNumbers(diaries), [diaries]);

  useEffect(() => {
    loadDiaries();
  }, [loadDiaries]);

  useEffect(() => {
    let ignore = false;
    getDiaries()
      .then((data) => {
        if (!ignore) setDiaries(data);
      })
      .catch((e) => {
        if (!ignore) setLoadError(e.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);
  const averageScore = useMemo(() => {
    const rated = diaries.filter((d) => d.score != null);
    if (!rated.length) return "0.0";
    const total = rated.reduce(
      (sum, diary) => sum + Number(diary.score || 0),
      0,
    );
    return (total / rated.length).toFixed(1);
  }, [diaries]);

  const openCreateForm = () => {
    setEditingDiary(null);
    setIsFormOpen(true);
  };

  const openEditForm = (diary) => {
    setSelectedDiary(null);
    setEditingDiary(diary);
    setIsFormOpen(true);
  };

  const handleSave = async (form) => {
    if (editingDiary) {
      const updated = await updateDiary(editingDiary.diaryId, form);
      setDiaries((curr) =>
        curr.map((diary) =>
          diary.diaryId === updated.diaryId ? updated : diary,
        ),
      );
    } else {
      const created = await createDiary(form);
      setDiaries((curr) => [created, ...curr]);
      if (loadError) {
        await loadDiaries();
        return (
          <button type="button" onClick={loadDiaries}>
            다시 불러오기
          </button>
        );
      }
    }
    setIsFormOpen(false);
    setEditingDiary(null);
  };

  const handleDelete = async (diaryId) => {
    await deleteDiary(diaryId);
    setDiaries((curr) => curr.filter((diary) => diary.diaryId !== diaryId));
    setSelectedDiary((cur) => (cur?.diaryId === diaryId ? null : cur));
  };

  return (
    <main className="diary-page">
      <div className="diary-container">
        <header className="app-header">
          <div>
            <h1>내 기록</h1>
            <p>잊고 싶지 않은 탈출의 순간을 모아보세요.</p>
          </div>
          <button
            type="button"
            className="diary-icon-button diary-header__more"
            aria-label="더보기"
          >
            <Icon name="more" />
          </button>
        </header>

        <section className="diary-summary" aria-label="기록 요약">
          <div>
            <small>총 기록</small>
            <strong>
              {diaries.length}
              <i>개</i>
            </strong>
          </div>
          <div>
            <small>평균 평점</small>
            <strong>
              <Icon name="star" className="diary-summary__star" />
              {averageScore}
            </strong>
          </div>
        </section>

        <div className="diary-list__heading">
          <h2>모든 기록</h2>
          <span>최근 기록순</span>
        </div>

        <section className="diary-list" aria-live="polite">
          {loading ? (
            <div className="diary-empty">
              <p>불러오는 중...</p>
            </div>
          ) : loadError ? (
            <div className="diary-empty">
              <strong>기록을 불러오지 못했어요</strong>
              <p>{loadError}</p>
            </div>
          ) : diaries.length ? (
            numbered.map((diary) => (
              <DiaryCard
                key={diary.diaryId}
                diary={diary}
                onClick={setSelectedDiary}
              />
            ))
          ) : (
            <div className="diary-empty">
              <span>
                <Icon name="archive" />
              </span>
              <strong>아직 기록이 없어요</strong>
              <p>첫 번째 방탈출의 기억을 남겨보세요.</p>
            </div>
          )}
        </section>
      </div>

      <button
        type="button"
        className="diary-fab"
        onClick={openCreateForm}
        disabled={loading}
        aria-label="새 기록 작성"
      >
        <Icon name="plus" />
      </button>

      {selectedDiary && (
        <DiaryDetail
          diary={selectedDiary}
          onClose={() => setSelectedDiary(null)}
          onEdit={openEditForm}
          onDelete={handleDelete}
        />
      )}

      {isFormOpen && (
        <DiaryForm
          diary={editingDiary}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleSave}
        />
      )}
    </main>
  );
}
