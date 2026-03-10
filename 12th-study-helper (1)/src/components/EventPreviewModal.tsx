import { StudyEvent } from '../types';
import { X, Calendar, Clock, BookOpen, FileText, CheckCircle2, Circle, Edit2, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { useAppContext } from '../AppContext';
import { formatTime12hr } from '../utils/time';

interface EventPreviewModalProps {
  event: StudyEvent;
  onClose: () => void;
  onEdit: () => void;
}

export default function EventPreviewModal({ event, onClose, onEdit }: EventPreviewModalProps) {
  const { toggleEventCompletion } = useAppContext();

  const getEventColor = (type: string) => {
    switch (type) {
      case 'tuition': return 'text-blue-600';
      case 'homework': return 'text-emerald-600';
      case 'exam': return 'text-rose-600';
      default: return 'text-slate-600';
    }
  };

  const getEventBg = (type: string, completed?: boolean) => {
    if (completed) return 'bg-emerald-50 border-emerald-100';
    switch (type) {
      case 'tuition': return 'bg-blue-50 border-blue-100';
      case 'homework': return 'bg-emerald-50 border-emerald-100';
      case 'exam': return 'bg-rose-50 border-rose-100';
      default: return 'bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={clsx(
          "px-6 py-5 border-b flex items-start justify-between",
          getEventBg(event.type, event.completed)
        )}>
          <div className="flex items-start space-x-4">
            {event.type === 'homework' && (
              <button 
                onClick={() => toggleEventCompletion(event.id)}
                className="mt-1 focus:outline-none transition-transform hover:scale-110"
              >
                {event.completed ? (
                  <CheckCircle2 className="text-emerald-500" size={28} />
                ) : (
                  <Circle className="text-slate-300 hover:text-emerald-400" size={28} />
                )}
              </button>
            )}
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className={clsx("text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded", 
                  event.type === 'tuition' ? 'bg-blue-100 text-blue-700' :
                  event.type === 'homework' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-rose-100 text-rose-700'
                )}>
                  {event.type}
                </span>
              </div>
              <h2 className={clsx(
                "text-2xl font-bold tracking-tight",
                event.completed ? "text-slate-500 line-through" : "text-slate-900"
              )}>
                {event.title}
              </h2>
              <div className="flex flex-wrap gap-2 mt-3 text-sm">
                {event.subject && (
                  <span className="flex items-center text-slate-600 font-medium bg-white px-2.5 py-1 rounded-md shadow-sm border border-slate-200/60">
                    <BookOpen size={14} className={clsx("mr-1.5", getEventColor(event.type))} />
                    {event.subject}
                  </span>
                )}
                <span className={clsx(
                  "flex items-center font-medium bg-white px-2.5 py-1 rounded-md shadow-sm border border-slate-200/60",
                  event.completed ? "text-slate-500" : "text-slate-700"
                )}>
                  <Calendar size={14} className="mr-1.5 text-slate-400" />
                  {format(new Date(event.date), 'EEEE, MMMM do')}
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white/50 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {event.time && (
            <div className="flex items-center text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Clock className="text-slate-400 mr-3" size={20} />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</p>
                <p className="font-medium">{formatTime12hr(event.time)}</p>
              </div>
            </div>
          )}

          {event.reminderTime && (
            <div className="flex items-center text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Tag className="text-slate-400 mr-3" size={20} />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reminder</p>
                <p className="font-medium">
                  {event.reminderTime === 15 && '15 minutes before'}
                  {event.reminderTime === 60 && '1 hour before'}
                  {event.reminderTime === 1440 && '1 day before'}
                </p>
              </div>
            </div>
          )}

          {(event.description || event.type === 'homework') && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 min-h-[120px]">
              <div className="flex items-center mb-2">
                <FileText className="text-slate-400 mr-2" size={18} />
                <h3 className="font-semibold text-slate-800">Description</h3>
              </div>
              {event.description ? (
                <p className="text-slate-600 whitespace-pre-wrap leading-relaxed pl-6">
                  {event.description}
                </p>
              ) : (
                <p className="text-slate-400 italic pl-6">No description provided.</p>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors font-medium"
          >
            Close
          </button>
          <button
            onClick={onEdit}
            className="flex items-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors font-medium shadow-sm"
          >
            <Edit2 size={18} className="mr-2" /> Edit Details
          </button>
        </div>
      </div>
    </div>
  );
}
