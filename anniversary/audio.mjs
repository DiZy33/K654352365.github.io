export function createAudio(src) {
  const music=new Audio(src);music.loop=true;music.volume=.16;music.preload='none';
  let enabled=true,active=false,context;
  try{enabled=localStorage.getItem('anniversary_audio')!=='off';}catch{}
  const play=()=>{if(enabled&&active&&!document.hidden)music.play().catch(()=>{});};
  return {
    get enabled(){return enabled;},
    activate(){active=true;play();},
    pause(){active=false;music.pause();},
    toggle(){enabled=!enabled;try{localStorage.setItem('anniversary_audio',enabled?'on':'off');}catch{}if(enabled)play();else music.pause();return enabled;},
    visibility(){if(document.hidden)music.pause();else play();},
    chime(success=true){
      if(!enabled||!active)return;
      try {
        context??=new (window.AudioContext||window.webkitAudioContext)();context.resume().catch(()=>{});
        const now=context.currentTime;
        for(const [i,f] of (success?[523.25,659.25,783.99]:[329.63,392]).entries()) {
          const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=f;
          gain.gain.setValueAtTime(0,now+i*.09);gain.gain.linearRampToValueAtTime(.035,now+i*.09+.02);gain.gain.exponentialRampToValueAtTime(.001,now+i*.09+.45);
          osc.connect(gain);gain.connect(context.destination);osc.start(now+i*.09);osc.stop(now+i*.09+.5);
        }
      }catch{}
    }
  };
}
