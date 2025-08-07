import React, { useState } from 'react';
import { User, Mail, Lock, Shield, UserPlus, QrCode } from 'lucide-react';
import { authService } from '../services/api';

interface RegisterFormProps {
  onRegister: () => void;
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onRegister, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  const [step, setStep] = useState<'details' | 'mfa'>('details');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (step === 'details') {
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      setLoading(true);
      try {
        const response = await authService.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: formData.role
        });
        
        setQrCode(response.qrCode);
        setSecret(response.secret);
        setStep('mfa');
      } catch (error: any) {
        setError(error.response?.data?.message || 'Registration failed');
      }
      setLoading(false);
    }
  };

  const handleMFAComplete = () => {
    onRegister();
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white">Create Account</h2>
        <p className="text-slate-400">
          {step === 'details' ? 'Enter your information' : 'Set up two-factor authentication'}
        </p>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-500 rounded-md p-4 mb-6">
          <span className="text-red-300">{error}</span>
        </div>
      )}

      {step === 'details' ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Choose username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Enter email"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="user">User</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Create password"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Confirm password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-800 text-white font-medium py-3 px-4 rounded-md transition-colors duration-200"
          >
            {loading ? 'Creating Account...' : 'Continue'}
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <QrCode className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Scan QR Code</h3>
            <p className="text-slate-400 text-sm mb-6">
              Use Google Authenticator or similar app to scan this QR code
            </p>
          </div>

          {qrCode && (
            <div className="bg-white p-4 rounded-lg mx-auto max-w-xs">
              <div 
                className="qr-code-placeholder bg-gray-200 h-48 flex items-center justify-center rounded"
                dangerouslySetInnerHTML={{ __html: qrCode }}
              />
            </div>
          )}

          <div className="bg-slate-700 p-4 rounded-md">
            <p className="text-slate-300 text-sm mb-2">Manual entry key:</p>
            <code className="text-green-400 text-sm font-mono break-all">{secret}</code>
          </div>

          <button
            onClick={handleMFAComplete}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-md transition-colors duration-200"
          >
            Complete Setup
          </button>
        </div>
      )}

      <div className="mt-6 text-center">
        <button
          onClick={onSwitchToLogin}
          className="text-green-400 hover:text-green-300 text-sm"
        >
          Already have an account? Sign in
        </button>
      </div>
    </div>
  );
};

export default RegisterForm;