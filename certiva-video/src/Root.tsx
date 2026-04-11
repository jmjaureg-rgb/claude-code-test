import "./index.css";
import { Composition } from "remotion";
import { CertivaPromo } from "./Overlay";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CertivaPromo"
        component={CertivaPromo}
        durationInFrames={8879}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
