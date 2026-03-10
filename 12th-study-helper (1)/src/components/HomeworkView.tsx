import { useState } from 'react';
import { useAppContext } from '../AppContext';
import { BookOpen, CheckCircle2, Circle, Edit2, Plus, Clock, FileText, AlertCircle, ArrowUpDown } from 'lucide-react';
import { clsx } from 'clsx';
import { format, isBefore, startOfDay } from 'date-fns';
import EventPreviewModal from './EventPreviewModal';
import EventModal from './EventModal';
import { StudyEvent } from '../types';
import { formatTime12hr } from '../utils/time';

export default function HomeworkView() {
  const { events, toggleEventCompletion } = useAppContext();
  const [previewHomework, setPreviewHomework] = useState<StudyEvent | null>(null);
  const [editHomework, setEditHomework] = useState<StudyEvent | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'date-asc' | 'date-desc' | 'status'>('date-asc');

  const homeworks = events.filter(ev => ev.type === 'homework');
  
  const sortedHomeworks = [...homeworks].sort((a, b) => {
    if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortBy === 'status') return (a.completed === b.completed ? 0 : a.completed ? 1 : -1);
    return 0;
  });

  const pendingHomeworks = sortedHomeworks.filter(hw => !hw.completed);
  const completedHomeworks = sortedHomeworks.filter(hw => hw.completed);

  const handlePreview = (hw: StudyEvent) => {
    setPreviewHomework(hw);
  };

  const renderHomeworkCard = (hw: StudyEvent) => {
    const isOverdue = !hw.completed && isBefore(new Date(hw.date), startOfDay(new Date()));

    return (
      <div 
        key={hw.id}
        onClick={() => handlePreview(hw)}
        className={clsx(
          "bg-white rounded-2xl p-5 border shadow-sm cursor-pointer transition-all hover:shadow-md",
          hw.completed ? "border-emerald-100 bg-emerald-50/30" : 
          isOverdue ? "border-rose-200 bg-rose-50/30" : "border-slate-200 hover:border-emerald-300"
        )}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                toggleEventCompletion(hw.id);
              }}
              className="mt-1 focus:outline-none transition-transform hover:scale-110"
            >
              {hw.completed ? (
                <CheckCircle2 className="text-emerald-500" size={24} />
              ) : (
                <Circle className={clsx("text-slate-300 hover:text-emerald-400", isOverdue && "text-rose-300")} size={24} />
              )}
            </button>
            <div>
              <h3 className={clsx(
                "text-lg font-semibold",
                hw.completed ? "text-slate-500 line-through" : "text-slate-900"
              )}>
                {hw.title}
              </h3>
              <div className="flex items-center space-x-3 mt-2 text-sm">
                <span className="flex items-center text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                  <BookOpen size={14} className="mr-1.5" />
                  {hw.subject || 'General'}
                </span>
                <span className={clsx(
                  "flex items-center px-2 py-1 rounded-md font-medium",
                  isOverdue ? "text-rose-700 bg-rose-100" : "text-slate-500 bg-slate-100"
                )}>
                  <Clock size={14} className="mr-1.5" />
                  {format(new Date(hw.date), 'MMM do, yyyy')}
                  {hw.time && ` • ${formatTime12hr(hw.time)}`}
                </span>
                {isOverdue && (
                  <span className="flex items-center text-rose-700 font-medium bg-rose-100 px-2 py-1 rounded-md">
                    <AlertCircle size={14} className="mr-1.5" /> Overdue
                  </span>
                )}
              </div>
              {hw.description && (
                <p className="text-slate-600 mt-3 text-sm line-clamp-2 flex items-start">
                  <FileText size={16} className="mr-2 mt-0.5 shrink-0 text-slate-400" />
                  {hw.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Homework</h1>
          <p className="text-slate-500 mt-2">Track and manage your assignments</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl shadow-sm p-1">
            <ArrowUpDown size={16} className="text-slate-400 ml-2 mr-1" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none py-1.5 pr-8 pl-2 appearance-none cursor-pointer"
            >
              <option value="date-asc">Due Date (Asc)</option>
              <option value="date-desc">Due Date (Desc)</option>
              <option value="status">Status</option>
            </select>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl transition-colors shadow-sm"
          >
            <Plus size={20} />
            <span className="font-medium hidden sm:inline">Add Homework</span>
          </button>
        </div>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center">
            Pending Tasks
            <span className="ml-3 bg-slate-100 text-slate-600 text-sm py-0.5 px-2.5 rounded-full">
              {pendingHomeworks.length}
            </span>
          </h2>
          {pendingHomeworks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingHomeworks.map(renderHomeworkCard)}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded-2xl p-8 text-center">
              <CheckCircle2 className="mx-auto text-emerald-400 mb-3" size={32} />
              <p className="text-slate-600 font-medium">All caught up!</p>
              <p className="text-slate-500 text-sm mt-1">No pending homework assignments.</p>
            </div>
          )}
        </section>

        {completedHomeworks.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center opacity-80">
              Completed
              <span className="ml-3 bg-emerald-100 text-emerald-700 text-sm py-0.5 px-2.5 rounded-full">
                {completedHomeworks.length}
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-75 hover:opacity-100 transition-opacity">
              {completedHomeworks.map(renderHomeworkCard)}
            </div>
          </section>
        )}
      </div>

      {previewHomework && (
        <EventPreviewModal 
          event={previewHomework} 
          onClose={() => setPreviewHomework(null)} 
          onEdit={() => {
            setEditHomework(previewHomework);
            setPreviewHomework(null);
          }}
        />
      )}

      {(isAddModalOpen || editHomework) && (
        <EventModal 
          isOpen={true} 
          onClose={() => {
            setIsAddModalOpen(false);
            setEditHomework(null);
          }} 
          existingEvent={editHomework || undefined}
          defaultType="homework"
        />
      )}
    </div>
  );
}
