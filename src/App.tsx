import { useState } from "react";
import "./App.css";
import LayTimes from "./components/lay-times/LayTimes";
import PortActivity from "./components/port-activity/PortActivity";

function App() {
  const [showPortActivity, setShowPortActivity] = useState(false);

  return (
    <div className="container">
      <LayTimes setShowPortActivity={setShowPortActivity} />
      <PortActivity showPortActivity={showPortActivity} />
    </div>
  );
}

export default App;
