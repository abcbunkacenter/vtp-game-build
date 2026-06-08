import { useGameStore } from './engine/vtpGameStore';
import { VTPGateway } from './components/VTPGateway';
import { VTPControlCenter } from './components/VTPControlCenter';
import { StillWaterBasin } from './world/StillWaterBasin';
import { ProtocolStatesView } from './components/ProtocolStatesView';

function App() {
  const { view } = useGameStore();

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#030208]">
      {view === 'gateway' && <VTPGateway />}
      {view === 'control-center' && <VTPControlCenter />}
      {view === 'still-water-basin' && <StillWaterBasin />}
      {view === 'protocol-states' && <ProtocolStatesView />}
    </div>
  );
}

export default App;
