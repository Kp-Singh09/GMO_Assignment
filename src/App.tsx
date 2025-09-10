import { useState } from 'react';
import './App.css';
import DynamicDataTable from './components/DynamicDataTable';

function App() {
  const [selectedArtworkIds, setSelectedArtworkIds] = useState<Set<number>>(new Set());

  return (
    <div className="App p-4">
      <h1 className="text-center text-primary mb-4">
        GrowMeOrganic Assignment
      </h1>

      <div className="card mb-4 text-center">
        <h2 className="text-xl font-bold">
            Total Items Selected: <span className="text-primary">{selectedArtworkIds.size}</span>
        </h2>
      </div>

      <DynamicDataTable
        selectedArtworkIds={selectedArtworkIds}
        setSelectedArtworkIds={setSelectedArtworkIds}
      />
    </div>
  );
}

export default App;