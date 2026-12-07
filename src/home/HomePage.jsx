import { useState } from 'react'
import { Link } from 'react-router'
import Icon from '../diary/Icon'
import HomeHero from './HomeHero'
import RoomCard from './RoomCard'
import WishRow from './WishRow'
import { rooms as initialRooms } from './data'
import './home.css'

export default function HomePage() {
  const [rooms, setRooms] = useState(initialRooms)

  const toggleWish = (roomId) => {
    setRooms((current) =>
      current.map((room) => (room.roomId === roomId ? { ...room, wished: !room.wished } : room)),
    )
  }

  const wishes = rooms.filter((room) => room.wished)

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

      <HomeHero />

      <section className="page-section">
        <div className="section-heading">
          <div>
            <small>FOR YOU</small>
            <h2>추천 테마</h2>
          </div>
          <Link to="/explore">전체 보기</Link>
        </div>
        <div className="room-grid">
          {rooms.slice(0, 2).map((room) => (
            <RoomCard key={room.roomId} room={room} onToggleWish={toggleWish} />
          ))}
        </div>
      </section>

      <section className="page-section">
        <div className="section-heading">
          <h2>나의 위시</h2>
          <span>{wishes.length}개</span>
        </div>
        <div className="simple-list">
          {wishes.map((room) => (
            <WishRow key={room.roomId} room={room} onRemove={toggleWish} />
          ))}
        </div>
      </section>
    </main>
  )
}
