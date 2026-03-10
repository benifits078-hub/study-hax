import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { StudyEvent, ChatMessage, Teacher } from './types';
import { format } from 'date-fns';

interface AppState {
  events: StudyEvent[];
  addEvent: (event: Omit<StudyEvent, 'id'>) => void;
  updateEvent: (id: string, event: Partial<StudyEvent>) => void;
  deleteEvent: (id: string) => void;
  toggleEventCompletion: (id: string) => void;
  chatHistory: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, 'id'>) => void;
  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, teacher: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

const initialEvents: StudyEvent[] = [
  {
    id: '1',
    title: 'Math Tuition',
    type: 'tuition',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '17:00',
    subject: 'Mathematics',
  },
  {
    id: '2',
    title: 'Physics Assignment',
    type: 'homework',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: 'Complete chapters 4 and 5 exercises.',
    subject: 'Physics',
    completed: false,
  },
  {
    id: '3',
    title: 'Chemistry Mid-term',
    type: 'exam',
    date: format(new Date(Date.now() + 86400000 * 2), 'yyyy-MM-dd'), // 2 days from now
    time: '09:00',
    subject: 'Chemistry',
  }
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<StudyEvent[]>(() => {
    const saved = localStorage.getItem('study_events');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialEvents;
      }
    }
    return initialEvents;
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('study_teachers');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('study_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('study_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      let updated = false;
      
      setEvents(prevEvents => {
        const newEvents = prevEvents.map(ev => {
          if (ev.reminderTime && !ev.notified && ev.time) {
            const eventDate = new Date(`${ev.date}T${ev.time}`);
            const timeDiff = eventDate.getTime() - now.getTime();
            const minutesDiff = timeDiff / (1000 * 60);

            if (minutesDiff > 0 && minutesDiff <= ev.reminderTime) {
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(`Reminder: ${ev.title}`, {
                  body: `${ev.type.toUpperCase()} - Starts in ${ev.reminderTime} minutes.`,
                });
              }
              updated = true;
              return { ...ev, notified: true };
            }
          }
          return ev;
        });
        return updated ? newEvents : prevEvents;
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const addEvent = (event: Omit<StudyEvent, 'id'>) => {
    const newEvent = { ...event, id: Math.random().toString(36).substr(2, 9) };
    setEvents(prev => [...prev, newEvent]);
  };

  const updateEvent = (id: string, updatedFields: Partial<StudyEvent>) => {
    setEvents(prev => prev.map(ev => ev.id === id ? { ...ev, ...updatedFields } : ev));
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(ev => ev.id !== id));
  };

  const toggleEventCompletion = (id: string) => {
    setEvents(prev => prev.map(ev => ev.id === id ? { ...ev, completed: !ev.completed } : ev));
  };

  const addChatMessage = (message: Omit<ChatMessage, 'id'>) => {
    const newMessage = { ...message, id: Math.random().toString(36).substr(2, 9) };
    setChatHistory(prev => [...prev, newMessage]);
  };

  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    const newTeacher = { ...teacher, id: Math.random().toString(36).substr(2, 9) };
    setTeachers(prev => [...prev, newTeacher]);
  };

  const updateTeacher = (id: string, updatedFields: Partial<Teacher>) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const deleteTeacher = (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider value={{ 
      events, addEvent, updateEvent, deleteEvent, toggleEventCompletion, 
      chatHistory, addChatMessage,
      teachers, addTeacher, updateTeacher, deleteTeacher
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
