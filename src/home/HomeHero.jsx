import { Link } from 'react-router'
import Icon from '../diary/Icon'

export default function HomeHero() {
  return (
    <section className="hero-card">
      <div className="hero-card__top">
        <div>
          <small>이번 달 탈출</small>
          <strong>
            3<i>회</i>
          </strong>
        </div>
        <dl>
          <div>
            <dt>누적 기록</dt>
            <dd>18</dd>
          </div>
          <div>
            <dt>평균 평점</dt>
            <dd>★ 4.2</dd>
          </div>
        </dl>
      </div>
      <Link to="/diary">
        최근 기록 이어보기
        <Icon name="chevron" />
      </Link>
    </section>
  )
}
