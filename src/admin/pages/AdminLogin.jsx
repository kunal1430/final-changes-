import { useState } from "react";

import { adminLoginUsers, saveBackendAdminSession } from "../utils/adminAccess";
import { loginAdmin } from "../../api/adminAuthApi";

const AdminLogin = () => {
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const updateLoginField = (fieldName, value) => {
    setLoginForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

 const handleLoginSubmit = async (event) => {
  event.preventDefault();

  if (!loginForm.email.trim()) {
    setMessage({
      type: "error",
      text: "Email is required.",
    });
    return;
  }

  if (!loginForm.password.trim()) {
    setMessage({
      type: "error",
      text: "Password is required.",
    });
    return;
  }

  try {
    setMessage({
      type: "",
      text: "",
    });

    const loginResult = await loginAdmin({
      email: loginForm.email.trim(),
      password: loginForm.password,
    });

    saveBackendAdminSession(loginResult);

    setMessage({
      type: "success",
      text: "Login successful. Redirecting...",
    });

    setTimeout(() => {
      window.location.replace("/admin/dashboard");
    }, 300);
  } catch (error) {
    setMessage({
      type: "error",
      text: error.message || "Invalid admin email or password.",
    });
  }
};

  const handleQuickFill = (user) => {
    setLoginForm({
      email: user.email,
      password: user.password,
    });

    setMessage({
      type: "",
      text: "",
    });
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-card__header">
          <h1>Exclusive Admin</h1>
          <p>Login with a role-based admin account.</p>
        </div>

        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <form className="admin-login-form" onSubmit={handleLoginSubmit}>
          <label className="admin-form-field">
            <span>Email</span>
            <input
              type="email"
              value={loginForm.email}
              onChange={(event) =>
                updateLoginField("email", event.target.value)
              }
              placeholder="admin@example.com"
            />
          </label>

          <label className="admin-form-field">
            <span>Password</span>
            <input
              type="password"
              value={loginForm.password}
              onChange={(event) =>
                updateLoginField("password", event.target.value)
              }
              placeholder="Enter password"
            />
          </label>

          <button type="submit" className="admin-primary-button">
            Login
          </button>
        </form>

        <div className="admin-login-demo-users">
          <h2>Demo Admin IDs</h2>

          <div className="admin-login-demo-users__list">
            {adminLoginUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleQuickFill(user)}
              >
                <strong>{user.role}</strong>
                <span>{user.email}</span>
                <small>Password: {user.password}</small>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;