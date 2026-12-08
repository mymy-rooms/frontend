import { Link } from "react-router";
import { dateOf } from "../diary/date";
import Icon from "../diary/Icon";

export default function HomeHero({ diaries = [] }) {
  const now = new Date();
  const thisMonth = diaries.filter((d) => {
    if (!dateOf(d)) return false;
    const date = new Date(dateOf(d));
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  }).length;

  const rated = diaries.filter((d) => d.score != null);
  const average = rated.length
    ? (
        rated.reduce((sum, d) => sum + Number(d.score), 0) / rated.length
      ).toFixed(1)
    : "-";
  return (
    <section className="hero-card">
      <div className="hero-card__top">
        <div>
          <small>이번 달 탈출</small>
          <strong>
            {thisMonth}
            <i>회</i>
          </strong>
        </div>
        <dl>
          <div>
            <dt>누적 기록</dt>
            <dd>{diaries.length}</dd>
          </div>
          <div>
            <dt>평균 평점</dt>
            <dd>★ {average}</dd>
          </div>
        </dl>
      </div>
      <Link to="/diary">
        최근 기록 이어보기
        <Icon name="chevron" />
      </Link>
    </section>
  );
}
