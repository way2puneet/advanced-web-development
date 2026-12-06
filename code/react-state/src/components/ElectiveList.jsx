// File: src/components/ElectiveList.jsx
import { useSelector, useDispatch } from 'react-redux';
import { electiveAdded, electiveRemoved, selectElectives, selectSubmitted, MAX_ELECTIVES }
  from '../store/electivesSlice.js';

const OPTIONS = ['Cloud Computing', 'Data Mining', 'Cyber Security', 'Mobile App Development'];

function ElectiveList() {
  const selected = useSelector(selectElectives);
  const submitted = useSelector(selectSubmitted);
  const dispatch = useDispatch();
  const full = selected.length === MAX_ELECTIVES;

  return (
    <section className="panel">
      <h2>Available Electives</h2>
      <ul className="options">
        {OPTIONS.map((name) => {
          const chosen = selected.includes(name);
          return (
            <li key={name}>
              <span>{name}</span>
              <button
                type="button"
                disabled={submitted || (!chosen && full)}
                onClick={() => dispatch(chosen ? electiveRemoved(name) : electiveAdded(name))}
              >
                {chosen ? 'Remove' : 'Add'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ElectiveList;
