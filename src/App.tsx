import React from "react";
// Router
import {
  BrowserRouter as Router,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
// Components
import Site from "./components/site/Site";
// Context
import { MemoryProvider } from "./contexts/MemoryContext";

const RoutedSite = () => (
  <Site
    location={useLocation()}
    arrival={useNavigationType()}
    navigate={useNavigate()}
  />
);

function App() {
  return (
    <MemoryProvider>
      <Router>
        <RoutedSite />
      </Router>
    </MemoryProvider>
  );
}

export default App;
