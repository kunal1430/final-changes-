import { useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";

import authImage from "../assets/auth-image.svg";

import { googleIcon } from "../assets/icons";

import { signupUser } from "../api/authApi";
import { saveAuthSession } from "../utils/authStorage";

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: "",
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
      name: formData.name.trim(),
      email: formData.emailOrPhone.trim(),
      password: formData.password,
    };

    if (!trimmedData.name || !trimmedData.email || !trimmedData.password) {
      setMessage({
        type: "error",
        text: "Please fill all fields.",
      });
      return;
    }

    if (trimmedData.password.length < 6) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage({
        type: "",
        text: "",
      });

      const authData = await signupUser(trimmedData);

      saveAuthSession({
        accessToken: authData.access_token,
        user: authData.user,
      });

      setMessage({
        type: "success",
        text: "Account created successfully.",
      });

      setFormData({
        name: "",
        emailOrPhone: "",
        password: "",
      });

      setTimeout(() => {
        window.location.href = "/account";
      }, 700);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Signup failed. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = () => {
    setMessage({
      type: "info",
      text: "Google sign up is not connected yet.",
    });
  };

  return (
    <main className="auth-page">
      <TopHeader />
      <Header activePath="/signup" />

      <section className="auth-section">
        <div className="auth-section__image-wrapper">
          <img
            src={authImage}
            alt="Shopping cart with phone and shopping bags"
            className="auth-section__image"
          />
        </div>

        <div className="auth-section__form-area auth-section__form-area--signup">
          <form className="auth-form" onSubmit={handleSubmit}>
            <h1 className="auth-form__title">Create an account</h1>

            <p className="auth-form__subtitle">Enter your details below</p>

            <div className="auth-form__fields">
              <input
                type="text"
                name="name"
                className="auth-form__input"
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />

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
                autoComplete="new-password"
              />
            </div>

            {message.text && (
              <p className={`auth-form__message auth-form__message--${message.type}`}>
                {message.text}
              </p>
            )}

            <button
              type="submit"
              className="auth-form__primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>

            <button
              type="button"
              className="auth-form__google-button"
              onClick={handleGoogleSignup}
              disabled={isSubmitting}
            >
              <img
                src={googleIcon}
                alt=""
                className="auth-form__google-icon"
              />
              <span>Sign up with Google</span>
            </button>

            <p className="auth-form__switch-text">
              Already have account?
              <a href="/login" className="auth-form__switch-link">
                Log in
              </a>
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default SignUp;