import Icon from '../diary/Icon'

export default function ExploreSearch({ tab, query, onChange }) {
  return (
    <label className="app-search">
      <Icon name="search" />
      <span className="sr-only">검색</span>
      <input
        value={query}
        onChange={(event) => onChange(event.target.value)}
        placeholder={tab === 'rooms' ? '테마, 매장, 카테고리 검색' : '닉네임으로 친구 검색'}
      />
    </label>
  )
}
