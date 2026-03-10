import { useState, useEffect } from 'react';
import { useAppContext } from '../AppContext';
import { StudyEvent, EventType } from '../types';
import { format } from 'date-fns';
import { X, Calendar, Clock, BookOpen, Tag, AlignLeft, Trash2, Bell } from 'lucide-react';
import { clsx } from 'clsx';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: Date | null;
  existingEvent?: StudyEvent;
  defaultType?: EventType;
}

export default function EventModal({ isOpen, onClose, selectedDate, existingEvent, defaultType = 'homework' }: EventModalProps) {
  const { addEvent, updateEvent, deleteEvent } = useAppContext();
  
  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>(defaultType);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [reminderTime, setReminderTime] = useState<number | ''>('');

  useEffect(() => {
    if (existingEvent) {
      setTitle(existingEvent.title);
      setType(existingEvent.type);
      setDate(existingEvent.date);
      setTime(existingEvent.time || '');
      setSubject(existingEvent.subject || '');
      setDescription(existingEvent.description || '');
      setReminderTime(existingEvent.reminderTime || '');
    } else if (selectedDate) {
      setDate(format(selectedDate, 'yyyy-MM-dd'));
      setType(defaultType);
    }
  }, [existingEvent, selectedDate, defaultType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    const eventData = {
      title: title.trim(),
      type,
      date,
      time: time || undefined,
      subject: subject.trim() || undefined,
      description: description.trim() || undefined,
      completed: existingEvent ? existingEvent.completed : false,
      reminderTime: reminderTime === '' ? undefined : Number(reminderTime),
      notified: false,
    };

    if (existingEvent) {
      updateEvent(existingEvent.id, eventData);
    } else {
      addEvent(eventData);
    }
    onClose();
  };

  const handleDelete = () => {
    if (existingEvent && window.confirm('Are you sure you want to delete this event?')) {
      deleteEvent(existingEvent.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-semibold text-slate-800">
            {existingEvent ? 'Edit Event' : 'New Event'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type Selector */}
          <div className="flex space-x-2 p-1 bg-slate-100 rounded-xl">
            {(['homework', 'tuition', 'exam'] as EventType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={clsx(
                  "flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all",
                  type === t 
                    ? "bg-white text-slate-900 shadow-sm" 
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={type === 'homework' ? "Physics Chapter 4" : type === 'exam' ? "Math Mid-term" : "Chemistry Tuition"}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                  <Calendar size={14} className="mr-1.5" /> Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                  <Clock size={14} className="mr-1.5" /> Time (Optional)
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                  <BookOpen size={14} className="mr-1.5" /> Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Physics, Math"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                  <Bell size={14} className="mr-1.5" /> Reminder
                </label>
                <select
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                >
                  <option value="">No reminder</option>
                  <option value="15">15 mins before</option>
                  <option value="60">1 hour before</option>
                  <option value="1440">1 day before</option>
                </select>
              </div>
            </div>

            {type === 'homework' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center">
                  <AlignLeft size={14} className="mr-1.5" /> Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details about the assignment..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {existingEvent ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center px-4 py-2.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors font-medium"
              >
                <Trash2 size={18} className="mr-2" /> Delete
              </button>
            ) : (
              <div /> // Spacer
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
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors font-medium shadow-sm"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
