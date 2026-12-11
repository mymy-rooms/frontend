const pad = (n) => String(n).padStart(2, "0");

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDate = (s) => (s ? s.slice(0, 10).replaceAll("-", ".") : "");

export const dateOf = (d) => d.playedAt ?? d.createdAt?.slice(0, 10) ?? "";

export const withNumbers = (diaries) => {
  const asc = [...diaries].sort(
    (a, b) => dateOf(a).localeCompare(dateOf(b)) || a.diaryId - b.diaryId,
  );
  const noById = new Map(asc.map((d, i) => [d.diaryId, i + 1]));
  return diaries.map((d) => ({ ...d, no: noById.get(d.diaryId) }));
};
