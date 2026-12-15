import React from "react";
import { Composition, Still, useCurrentFrame } from "remotion";
import { FILM_FRAMES, FPS, H, W } from "./core";
import { Film } from "./Film";
import { ThumbA, ThumbB, ThumbC, ThumbSheet } from "../thumbnails/Thumbs";

const FilmComp: React.FC<{ withAudio?: boolean }> = ({ withAudio }) => {
  const f = useCurrentFrame();
  return <Film frame={f} withAudio={withAudio} />;
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={FilmComp} durationInFrames={FILM_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ withAudio: false }} />
    <Still id="ThumbA" component={ThumbA} width={1280} height={720} />
    <Still id="ThumbB" component={ThumbB} width={1280} height={720} />
    <Still id="ThumbC" component={ThumbC} width={1280} height={720} />
    <Still id="ThumbSheet" component={ThumbSheet} width={1920} height={1180} />
  </>
);
