import { loadFont } from "@remotion/google-fonts/Montserrat";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Font ────────────────────────────────────────────────────────────────────
const { fontFamily } = loadFont("normal", {
  subsets: ["latin"],
  weights: ["400", "600", "700", "800"],
});

// ─── Section timing (frames @ 30 fps) ────────────────────────────────────────
// Actual video durations:
// video1: 25.92 s = 778 f  | video2: 43.50 s = 1305 f | video3: 74.92 s = 2248 f
// video4: 72.58 s = 2177 f | video5: 34.90 s = 1047 f  | video6: 29.12 s =  874 f
// 5 transition cards × 90 f = 450 f  →  total: 8879 f (~4:55.97)
const TRANSITION_DURATION = 90; // 3 s each

const S1_START = 0;
const S1_DURATION = 778;

const T1_START = 778;   // after S1

const S2_START = 868;
const S2_DURATION = 1305;

const T2_START = 2173;  // after S2

const S3_START = 2263;
const S3_DURATION = 2248;

const T3_START = 4511;  // after S3

const S4_START = 4601;
const S4_DURATION = 2177;

const T4_START = 6778;  // after S4

const S5_START = 6868;
const S5_DURATION = 1047;

const T5_START = 7915;  // after S5

const S6_START = 8005;
const S6_DURATION = 874;

// ─── Logo watermark (present in every section) ───────────────────────────────
const LogoWatermark: React.FC = () => (
  <Img
    src={staticFile("logo.png")}
    style={{
      position: "absolute",
      bottom: 20,
      right: 20,
      width: 120,
      opacity: 1,
      zIndex: 100,
      background: "white",
      padding: 8,
      borderRadius: 8,
      pointerEvents: "none",
    }}
  />
);

