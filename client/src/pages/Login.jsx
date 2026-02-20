import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCalculator, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { toast } from 'react-toastify';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      console.log('Login attempt:', formData.email);
      const result = await login({ email: formData.email, password: formData.password });
      console.log('Login result:', result);
      if (result.success) {
        console.log('Login successful, navigating to:', from);
        // Small delay to ensure state updates propagate
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 100);
      }
    } catch (error) {
      console.error('Login error:', error);
      // Error already handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bg-page via-bg-muted to-bg-card dark:from-dark-bg-page dark:via-dark-bg-secondary dark:to-dark-bg-tertiary px-4 relative overflow-hidden">
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary-hover dark:from-primary-dark dark:to-primary rounded-full mb-4">
            <FaCalculator className="text-3xl text-white" />
          </div>
          <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary mb-2">
            Welcome Back
          </h1>
          <p className="text-text-secondary dark:text-dark-text-secondary">
            Sign in to manage your finances
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-bg-card/80 dark:bg-dark-bg-card/80 backdrop-blur-sm rounded-card shadow-light-lg dark:shadow-dark-lg p-8 border border-border-subtle dark:border-dark-border-subtle">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="your.email@example.com"
              icon={<FaEnvelope />}
              required
            />

            {/* Password */}
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
                icon={<FaLock />}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary transition-colors"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              disabled={loading}
            >
              Sign In
            </Button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-text-secondary dark:text-dark-text-secondary">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-primary dark:text-primary-dark font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-text-secondary dark:text-dark-text-secondary mt-8">
          © 2024 Smart Budget System. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
