import { useState } from "react";
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { Music2, Mail, Lock, User, Eye, EyeOff, Sparkles } from 'lucide-react';
import logo from '../assets/logo.png';
import name from '../assets/name.png';
import GenreArtistSelectionModal from '../components/GenreArtistSelectionModal';

export default function Login({ setGoogleUser }) {
  const [activeTab, setActiveTab] = useState("login"); // "login" or "signup"
  const [loginData, setLoginData] = useState({ identifier: "", password: "" });
  const [signupData, setSignupData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const navigate = useNavigate();

  const handleLoginChange = (e) => {
    setLoginData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSignupChange = (e) => {
    setSignupData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const { identifier, password } = loginData;

    if (!identifier || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await axios.post("http://localhost:8000/api/auth/login/", {
        email: identifier,
        password,
      });

      localStorage.setItem("authToken", res.data.access);
      localStorage.setItem("refreshToken", res.data.refresh);
      localStorage.setItem("loginMethod", "normal");
      localStorage.setItem("userEmail", identifier);
      window.dispatchEvent(new Event("auth-updated"));
      navigate("/");
    } catch (err) {
      console.error("❌ Login error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword, firstName, lastName } = signupData;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await axios.post("http://localhost:8000/api/auth/signup/", {
        username,
        email,
        password,
        first_name: firstName,
        last_name: lastName
      });

      // Save tokens to localStorage (but DON'T dispatch auth-updated yet)
      localStorage.setItem("authToken", res.data.access);
      localStorage.setItem("refreshToken", res.data.refresh);
      localStorage.setItem("loginMethod", "normal");
      localStorage.setItem("userEmail", email);

      setSuccess("Account created successfully!");

      // Show genre & artist onboarding modal
      // Auth event will be dispatched when modal closes
      setShowOnboardingModal(true);
    } catch (err) {
      console.error("❌ Signup error:", err.response?.data || err.message);
      setError(err.response?.data?.username?.[0] || err.response?.data?.email?.[0] || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const idToken = credentialResponse.credential;
      const decoded = jwtDecode(idToken);

      const res = await axios.post("http://localhost:8000/api/google-login/", {
        id_token: idToken,
      });

      localStorage.setItem("authToken", res.data.access);
      localStorage.setItem("refreshToken", res.data.refresh);
      localStorage.setItem("googleUser", JSON.stringify(decoded));
      localStorage.setItem("google-id-token", idToken);
      window.dispatchEvent(new Event("auth-updated"));
      setGoogleUser(decoded);
      navigate("/");
    } catch (err) {
      console.error("❌ Google login failed:", err.response?.data || err.message);
      setError("Google login failed. Try again.");
    }
  };

  const handleCloseModal = () => {
    setShowOnboardingModal(false);
    // Dispatch auth-updated event to trigger UserContext and App state update
    window.dispatchEvent(new Event("auth-updated"));
    // Modal handles its own navigation to home page
  };


  return (
    <>
      <GenreArtistSelectionModal
        isOpen={showOnboardingModal}
        onClose={handleCloseModal}
      />
    <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-black via-zinc-900 to-black flex items-center justify-center px-4 py-8 relative">
      {/* Animated Background Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-40 w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-6000"></div>
      </div>

      {/* Decorative Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      {/* Main Card */}
      <div className="relative bg-zinc-900/80 backdrop-blur-xl rounded-3xl w-full max-w-md shadow-2xl border border-zinc-800/50 overflow-hidden
                      hover:shadow-green-500/10 transition-shadow duration-500">

        {/* Header */}
        <div className="bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-transparent p-8 border-b border-zinc-800/50">
          <div className="flex flex-col items-center gap-4 mb-2">
            {/* Logo with Glow Effect */}
            <div className="relative">
              <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
              <div className="relative w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30 transform hover:scale-110 transition-transform duration-300">
                <Music2 className="w-9 h-9 text-white" />
              </div>
            </div>

            {/* Brand Name */}
            <div className="text-center">
              <h1 className="text-4xl font-black bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent mb-2">
                saṅgeet
              </h1>
              <p className="text-gray-400 text-sm font-medium">Your Ultimate Music Experience</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className="h-px w-8 bg-gradient-to-r from-transparent to-green-500"></div>
                <Sparkles className="w-4 h-4 text-green-500" />
                <div className="h-px w-8 bg-gradient-to-l from-transparent to-green-500"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-8 pt-6 pb-4">
          <div className="flex bg-zinc-800/60 rounded-xl p-1.5 border border-zinc-700/50">
            <button
              onClick={() => {
                setActiveTab("login");
                setError("");
                setSuccess("");
              }}
              className={`flex-1 py-3 px-4 text-sm font-bold rounded-lg transition-all duration-300 ${
                activeTab === "login"
                  ? "bg-gradient-to-r from-green-500 to-emerald-500 text-black shadow-lg shadow-green-500/30 scale-105"
                  : "text-gray-400 hover:text-white hover:bg-zinc-700/50"
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Lock className="w-4 h-4" />
                Login
              </span>
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setError("");
                setSuccess("");
              }}
              className={`flex-1 py-3 px-4 text-sm font-bold rounded-lg transition-all duration-300 ${
                activeTab === "signup"
                  ? "bg-gradient-to-r from-green-500 to-emerald-500 text-black shadow-lg shadow-green-500/30 scale-105"
                  : "text-gray-400 hover:text-white hover:bg-zinc-700/50"
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <User className="w-4 h-4" />
                Sign Up
              </span>
            </button>
          </div>
        </div>

        {/* Error/Success Messages */}
        <div className="px-8">
          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-start gap-3">
              <div className="w-1 h-full bg-red-500 rounded-full"></div>
              <p>{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm flex items-center gap-3">
              <Sparkles className="w-5 h-5 flex-shrink-0" />
              <p>{success}</p>
            </div>
          )}
        </div>

        {/* Forms Container */}
        <div className="px-8 pb-8">
          {/* Login Form */}
          {activeTab === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </label>
                <input
                  type="email"
                  name="identifier"
                  placeholder="you@example.com"
                  value={loginData.identifier}
                  onChange={handleLoginChange}
                  disabled={loading}
                  className="w-full bg-zinc-800/50 border border-zinc-700 px-3.5 py-2.5 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs text-gray-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Password
                  </label>
                  <a href="#" className="text-xs text-gray-500 hover:text-green-400 transition-colors">
                    Forgot?
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    disabled={loading}
                    className="w-full bg-zinc-800/50 border border-zinc-700 px-3.5 py-2.5 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black py-2.5 rounded-lg font-bold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>
          )}

          {/* Signup Form */}
          {activeTab === "signup" && (
            <form onSubmit={handleSignup} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="John"
                    value={signupData.firstName}
                    onChange={handleSignupChange}
                    disabled={loading}
                    className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Doe"
                    value={signupData.lastName}
                    onChange={handleSignupChange}
                    disabled={loading}
                    className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  Username <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="johndoe"
                  value={signupData.username}
                  onChange={handleSignupChange}
                  disabled={loading}
                  required
                  className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  disabled={loading}
                  required
                  className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Password <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Min. 6 chars"
                      value={signupData.password}
                      onChange={handleSignupChange}
                      disabled={loading}
                      required
                      className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Confirm <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Re-enter"
                      value={signupData.confirmPassword}
                      onChange={handleSignupChange}
                      disabled={loading}
                      required
                      className="w-full bg-zinc-800/50 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-all disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black py-2.5 rounded-lg font-bold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    Creating account...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Create Account
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Divider */}
        <div className="px-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-zinc-800"></div>
            <span className="text-xs text-gray-600">or</span>
            <div className="flex-1 h-px bg-zinc-800"></div>
          </div>
        </div>

        {/* Google Login */}
        <div className="px-8 pb-8 flex justify-center">
          <div className="transform hover:scale-105 transition-transform duration-200">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google login failed")}
              size="large"
              theme="filled_black"
              text="continue_with"
            />
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(20px, 20px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animation-delay-6000 {
          animation-delay: 6s;
        }
      `}</style>
    </div>
    </>
  );
}
