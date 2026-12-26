import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  User,
  ShieldCheck,
  Code2,
  Palette,
  LogOut,
  Save,
  Mail,
} from "lucide-react";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import "../styles/Settings.css";

const Settings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [theme, setTheme] = useState(
    localStorage.getItem("codemorph-editor-theme") || "vs-dark",
  );

  const [language, setLanguage] = useState(
    localStorage.getItem("codemorph-default-language") || "javascript",
  );

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem("codemorph-editor-theme", theme);
    localStorage.setItem("codemorph-default-language", language);
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your account and personalize your workspace.</p>
        </div>
        <button className="settings-save-button" onClick={handleSave}>
          <Save size={17} />
          {saved ? "Saved" : "Save Changes"}
        </button>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <User size={20} />
          </div>
          <div>
            <h2>Profile Information</h2>
            <p>Your personal account details.</p>
          </div>
        </div>

        <div className="settings-profile-card">
          <div className="settings-avatar">{initials}</div>
          <div className="settings-profile-info">
            <h3>{user?.name || "User"}</h3>
            <p>{user?.email || "No email available"}</p>
            <span className="settings-account-badge">
              <ShieldCheck size={13} />
              Active Account
            </span>
          </div>
        </div>

        <div className="settings-information-grid">
          <div className="settings-information-item">
            <span>Full Name</span>
            <strong>{user?.name || "Not available"}</strong>
          </div>
          <div className="settings-information-item">
            <span>Email Address</span>
            <strong>
              <Mail size={15} />
              {user?.email || "Not available"}
            </strong>
          </div>
          <div className="settings-information-item">
            <span>Account Status</span>
            <strong className="settings-status">
              <span />
              Active
            </strong>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <Code2 size={20} />
          </div>
          <div>
            <h2>Editor Preferences</h2>
            <p>Customize your coding environment.</p>
          </div>
        </div>

        <div className="settings-fields">
          <div className="settings-field">
            <div>
              <label htmlFor="editor-theme">Editor Theme</label>
              <p>Choose the appearance of the code editor.</p>
            </div>
            <select
              id="editor-theme"
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
            >
              <option value="vs-dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>

          <div className="settings-field">
            <div>
              <label htmlFor="default-language">
                Default Programming Language
              </label>
              <p>Choose the language selected when opening the editor.</p>
            </div>
            <select
              id="default-language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="csharp">C#</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
              <option value="json">JSON</option>
              <option value="sql">SQL</option>
            </select>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <Palette size={20} />
          </div>
          <div>
            <h2>Workspace</h2>
            <p>Your CodeMorph AI workspace preferences.</p>
          </div>
        </div>

        <div className="settings-workspace-card">
          <div className="settings-workspace-logo">CM</div>
          <div>
            <h3>CodeMorph AI</h3>
            <p>AI-powered code analysis and humanization workspace.</p>
          </div>
          <span>Personal</span>
        </div>
      </section>

      <section className="settings-section settings-security-section">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2>Security & Session</h2>
            <p>Manage your current account session.</p>
          </div>
        </div>

        <div className="settings-security-card">
          <div>
            <h3>Current Session</h3>
            <p>You are securely signed in to CodeMorph AI.</p>
          </div>
          <span className="settings-session-status">
            <span />
            Authenticated
          </span>
        </div>

        <div className="settings-logout-row">
          <div>
            <h3>Sign out</h3>
            <p>Sign out of your current CodeMorph AI session.</p>
          </div>
          <button className="settings-logout-button" onClick={handleLogout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </section>

      <div className="settings-footer">
        <span>CodeMorph AI</span>
        <span>Workspace Settings</span>
      </div>
    </div>
  );
};

export default Settings;
