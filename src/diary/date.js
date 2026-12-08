const pad = (n) => String(n).padStart(2, "0");

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDate = (s) => (s ? s.slice(0, 10).replaceAll("-", ".") : "");

export const dateOf = (d) => d.playedAt ?? d.createdAt?.slice(0, 10) ?? "";
