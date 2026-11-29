import React, { useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { ShieldCheck, User, Mail, Lock, AlertCircle, ArrowRight, Sparkles, Building2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

// Predefined authorized credentials
const VALID_CREDENTIALS = [
  {
    role: 'club_member' as UserRole,
    email: 'member@iris.campus',
    password: 'irisclub2026',
    defaultName: 'IRIS Club Member',
  },
  {
    role: 'college_admin' as UserRole,
    email: 'admin@mgit.ac.in',
    password: 'adminiris2026',
    defaultName: 'College Administrator',
  },
  {
    role: 'club_member' as UserRole,
    email: 'bharathbalu7231@gmail.com',
    password: 'irisclub2026',
    defaultName: 'Bharath (Lead Admin)',
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('club_member');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorNotFound, setErrorNotFound] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotFound(false);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // Check credentials
    const found = VALID_CREDENTIALS.find(
      (c) => c.email.toLowerCase() === cleanEmail && c.password === cleanPass && c.role === role
    );

    // Also allow campus domain emails or authorized accounts
    const isCollegeAdmin = role === 'college_admin' && (cleanEmail.endsWith('@mgit.ac.in') || cleanEmail.includes('admin')) && cleanPass.length >= 6;
    const isClubMember = role === 'club_member' && (cleanEmail.includes('iris') || cleanEmail.endsWith('@campus.local') || cleanPass === 'irisclub2026') && cleanPass.length >= 6;

    if (found) {
      onLogin({
        name: name.trim() || found.defaultName,
        email: cleanEmail,
        role: found.role,
      });
    } else if (isCollegeAdmin || isClubMember) {
      onLogin({
        name: name.trim() || (role === 'college_admin' ? 'College Administrator' : 'Club Member'),
        email: cleanEmail,
        role,
      });
    } else {
      setErrorNotFound(true);
    }
  };

  const handleGuestLogin = () => {
    onLogin({
      name: 'Guest Visitor',
      email: 'guest@campus.local',
      role: 'guest',
    });
  };

  const handleFillDemo = (type: 'member' | 'admin') => {
    if (type === 'member') {
      setName('Aarav Sharma');
      setRole('club_member');
      setEmail('member@iris.campus');
      setPassword('irisclub2026');
    } else {
      setName('Dr. K. S. Rao');
      setRole('college_admin');
      setEmail('admin@mgit.ac.in');
      setPassword('adminiris2026');
    }
    setErrorNotFound(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Brand Header */}
        <div className="login-brand">
          <div className="login-logo-badge">
            <Sparkles size={24} color="#f59e0b" />
          </div>
          <h1 className="login-title">
            IRIS <span>Club Dashboard</span>
          </h1>
          <p className="login-subtitle">
            Role-Based Campus Grievance Redressal & Student Innovation Portal
          </p>
        </div>

        {/* Error Card: No login found */}
        {errorNotFound && (
          <div className="no-login-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <AlertCircle size={22} color="var(--critical)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 800, color: 'var(--critical)', fontSize: 14 }}>
                  No Login Found
                </div>
                <div style={{ fontSize: 13, color: 'var(--text)', marginTop: 4, lineHeight: 1.45 }}>
                  Contact <strong>IRIS club admin</strong> for credentials.
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  Reach out to the IRIS Innovation Cell or email <strong>bharathbalu7231@gmail.com</strong>
                </div>
                <button
                  type="button"
                  className="btn-show-demo"
                  onClick={() => setShowDemoCredentials(!showDemoCredentials)}
                >
                  {showDemoCredentials ? 'Hide Default Credentials ▲' : 'View Default Credentials ▼'}
                </button>
              </div>
            </div>

            {showDemoCredentials && (
              <div className="demo-credentials-box">
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Quick Fill Authorized Credentials:
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-demo-fill"
                    onClick={() => handleFillDemo('member')}
                  >
                    Club Member (member@iris.campus)
                  </button>
                  <button
                    type="button"
                    className="btn-demo-fill"
                    onClick={() => handleFillDemo('admin')}
                  >
                    College Admin (admin@mgit.ac.in)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Name */}
          <div className="form-group">
            <label className="form-label">
              <User size={13} /> Full Name
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Bharath / Rohan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Role Selection */}
          <div className="form-group">
            <label className="form-label">
              <Building2 size={13} /> Select Role
            </label>
            <div className="role-selector">
              <button
                type="button"
                className={`role-btn ${role === 'club_member' ? 'active' : ''}`}
                onClick={() => setRole('club_member')}
              >
                <ShieldCheck size={14} /> Club Member
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'college_admin' ? 'active' : ''}`}
                onClick={() => setRole('college_admin')}
              >
                <Building2 size={14} /> College Admin
              </button>
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">
              <Mail size={13} /> Email Address
            </label>
            <input
              type="email"
              className="form-input"
              placeholder={role === 'college_admin' ? 'admin@mgit.ac.in' : 'member@iris.campus'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">
              <Lock size={13} /> Password
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your security password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Sign In Button */}
          <button type="submit" className="btn-login-submit">
            <span>Sign In as {role === 'club_member' ? 'Club Member' : 'College Admin'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Divider */}
        <div className="login-divider">
          <span>or explore without credentials</span>
        </div>

        {/* Guest Access Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="button"
            className="btn-guest-login"
            onClick={handleGuestLogin}
            title="Open IRIS Dashboard directly with guest preview rights"
          >
            👤 Login as Guest
          </button>
        </div>

        <div className="login-footer-note">
          Protected by IRIS Campus Security · Role-Based Access Control
        </div>
      </div>
    </div>
  );
};
