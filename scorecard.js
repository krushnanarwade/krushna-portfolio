import {modes,accuracy,situation} from './match.js';
const $=id=>document.getElementById(id);
export function sharing(listen,score,mode,demo){
  const url='https://www.krushnanarwade.space/?kn7='+mode+'#signature';
  const info=$('shareMessage');
  const player=()=>$('nicknameKN').value.trim()||'Guest';
  const message=()=>player()+' · KN7 '+modes[mode]+' · '+score.runs+' runs from '+score.balls+' balls. Can you beat it?';
  function png(){
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
    const c=canvas.getContext('2d');
    const g=c.createLinearGradient(0,0,900,1320);
    g.addColorStop(0,'#202125');g.addColorStop(.7,'#050505');g.addColorStop(1,'#341416');
    c.fillStyle=g;c.fillRect(0,0,1080,1350);
    function line(text,y,size,color='#f5f5f7',x=75,width=925){
      c.fillStyle=color;c.font='800 '+size+'px Tight, Arial';c.fillText(text,x,y,width);
    }
    line('KN7   /   CRICKET',120,44,'#d4af37');
    line(modes[mode].toUpperCase(),285,104);
    line((demo?'DEMO  /  ':'')+situation(mode,score).result.toUpperCase()+'   ·   '+player(),370,54,'#c4c9d2');
    c.fillStyle='#b91c1c';c.fillRect(75,450,930,8);
    line(score.runs+' RUNS',690,206);
    const cells=[['BALLS',score.balls],['FOURS',score.fours],['SIXES',score.sixes],['LONGEST SIX',score.longest.toFixed(1)+' m'],['TIMING',accuracy(score)+'%'],['WICKETS',score.wickets]];
    cells.forEach(([label,value],i)=>{
      const x=75+i%3*318,y=810+Math.floor(i/3)*176;
      line(label,y,29,'#a1a1aa',x,290);line(String(value),y+83,72,'#dde1e7',x,284);
    });
    line('www.krushnanarwade.space',1250,45);
    return canvas.toDataURL('image/png');
  }
  listen($('cardKN'),'click',()=>{
    $('wonKN').hidden=true;$('shareKN').hidden=false;info.textContent=message();$('pngKN').focus();
  });
  listen($('nicknameKN'),'input',()=>info.textContent=message());
  listen($('closeShare'),'click',()=>{$('shareKN').hidden=true;$('wonKN').hidden=false;$('cardKN').focus()});
  listen($('pngKN'),'click',()=>{
    const a=document.createElement('a');a.download='KN7-'+mode+'.png';a.href=png();a.click();
  });
  async function copy(){
    try{await navigator.clipboard.writeText(url);info.textContent='Challenge link copied'}
    catch{info.textContent=url}
  }
  const whatsapp=()=>window.open('https://wa.me/?text='+encodeURIComponent(message()+' '+url),'_blank','noopener,noreferrer');
  listen($('linkKN'),'click',copy);listen($('waKN'),'click',whatsapp);
  async function share(){
    if(!navigator.share)return whatsapp();
    try{await navigator.share({title:'KN7 Cricket',text:message(),url})}
    catch(e){if(e.name!=='AbortError')info.textContent='Use Copy challenge link to share this result.'}
  }
  listen($('nativeKN'),'click',share);
  listen($('friendKN'),'click',()=>navigator.share?share():copy());
}
