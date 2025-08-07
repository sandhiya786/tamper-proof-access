import React, { useState, useEffect } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import LogTable from '../components/LogTable';
import { logsService } from '../services/api';

interface LogsPageProps {
  user: {
    id: string;
    username: string;
    role: string;
  };
}

const LogsPage: React.FC<LogsPageProps> = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLogs();
  }, [user.id]);

  const loadLogs = async () => {
    try {
      const response = await logsService.getUserLogs(user.id);
      setLogs(response);
    } catch (error) {
      console.error('Failed to load logs:', error);
      // Mock data for demo
      const mockLogs = [
        {
          id: '1',
          userId: user.id,
          username: user.username,
          action: 'Login',
          status: 'success',
          ipAddress: '192.168.1.100',
          timestamp: new Date().toISOString(),
          details: 'Successful authentication with MFA'
        },
        {
          id: '2',
          userId: user.id,
          username: user.username,
          action: 'Access Dashboard',
          status: 'success',
          ipAddress: '192.168.1.100',
          timestamp: new Date(Date.now() - 300000).toISOString(),
          details: 'Dashboard accessed'
        },
        {
          id: '3',
          userId: 'user123',
          username: 'operator1',
          action: 'Failed Login',
          status: 'failed',
          ipAddress: '192.168.1.150',
          timestamp: new Date(Date.now() - 600000).toISOString(),
          details: 'Invalid MFA token'
        },
        {
          id: '4',
          userId: user.id,
          username: user.username,
          action: 'Password Change',
          status: 'success',
          ipAddress: '192.168.1.100',
          timestamp: new Date(Date.now() - 900000).toISOString(),
          details: 'Password updated successfully'
        }
      ];
      setLogs(mockLogs);
    }
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  const filteredLogs = logs.filter(log => 
    log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.ipAddress.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Audit Logs</h1>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-md"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search logs by user, action, or IP address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="text-slate-400 text-sm">
            {filteredLogs.length} of {logs.length} entries
          </div>
        </div>
      </div>

      <LogTable logs={filteredLogs} loading={loading} />
    </div>
  );
};

export default LogsPage;