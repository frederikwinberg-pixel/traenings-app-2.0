import React, { useEffect, useState } from "react";

// Utility
const uid = () => Math.random().toString(36).slice(2);
const deepClone = (x) => JSON.parse(JSON.stringify(x));

// Starter data
const defaultDays = [
  {
    id: uid(),
    name: "Upper A",
    exercises: [
      { id: uid(), name: "Seated Flat Chest Press", kg: 35, reps: 8, sets: [0, 0, 0], progressed: false },
      { id: uid(), name: "Seated Row", kg: 62, reps: 8, sets: [0, 0, 0], progressed: false },
      { id: uid(), name: "Lateral Delt Machine", kg: 42, reps: 10, sets: [0, 0, 0], progressed: false }
    ]
  },
  {
    id: uid(),
    name: "Upper B",
    exercises: [
      { id: uid(), name: "Incline DB Press", kg: 38, reps: 8, sets: [0, 0, 0], progressed: false },
      { id: uid(), name: "Pull-Ups", kg: 30, reps: 8, sets: [0, 0, 0], progressed: false },
      { id: uid(), name: "Pec Fly", kg: 57, reps: 10, sets: [0, 0, 0], progressed: false }
    ]
  }
];

// Build templates by exercise name
const buildTemplates = (days) => {
  const t = {};
  days.forEach((d) =>
    d.exercises.forEach((ex) => {
      if (!t[ex.name]) {
        t[ex.name] = { kg: ex.kg, reps: ex.reps, numSets: ex.sets.length, nextInc: 2 };
      }
    })
  );
  return t;
};

export default function App() {
  const [days, setDays] = useState(() => {
    const saved = localStorage.getItem("tracker_days");
    return saved ? JSON.parse(saved) : defaultDays;
  });
  const [templates, setTemplates] = useState(() => {
    const saved = localStorage.getItem("tracker_templates");
    return saved ? JSON.parse(saved) : buildTemplates(defaultDays);
  });

  // Persist
  useEffect(() => {
    localStorage.setItem("tracker_days", JSON.stringify(days));
  }, [days]);
  useEffect(() => {
    localStorage.setItem("tracker_templates", JSON.stringify(templates));
  }, [templates]);

  // Update template globally
  const updateTemplate = (name, patch) => {
    setTemplates((prev) => {
      const t = { ...prev, [name]: { ...prev[name], ...patch } };
      return t;
    });
  };

  // Add/remove day
  const addDay = () => setDays((prev) => [...prev, { id: uid(), name: "Ny dag", exercises: [] }]);
  const removeDay = (id) => setDays((prev) => prev.filter((d) => d.id !== id));

  // Add/remove exercise
  const addExercise = (dayId) =>
    setDays((prev) => {
      const d = deepClone(prev);
      const day = d.find((x) => x.id === dayId);
      day.exercises.push({ id: uid(), name: "Ny øvelse", kg: 0, reps: 10, sets: [0], progressed: false });
      return d;
    });
  const removeExercise = (dayId, exId) =>
    setDays((prev) => {
      const d = deepClone(prev);
      const day = d.find((x) => x.id === dayId);
      day.exercises = day.exercises.filter((e) => e.id !== exId);
      return d;
    });

  // Auto progression
  useEffect(() => {
    const d = deepClone(days);
    let changed = false;
    d.forEach((day) => {
      day.exercises.forEach((ex) => {
        const tpl = templates[ex.name];
        if (!tpl) return;
        const allHit = ex.sets.every((v) => v === tpl.reps && v > 0);
        if (allHit && !ex.progressed) {
          const inc = tpl.nextInc;
          updateTemplate(ex.name, { kg: tpl.kg + inc, nextInc: inc === 2 ? 3 : 2 });
          ex.progressed = true;
          changed = true;
        }
      });
    });
    if (changed) setDays(d);
  }, [days]);

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold mb-2">Workout Tracker</h1>
      <button className="bg-green-600 px-3 py-1 rounded" onClick={addDay}>+ Ny dag</button>
      {days.map((day) => (
        <div key={day.id} className="bg-gray-800 p-3 rounded-xl mt-4">
          <div className="flex justify-between items-center mb-2">
            <input
              value={day.name}
              onChange={(e) =>
                setDays((prev) => {
                  const d = deepClone(prev);
                  d.find((x) => x.id === day.id).name = e.target.value;
                  return d;
                })
              }
              className="bg-transparent border-b border-gray-500"
            />
            <button className="bg-red-600 px-2 py-1 rounded" onClick={() => removeDay(day.id)}>🗑️</button>
          </div>
          {day.exercises.map((ex) => (
            <div key={ex.id} className="bg-gray-700 p-2 rounded mb-2">
              <input
                value={ex.name}
                onChange={(e) =>
                  setDays((prev) => {
                    const d = deepClone(prev);
                    const ex2 = d.find((x) => x.id === day.id).exercises.find((x) => x.id === ex.id);
                    ex2.name = e.target.value;
                    return d;
                  })
                }
                className="bg-transparent border-b border-gray-500 w-full mb-1"
              />
              <div className="flex gap-2 mb-1">
                <input
                  type="number"
                  value={ex.kg}
                  onChange={(e) => {
                    ex.kg = Number(e.target.value);
                    updateTemplate(ex.name, { kg: ex.kg });
                    setDays([...days]);
                  }}
                  className="w-16 text-center bg-gray-600 rounded"
                />
                <input
                  type="number"
                  value={ex.reps}
                  onChange={(e) => {
                    ex.reps = Number(e.target.value);
                    updateTemplate(ex.name, { reps: ex.reps });
                    setDays([...days]);
                  }}
                  className="w-16 text-center bg-gray-600 rounded"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {ex.sets.map((s, i) => (
                  <input
                    key={i}
                    type="number"
                    value={s}
                    onChange={(e) => {
                      ex.sets[i] = Number(e.target.value);
                      setDays([...days]);
                    }}
                    className="w-16 text-center bg-gray-600 rounded"
                  />
                ))}
                <button onClick={() => { ex.sets.push(0); updateTemplate(ex.name, { numSets: ex.sets.length }); setDays([...days]); }} className="bg-green-600 px-2 rounded">＋</button>
                <button onClick={() => { ex.sets.pop(); updateTemplate(ex.name, { numSets: ex.sets.length }); setDays([...days]); }} className="bg-yellow-600 px-2 rounded">－</button>
                <button onClick={() => removeExercise(day.id, ex.id)} className="bg-red-600 px-2 rounded">🗑️</button>
              </div>
            </div>
          ))}
          <button className="bg-green-600 px-2 py-1 rounded" onClick={() => addExercise(day.id)}>+ Tilføj øvelse</button>
        </div>
      ))}
    </div>
  );
}
