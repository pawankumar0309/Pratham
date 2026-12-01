import { useState } from 'react';
import { AdminCmsPage } from './pages/AdminCmsPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const [route, setRoute] = useState<'home' | 'admin'>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'home'
  );

  const navigate = (next: 'home' | 'admin') => {
    window.history.pushState({}, '', next === 'admin' ? '/admin' : '/');
    setRoute(next);
  };

  return route === 'admin' ? (
    <AdminCmsPage onBackHome={() => navigate('home')} />
  ) : (
    <HomePage onOpenAdmin={() => navigate('admin')} />
  );
}

export default App;
