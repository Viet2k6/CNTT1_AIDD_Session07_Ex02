import {useEffect, useState} from 'react';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('Đang lưu...');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      setMessage(response.ok ? 'Đã đặt phòng' : result.error);
    } catch {
      setMessage('Không thể kết nối tới máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label>
        Phòng{' '}
        <select {...field('roomId')} disabled={submitting}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nội dung <input {...field('title')} disabled={submitting} />
      </label>
      <label>
        Ngày <input type="date" {...field('date')} disabled={submitting} />
      </label>
      <label>
        Từ <input type="time" {...field('startTime')} disabled={submitting} />
      </label>
      <label>
        Đến <input type="time" {...field('endTime')} disabled={submitting} />
      </label>
      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang lưu...' : 'Đặt phòng'}
      </button>
      <p>{message}</p>
    </form>
  );
}
