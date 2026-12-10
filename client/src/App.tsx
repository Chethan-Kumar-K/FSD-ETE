import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { RootLayout } from './components/RootLayout';
import { ShuffleStudioPage } from './pages/ShuffleStudioPage';
import { LibraryAuditorPage } from './pages/LibraryAuditorPage';
import { SavedQueuesPage } from './pages/SavedQueuesPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Navigate to="/shuffle" replace />} />
          <Route path="shuffle" element={<ShuffleStudioPage />} />
          <Route path="auditor" element={<LibraryAuditorPage />} />
          <Route path="queues" element={<SavedQueuesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
