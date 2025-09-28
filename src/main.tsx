import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

// Simple test component first
function TestApp() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>🚀 Persona Research Platform</h1>
      <p>✅ React is loading!</p>
      <p>✅ Vite is working!</p>
      <p>Now loading the main app...</p>
    </div>
  );
}

// Import the main app
import App from './App'

function AppWithTest() {
  const [showTest, setShowTest] = React.useState(true);
  
  React.useEffect(() => {
    // Show test for 3 seconds, then load main app
    const timer = setTimeout(() => setShowTest(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (showTest) {
    return <TestApp />;
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppWithTest />
  </React.StrictMode>,
) 