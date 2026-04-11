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
// video1: 25.44 s =  763 f  | video2: 43.50 s = 1305 f | video3: 73.56 s = 2207 f
// video4: 71.76 s = 2153 f  | video5: 32.16 s =  965 f | video6: 28.23 s =  847 f
// 5 transition cards × 90 f = 450 f  →  total: 8703 f (~4:50.1)
const TRANSITION_DURATION = 90; // 3 s each

const S1_START = 0;
const S1_DURATION = 763;

const T1_START = 763;   // after S1

const S2_START = 853;
const S2_DURATION = 1305;

const T2_START = 2158;  // after S2

const S3_START = 2248;
const S3_DURATION = 2207;

const T3_START = 4455;  // after S3

const S4_START = 4545;
const S4_DURATION = 2153;

const T4_START = 6698;  // after S4

const S5_START = 6788;
const S5_DURATION = 965;

const T5_START = 7753;  // after S5

const S6_START = 7843;
const S6_DURATION = 847;

// ─── Logo watermark (present in every section) ───────────────────────────────
const LogoWatermark: React.FC = () => (
  <Img
    src={staticFile("logo.png")}
    style={{
      position: "absolute",
      bottom: 20,
      right: 20,
      width: 140,
      height: 60,
      objectFit: "contain" as const,
      objectPosition: "center",
      zIndex: 100,
      background: "white",
      padding: 0,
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
// Avatar + 3 text cards sliding in from left at specific frames.

interface TextCardProps {
  text: string;
  startFrame: number; // local frame within this section's Sequence
  holdDuration: number;
}

const TextCard: React.FC<TextCardProps> = ({ text, startFrame, holdDuration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SLIDE_IN = 30; // 1 s
  const FADE_OUT = 30; // 1 s
  const TOTAL = SLIDE_IN + holdDuration + FADE_OUT;

  const localFrame = frame - startFrame;

  if (localFrame < 0 || localFrame > TOTAL) return null;

  const slideProgress = spring({
    fps,
    frame: localFrame,
    config: { damping: 200, stiffness: 200, mass: 0.5 },
    durationInFrames: SLIDE_IN,
  });

  const opacity = interpolate(
    localFrame,
    [0, SLIDE_IN, SLIDE_IN + holdDuration, TOTAL],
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

// Global card frames → local (S2_START = 853):
//   Card 1: global 1050 → local  197  (ends global 1410 → local  557)
//   Card 2: global 1470 → local  617  (ends global 1830 → local  977)
//   Card 3: global 2010 → local 1157  (ends global 2370 → local 1517)
// Each: 30f fade-in + 300f hold + 30f fade-out = 360f total.
const SECTION2_CARDS: { text: string; localStart: number }[] = [
  { text: "Grabaciones en Zoom ≠ curso online", localStart: 197 },
  { text: "LMS mal configurado",                localStart: 617 },
  { text: "Baja completitud",                   localStart: 1157 },
];

const Section2: React.FC = () => (
  <AbsoluteFill>
    <Video
      src={staticFile("video2.mp4")}
      // eslint-disable-next-line @remotion/no-object-fit-on-media-video
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    {SECTION2_CARDS.map(({ text, localStart }) => (
      <TextCard key={text} text={text} startFrame={localStart} holdDuration={300} />
    ))}
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 3 ───────────────────────────────────────────────────────────────
// Full-screen image overlay for Section 3.
interface FullScreenImageProps {
  src: string;
  startFrame: number; // local frame within this section's Sequence
  holdDuration: number;
}

const FullScreenImage: React.FC<FullScreenImageProps> = ({ src, startFrame, holdDuration }) => {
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
    <AbsoluteFill style={{ opacity, zIndex: 10, pointerEvents: "none" }}>
      <Img
        src={staticFile(src)}
        // eslint-disable-next-line @remotion/no-object-fit-on-media-video
        style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
    </AbsoluteFill>
  );
};

// Global image frames → local (S3_START = 2248):
//   Heygen.png: global 2970→3270 → local  722, holdDuration 260 (300f total w/ 20f fades)
//   LW1.png:    global 3600→3900 → local 1352, holdDuration 260
//   LW2.png:    global 3900→4200 → local 1652, holdDuration 260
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

      {/* Full-screen image overlays */}
      <FullScreenImage src="Heygen.png" startFrame={722}  holdDuration={260} />
      <FullScreenImage src="LW1.png"    startFrame={1352} holdDuration={260} />
      <FullScreenImage src="LW2.png"    startFrame={1652} holdDuration={260} />

      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Section 4 ───────────────────────────────────────────────────────────────
// Avatar + 5-step process diagram animating in at specific frames.

interface ProcessStepProps {
  label: string;
  startFrame: number; // local frame within this section's Sequence
  isLast: boolean;
}

const ProcessStep: React.FC<ProcessStepProps> = ({ label, startFrame, isLast }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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

// Global step frames → local (S4_START = 4545):
//   Step 1: global 4710 → local  165
//   Step 2: global 5100 → local  555
//   Step 3: global 5490 → local  945
//   Step 4: global 5880 → local 1335
//   Step 5: global 6180 → local 1635
const PROCESS_STEPS: { label: string; localStart: number }[] = [
  { label: "1. Diagnóstico", localStart: 165 },
  { label: "2. Contenido",   localStart: 555 },
  { label: "3. Producción",  localStart: 945 },
  { label: "4. Plataforma",  localStart: 1335 },
  { label: "5. Lanzamiento", localStart: 1635 },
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
      {PROCESS_STEPS.map(({ label, localStart }, i) => (
        <ProcessStep
          key={label}
          label={label}
          startFrame={localStart}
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
// Closing: video plays, then white screen with logo + contact info.
const Section6: React.FC = () => {
  const frame = useCurrentFrame();

  // White closing screen: fades in at ~22.4 s, fully opaque at ~24.4 s
  const closingOpacity = interpolate(frame, [673, 731], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Logo + text: fade in once white bg is fully visible
  const contentOpacity = interpolate(frame, [731, 795], [0, 1], {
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

      {/* White closing overlay */}
      <AbsoluteFill
        style={{
          backgroundColor: "#ffffff",
          opacity: closingOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Logo + contact info — centered on white screen */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: contentOpacity,
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile("logo.png")}
          style={{ width: 300 }}
        />
        <span
          style={{
            fontFamily,
            fontSize: 48,
            fontWeight: "700",
            color: "#1F4E79",
            marginTop: 32,
            letterSpacing: "0.01em",
          }}
        >
          www.certiva.academy
        </span>
        <span
          style={{
            fontFamily,
            fontSize: 28,
            fontWeight: "400",
            color: "#888888",
            marginTop: 16,
          }}
        >
          alianzas@certiva.academy
        </span>
      </AbsoluteFill>

      {/* No logo watermark on the closing screen */}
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
