import Icon from '../diary/Icon'
import MyMenu from './MyMenu'
import ProfileCard from './ProfileCard'
import StatsCard from './StatsCard'
import { favoriteCategories, menuItems, profile, stats } from './data'
import './my.css'

export default function MyPage() {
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

      <ProfileCard profile={profile} />
      <StatsCard stats={stats} />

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
  )
}
