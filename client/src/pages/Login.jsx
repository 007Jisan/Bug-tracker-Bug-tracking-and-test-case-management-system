import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [isResendingResetOtp, setIsResendingResetOtp] = useState(false);

  // Unverified email OTP modal state
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [verifyOtp, setVerifyOtp] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingVerifyOtp, setIsResendingVerifyOtp] = useState(false);

  const navigate = useNavigate();

  const persistAuthSession = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: data._id,
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        profilePic: data.profilePic || '',
      })
    );
    toast.success('Signed in successfully');
    navigate('/dashboard');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axiosInstance.post('/auth/login', { email, password });
      persistAuthSession(response.data);
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.requiresVerification) {
        setUnverifiedEmail(err.response.data.email || email);
        setVerifyOtp('');
        setShowVerifyModal(true);
        toast(err.response.data.message || 'Please verify your email with the OTP sent to you.');
      } else {
        toast.error(err.response?.data?.message || 'Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const response = await axiosInstance.post('/auth/google', {
          accessToken: tokenResponse.access_token,
        });
        persistAuthSession(response.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Google sign-in failed.');
      } finally {
        setIsGoogleLoading(false);
      }
    },
    onError: () => {
      toast.error('Google sign-in failed.');
      setIsGoogleLoading(false);
    },
    onNonOAuthError: () => {
      setIsGoogleLoading(false);
    },
  });

  // Ready to wire with @react-oauth/google (POST /api/auth/google)
  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);
    triggerGoogleLogin();
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotStep(1);
    setResetEmail('');
    setResetOtp('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setIsResetLoading(true);
    try {
      const response = await axiosInstance.post('/auth/forgot-password', {
        email: resetEmail.trim(),
      });
      setResetEmail(response.data.email || resetEmail.trim());
      setForgotStep(2);
      toast.success(response.data.message || 'Password reset OTP sent to your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset OTP.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match.');
    }

    setIsResetLoading(true);
    try {
      const response = await axiosInstance.post('/auth/reset-password', {
        email: resetEmail.trim(),
        otp: resetOtp.trim(),
        newPassword,
      });
      toast.success(response.data.message || 'Password reset successful!');
      closeForgotModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    setIsResendingResetOtp(true);
    try {
      const response = await axiosInstance.post('/auth/resend-otp', {
        email: resetEmail.trim(),
        purpose: 'reset',
      });
      toast.success(response.data.message || 'A new OTP has been sent to your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setIsResendingResetOtp(false);
    }
  };

  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    if (!verifyOtp.trim()) return;
    setIsVerifyingOtp(true);
    try {
      const response = await axiosInstance.post('/auth/verify-otp', {
        email: unverifiedEmail,
        otp: verifyOtp.trim(),
      });
      setShowVerifyModal(false);
      persistAuthSession(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendVerifyOtp = async () => {
    setIsResendingVerifyOtp(true);
    try {
      const response = await axiosInstance.post('/auth/resend-otp', {
        email: unverifiedEmail,
        purpose: 'verification',
      });
      toast.success(response.data.message || 'Verification OTP sent to your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setIsResendingVerifyOtp(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="flex flex-col md:flex-row bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden max-w-5xl w-full min-h-[620px]">
        
        {/* Left Panel - Branding & System Overview */}
        <div className="md:w-5/12 bg-[#111827] p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-32 -right-32 w-96 h-96 border border-indigo-500/20 rounded-full pointer-events-none" />
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center space-x-2.5 mb-14">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl">
                <svg className="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v2m0 12v2m-5-9.5L5 8.5m14 0l-2 1.5m-9 4L5 15.5m14 0l-2-1.5m-3-6a3 3 0 00-6 0v4a3 3 0 006 0V8z" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-white tracking-wide">
                Bug<span className="text-indigo-400">Tracker</span>
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-5">
              Streamline your QA workflow.
            </h1>
            <p className="text-slate-400 text-sm lg:text-base leading-relaxed mb-8">
              A centralized bug tracking and test case management system engineered for structured software quality assurance.
            </p>

            <div className="space-y-3.5 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold">✓</span>
                <span>Role-Based Access Control (Admin, Manager, QA, Dev)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold">✓</span>
                <span>Full Defect Lifecycle & Audit Trail Logging</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold">✓</span>
                <span>Test Suite Execution with CSV & PDF Reporting</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
            <span>© 2026 BugTracker</span>
            <span>Enterprise QA Suite</span>
          </div>
        </div>

        {/* Right Panel - Primary Login on Top, Google Auth Below */}
        <div className="md:w-7/12 p-8 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-7">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Enter your credentials to access your workspace.
              </p>
            </div>

            {/* 1. Primary Email & Password Form (Top) */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-colors"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-colors"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      )}
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-600 cursor-pointer">
                  Keep me signed in for 30 days
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-70 cursor-pointer"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            {/* 2. Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-400 font-medium tracking-wider">
                  or
                </span>
              </div>
            </div>

            {/* 3. Single Google Login Button (Bottom) */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 hover:border-slate-400 rounded-lg font-semibold text-sm transition-all shadow-2xs disabled:opacity-70 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <div className="mt-7 text-center">
              <p className="text-sm text-slate-600">
                Don&apos;t have an account?{' '}
                <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6">
            {forgotStep === 1 ? (
              <>
                <h3 className="text-lg font-bold text-slate-900">Reset your password</h3>
                <p className="text-sm text-slate-500 mt-1.5">
                  Enter your registered email address and we&apos;ll send you a 6-digit OTP to reset your password.
                </p>
                <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeForgotModal}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isResetLoading}
                      className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer disabled:opacity-70"
                    >
                      {isResetLoading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-slate-900">Enter OTP &amp; new password</h3>
                <p className="text-sm text-slate-500 mt-1.5">
                  Enter the 6-digit OTP sent to <span className="font-semibold text-slate-700">{resetEmail}</span>.
                </p>
                <form onSubmit={handleResetPasswordSubmit} className="mt-4 space-y-3.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="6-digit OTP"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none text-center tracking-widest font-semibold"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="New password (min 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={handleResendResetOtp}
                      disabled={isResendingResetOtp}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 cursor-pointer disabled:opacity-60"
                    >
                      {isResendingResetOtp ? 'Resending...' : 'Resend OTP'}
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={closeForgotModal}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isResetLoading || resetOtp.length < 6}
                        className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer disabled:opacity-70"
                      >
                        {isResetLoading ? 'Resetting...' : 'Reset password'}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Email OTP Verification Modal (for unverified accounts on login) */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-900">Verify your email</h3>
            <p className="text-sm text-slate-500 mt-1.5">
              Enter the 6-digit OTP sent to <span className="font-semibold text-slate-700">{unverifiedEmail}</span> to activate your account.
            </p>
            <form onSubmit={handleVerifyLoginOtp} className="mt-4 space-y-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={verifyOtp}
                onChange={(e) => setVerifyOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none text-center tracking-widest font-semibold"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleResendVerifyOtp}
                  disabled={isResendingVerifyOtp}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 cursor-pointer disabled:opacity-60"
                >
                  {isResendingVerifyOtp ? 'Sending...' : 'Resend OTP'}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowVerifyModal(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingOtp || verifyOtp.length < 6}
                    className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer disabled:opacity-70"
                  >
                    {isVerifyingOtp ? 'Verifying...' : 'Verify & Sign In'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;