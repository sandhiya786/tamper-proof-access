import React, { useState, useEffect } from 'react';
import { Shield, Users, Activity, Settings, LogOut } from 'lucide-react';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Dashboard from './pages/Dashboard';
import LogsPage from './pages/LogsPage';
import AdminPage from './pages/AdminPage';
import { authService } from './services/api';

interface User {
  id: string;
  username: string;
  role: 'admin' | 'operator' | 'user';
  email: string;
}

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'login' | 'register' | 'dashboard' | 'logs' | 'admin'>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const user = await authService.verifyToken(token);
        setCurrentUser(user);
        setCurrentView('dashboard');
      }
    } catch (error) {
      localStorage.removeItem('token');
    }
    setLoading(false);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('token');
    setCurrentUser(null);
    setCurrentView('login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-blue-400 text-xl">Loading...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <header className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <Shield className="w-12 h-12 text-blue-400 mr-3" />
              <h1 className="text-4xl font-bold text-white">Tamper-Proof Access System</h1>
            </div>
            <p className="text-slate-300 text-lg">Industrial Control Systems Security Platform</p>
          </header>

          <div className="max-w-md mx-auto">
            {currentView === 'login' && (
              <LoginForm
                onLogin={handleLogin}
                onSwitchToRegister={() => setCurrentView('register')}
              />
            )}
            {currentView === 'register' && (
              <RegisterForm
                onRegister={() => setCurrentView('login')}
                onSwitchToLogin={() => setCurrentView('login')}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-blue-400 mr-3" />
              <h1 className="text-xl font-semibold text-white">Tamper-Proof Access</h1>
            </div>
            
            <div className="flex items-center space-x-6">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center px-3 py-2 rounded-md text-sm ${
                  currentView === 'dashboard' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Activity className="w-4 h-4 mr-2" />
                Dashboard
              </button>
              
              <button
                onClick={() => setCurrentView('logs')}
                className={`flex items-center px-3 py-2 rounded-md text-sm ${
                  currentView === 'logs' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Settings className="w-4 h-4 mr-2" />
                Audit Logs
              </button>
              
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setCurrentView('admin')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm ${
                    currentView === 'admin' 
                      ? 'bg-blue-600 text-white' 
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Admin
                </button>
              )}
              
              <div className="flex items-center text-slate-300">
                <span className="mr-4">{currentUser.username}</span>
                <span className="px-2 py-1 bg-slate-700 rounded text-xs mr-4">
                  {currentUser.role.toUpperCase()}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center px-3 py-2 rounded-md text-sm text-slate-300 hover:text-white hover:bg-red-600"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {currentView === 'dashboard' && <Dashboard user={currentUser} />}
        {currentView === 'logs' && <LogsPage user={currentUser} />}
        {currentView === 'admin' && currentUser.role === 'admin' && <AdminPage />}
      </main>
    </div>
  );
}

export default App;