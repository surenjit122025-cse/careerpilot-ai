import { useState } from 'react';
import { Calendar, Clock, Video, MessageSquare, X, Send } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const TIME_SLOTS = [
  { value: '10:00 IST', label: '10:00 AM IST' },
  { value: '11:30 IST', label: '11:30 AM IST' },
  { value: '14:00 IST', label: '02:00 PM IST' },
  { value: '16:00 IST', label: '04:00 PM IST' },
  { value: '18:00 IST', label: '06:00 PM IST' },
];

function getDefaultDateString() {
  const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0];
}

export default function ScheduleInterviewModal({
  isOpen,
  candidateName,
  jobTitle,
  initialNotes = '',
  submitting = false,
  onClose,
  onConfirm,
}) {
  const [date, setDate] = useState(getDefaultDateString);
  const [timeSlot, setTimeSlot] = useState('14:00 IST');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/careerpilot-round1');
  const [notes, setNotes] = useState(initialNotes || 'Technical discussion on system design, core projects, and problem solving.');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return;
    onConfirm({
      interview_date: new Date(`${date}T10:00:00.000Z`).toISOString(),
      interview_time: timeSlot,
      meeting_link: meetingLink.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Schedule Candidate Interview"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Interview Round Invite
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Schedule with {candidateName || 'Candidate'}
            </h3>
            {jobTitle && <p className="text-xs text-slate-400 mt-0.5">{jobTitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scheduler"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              Interview Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Time Slot
            </label>
            <CustomSelect
              variant="glass"
              size="sm"
              value={timeSlot}
              onChange={setTimeSlot}
              options={TIME_SLOTS}
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mb-1">
            <Video className="w-3.5 h-3.5 text-indigo-400" />
            Meeting Link (Google Meet / Zoom)
          </label>
          <input
            type="url"
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            placeholder="https://meet.google.com/..."
            className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mb-1">
            <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
            Interviewer Notes & Round Focus
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Topics to cover, panelist instructions..."
            className="w-full p-3 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Sending Invite...' : 'Schedule & Notify Student'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
