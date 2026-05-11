import { Main } from "./windows/Main";
import { Settings } from "./windows/Settings";
import { History } from "./windows/History";

function App() {
  const path = window.location.pathname;
  if (path === "/settings") return <Settings />;
  if (path === "/history") return <History />;
  return <Main />;
}

export default App;
