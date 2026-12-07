import { useMemo, useState } from 'react'
import ExploreSearch from './ExploreSearch'
import FriendRow from './FriendRow'
import RoomResultCard from './RoomResultCard'
import { friends as initialFriends, receivedRequests, rooms } from './data'
import './explore.css'

export default function ExplorePage() {
  const [tab, setTab] = useState('rooms')
  const [query, setQuery] = useState('')
  const [friends, setFriends] = useState(initialFriends)
  const [requests, setRequests] = useState(receivedRequests)

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    const source = tab === 'rooms' ? rooms : friends
    if (!keyword) return source
    return source.filter((item) =>
      tab === 'rooms'
        ? `${item.roomName} ${item.storeName} ${item.categories.join(' ')}`
            .toLowerCase()
            .includes(keyword)
        : item.nickname.toLowerCase().includes(keyword),
    )
  }, [friends, query, tab])

  const changeTab = (nextTab) => {
    setTab(nextTab)
    setQuery('')
  }

  const accept = (request) => {
    setRequests((current) => current.filter((item) => item.friendId !== request.friendId))
    setFriends((current) => [{ ...request, status: 'friend' }, ...current])
  }

  const requestFriend = (userId) => {
    setFriends((current) =>
      current.map((friend) =>
        friend.userId === userId ? { ...friend, status: 'pending' } : friend,
      ),
    )
  }

  return (
    <main className="app-page">
      <header className="app-header">
        <div>
          <small>Discover</small>
          <h1>둘러보기</h1>
          <p>가고 싶은 테마와 함께할 친구를 찾아보세요.</p>
        </div>
      </header>

      <ExploreSearch tab={tab} query={query} onChange={setQuery} />

      <div className="segmented-control">
        <button
          type="button"
          className={tab === 'rooms' ? 'active' : ''}
          onClick={() => changeTab('rooms')}
        >
          테마
        </button>
        <button
          type="button"
          className={tab === 'friends' ? 'active' : ''}
          onClick={() => changeTab('friends')}
        >
          친구
        </button>
      </div>

      {tab === 'rooms' ? (
        <RoomResults rooms={results} />
      ) : (
        <FriendResults
          friends={results}
          requests={requests}
          query={query}
          onAccept={accept}
          onRequest={requestFriend}
        />
      )}
    </main>
  )
}

function RoomResults({ rooms: roomResults }) {
  return (
    <section className="page-section compact">
      <div className="section-heading">
        <h2>활성 테마</h2>
        <span>{roomResults.length}개</span>
      </div>
      <div className="room-grid">
        {roomResults.map((room) => (
          <RoomResultCard key={room.roomId} room={room} />
        ))}
      </div>
      {!roomResults.length && <div className="empty-box">검색 결과가 없어요.</div>}
    </section>
  )
}

function FriendResults({ friends, requests, query, onAccept, onRequest }) {
  return (
    <>
      {!!requests.length && !query && (
        <section className="page-section compact">
          <div className="section-heading">
            <h2>받은 친구 신청</h2>
            <span>{requests.length}명</span>
          </div>
          <div className="simple-list">
            {requests.map((friend) => (
              <FriendRow key={friend.friendId} friend={friend}>
                <button type="button" className="small-primary" onClick={() => onAccept(friend)}>
                  수락
                </button>
              </FriendRow>
            ))}
          </div>
        </section>
      )}
      <section className="page-section compact">
        <div className="section-heading">
          <h2>{query ? '검색 결과' : '추천 친구'}</h2>
        </div>
        <div className="simple-list">
          {friends.map((friend) => (
            <FriendRow key={friend.userId} friend={friend}>
              <button
                type="button"
                className="small-primary"
                disabled={friend.status !== 'none'}
                onClick={() => onRequest(friend.userId)}
              >
                {friend.status === 'friend'
                  ? '친구'
                  : friend.status === 'pending'
                    ? '신청됨'
                    : '친구 추가'}
              </button>
            </FriendRow>
          ))}
        </div>
      </section>
    </>
  )
}
