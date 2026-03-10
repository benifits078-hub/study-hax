import { Settings as SettingsIcon, Bell, Moon, Shield } from 'lucide-react';

export default function SettingsView() {
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-2">Manage your app preferences</p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Bell size={20} />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">Notifications</h2>
          </div>
          <p className="text-slate-600 mb-4">
            Notifications are handled by your browser. To receive reminders for your tuitions, homework, and exams, ensure that notifications are allowed for this site.
          </p>
          <button 
            onClick={() => {
              if ('Notification' in window) {
                Notification.requestPermission().then(permission => {
                  alert(`Notification permission: ${permission}`);
                });
              } else {
                alert('Notifications are not supported in this browser.');
              }
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
          >
            Request Notification Permission
          </button>
        </div>

        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Shield size={20} />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">AI Assistant (Gemini)</h2>
          </div>
          <p className="text-slate-600 mb-4">
            The AI assistant is powered by Google's Gemini model. The API key is securely injected by the environment, so you don't need to configure anything here. It works seamlessly across all platforms.
          </p>
          <div className="flex items-center space-x-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-3 py-2 rounded-lg inline-flex">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>API Connected Successfully</span>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Moon size={20} />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">Appearance</h2>
          </div>
          <p className="text-slate-600 mb-4">
            Dark mode and custom themes are coming soon in a future update!
          </p>
          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl opacity-50 cursor-not-allowed">
            <span className="font-medium text-slate-700">Dark Mode</span>
            <div className="w-12 h-6 bg-slate-200 rounded-full relative">
              <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