// ─── Section 1 ───────────────────────────────────────────────────────────────
// Real camera. Only logo watermark.
const Section1: React.FC = () => (
  <AbsoluteFill>
    <Video
      src={staticFile("video1.mp4")}
      // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 2 ───────────────────────────────────────────────────────────────
// Avatar + 4 text cards sliding in from left one by one.

interface TextCardProps {
  text: string;
  startFrame: number;
}

const TextCard: React.FC<TextCardProps> = ({ text, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SLIDE_IN = 18; // 0.6 s
  const HOLD = 120; // 4 s
  const FADE_OUT = 18; // 0.6 s
  const TOTAL = SLIDE_IN + HOLD + FADE_OUT;

  const localFrame = frame - startFrame;

  // Don't render until this card's slot starts
  if (localFrame < 0 || localFrame > TOTAL) return null;

  const slideProgress = spring({
    fps,
    frame: localFrame,
    config: { damping: 200, stiffness: 200, mass: 0.5 },
    durationInFrames: SLIDE_IN,
  });

  const opacity = interpolate(
    localFrame,
    [0, SLIDE_IN, SLIDE_IN + HOLD, TOTAL],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateX = interpolate(slideProgress, [0, 1], [-700, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        bottom: 220,
        opacity,
        transform: `translateX(${translateX}px)`,
        backgroundColor: "rgba(0, 0, 0, 0.72)",
        borderRadius: 12,
        padding: "22px 36px",
        maxWidth: 740,
        borderLeft: "6px solid #2E75B6",
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          fontFamily,
          fontSize: 38,
          fontWeight: "700",
          color: "#ffffff",
          lineHeight: 1.35,
          display: "block",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const SECTION2_CARDS = [
  "Grabaciones en Zoom ≠ curso online",
  "LMS mal configurado",
  "Contenido que no se actualiza",
  "Baja completitud",
];

const Section2: React.FC = () => {
  const CARD_INTERVAL = 300; // ~10 s between cards; 4 × 300 = 1200 < 1305

  return (
    <AbsoluteFill>
      <Video
        src={staticFile("video2.mp4")}
        // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
      {SECTION2_CARDS.map((text, i) => (
        <TextCard key={text} text={text} startFrame={i * CARD_INTERVAL} />
      ))}
      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Section 3 ───────────────────────────────────────────────────────────────
// Picture-in-picture image overlay for Section 3.
interface PipImageProps {
  src: string;
  startFrame: number;
  holdDuration: number;
}

const PipImage: React.FC<PipImageProps> = ({ src, startFrame, holdDuration }) => {
  const frame = useCurrentFrame();
  const FADE = 20;
  const endFrame = startFrame + FADE + holdDuration + FADE;

  if (frame < startFrame || frame > endFrame) return null;

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + FADE, startFrame + FADE + holdDuration, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        bottom: 60,
        left: 60,
        width: 400,
        borderRadius: 8,
        boxShadow: "0 4px 32px rgba(0,0,0,0.65)",
        opacity,
        zIndex: 10,
        pointerEvents: "none",
      }}
    />
  );
};

// Avatar + title card at the start that fades in and out.
const Section3: React.FC = () => {
  const frame = useCurrentFrame();

  const FADE_IN = 60; // 2 s
  const HOLD = 90; // 3 s
  const FADE_OUT = 60; // 2 s

  const opacity = interpolate(
    frame,
    [0, FADE_IN, FADE_IN + HOLD, FADE_IN + HOLD + FADE_OUT],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill>
      <Video
        src={staticFile("video3.mp4")}
        // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            opacity,
            backgroundColor: "rgba(0, 0, 0, 0.60)",
            padding: "32px 64px",
            borderRadius: 16,
            textAlign: "center",
            maxWidth: 1200,
          }}
        >
          <span
            style={{
              fontFamily,
              fontSize: 68,
              fontWeight: "800",
              color: "#ffffff",
              lineHeight: 1.2,
              textShadow: "0 2px 16px rgba(0,0,0,0.4)",
              display: "block",
            }}
          >
            ¿Qué hace diferente a Certiva?
          </span>
        </div>
      </AbsoluteFill>

      {/* Picture-in-picture screenshots — bottom-left */}
      <PipImage src="LW1.png"     startFrame={200}  holdDuration={600} />
      <PipImage src="LW2.png"     startFrame={900}  holdDuration={600} />
      <PipImage src="Heygen.png"  startFrame={1600} holdDuration={500} />

      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Section 4 ───────────────────────────────────────────────────────────────
// Avatar + 5-step process diagram animating in every 8 s.

interface ProcessStepProps {
  label: string;
  index: number;
  isLast: boolean;
}

const ProcessStep: React.FC<ProcessStepProps> = ({ label, index, isLast }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const STEP_INTERVAL = 240; // 8 s
  const startFrame = index * STEP_INTERVAL;

  const progress = spring({
    fps,
    frame: frame - startFrame,
    config: { damping: 18, stiffness: 180, mass: 0.6 },
    durationInFrames: 24,
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const translateY = interpolate(progress, [0, 1], [36, 0]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: "#1F4E79",
          border: "2px solid #2E75B6",
          borderRadius: 10,
          padding: "18px 24px",
          minWidth: 190,
          textAlign: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.45)",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 26,
            fontWeight: "700",
            color: "#ffffff",
            display: "block",
            lineHeight: 1.3,
          }}
        >
          {label}
        </span>
      </div>
      {!isLast && (
        <span
          style={{
            fontSize: 28,
            color: "#2E75B6",
            margin: "0 10px",
            fontWeight: "bold",
            lineHeight: 1,
          }}
        >
          →
        </span>
      )}
    </div>
  );
};

const PROCESS_STEPS = [
  "1. Diagnóstico",
  "2. Contenido",
  "3. Producción",
  "4. Plataforma",
  "5. Lanzamiento",
];

const Section4: React.FC = () => (
  <AbsoluteFill>
    <Video
      src={staticFile("video4.mp4")}
      // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 140,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "nowrap",
        padding: "0 60px",
        pointerEvents: "none",
      }}
    >
      {PROCESS_STEPS.map((step, i) => (
        <ProcessStep
          key={step}
          label={step}
          index={i}
          isLast={i === PROCESS_STEPS.length - 1}
        />
      ))}
    </div>
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 5 ───────────────────────────────────────────────────────────────
// Real/avatar cuts. Subtle centered text at second 10.
const Section5: React.FC = () => {
  const frame = useCurrentFrame();

  const TEXT_START = 300; // 10 s into this section
  const FADE_IN = 20;
  const HOLD = 90; // 3 s
  const FADE_OUT = 20;

  const opacity = interpolate(
    frame,
    [
      TEXT_START,
      TEXT_START + FADE_IN,
      TEXT_START + FADE_IN + HOLD,
      TEXT_START + FADE_IN + HOLD + FADE_OUT,
    ],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill>
      <Video
        src={staticFile("video5.mp4")}
        // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 44,
            fontWeight: "400",
            color: "#ffffff",
            textShadow: "0 2px 24px rgba(0,0,0,0.9)",
            letterSpacing: "0.02em",
          }}
        >
          Esto es un avatar digital.
        </span>
      </AbsoluteFill>
      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Section 6 ───────────────────────────────────────────────────────────────
// Closing: URL, logo, navy ending with tagline.
const Section6: React.FC = () => {
  const frame = useCurrentFrame();

  // certiva.academy URL: fades in over first second
  const urlOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Navy overlay: starts at 694f (~23.1 s), fully opaque at 754f (~25.1 s)
  const navyOpacity = interpolate(frame, [694, 754], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Centered logo: fades in on top of navy
  const logoOpacity = interpolate(frame, [730, 800], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tagline: fades in after logo
  const taglineOpacity = interpolate(frame, [800, 860], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {/* Background video */}
      <Video
        src={staticFile("video6.mp4")}
        // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />

      {/* certiva.academy URL – large, centered at bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: urlOpacity,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: "700",
            color: "#ffffff",
            textShadow: "0 2px 24px rgba(0,0,0,0.75)",
            letterSpacing: "0.04em",
          }}
        >
          certiva.academy
        </span>
      </div>

      {/* Navy closing overlay (covers video + URL) */}
      <AbsoluteFill
        style={{
          backgroundColor: "#1F4E79",
          opacity: navyOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Centered logo — rendered above navy */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 100,
          opacity: logoOpacity,
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{ width: 320 }}
        />
      </AbsoluteFill>

      {/* Tagline — fades in below logo */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 260,
          opacity: taglineOpacity,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 40,
            fontWeight: "600",
            color: "#ffffff",
            textAlign: "center",
            maxWidth: 900,
            lineHeight: 1.45,
          }}
        >
          Diseñamos, producimos y distribuimos cursos online
        </span>
      </AbsoluteFill>

      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Transition card ─────────────────────────────────────────────────────────
interface TransitionCardProps {
  text: string;
}

const TransitionCard: React.FC<TransitionCardProps> = ({ text }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [0, 20, 70, 90],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          fontFamily,
          fontSize: 60,
          fontWeight: "700",
          color: "#ffffff",
          textAlign: "center",
          maxWidth: 1400,
          lineHeight: 1.3,
          opacity,
          padding: "0 80px",
        }}
      >
        {text}
      </span>
    </AbsoluteFill>
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────
export const CertivaPromo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    {/* Background music at 8% volume throughout */}
    <Audio src={staticFile("music.mp3")} volume={0.08} loop />

    {/* Section 1 */}
    <Sequence from={S1_START} durationInFrames={S1_DURATION}>
      <Section1 />
    </Sequence>

    {/* Transition 1 */}
    <Sequence from={T1_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="¿Qué está pasando con los cursos online en Argentina?" />
    </Sequence>

    {/* Section 2 */}
    <Sequence from={S2_START} durationInFrames={S2_DURATION}>
      <Section2 />
    </Sequence>

    {/* Transition 2 */}
    <Sequence from={T2_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="La solución" />
    </Sequence>

    {/* Section 3 */}
    <Sequence from={S3_START} durationInFrames={S3_DURATION}>
      <Section3 />
    </Sequence>

    {/* Transition 3 */}
    <Sequence from={T3_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="Cómo trabajamos" />
    </Sequence>

    {/* Section 4 */}
    <Sequence from={S4_START} durationInFrames={S4_DURATION}>
      <Section4 />
    </Sequence>

    {/* Transition 4 */}
    <Sequence from={T4_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="La prueba" />
    </Sequence>

    {/* Section 5 */}
    <Sequence from={S5_START} durationInFrames={S5_DURATION}>
      <Section5 />
    </Sequence>

    {/* Transition 5 */}
    <Sequence from={T5_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="Tu próximo paso" />
    </Sequence>

    {/* Section 6 */}
    <Sequence from={S6_START} durationInFrames={S6_DURATION}>
      <Section6 />
    </Sequence>
  </AbsoluteFill>
);
