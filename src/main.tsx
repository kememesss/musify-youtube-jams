import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Album art and artist photos come from third-party CDNs and links go stale;
// swap any broken <img> for the bundled placeholder instead of a broken icon.
document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && !img.src.endsWith('/placeholder.svg')) {
      img.src = '/placeholder.svg';
    }
  },
  true,
);

createRoot(document.getElementById("root")!).render(<App />);
