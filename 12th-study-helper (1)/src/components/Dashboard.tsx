import { useState } from 'react';
import { useAppContext } from '../AppContext';
import { format, isSameDay, isAfter, startOfDay, addDays, startOfWeek, subWeeks, addWeeks, isToday } from 'date-fns';
import { BookOpen, Calendar as CalendarIcon, Clock, CheckCircle2, Circle, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { clsx } from 'clsx';
import EventPreviewModal from './EventPreviewModal';
import EventModal from './EventModal';
import TeacherPreviewModal from './TeacherPreviewModal';
import { StudyEvent, Teacher } from '../types';
import { formatTime12hr } from '../utils/time';

export default function Dashboard() {
  const { events, teachers, toggleEventCompletion } = useAppContext();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [previewEvent, setPreviewEvent] = useState<StudyEvent | null>(null);
  const [editEvent, setEditEvent] = useState<StudyEvent | null>(null);
  const [previewTeacher, setPreviewTeacher] = useState<Teacher | null>(null);

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const nextWeek = () => setSelectedDate(addWeeks(selectedDate, 1));
  const prevWeek = () => setSelectedDate(subWeeks(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());

  const dayEvents = events.filter(ev => isSameDay(new Date(ev.date), selectedDate));
  
  const dayOfWeek = selectedDate.getDay();
  const teacherTuitions = teachers
    .filter(t => t.daysOfWeek.includes(dayOfWeek))
    .map(t => ({
      id: `teacher-${t.id}-${format(selectedDate, 'yyyy-MM-dd')}`,
      title: `${t.name}'s Class`,
      type: 'tuition' as const,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: t.time,
      subject: t.subject,
      description: t.description,
      teacherId: t.id
    }));

  const tuitions = [...dayEvents.filter(ev => ev.type === 'tuition'), ...teacherTuitions].sort((a, b) => {
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time.localeCompare(b.time);
  });
  
  const homeworks = dayEvents.filter(ev => ev.type === 'homework');
  const exams = dayEvents.filter(ev => ev.type === 'exam');

  const upcomingExams = events
    .filter(ev => ev.type === 'exam' && isAfter(new Date(ev.date), startOfDay(selectedDate)) && !isSameDay(new Date(ev.date), selectedDate))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  const handleEventClick = (ev: StudyEvent) => {
    if (ev.teacherId) {
      const teacher = teachers.find(t => t.id === ev.teacherId);
      if (teacher) setPreviewTeacher(teacher);
    } else {
      setPreviewEvent(ev);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-2">{format(selectedDate, 'EEEE, MMMM do, yyyy')}</p>
        </div>
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
          <button onClick={prevWeek} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft size={20} className="text-slate-600" />
          </button>
          <button onClick={goToToday} className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
            Today
          </button>
          <button onClick={nextWeek} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronRight size={20} className="text-slate-600" />
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 overflow-x-auto">
        <div className="flex justify-between min-w-[500px] gap-2">
          {weekDays.map(day => {
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentDay = isToday(day);
            const hasEvents = events.some(ev => isSameDay(new Date(ev.date), day));
            
            return (
              <button
                key={day.toString()}
                onClick={() => setSelectedDate(day)}
                className={clsx(
                  "flex-1 flex flex-col items-center py-3 px-2 rounded-xl transition-all",
                  isSelected ? "bg-emerald-500 text-white shadow-md" : "hover:bg-slate-50 text-slate-600",
                  isCurrentDay && !isSelected && "bg-emerald-50 text-emerald-700 font-semibold"
                )}
              >
                <span className={clsx("text-xs font-medium uppercase tracking-wider mb-1", isSelected ? "text-emerald-100" : "text-slate-400")}>
                  {format(day, 'EEE')}
                </span>
                <span className="text-xl font-bold">{format(day, 'd')}</span>
                <div className="h-1.5 w-1.5 rounded-full mt-1.5">
                  {hasEvents && <div className={clsx("w-full h-full rounded-full", isSelected ? "bg-white" : "bg-emerald-400")} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tuitions.length > 0 && (
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg"><Clock className="text-blue-600" size={24} /></div>
              <h2 className="text-xl font-semibold text-slate-800">Tuitions</h2>
            </div>
            <div className="space-y-4">
              {tuitions.map(tuition => (
                <div key={tuition.id} onClick={() => handleEventClick(tuition)} className="flex items-start space-x-4 p-4 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-blue-200 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      {tuition.teacherId && <User size={14} className="text-blue-500" />}
                      <h3 className="font-medium text-slate-900">{tuition.title}</h3>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">{tuition.subject}</p>
                  </div>
                  {tuition.time && <span className="text-sm font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-md">{formatTime12hr(tuition.time)}</span>}
                </div>
              ))}
            </div>
          </section>
        )}

        {homeworks.length > 0 && (
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-emerald-50 rounded-lg"><BookOpen className="text-emerald-600" size={24} /></div>
              <h2 className="text-xl font-semibold text-slate-800">Homework</h2>
            </div>
            <div className="space-y-4">
              {homeworks.map(hw => (
                <div key={hw.id} onClick={() => handleEventClick(hw)} className={clsx("flex items-start space-x-4 p-4 rounded-xl border transition-colors cursor-pointer", hw.completed ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-slate-100 hover:border-emerald-200")}>
                  <button onClick={(e) => { e.stopPropagation(); toggleEventCompletion(hw.id); }} className="mt-0.5 focus:outline-none">
                    {hw.completed ? <CheckCircle2 className="text-emerald-500" size={20} /> : <Circle className="text-slate-300" size={20} />}
                  </button>
                  <div className="flex-1">
                    <h3 className={clsx("font-medium", hw.completed ? "text-slate-500 line-through" : "text-slate-900")}>{hw.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{hw.subject}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(exams.length > 0 || upcomingExams.length > 0) && (
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-rose-50 rounded-lg"><CalendarIcon className="text-rose-600" size={24} /></div>
              <h2 className="text-xl font-semibold text-slate-800">Exams</h2>
            </div>
            <div className="space-y-4">
              {exams.map(exam => (
                <div key={exam.id} onClick={() => handleEventClick(exam)} className="flex items-start space-x-4 p-4 rounded-xl bg-rose-50 border border-rose-100 cursor-pointer hover:border-rose-200 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-100 px-2 py-0.5 rounded">Selected Day</span>
                      <h3 className="font-medium text-rose-900">{exam.title}</h3>
                    </div>
                    <p className="text-sm text-rose-700 mt-1">{exam.subject}</p>
                  </div>
                  {exam.time && <span className="text-sm font-medium text-rose-700">{formatTime12hr(exam.time)}</span>}
                </div>
              ))}
              
              {upcomingExams.map(exam => (
                <div key={exam.id} onClick={() => handleEventClick(exam)} className="flex items-start space-x-4 p-4 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:border-slate-200 transition-colors">
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900">{exam.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {format(new Date(exam.date), 'MMM do')}
                      {exam.time && ` at ${formatTime12hr(exam.time)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tuitions.length === 0 && homeworks.length === 0 && exams.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-emerald-500" size={32} />
            </div>
            <h2 className="text-2xl font-semibold text-slate-800">No events for this day</h2>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              You don't have any tuitions, homework, or exams scheduled. Enjoy your free time!
            </p>
          </div>
        )}
      </div>

      {previewEvent && (
        <EventPreviewModal 
          event={previewEvent} 
          onClose={() => setPreviewEvent(null)} 
          onEdit={() => {
            setEditEvent(previewEvent);
            setPreviewEvent(null);
          }}
        />
      )}

      {editEvent && (
        <EventModal 
          isOpen={true} 
          onClose={() => setEditEvent(null)} 
          existingEvent={editEvent}
        />
      )}

      {previewTeacher && (
        <TeacherPreviewModal
          teacher={previewTeacher}
          onClose={() => setPreviewTeacher(null)}
          onEdit={() => {
            // We don't edit teachers from dashboard for now, just view
            setPreviewTeacher(null);
          }}
        />
      )}
    </div>
  );
}
