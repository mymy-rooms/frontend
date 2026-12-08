import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AuthField from "./AuthField";
import AuthLayout from "./AuthLayout";
import { login } from "../api/userApi";
import "./user.css";

const initialForm = {
  username: "",
  password: "",
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    const nextValue = name === "username" ? value.toLowerCase() : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = "아이디를 입력해 주세요.";
    if (!form.password) nextErrors.password = "비밀번호를 입력해 주세요.";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setSubmitError("");
    try {
      const { accessToken } = await login({
        username: form.username.trim().toLowerCase(),
        password: form.password,
      });
      localStorage.setItem("accessToken", accessToken);
      navigate("/", { replace: true });
    } catch (e) {
      setSubmitError(e.message);
    } finally {
      setLoading(false);
    }
  };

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
          label="아이디"
          name="username"
          value={form.username}
          onChange={update}
          placeholder="아이디를 입력해 주세요"
          autoComplete="username"
          error={errors.username}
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
        {submitError && (
          <div className="auth-error" role="alert">
            {submitError}
          </div>
        )}

        <div className="auth-form__options">
          <label className="auth-checkbox">
            <input type="checkbox" />
            <span>로그인 유지</span>
          </label>
          <button type="button" className="auth-text-button">
            비밀번호 찾기
          </button>
        </div>
        {submitError && (
          <div className="auth-error" role="alert">
            {submitError}
          </div>
        )}

        <button
          className="auth-primary-button"
          type="submit"
          disabled={loading}
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>
    </AuthLayout>
  );
}
