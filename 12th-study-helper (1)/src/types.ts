export type EventType = 'tuition' | 'homework' | 'exam';

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  daysOfWeek: number[]; // 0 = Sunday, 1 = Monday, etc.
  time: string; // HH:mm
  description?: string;
}

export interface StudyEvent {
  id: string;
  title: string;
  type: EventType;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  description?: string;
  subject?: string;
  completed?: boolean;
  reminderTime?: number; // minutes before the event
  notified?: boolean;
  teacherId?: string; // If this event is dynamically generated from a Teacher
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}
