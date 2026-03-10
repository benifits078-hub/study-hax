import { useState } from 'react';
import { useAppContext } from '../AppContext';
import { Teacher } from '../types';
import { Plus, User, BookOpen, Clock, Calendar } from 'lucide-react';
import { formatTime12hr } from '../utils/time';
import TeacherModal from './TeacherModal';
import TeacherPreviewModal from './TeacherPreviewModal';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function TuitionView() {
  const { teachers } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | undefined>(undefined);
  const [previewTeacher, setPreviewTeacher] = useState<Teacher | null>(null);

  const handleAddTeacher = () => {
    setSelectedTeacher(undefined);
    setIsModalOpen(true);
  };

  const handleTeacherClick = (teacher: Teacher) => {
    setPreviewTeacher(teacher);
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Tuitions</h1>
          <p className="text-slate-500 mt-2">Manage your teachers and class schedules</p>
        </div>
        <button
          onClick={handleAddTeacher}
          className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md font-medium"
        >
          <Plus size={20} />
          <span>Add Teacher</span>
        </button>
      </header>

      {teachers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="text-blue-500" size={32} />
          </div>
          <h2 className="text-2xl font-semibold text-slate-800">No teachers added yet</h2>
          <p className="text-slate-500 mt-2 max-w-md mx-auto mb-6">
            Add your teachers to keep track of your tuition schedules. They will automatically appear on your dashboard and calendar.
          </p>
          <button
            onClick={handleAddTeacher}
            className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 hover:bg-blue-100 px-5 py-2.5 rounded-xl transition-colors font-medium"
          >
            <Plus size={20} />
            <span>Add Your First Teacher</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map(teacher => (
            <div
              key={teacher.id}
              onClick={() => handleTeacherClick(teacher)}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-100 transition-colors">
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{teacher.name}</h3>
                    <p className="text-sm font-medium text-slate-500 flex items-center">
                      <BookOpen size={14} className="mr-1.5 text-blue-500" />
                      {teacher.subject}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex items-center text-sm text-slate-600">
                  <Clock size={16} className="mr-2.5 text-slate-400" />
                  <span className="font-medium">{formatTime12hr(teacher.time)}</span>
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <Calendar size={16} className="mr-2.5 text-slate-400" />
                  <div className="flex flex-wrap gap-1.5">
                    {teacher.daysOfWeek.map(d => (
                      <span key={d} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-medium">
                        {DAYS_OF_WEEK[d]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <TeacherModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          existingTeacher={selectedTeacher}
        />
      )}

      {previewTeacher && (
        <TeacherPreviewModal
          teacher={previewTeacher}
          onClose={() => setPreviewTeacher(null)}
          onEdit={() => {
            setSelectedTeacher(previewTeacher);
            setPreviewTeacher(null);
            setIsModalOpen(true);
          }}
        />
      )}
    </div>
  );
}
