// File: src/components/ElectiveSummary.jsx
import { useSelector, useDispatch } from 'react-redux';
import { electivesCleared, electivesSubmitted, selectElectives, selectSubmitted, MAX_ELECTIVES }
  from '../store/electivesSlice.js';
import { useAuth } from '../context/AuthContext.jsx';

function ElectiveSummary() {
  const selected = useSelector(selectElectives);
  const submitted = useSelector(selectSubmitted);
  const dispatch = useDispatch();
  const { user } = useAuth();

  return (
    <section className="panel">
      <h2>Your Selection</h2>
      <p>Selected ({selected.length}/{MAX_ELECTIVES}): {selected.join(', ') || 'none'}</p>
      {submitted ? (
        <p className="success" role="status">
          Thank you, {user.name}. Your electives have been submitted.
        </p>
      ) : (
        <div className="actions">
          <button type="button" disabled={selected.length !== MAX_ELECTIVES}
            onClick={() => dispatch(electivesSubmitted())}>Submit</button>
          <button type="button" onClick={() => dispatch(electivesCleared())}>Clear</button>
        </div>
      )}
    </section>
  );
}

export default ElectiveSummary;
