import React from 'react';
import AppRoutes from './routes/AppRoutes';

/**
 * App Component
 * This is the root component where global providers (like Auth or Theme) 
 * and the main routing logic reside.
 */
function App() {
  return (
    <div className="cleaning-bliss-app">
      {/* AppRoutes handles all the path logic: 
          /login, /admin/dashboard, etc. 
      */}
      <AppRoutes />
    </div>
  );
}

export default App;