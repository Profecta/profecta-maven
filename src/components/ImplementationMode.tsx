import React, { useState, useCallback } from 'react';
import { AIOrchestrator } from './AIOrchestrator';

interface ImplementationView {
  id: string;
  title: string;
  content: React.ReactNode;
  isActive: boolean;
}

interface ImplementationTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  artifacts: string[];
  reasoning?: string;
}

export const ImplementationMode: React.FC = () => {
  const [activeView, setActiveView] = useState<'implement' | 'output' | 'outcome'>('implement');
  const [tasks, setTasks] = useState<ImplementationTask[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');

  const addTask = useCallback(() => {
    if (!newTaskTitle.trim() || !newTaskDescription.trim()) return;

    const newTask: ImplementationTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDescription,
      status: 'pending',
      artifacts: []
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
    setNewTaskDescription('');
  }, [newTaskTitle, newTaskDescription]);

  const updateTaskStatus = useCallback((taskId: string, status: ImplementationTask['status']) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, status } : task
    ));
  }, []);

  const addArtifactToTask = useCallback((taskId: string, artifact: string) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, artifacts: [...task.artifacts, artifact] }
        : task
    ));
  }, []);

  const getStatusColor = (status: ImplementationTask['status']) => {
    switch (status) {
      case 'pending': return 'bg-strategize-orange/20 text-strategize-orange border border-strategize-orange/30';
      case 'in_progress': return 'bg-strategize-blue/20 text-strategize-blue border border-strategize-blue/30';
      case 'completed': return 'bg-strategize-green/20 text-strategize-green border border-strategize-green/30';
      default: return 'bg-strategize-panel/20 text-strategize-muted border border-strategize-border/30';
    }
  };

  const renderImplementView = () => (
    <div className="space-y-4">
      <div className="bg-strategize-panel/20 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-white mb-3">
          Add New Task
        </h4>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-strategize-muted mb-1">
              Task Title
            </label>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full p-2 text-xs border border-strategize-border/30 rounded-md bg-strategize-panel/30 text-white placeholder-strategize-muted"
              placeholder="Enter task title..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-strategize-muted mb-1">
              Description
            </label>
            <textarea
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              rows={2}
              className="w-full p-2 text-xs border border-strategize-border/30 rounded-md bg-strategize-panel/30 text-white placeholder-strategize-muted"
              placeholder="Describe what needs to be implemented..."
            />
          </div>

          <button
            onClick={addTask}
            className="w-full bg-strategize-blue hover:bg-strategize-blue/80 text-white px-3 py-2 rounded-md text-xs transition-colors"
          >
            Add Task
          </button>
        </div>
      </div>

      <div className="bg-strategize-panel/20 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-white mb-3">
          Tasks
        </h4>

        <div className="space-y-3">
          {tasks.map(task => (
            <div key={task.id} className="border border-strategize-border/30 rounded-lg p-3 bg-strategize-panel/10">
              <div className="flex justify-between items-start mb-2">
                <h5 className="font-medium text-white text-xs">{task.title}</h5>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-strategize-muted text-xs mb-2">{task.description}</p>

              <div className="flex space-x-2">
                <button
                  onClick={() => updateTaskStatus(task.id, 'in_progress')}
                  className="bg-strategize-blue hover:bg-strategize-blue/80 text-white px-2 py-1 rounded text-xs transition-colors"
                >
                  Start
                </button>
                <button
                  onClick={() => updateTaskStatus(task.id, 'completed')}
                  className="bg-strategize-green hover:bg-strategize-green/80 text-white px-2 py-1 rounded text-xs transition-colors"
                >
                  Complete
                </button>
              </div>

              {task.artifacts.length > 0 && (
                <div className="mt-2">
                  <div className="text-xs font-medium text-strategize-muted mb-1">
                    Artifacts:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {task.artifacts.map((artifact, index) => (
                      <span key={index} className="bg-strategize-blue/20 text-strategize-blue px-2 py-1 rounded text-xs">
                        {artifact}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {tasks.length === 0 && (
            <div className="text-center text-strategize-muted py-4">
              <p className="text-xs">No tasks yet. Add one above to get started.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-strategize-panel/20 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-white mb-3">
          AI Assistant
        </h4>
        <div className="space-y-2">
          <textarea
            className="w-full p-2 text-xs border border-strategize-border/30 rounded-md bg-strategize-panel/30 text-white placeholder-strategize-muted"
            rows={3}
            placeholder="Ask AI to generate code, analyze requirements, or provide guidance..."
          />
          <button className="w-full bg-strategize-blue hover:bg-strategize-blue/80 text-white px-3 py-2 rounded-md text-xs transition-colors">
            Generate
          </button>
        </div>
      </div>
    </div>
  );

  const renderOutputView = () => (
    <div className="space-y-4">
      <div className="bg-strategize-panel/20 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-white mb-3">
          Generated Artifacts
        </h4>

        <div className="space-y-2">
          {tasks.flatMap(task => task.artifacts).map((artifact, index) => (
            <div key={index} className="border border-strategize-border/30 rounded-lg p-2 bg-strategize-panel/10">
              <div className="flex items-center space-x-2 mb-1">
                <div className="w-2 h-2 bg-strategize-blue rounded-full"></div>
                <span className="text-xs font-medium text-white">
                  {artifact}
                </span>
              </div>
              <div className="text-xs text-strategize-muted">
                Generated artifact
              </div>
            </div>
          ))}

          {tasks.flatMap(task => task.artifacts).length === 0 && (
            <div className="text-center text-strategize-muted py-4">
              <p className="text-xs">No artifacts generated yet. Complete some tasks to see outputs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderOutcomeView = () => {
    const completedTasks = tasks.filter(task => task.status === 'completed');
    const inProgressTasks = tasks.filter(task => task.status === 'in_progress');
    const pendingTasks = tasks.filter(task => task.status === 'pending');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-strategize-green/20 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-strategize-green">
              {completedTasks.length}
            </div>
            <div className="text-xs text-strategize-green">
              Completed
            </div>
          </div>

          <div className="bg-strategize-blue/20 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-strategize-blue">
              {inProgressTasks.length}
            </div>
            <div className="text-xs text-strategize-blue">
              In Progress
            </div>
          </div>

          <div className="bg-strategize-orange/20 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-strategize-orange">
              {pendingTasks.length}
            </div>
            <div className="text-xs text-strategize-orange">
              Pending
            </div>
          </div>
        </div>

        <div className="bg-strategize-panel/20 rounded-lg p-3">
          <h4 className="text-sm font-semibold text-white mb-3">
            Progress
          </h4>

          <div className="space-y-2">
            {tasks.map(task => (
              <div key={task.id} className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  task.status === 'completed' ? 'bg-strategize-green' :
                  task.status === 'in_progress' ? 'bg-strategize-blue' :
                  'bg-strategize-orange'
                }`}></div>

                <div className="flex-1">
                  <div className="font-medium text-white text-xs">
                    {task.title}
                  </div>
                  <div className="text-xs text-strategize-muted">
                    {task.artifacts.length} artifacts
                  </div>
                </div>

                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="text-center text-strategize-muted py-4">
                <p className="text-xs">No tasks to track yet. Start by adding implementation tasks.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/60 to-strategize-panel/40">
        <h3 className="font-bold text-white">Maven Implementation</h3>
        <p className="text-xs text-strategize-muted mt-1">AI-powered development workflow</p>
      </div>

      {/* Tab Navigation */}
      <div className="p-4 border-b border-strategize-border/30">
        <div className="flex space-x-1 bg-strategize-panel/30 p-1 rounded-lg">
          {[
            { key: 'implement', label: 'Implement' },
            { key: 'output', label: 'Output' },
            { key: 'outcome', label: 'Outcome' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveView(key as any)}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${
                activeView === key
                  ? 'bg-strategize-blue text-white shadow-sm'
                  : 'text-strategize-muted hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeView === 'implement' && renderImplementView()}
        {activeView === 'output' && renderOutputView()}
        {activeView === 'outcome' && renderOutcomeView()}
      </div>
    </div>
  );
};