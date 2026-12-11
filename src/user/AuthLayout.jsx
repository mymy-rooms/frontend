import { Link } from "react-router";

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}) {
  return (
    <main className="auth-page">
      <div className="auth-page__brand">
        <Link to="/" aria-label="홈으로 이동">
          R
        </Link>
        <span>ROOM:NOTE</span>
      </div>

      <section className="auth-panel">
        <header className="auth-header">
          <small>{eyebrow}</small>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
        <div className="auth-footer">{footer}</div>
      </section>

      <p className="auth-page__caption">나의 모든 탈출을 한곳에 기록하세요.</p>
    </main>
  );
}
