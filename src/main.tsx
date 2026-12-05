import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyPerfClass} from './lib/device';

applyPerfClass();
createRoot(document.getElementById('root')!).render(<App />);
