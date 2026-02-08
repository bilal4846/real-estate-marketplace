// src/components/dashboard/LazyVideo.tsx
import { Play } from 'lucide-react';

interface LazyVideoProps {
  video: { url: string; thumbnail?: string };
  className?: string;
}

const LazyVideo: React.FC<LazyVideoProps> = ({ video, className }) => {
  return (
    <div className="relative group cursor-pointer">
      <img
        src={video.thumbnail || '/video-placeholder.jpg'}
        alt="Video"
        className={`w-full ${className} object-cover`}
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
        <Play className="w-16 h-16 text-white" />
      </div>
      <video
        src={video.url}
        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity"
        controls
        preload="metadata"
      />
    </div>
  );
};
export default LazyVideo;