import React, { useState } from 'react';
import { Calendar, Filter, Download, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface LogEntry {
  id: string;
  userId: string;
  username: string;
  action: string;
  status: 'success' | 'failed' | 'pending';
  ipAddress: string;
  timestamp: string;
  details?: string;
}

interface LogTableProps {
  logs: LogEntry[];
  loading?: boolean;
}

const LogTable: React.FC<LogTableProps> = ({ logs, loading = false }) => {
  const [filter, setFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'username' | 'status'>('timestamp');

  const filteredLogs = logs
    .filter(log => filter === 'all' || log.status === filter)
    .sort((a, b) => {
      switch (sortBy) {
        case 'timestamp':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'username':
          return a.username.localeCompare(b.username);
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-900/50 text-green-300 border-green-500';
      case 'failed':
        return 'bg-red-900/50 text-red-300 border-red-500';
      default:
        return 'bg-yellow-900/50 text-yellow-300 border-yellow-500';
    }
  };

  const exportLogs = () => {
    const csvContent = [
      'Timestamp,User,Action,Status,IP Address,Details',
      ...filteredLogs.map(log => 
        `${log.timestamp},${log.username},${log.action},${log.status},${log.ipAddress},"${log.details || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-slate-800 rounded-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-600 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Audit Logs</h3>
          <button
            onClick={exportLogs}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-slate-700 border border-slate-600 text-white rounded px-3 py-1 text-sm"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-700 border border-slate-600 text-white rounded px-3 py-1 text-sm"
            >
              <option value="timestamp">Sort by Time</option>
              <option value="username">Sort by User</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Timestamp
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Action
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                IP Address
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-700/50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                  {format(new Date(log.timestamp), 'MM/dd/yyyy HH:mm:ss')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                  {log.username}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                  {log.action}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`flex items-center px-2 py-1 rounded-full text-xs border ${getStatusColor(log.status)}`}>
                    {getStatusIcon(log.status)}
                    <span className="ml-1 capitalize">{log.status}</span>
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300 font-mono">
                  {log.ipAddress}
                </td>
                <td className="px-6 py-4 text-sm text-slate-400 max-w-xs truncate">
                  {log.details || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredLogs.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            No logs found matching your criteria
          </div>
        )}
      </div>
    </div>
  );
};

export default LogTable;