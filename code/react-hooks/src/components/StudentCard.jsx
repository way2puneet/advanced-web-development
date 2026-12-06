// File: src/components/StudentCard.jsx
// A presentational component: it only displays the props it receives.
function StudentCard({ name, rollNo, city, marks, present }) {
  return (
    <article className={present ? 'card present' : 'card'}>
      <h3>{name}</h3>
      <p>{rollNo} &middot; {city}</p>
      <p>Marks: <strong>{marks}</strong></p>
      <p className="tag">{present ? 'Present' : 'Absent'}</p>
    </article>
  );
}

export default StudentCard;
