import { loadFont } from "@remotion/google-fonts/Montserrat";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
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
// video1: 545 f | video2: 531 f | video3: 555 f
// video3en: 481 f | video4: 736 f | video5: 401 f
// 5 transitions × 90 f = 450 f  →  total: 3699 f
const TRANSITION_DURATION = 90;

const S1_START = 0;
const S1_DURATION = 545;

const T1_START = 545;   // "El problema"

const S2_START = 635;
const S2_DURATION = 531;

const T2_START = 1166;  // "La solución"

const S3_START = 1256;
const S3_DURATION = 555;

const T3_START = 1811;  // "La solución — en inglés"

const S3EN_START = 1901;
const S3EN_DURATION = 481;

const T4_START = 2382;  // "El modelo"

const S4_START = 2472;
const S4_DURATION = 736;

const T5_START = 3208;  // "Tu próximo paso"

const S5_START = 3298;
const S5_DURATION = 401;

// ─── Logo watermark ───────────────────────────────────────────────────────────
const LogoWatermark: React.FC = () => (
  <Img
    src={staticFile("logo.png")}
    style={{
      position: "absolute",
      bottom: 20,
      right: 20,
      width: 180,
      height: "auto" as const,
      opacity: 0.95,
      zIndex: 100,
      pointerEvents: "none",
    }}
  />
);

// ─── Section 1 ───────────────────────────────────────────────────────────────
const Section1: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile("video1_1080p.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 2 text cards ─────────────────────────────────────────────────────
interface TextCardProps {
  text: string;
  startFrame: number; // local frame within Sequence
  holdDuration: number;
}

const TextCard: React.FC<TextCardProps> = ({ text, startFrame, holdDuration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const SLIDE_IN = 10;
  const FADE_OUT = 10;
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

// Global card frames → local (S2_START = 635):
//   Card 1: global  930–975 → local 295–340
//   Card 2: global  990–1035 → local 355–400
//   Card 3: global 1050–1095 → local 415–460
// Each: 10f fade-in + 25f hold + 10f fade-out = 45f total
const SECTION2_CARDS: { text: string; localStart: number }[] = [
  { text: "Plataformas mal configuradas", localStart: 295 },
  { text: "Videos sin estructura",        localStart: 355 },
  { text: "Cursos desactualizados",       localStart: 415 },
];

const Section2: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile("video2_1080p.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    {SECTION2_CARDS.map(({ text, localStart }) => (
      <TextCard key={text} text={text} startFrame={localStart} holdDuration={25} />
    ))}
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Full-screen image overlay (Section 3 / 3en) ──────────────────────────────
interface FullScreenImageProps {
  src: string;
  startFrame: number; // local frame within Sequence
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
        style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
    </AbsoluteFill>
  );
};

// ─── Section 3 ───────────────────────────────────────────────────────────────
// Images each 150f total (20f fade + 110f hold + 20f fade):
//   LW1.png: local  94, ends at 244
//   LW2.png: local 244, ends at 394
const Section3: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile("video3_1080p.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <FullScreenImage src="LW1.png" startFrame={94}  holdDuration={110} />
    <FullScreenImage src="LW2.png" startFrame={244} holdDuration={110} />
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 3 English ────────────────────────────────────────────────────────
// Avatar only — no image overlays
const Section3En: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile("video3ingles_1080p.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 4 ───────────────────────────────────────────────────────────────
// Corner logo overlay: fades in 0–20f, holds, fades out 130–150f of its local window.
interface CornerLogoProps {
  src: string;
  startFrame: number; // local within Section4 Sequence
  top?: number;
  right?: number;
}

const CornerLogo: React.FC<CornerLogoProps> = ({ src, startFrame, top = 40, right = 40 }) => {
  const frame = useCurrentFrame();
  const DURATION = 150;
  const endFrame = startFrame + DURATION;

  if (frame < startFrame || frame > endFrame) return null;

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 20, startFrame + 130, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        top,
        right,
        width: 240,
        height: "auto" as const,
        opacity,
        zIndex: 50,
        pointerEvents: "none",
      }}
    />
  );
};

// Global 2640 → local 168 (S4_START = 2472)
const Section4: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile("video4_1080p.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
    />
    <CornerLogo src="google.png"   startFrame={168} top={40}  right={40} />
    <CornerLogo src="coursera.png" startFrame={168} top={220} right={40} />
    <LogoWatermark />
  </AbsoluteFill>
);

// ─── Section 5 ───────────────────────────────────────────────────────────────
// Global text frame → local (S5_START = 3298): 3400 → local 102
const Section5: React.FC = () => {
  const frame = useCurrentFrame();

  const TEXT_START = 102;
  const FADE_IN = 20;
  const HOLD = S5_DURATION - TEXT_START - FADE_IN;

  const opacity = interpolate(
    frame,
    [TEXT_START, TEXT_START + FADE_IN, TEXT_START + FADE_IN + HOLD],
    [0, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile("video5_1080p.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover" as const }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: "700",
            color: "#ffffff",
            textShadow: "0 2px 24px rgba(0,0,0,0.9)",
            letterSpacing: "0.02em",
          }}
        >
          certiva.academy
        </span>
      </div>
      <LogoWatermark />
    </AbsoluteFill>
  );
};

// ─── Transition card ──────────────────────────────────────────────────────────
interface TransitionCardProps {
  text: string;
}

const TransitionCard: React.FC<TransitionCardProps> = ({ text }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [0, 15, 75, 90],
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

// ─── Closing screen ───────────────────────────────────────────────────────────
const ClosingScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity,
          pointerEvents: "none",
        }}
      >
        <Img src={staticFile("logo.png")} style={{ width: 300 }} />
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
    </AbsoluteFill>
  );
};

// ─── Main composition ─────────────────────────────────────────────────────────
export const CertivaShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    <Audio src={staticFile("music.mp3")} volume={0.08} loop />

    {/* Section 1 */}
    <Sequence from={S1_START} durationInFrames={S1_DURATION}>
      <Section1 />
    </Sequence>

    {/* Transition 1 */}
    <Sequence from={T1_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="El problema" />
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
      <TransitionCard text="La solución — en inglés" />
    </Sequence>

    {/* Section 3 English */}
    <Sequence from={S3EN_START} durationInFrames={S3EN_DURATION}>
      <Section3En />
    </Sequence>

    {/* Transition 4 */}
    <Sequence from={T4_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="El modelo" />
    </Sequence>

    {/* Section 4 */}
    <Sequence from={S4_START} durationInFrames={S4_DURATION}>
      <Section4 />
    </Sequence>

    {/* Transition 5 */}
    <Sequence from={T5_START} durationInFrames={TRANSITION_DURATION}>
      <TransitionCard text="Tu próximo paso" />
    </Sequence>

    {/* Section 5 */}
    <Sequence from={S5_START} durationInFrames={S5_DURATION}>
      <Section5 />
    </Sequence>

    {/* Closing screen */}
    <Sequence from={3699} durationInFrames={150}>
      <ClosingScreen />
    </Sequence>
  </AbsoluteFill>
);
