import { createRoot } from "react-dom/client";
import TimelineBlock from "./components/TimelineBlock";
import { sampleSegments } from "./components/timelineData";
import "./styles/timeline.scss";

const root = createRoot(document.getElementById("root")!);
root.render(<TimelineBlock segments={sampleSegments} />);
