import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
  Settings, ArrowLeft, SkipBack, SkipForward, ChevronLeft, ChevronRight,
  ListVideo, Download
} from "lucide-react";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { Card, CardContent } from "../components/ui/card";

export default function VideoPlayer() {
  const { courseId, videoId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [lesson, setLesson] = useState<any>(null);

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showControls && isPlaying) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, isPlaying]);

  useEffect(() => {
    if (videoId) {
      fetch(`/api/lessons/${videoId}`)
        .then(res => res.json())
        .then(data => setLesson(data))
        .catch(console.error);
    }
  }, [videoId]);

  const isYouTube = lesson?.video_url?.includes("youtube.com") || lesson?.video_url?.includes("youtu.be");

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const changePlaybackRate = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowSettings(false);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[var(--color-background)]">
      {/* Video Container */}
      <div 
        ref={containerRef}
        className="relative w-full bg-black aspect-video flex-shrink-0 group"
        onMouseMove={() => setShowControls(true)}
        onTouchStart={() => setShowControls(true)}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        {isYouTube ? (
          <iframe 
            src={lesson?.video_url}
            className="w-full h-full border-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
            playsInline
          >
            {lesson?.video_url && <source src={lesson.video_url} type="video/mp4" />}
          </video>
        )}

        {/* Custom Controls Overlay */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between transition-opacity duration-300",
          (!showControls && isPlaying) ? "opacity-0 pointer-events-none" : "opacity-100"
        )}>
          {/* Top Bar */}
          <div className="p-4 flex items-center justify-between z-10">
            <button onClick={() => navigate(-1)} className="text-white hover:bg-white/20 p-2 rounded-full backdrop-blur-sm transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-xs font-semibold gap-2 items-center">
               <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
               Lec 12
            </div>
          </div>

          {/* Center Play/Pause (Mobile optimized huge target) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <button 
               className={cn(
                 "pointer-events-auto bg-black/40 text-white rounded-full p-4 backdrop-blur-sm transition-transform active:scale-95",
                 isPlaying && showControls ? "opacity-100" : "opacity-100" // kept always visible when controls are shown
               )}
               onClick={togglePlay}
             >
               {isPlaying ? <Pause className="h-8 w-8 fill-white" /> : <Play className="h-8 w-8 fill-white ml-1" />}
             </button>
          </div>

          {/* Bottom Controls */}
          <div className="p-3 w-full z-10">
            {/* Progress Bar */}
            <div className="flex items-center gap-3 mb-2">
              <span className="text-white text-xs font-medium min-w-[40px]">{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="flex-1 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]"
              />
              <span className="text-white text-xs font-medium min-w-[40px]">{formatTime(duration)}</span>
            </div>

            {/* Bottom Tools */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button onClick={togglePlay} className="text-white p-2">
                  {isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
                </button>
                <button className="text-white p-2 hidden sm:block" onClick={() => {
                   if(videoRef.current) videoRef.current.currentTime -= 10;
                }}>
                  <SkipBack className="h-5 w-5" />
                </button>
                <button className="text-white p-2 hidden sm:block" onClick={() => {
                   if(videoRef.current) videoRef.current.currentTime += 10;
                }}>
                  <SkipForward className="h-5 w-5" />
                </button>
                <button onClick={toggleMute} className="text-white p-2">
                  {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              </div>

              <div className="flex items-center gap-1">
                <div className="relative">
                  {showSettings && (
                    <div className="absolute bottom-12 right-0 bg-black/90 rounded-lg p-2 flex flex-col gap-1 w-32 border border-white/10 text-white backdrop-blur-md">
                      <div className="text-xs font-bold text-gray-400 px-2 py-1 uppercase tracking-wider">Speed</div>
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
                        <button 
                          key={rate} 
                          onClick={() => changePlaybackRate(rate)}
                          className={cn(
                            "text-left px-2 py-1.5 text-sm rounded hover:bg-white/20 transition-colors",
                            playbackRate === rate ? "text-[var(--color-primary)] font-bold" : ""
                          )}
                        >
                          {rate === 1 ? 'Normal' : `${rate}x`}
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setShowSettings(!showSettings)} className="text-white p-2 flex items-center gap-1 text-sm font-medium">
                    <Settings className="h-5 w-5" />
                    <span className="hidden sm:inline">{playbackRate}x</span>
                  </button>
                </div>
                <button onClick={toggleFullscreen} className="text-white p-2">
                  {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Info & Below Video Content */}
      <div className="flex-[1] overflow-y-auto">
        <div className="p-4 border-b border-[var(--color-border)] bg-white">
          <div className="flex justify-between items-start gap-4">
             <div>
                <h1 className="text-lg font-bold font-heading leading-snug">{lesson?.title || 'Loading Lecture...'}</h1>
                <p className="text-sm text-[var(--color-muted-foreground)] mt-1 font-medium">Batch 2026 • Live Recording</p>
             </div>
             <Button variant="outline" size="icon" className="shrink-0 h-10 w-10 rounded-full">
                <Download className="h-4 w-4" />
             </Button>
          </div>
          
          {/* Lecture Navigation */}
          <div className="flex gap-3 mt-6">
             <Button asChild variant="secondary" className="flex-1 flex gap-2 h-11 pointer-events-none opacity-50">
                <Link to="#">
                   <ChevronLeft className="h-4 w-4" /> Prev
                </Link>
             </Button>
             <Button asChild className="flex-1 flex gap-2 h-11">
                <Link to={`/courses/${courseId}/video/l2`}>
                   Next <ChevronRight className="h-4 w-4" />
                </Link>
             </Button>
          </div>
        </div>

        {/* Playlist/Course contents */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
             <h2 className="font-bold flex items-center gap-2">
                <ListVideo className="h-5 w-5 text-[var(--color-primary)]" />
                Up Next
             </h2>
             <span className="text-sm font-semibold text-gray-500">12/45 Videos</span>
          </div>

          <div className="space-y-3">
             {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i} className={cn("shadow-none border cursor-pointer hover:bg-gray-50 transition-colors", i === 1 ? "bg-amber-50/50 border-[var(--color-primary)]" : "border-[var(--color-border)]")}>
                   <CardContent className="p-3 flex gap-3 items-center">
                      <div className="w-8 text-center text-sm font-bold text-gray-400">
                         {i + 12}
                      </div>
                      <div className="flex-1">
                         <h3 className="text-sm font-bold leading-tight">Forts of Mewar Region</h3>
                         <p className="text-xs text-gray-500 mt-1 flex gap-2 items-center">
                            Video • 45 mins
                         </p>
                      </div>
                      {i === 1 && <div className="h-2 w-2 rounded-full bg-[var(--color-primary)]"></div>}
                   </CardContent>
                </Card>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

