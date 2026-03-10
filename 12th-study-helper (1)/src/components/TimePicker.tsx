import { useState, useEffect } from 'react';
import { clsx } from 'clsx';

interface TimePickerProps {
  value: string; // 24-hour format "HH:mm"
  onChange: (value: string) => void;
  className?: string;
  required?: boolean;
}

export default function TimePicker({ value, onChange, className, required }: TimePickerProps) {
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [ampm, setAmpm] = useState('AM');

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':');
      const hInt = parseInt(h, 10);
      setHour((hInt % 12 || 12).toString());
      setMinute(m);
      setAmpm(hInt >= 12 ? 'PM' : 'AM');
    } else {
      setHour('');
      setMinute('');
      setAmpm('AM');
    }
  }, [value]);

  const handleUpdate = (newH: string, newM: string, newAP: string) => {
    setHour(newH);
    setMinute(newM);
    setAmpm(newAP);

    if (newH && newM) {
      let h24 = parseInt(newH, 10);
      if (newAP === 'PM' && h24 < 12) h24 += 12;
      if (newAP === 'AM' && h24 === 12) h24 = 0;
      onChange(`${h24.toString().padStart(2, '0')}:${newM.padStart(2, '0')}`);
    } else {
      onChange('');
    }
  };

  return (
    <div className={clsx("flex items-center space-x-2", className)}>
      <select
        value={hour}
        onChange={(e) => handleUpdate(e.target.value, minute || '00', ampm)}
        required={required}
        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none text-center"
      >
        <option value="" disabled>HH</option>
        {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
          <option key={h} value={h.toString()}>{h.toString().padStart(2, '0')}</option>
        ))}
      </select>
      <span className="text-slate-400 font-bold">:</span>
      <select
        value={minute}
        onChange={(e) => handleUpdate(hour || '12', e.target.value, ampm)}
        required={required}
        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none text-center"
      >
        <option value="" disabled>MM</option>
        {Array.from({ length: 60 }, (_, i) => i).map(m => {
          const mStr = m.toString().padStart(2, '0');
          return <option key={mStr} value={mStr}>{mStr}</option>;
        })}
      </select>
      <select
        value={ampm}
        onChange={(e) => handleUpdate(hour, minute, e.target.value)}
        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none text-center font-medium"
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}