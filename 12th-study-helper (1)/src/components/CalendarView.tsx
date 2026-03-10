import { useState } from 'react';
import { useAppContext } from '../AppContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Clock, BookOpen, Calendar as CalendarIcon, User } from 'lucide-react';
import { clsx } from 'clsx';
import EventModal from './EventModal';
import EventPreviewModal from './EventPreviewModal';
import TeacherPreviewModal from './TeacherPreviewModal';
import { StudyEvent, Teacher } from '../types';
import { formatTime12hr } from '../utils/time';

export default function CalendarView() {
  const { events, teachers } = useAppContext();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<StudyEvent | undefined>(undefined);
  const [previewEvent, setPreviewEvent] = useState<StudyEvent | null>(null);
  const [previewTeacher, setPreviewTeacher] = useState<Teacher | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(undefined);
    setIsModalOpen(true);
  };

  const handleEventClick = (e: React.MouseEvent, event: StudyEvent) => {
    e.stopPropagation();
    if (event.teacherId) {
      const teacher = teachers.find(t => t.id === event.teacherId);
      if (teacher) setPreviewTeacher(teacher);
    } else {
      setPreviewEvent(event);
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'tuition': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'homework': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'exam': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Calendar</h1>
        <button 
          onClick={() => {
            setSelectedDate(new Date());
            setSelectedEvent(undefined);
            setIsModalOpen(true);
          }}
          className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span className="font-medium hidden sm:inline">Add Event</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        {/* Calendar Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xl font-semibold text-slate-800">
            {format(currentDate, dateFormat)}
          </h2>
          <div className="flex space-x-2">
            <button onClick={prevMonth} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
              <ChevronLeft size={20} className="text-slate-600" />
            </button>
            <button onClick={nextMonth} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
              <ChevronRight size={20} className="text-slate-600" />
            </button>
          </div>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 grid grid-cols-7 grid-rows-5 md:grid-rows-6 bg-slate-200 gap-px">
          {days.map((day, i) => {
            const dayEvents = events.filter(ev => isSameDay(new Date(ev.date), day));
            
            const dayOfWeek = day.getDay();
            const teacherTuitions = teachers
              .filter(t => t.daysOfWeek.includes(dayOfWeek))
              .map(t => ({
                id: `teacher-${t.id}-${format(day, 'yyyy-MM-dd')}`,
                title: `${t.name}'s Class`,
                type: 'tuition' as const,
                date: format(day, 'yyyy-MM-dd'),
                time: t.time,
                subject: t.subject,
                description: t.description,
                teacherId: t.id
              }));

            const allDayEvents = [...dayEvents, ...teacherTuitions].sort((a, b) => {
              if (!a.time) return 1;
              if (!b.time) return -1;
              return a.time.localeCompare(b.time);
            });

            return (
              <div
                key={day.toString()}
                onClick={() => handleDayClick(day)}
                className={clsx(
                  "bg-white min-h-[100px] p-2 transition-colors cursor-pointer hover:bg-slate-50",
                  !isSameMonth(day, monthStart) && "text-slate-400 bg-slate-50/50",
                  isSameDay(day, new Date()) && "bg-emerald-50/30"
                )}
              >
                <div className="flex justify-between items-start">
                  <span className={clsx(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    isSameDay(day, new Date()) ? "bg-emerald-500 text-white" : "text-slate-700"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                
                <div className="mt-2 flex flex-col gap-1 overflow-y-auto max-h-[80px] no-scrollbar">
                  {allDayEvents.map(event => (
                    <div
                      key={event.id}
                      onClick={(e) => handleEventClick(e, event)}
                      className={clsx(
                        "text-xs px-2 py-1 rounded-md truncate border flex items-center",
                        getEventColor(event.type)
                      )}
                      title={event.title}
                    >
                      {event.teacherId && <User size={10} className="mr-1 opacity-70" />}
                      {event.time && <span className="mr-1 opacity-75">{formatTime12hr(event.time)}</span>}
                      <span className="truncate">{event.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isModalOpen && (
        <EventModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          selectedDate={selectedDate}
          existingEvent={selectedEvent}
        />
      )}

      {previewEvent && (
        <EventPreviewModal 
          event={previewEvent} 
          onClose={() => setPreviewEvent(null)} 
          onEdit={() => {
            setSelectedEvent(previewEvent);
            setPreviewEvent(null);
            setIsModalOpen(true);
          }}
        />
      )}

      {previewTeacher && (
        <TeacherPreviewModal
          teacher={previewTeacher}
          onClose={() => setPreviewTeacher(null)}
          onEdit={() => {
            setPreviewTeacher(null);
          }}
        />
      )}
    </div>
  );
}
