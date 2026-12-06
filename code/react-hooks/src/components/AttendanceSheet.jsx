// File: src/components/AttendanceSheet.jsx
// Checkboxes whose state is kept in the parent and saved by the custom hook.
function AttendanceSheet({ students, present, onToggle }) {
  return (
    <fieldset className="attendance">
      <legend>Attendance: BCA Semester 6</legend>
      {students.map((s) => (
        <label key={s.rollNo}>
          <input
            type="checkbox"
            checked={present.includes(s.rollNo)}
            onChange={() => onToggle(s.rollNo)}
          />
          {s.name}
        </label>
      ))}
    </fieldset>
  );
}

export default AttendanceSheet;
