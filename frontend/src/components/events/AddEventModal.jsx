import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import ApiService from '../../services/api';

const AddEventModal = ({ onClose, onAdd, clubId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [conflicts, setConflicts] = useState([]);
  const [conflictAcknowledged, setConflictAcknowledged] = useState(false);
  const [conflictCheckError, setConflictCheckError] = useState('');

  // Check all clubs whenever the selected date/time changes.
  useEffect(() => {
    if (!date || !time) {
      setConflicts([]);
      setConflictAcknowledged(false);
      setConflictCheckError('');
      return undefined;
    }

    let active = true;
    setCheckingConflicts(true);
    setConflictCheckError('');
    setConflictAcknowledged(false);

    ApiService.checkEventConflicts({ date, time })
      .then((response) => {
        if (!active) return;
        const payload = response.data?.data || response.data;
        setConflicts(payload?.conflicts || []);
      })
      .catch((error) => {
        if (!active) return;
        setConflicts([]);
        setConflictCheckError(error.response?.data?.message || 'Could not check the schedule. The server will still validate when you submit.');
      })
      .finally(() => {
        if (active) setCheckingConflicts(false);
      });

    return () => { active = false; };
  }, [date, time]);

  const submitEvent = async (confirmConflict = false) => {
    if (!title.trim() || !venue.trim() || !date || !time || !clubId) {
      alert('Please fill in all required fields. If issue persists, you must be an admin of a club.');
      return;
    }

    setLoading(true);
    const result = await onAdd({
      title: title.trim(), description, venue: venue.trim(), date, time, clubId,
      ...(confirmConflict ? { confirmConflict: true } : {})
    });

    if (result.success) {
      onClose();
    } else if (result.conflicts?.length) {
      // Covers the case where another admin creates a conflicting event
      // after the live check but before this event is submitted.
      setConflicts(result.conflicts);
      setConflictAcknowledged(false);
    } else {
      alert(result.error || 'Failed to add event');
    }
    setLoading(false);
  };

  const handleSubmit = () => {
    if (conflicts.length && !conflictAcknowledged) {
      setConflictAcknowledged(true);
      return;
    }
    submitEvent(conflicts.length > 0);
  };

  const formatTime = (value) => {
    const [hours, minutes] = value.split(':').map(Number);
    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-cream-card rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-display font-semibold text-ink">Add Event</h3>
          <button onClick={onClose} className="p-2 hover:bg-cream-dim rounded-full transition" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <input type="text" placeholder="Event Name *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-300" />
          <textarea placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-300" rows="3" />
          <input type="text" placeholder="Venue *" value={venue} onChange={(e) => setVenue(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-300" />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-300" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-300" />

          {checkingConflicts && <p className="text-sm text-ink-muted">Checking all community schedules…</p>}

          {conflictCheckError && <p className="text-sm text-amber-700">{conflictCheckError}</p>}

          {conflicts.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950" role="alert">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                Scheduling clash — another event is within 5 hours
              </div>
              <p className="text-sm mt-1 mb-3">These events are scheduled on the same day across Eventora communities:</p>
              <div className="space-y-2">
                {conflicts.map((event) => (
                  <div key={event._id} className="rounded-lg bg-white/80 p-3 text-sm">
                    <p className="font-semibold">{event.title}</p>
                    <p>{event.clubName} · {formatTime(event.time)}</p>
                    {event.venue && <p className="text-amber-800">{event.venue}</p>}
                  </div>
                ))}
              </div>
              <p className="text-xs mt-3">You can still schedule this event, but please confirm that the clash is intentional.</p>
              {conflictAcknowledged && <p className="text-sm font-semibold mt-2">Clash acknowledged. Press “Add Anyway” to continue.</p>}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading || checkingConflicts} className="w-full py-3 rounded-xl font-semibold text-white disabled:opacity-50 transition" style={{ background: '#6B4A63' }}>
            {loading ? 'Adding…' : conflicts.length && conflictAcknowledged ? 'Add Anyway' : conflicts.length ? 'Review Clash' : 'Add Event'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEventModal;
