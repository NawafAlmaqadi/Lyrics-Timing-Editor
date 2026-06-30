"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { YTPlayer } from "@/types";
export function useYouTubePlayer({ videoId, containerId, onReady, onStateChange }: { videoId:string; containerId:string; onReady?:(p:YTPlayer)=>void; onStateChange?:(s:number)=>void; }) {
  const playerRef = useRef<YTPlayer|null>(null);
  const [isReady,setIsReady]=useState(false); const [isPlaying,setIsPlaying]=useState(false);
  const [currentTime,setCurrentTime]=useState(0); const [duration,setDuration]=useState(0);
  const intervalRef = useRef<any>(null);
  const startPoll = useCallback(()=>{ if(intervalRef.current)return; intervalRef.current=setInterval(()=>{ try{setCurrentTime(playerRef.current?.getCurrentTime()??0);}catch{} },100); },[]);
  const stopPoll = useCallback(()=>{ if(intervalRef.current){clearInterval(intervalRef.current);intervalRef.current=null;} },[]);
  useEffect(()=>{
    let alive=true;
    function init(){
      if(!alive)return;
      try{playerRef.current?.destroy();}catch{}
      playerRef.current=new window.YT.Player(containerId,{
        height:"100%",width:"100%",videoId,
        playerVars:{playsinline:1,rel:0,modestbranding:1},
        events:{
          onReady:(e:any)=>{ if(!alive)return; setIsReady(true); setDuration(e.target.getDuration()); onReady?.(e.target); },
          onStateChange:(e:any)=>{ onStateChange?.(e.data); if(e.data===1){setIsPlaying(true);startPoll();setDuration(e.target.getDuration());}else{setIsPlaying(false);stopPoll();try{setCurrentTime(e.target.getCurrentTime());}catch{}} },
        }
      });
    }
    if(window.YT?.Player){init();}
    else{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev?.();init();}; if(!document.getElementById("yt-api")){const s=document.createElement("script");s.id="yt-api";s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s);}}
    return ()=>{ alive=false; stopPoll(); try{playerRef.current?.destroy();}catch{}; playerRef.current=null; setIsReady(false);setIsPlaying(false);setCurrentTime(0); };
  },[videoId,containerId]);
  const play=useCallback(()=>playerRef.current?.playVideo(),[]);
  const pause=useCallback(()=>playerRef.current?.pauseVideo(),[]);
  const seekTo=useCallback((t:number)=>playerRef.current?.seekTo(t,true),[]);
  const getTime=useCallback(()=>playerRef.current?.getCurrentTime()??0,[]);
  const toggle=useCallback(()=>{ if(!playerRef.current)return; isPlaying?playerRef.current.pauseVideo():playerRef.current.playVideo(); },[isPlaying]);
  return {isReady,isPlaying,currentTime,duration,play,pause,toggle,seekTo,getTime};
}
