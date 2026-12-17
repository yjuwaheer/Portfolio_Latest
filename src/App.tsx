import React from "react";
// Router
import {
  BrowserRouter as Router,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
// Components
import Room from "./components/laptop/Room";
import Site from "./components/site/Site";
// Context
import { MemoryProvider } from "./contexts/MemoryContext";

const RoutedSite = () => {
  const location = useLocation();
  const arrival = useNavigationType();
  const navigate = useNavigate();

  return (
    <Room location={location} navigate={navigate}>
      <Site location={location} arrival={arrival} navigate={navigate} />
    </Room>
  );
};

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
