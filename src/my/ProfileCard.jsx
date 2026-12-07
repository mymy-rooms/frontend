export default function ProfileCard({ profile }) {
  return (
    <section className="profile-card">
      <div className="profile-card__user">
        <span>{profile.nickname.slice(0, 1)}</span>
        <div>
          <h2>{profile.nickname}</h2>
          <p>{profile.email}</p>
        </div>
      </div>
      <button type="button">프로필 편집</button>
    </section>
  )
}
