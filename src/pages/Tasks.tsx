import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI } from '../services/api';

interface Task {
  id: number;
  title: string;
  description: string;
  reward: string;
  progress: number;
  max_progress: number;
  completed: boolean;
}

const Tasks: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingTask, setCompletingTask] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await tasksAPI.getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async (taskId: number) => {
    try {
      setCompletingTask(taskId);
      const result = await tasksAPI.completeTask(taskId);
      
      // Update task as completed
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, completed: true, progress: task.max_progress }
          : task
      ));

      if (window.playSound) window.playSound('win');
      if (window.vibrate) window.vibrate(200);
      
      alert(`Task completed! Reward: ${result.reward} TON`);
    } catch (error) {
      console.error('Failed to complete task:', error);
      alert('Failed to complete task');
    } finally {
      setCompletingTask(null);
    }
  };

  const getTaskIcon = (taskId: number) => {
    switch (taskId) {
      case 1: return '📅';
      case 2: return '🎰';
      case 3: return '👥';
      default: return '✅';
    }
  };

  const getProgressColor = (progress: number, maxProgress: number) => {
    const percentage = (progress / maxProgress) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-6 pb-20">
        <div className="max-w-md mx-auto px-4">
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);

  return (
    <div className="min-h-screen pt-6 pb-20">
      <div className="max-w-md mx-auto px-4">
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-gray-900">
            {t('tasks.title')}
          </h1>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          className="bg-gradient-to-r from-green-500 to-blue-600 rounded-xl p-4 mb-6 text-white"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-center">
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-green-100 text-sm">Tasks Completed</p>
            <p className="text-2xl font-bold">
              {completedTasks.length} / {tasks.length}
            </p>
          </div>
        </motion.div>

        {/* Pending Tasks */}
        {pendingTasks.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              Available Tasks
            </h2>
            <div className="space-y-3">
              {pendingTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border border-gray-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl mt-1">
                      {getTaskIcon(task.id)}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {task.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">
                        {task.description}
                      </p>
                      
                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-gray-500">
                            {t('tasks.progress')}
                          </span>
                          <span className="text-xs font-medium text-gray-700">
                            {task.progress} / {task.max_progress}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(task.progress, task.max_progress)}`}
                            style={{ width: `${Math.min((task.progress / task.max_progress) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <span className="text-yellow-500">💰</span>
                          <span className="font-bold text-green-600">
                            {task.reward} TON
                          </span>
                        </div>
                        
                        <button
                          onClick={() => handleCompleteTask(task.id)}
                          disabled={task.progress < task.max_progress || completingTask === task.id}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            task.progress >= task.max_progress
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {completingTask === task.id ? (
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            </div>
                          ) : task.progress >= task.max_progress ? (
                            t('tasks.claim_reward')
                          ) : (
                            `${Math.round((task.progress / task.max_progress) * 100)}%`
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              {t('tasks.completed')}
            </h2>
            <div className="space-y-3">
              {completedTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  className="bg-green-50 rounded-xl p-4 border border-green-200 opacity-75"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 0.75, y: 0 }}
                  transition={{ delay: (pendingTasks.length + index) * 0.1 }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      {getTaskIcon(task.id)}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {task.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {task.description}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl text-green-500 mb-1">✅</div>
                      <p className="text-sm font-bold text-green-600">
                        +{task.reward} TON
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {tasks.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No tasks available
            </h3>
            <p className="text-gray-500">
              Check back later for new tasks!
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Tasks;
