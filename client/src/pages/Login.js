import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../features/auth/authSlice";
import {
  ArrowRight,
  Code2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import "../styles/Login.css";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { status, error, user } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const isLoading = status === "loading";

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const action = isRegister
      ? registerUser(formData)
      : loginUser({
          email: formData.email,
          password: formData.password,
        });

    const result = await dispatch(action);

    if (result.meta.requestStatus === "fulfilled") {
      navigate("/", { replace: true });
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Code2 size={25} />
          </div>
          <span>CodeMorph AI</span>
        </div>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">INTELLIGENT CODE WORKSPACE</span>
          <h1>Write better code. Build with confidence.</h1>
          <p>
            Analyze code quality, discover improvements, and transform your
            development workflow with CodeMorph AI.
          </p>

          <div className="auth-feature-list">
            <div>
              <span>01</span>
              <p>Intelligent code analysis</p>
            </div>
            <div>
              <span>02</span>
              <p>Code quality insights</p>
            </div>
            <div>
              <span>03</span>
              <p>Smarter code refactoring</p>
            </div>
          </div>
        </div>

        <p className="auth-brand-footer">
          A smarter workspace for modern developers.
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrapper">
          <div className="auth-mobile-brand">
            <Code2 size={25} />
            <span>CodeMorph AI</span>
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">
              {isRegister ? "GET STARTED" : "WELCOME BACK"}
            </span>

            <h2>
              {isRegister ? "Create your account" : "Sign in to your account"}
            </h2>

            <p>
              {isRegister
                ? "Create an account to start your coding journey."
                : "Enter your details to access your workspace."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="auth-field">
                <label htmlFor="name">Full name</label>

                <div className="auth-input-wrapper">
                  <UserRound size={18} />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={60}
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="email">Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={isRegister ? 8 : 1}
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {isRegister && (
                <span className="auth-field-hint">
                  Use at least 8 characters.
                </span>
              )}
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={isLoading}
            >
              {isLoading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}

              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? "Already have an account?" : "Don't have an account?"}

            <button type="button" onClick={toggleMode}>
              {isRegister ? "Sign in" : "Create account"}
            </button>
          </div>

          <p className="auth-legal">
            By continuing, you agree to use CodeMorph AI responsibly.
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
