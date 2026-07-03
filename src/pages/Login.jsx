import { useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";

import authImage from "../assets/auth-image.svg";

import { loginUser } from "../api/authApi";
import { saveAuthSession } from "../utils/authStorage";

const Login = () => {
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: "",
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedData = {
      email: formData.emailOrPhone.trim(),
      password: formData.password,
    };

    if (!trimmedData.email || !trimmedData.password) {
      setMessage({
        type: "error",
        text: "Please enter email and password.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage({
        type: "",
        text: "",
      });

      const authData = await loginUser(trimmedData);

      saveAuthSession({
        accessToken: authData.access_token,
        user: authData.user,
      });

      setMessage({
        type: "success",
        text: "Logged in successfully.",
      });

      setFormData({
        emailOrPhone: "",
        password: "",
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 700);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Login failed. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();

    window.location.href = "/404";
  };

  return (
    <main className="auth-page">
      <TopHeader />
      <Header activePath="/login" />

      <section className="auth-section">
        <div className="auth-section__image-wrapper">
          <img
            src={authImage}
            alt="Shopping cart with phone and shopping bags"
            className="auth-section__image"
          />
        </div>

        <div className="auth-section__form-area auth-section__form-area--login">
          <form className="auth-form auth-form--login" onSubmit={handleSubmit}>
            <h1 className="auth-form__title">Log in to Exclusive</h1>

            <p className="auth-form__subtitle">Enter your details below</p>

            <div className="auth-form__fields">
              <input
                type="email"
                name="emailOrPhone"
                className="auth-form__input"
                placeholder="Email"
                value={formData.emailOrPhone}
                onChange={handleChange}
                autoComplete="email"
              />

              <input
                type="password"
                name="password"
                className="auth-form__input"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            {message.text && (
              <p className={`auth-form__message auth-form__message--${message.type}`}>
                {message.text}
              </p>
            )}

            <div className="auth-form__login-actions">
              <button
                type="submit"
                className="auth-form__login-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Logging in..." : "Log In"}
              </button>

              <a
                href="/forgot-password"
                className="auth-form__forgot-link"
                onClick={handleForgotPassword}
              >
                Forget Password?
              </a>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Login;