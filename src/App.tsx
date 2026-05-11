import { Main } from "./windows/Main";
import { Settings } from "./windows/Settings";

function App() {
  const isSettings = window.location.pathname === "/settings";
  return isSettings ? <Settings /> : <Main />;
}

export default App;
