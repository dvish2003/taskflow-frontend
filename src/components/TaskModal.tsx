import React, { useState } from 'react';

interface Task {
  id?: string;
  title: string;
  description: string;
  status: string;
}

interface TaskModalProps {
  onClose: () => void;
  onSave: (task: Task) => void;
  initialData?: Task | null;
}

export default function TaskModal({ onClose, onSave, initialData }: TaskModalProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [status, setStatus] = useState(initialData?.status || 'PENDING');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ id: initialData?.id, title, description, status });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-white/20 rounded-3xl p-8 w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <h2 className="text-2xl font-bold text-white mb-6">
          {initialData ? 'Edit Task' : 'Create New Task'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Title</label>
            <input 
              required
              type="text" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Description</label>
            <textarea 
              required
              rows={4}
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Status</label>
            <select 
              value={status} 
              onChange={e => setStatus(e.target.value)}
              className="w-full bg-[#1f2937] border border-white/10 p-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500 appearance-none">
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all">Cancel</button>
            <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)]">Save Task</button>
          </div>
        </form>
      </div>
    </div>
  );
}
