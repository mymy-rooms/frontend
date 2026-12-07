import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AuthField from './AuthField'
import AuthLayout from './AuthLayout'
import { signUp } from '../api/AuthApi'
import './auth.css'

const initialForm = {
  username: '',
  nickname: '',
  password: '',
  passwordConfirm: '',
  agreed: false,
}

export default function SignUpPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmitError('');
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return;

    const nextErrors = {}
    if (!form.username.trim()) nextErrors.username = '아이디를 입력해 주세요.';
    if (form.nickname.trim().length < 2) nextErrors.nickname = '닉네임을 2자 이상 입력해 주세요.'
    if (form.password.length < 8) nextErrors.password = '비밀번호는 8자 이상이어야 해요.'
    if (form.password !== form.passwordConfirm) {
      nextErrors.passwordConfirm = '비밀번호가 일치하지 않아요.'
    }
    if (!form.agreed) nextErrors.agreed = '필수 약관에 동의해 주세요.'

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    setLoading(true);
    setSubmitError('');
    try {
      await signUp({
        username: form.username.trim(),
        nickname: form.nickname.trim(),
        password: form.password,
      });
      navigate('/login', { replace: true, state: { signupComplete: true } });
    } catch (e) {
      setSubmitError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Create account"
      title="첫 탈출 기록을 시작해요"
      description="간단한 정보만 입력하면 바로 시작할 수 있어요."
      footer={
        <p>
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          label="아이디"
          name="username"
          value={form.username}
          onChange={update}
          placeholder="로그인에 사용할 아이디"
          autoComplete="username"
          error={errors.username}
        />
        <AuthField
          label="닉네임"
          name="nickname"
          value={form.nickname}
          onChange={update}
          placeholder="앱에서 사용할 이름"
          autoComplete="nickname"
          error={errors.nickname}
        />
        <AuthField
          label="비밀번호"
          name="password"
          type="password"
          value={form.password}
          onChange={update}
          placeholder="8자 이상 입력해 주세요"
          autoComplete="new-password"
          error={errors.password}
        />
        <AuthField
          label="비밀번호 확인"
          name="passwordConfirm"
          type="password"
          value={form.passwordConfirm}
          onChange={update}
          placeholder="비밀번호를 다시 입력해 주세요"
          autoComplete="new-password"
          error={errors.passwordConfirm}
        />

        <label className={`auth-terms ${errors.agreed ? 'has-error' : ''}`}>
          <input
            type="checkbox"
            checked={form.agreed}
            onChange={(event) => {
              setForm((current) => ({ ...current, agreed: event.target.checked }))
              setErrors((current) => ({ ...current, agreed: '' }))
            }}
          />
          <span>
            <b>필수</b> 서비스 이용약관 및 개인정보 처리방침에 동의합니다.
          </span>
        </label>
        {errors.agreed && (
          <small className="auth-terms__error" role="alert">
            {errors.agreed}
          </small>
        )}

        <button className="auth-primary-button" type="submit">
          회원가입
        </button>
      </form>
    </AuthLayout>
  )
}
