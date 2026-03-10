import { useState, useEffect } from 'react';
import { useAppContext } from '../AppContext';
import { Teacher } from '../types';
import { X, User, BookOpen, Clock, Calendar, AlignLeft } from 'lucide-react';
import { clsx } from 'clsx';

interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingTeacher?: Teacher;
}

const DAYS_OF_WEEK = [
  { id: 0, label: 'Sun' },
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
];

export default function TeacherModal({ isOpen, onClose, existingTeacher }: TeacherModalProps) {
  const { addTeacher, updateTeacher, deleteTeacher } = useAppContext();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [time, setTime] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (existingTeacher) {
      setName(existingTeacher.name);
      setSubject(existingTeacher.subject);
      setTime(existingTeacher.time);
      setDaysOfWeek(existingTeacher.daysOfWeek);
      setDescription(existingTeacher.description || '');
    } else {
      setName('');
      setSubject('');
      setTime('');
      setDaysOfWeek([]);
      setDescription('');
    }
  }, [existingTeacher, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !time || daysOfWeek.length === 0) return;

    const teacherData = {
      name: name.trim(),
      subject: subject.trim(),
      time,
      daysOfWeek,
      description: description.trim() || undefined,
    };

    if (existingTeacher) {
      updateTeacher(existingTeacher.id, teacherData);
    } else {
      addTeacher(teacherData);
    }
    onClose();
  };

  const handleDelete = () => {
    if (existingTeacher && window.confirm('Are you sure you want to delete this teacher?')) {
      deleteTeacher(existingTeacher.id);
      onClose();
    }
  };

  const toggleDay = (dayId: number) => {
    setDaysOfWeek(prev => 
      prev.includes(dayId) 
        ? prev.filter(d => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b flex items-center justify-between bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800">
            {existingTeacher ? 'Edit Teacher' : 'Add Teacher'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
              <User size={14} className="mr-1.5" /> Teacher Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Mr. Smith"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                <BookOpen size={14} className="mr-1.5" /> Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Physics"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                <Clock size={14} className="mr-1.5" /> Time
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center">
              <Calendar size={14} className="mr-1.5" /> Days of Week
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map(day => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border",
                    daysOfWeek.includes(day.id)
                      ? "bg-blue-100 border-blue-200 text-blue-700"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {day.label}
                </button>
              ))}
            </div>
            {daysOfWeek.length === 0 && (
              <p className="text-xs text-rose-500 mt-1">Please select at least one day.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
              <AlignLeft size={14} className="mr-1.5" /> Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any notes about this class..."
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            {existingTeacher ? (
              <button
                type="button"
                onClick={handleDelete}
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
              >
                Delete
              </button>
            ) : (
              <div></div>
            )}
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || !subject.trim() || !time || daysOfWeek.length === 0}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {existingTeacher ? 'Save Changes' : 'Add Teacher'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
