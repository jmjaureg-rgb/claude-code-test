import "./index.css";
import { Composition } from "remotion";
import { CertivaShort } from "./Overlay";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CertivaShort"
        component={CertivaShort}
        durationInFrames={3849}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
