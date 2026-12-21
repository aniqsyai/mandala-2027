import { Composition } from 'remotion';
import { VIDEO_CONFIG } from './config';
import { MandalaPromo } from './MandalaPromo';

export const RemotionRoot = () => {
  return (
    <Composition
      id={VIDEO_CONFIG.id}
      component={MandalaPromo}
      durationInFrames={VIDEO_CONFIG.durationInFrames}
      fps={VIDEO_CONFIG.fps}
      width={VIDEO_CONFIG.width}
      height={VIDEO_CONFIG.height}
    />
  );
};
