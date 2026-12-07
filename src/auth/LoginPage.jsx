import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import AuthField from './AuthField'
import AuthLayout from './AuthLayout'
import './auth.css'

const initialForm = {
  email: '',
  password: '',
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!form.email.trim()) nextErrors.email = '이메일을 입력해 주세요.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = '올바른 이메일 형식이 아니에요.'
    }
    if (!form.password) nextErrors.password = '비밀번호를 입력해 주세요.'

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="다시 만나서 반가워요"
      description="로그인하고 나의 방탈출 기록을 이어가세요."
      footer={
        <p>
          아직 계정이 없나요? <Link to="/signup">회원가입</Link>
        </p>
      }
    >
      {location.state?.signupComplete && (
        <div className="auth-success" role="status">
          회원가입이 완료됐어요. 새 계정으로 로그인해 주세요.
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          label="이메일"
          name="email"
          type="email"
          value={form.email}
          onChange={update}
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="비밀번호"
          name="password"
          type="password"
          value={form.password}
          onChange={update}
          placeholder="비밀번호를 입력해 주세요"
          autoComplete="current-password"
          error={errors.password}
        />

        <div className="auth-form__options">
          <label className="auth-checkbox">
            <input type="checkbox" />
            <span>로그인 유지</span>
          </label>
          <button type="button" className="auth-text-button">
            비밀번호 찾기
          </button>
        </div>

        <button className="auth-primary-button" type="submit">
          로그인
        </button>
      </form>
    </AuthLayout>
  )
}
