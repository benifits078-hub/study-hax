import { Teacher } from '../types';
import { X, User, BookOpen, Clock, Calendar, FileText, Edit2 } from 'lucide-react';
import { formatTime12hr } from '../utils/time';

interface TeacherPreviewModalProps {
  teacher: Teacher;
  onClose: () => void;
  onEdit: () => void;
}

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TeacherPreviewModal({ teacher, onClose, onEdit }: TeacherPreviewModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b flex items-start justify-between bg-blue-50 border-blue-100">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-blue-100 rounded-full text-blue-600">
              <User size={28} />
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-200 text-blue-800">
                  Teacher
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {teacher.name}
              </h2>
              <div className="flex flex-wrap gap-2 mt-3 text-sm">
                <span className="flex items-center text-slate-600 font-medium bg-white px-2.5 py-1 rounded-md shadow-sm border border-slate-200/60">
                  <BookOpen size={14} className="mr-1.5 text-blue-600" />
                  {teacher.subject}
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
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Clock className="text-slate-400 mr-3" size={20} />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</p>
                <p className="font-medium">{formatTime12hr(teacher.time)}</p>
              </div>
            </div>
            
            <div className="flex items-center text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Calendar className="text-slate-400 mr-3" size={20} />
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Days</p>
                <p className="font-medium text-sm">
                  {teacher.daysOfWeek.map(d => DAYS_OF_WEEK[d].substring(0, 3)).join(', ')}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 min-h-[120px]">
            <div className="flex items-center mb-2">
              <FileText className="text-slate-400 mr-2" size={18} />
              <h3 className="font-semibold text-slate-800">Description</h3>
            </div>
            {teacher.description ? (
              <p className="text-slate-600 whitespace-pre-wrap leading-relaxed pl-6">
                {teacher.description}
              </p>
            ) : (
              <p className="text-slate-400 italic pl-6">No description provided.</p>
            )}
          </div>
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
            className="flex items-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors font-medium shadow-sm"
          >
            <Edit2 size={18} className="mr-2" /> Edit Details
          </button>
        </div>
      </div>
    </div>
  );
}
