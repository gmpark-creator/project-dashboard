// City views accompany eight independently built architectural interiors.
import './world-room-themes.js';
import {EXTRA_VIEWS} from './rooms.js';

const palettes={
 moscow:['#e8e0d0','#765644','#58453d','#baa06d'],
 vladivostok:['#e7eeeb','#668184','#3e6268','#bca16e'],
 london:['#ece7d8','#536857','#354f42','#bc9d60'],
 papendrecht:['#f0eee2','#8b9e9b','#486b73','#c69a62'],
 murmansk:['#e4e9e6','#667d87','#415c70','#c4a476'],
 shanghai:['#ede6dc','#8b6a58','#715245','#bba475'],
 tokyo:['#efebdc','#8c927a','#465c50','#b9a07a'],
 barcelona:['#f1e8d7','#ba8b6e','#826148','#c2ab72'],
};
// Window scenes are deliberately drawn as original, stylised city views.
for(const id of Object.keys(palettes))EXTRA_VIEWS['world-'+id]=(c,w,h)=>{
 const arctic=id==='murmansk',night=id==='shanghai',sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,arctic?'#8cabb9':night?'#93abb9':'#b8d2d5');sky.addColorStop(1,arctic?'#e2e9df':night?'#e8d0af':'#f1e8ce');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle=arctic?'#d3dedb':'#81928a';c.beginPath();c.moveTo(0,h*.74);for(let i=0;i<=10;i++)c.lineTo(i*w/10,h*(.6+.08*Math.sin(i*1.8)));c.lineTo(w,h);c.lineTo(0,h);c.fill();
 c.fillStyle=arctic?'#789ca8':'#82a9af';c.fillRect(0,h*.76,w,h*.24);c.fillStyle='#d9e3db';for(let i=0;i<9;i++)c.fillRect(i*31,h*.81+(i%3)*13,20,1);
 if(id==='moscow'){
  c.fillStyle='#9d6351';c.fillRect(0,h*.63,w,32);for(let x=0;x<w;x+=17)c.fillRect(x,h*.59,9,14);
  for(const x of[35,125,215]){c.fillStyle='#a56c56';c.fillRect(x-12,h*.34,24,h*.34);c.fillStyle='#4c6b5a';c.beginPath();c.moveTo(x-20,h*.34);c.lineTo(x,h*.1);c.lineTo(x+20,h*.34);c.fill();c.fillStyle='#e5d7a9';c.beginPath();c.arc(x,h*.45,7,0,7);c.fill();}
 }else if(id==='vladivostok'){
  c.strokeStyle='#d3d7ce';c.lineWidth=5;c.beginPath();c.moveTo(0,h*.57);c.lineTo(w,h*.57);c.stroke();for(const x of[65,192]){c.fillStyle='#d4d7cc';c.fillRect(x,h*.19,5,h*.54);c.strokeStyle='#c4cfc8';c.lineWidth=1;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(x+2,h*.2);c.lineTo(x+i*17,h*.57);c.stroke();}}
 }else if(id==='london'){
  c.fillStyle='#837b65';for(let x=0;x<w;x+=22)c.fillRect(x,h*.57,18,h*.2);c.fillRect(155,h*.2,24,h*.57);c.beginPath();c.moveTo(151,h*.2);c.lineTo(167,h*.05);c.lineTo(183,h*.2);c.fill();c.fillStyle='#eaddb6';c.beginPath();c.arc(167,h*.31,8,0,7);c.fill();c.strokeStyle='#617b7b';c.lineWidth=4;c.beginPath();c.arc(54,h*.49,33,0,Math.PI*2);c.stroke();
 }else if(id==='papendrecht'){
  for(let x=0;x<w;x+=40){c.fillStyle=x%3?'#9f7864':'#c1ad88';c.fillRect(x,h*.47,32,h*.29);c.fillStyle='#657873';c.beginPath();c.moveTo(x-3,h*.47);c.lineTo(x+16,h*.35);c.lineTo(x+35,h*.47);c.fill();c.fillStyle='#e4dcc6';for(let k=0;k<2;k++)c.fillRect(x+6+k*13,h*.54,7,12);}
 }else if(id==='murmansk'){
  c.fillStyle='#d4dcd5';c.beginPath();c.moveTo(0,h*.68);c.lineTo(70,h*.31);c.lineTo(145,h*.67);c.lineTo(200,h*.4);c.lineTo(w,h*.66);c.fill();c.fillStyle='#485d69';c.beginPath();c.moveTo(45,h*.81);c.lineTo(225,h*.81);c.lineTo(201,h*.9);c.lineTo(65,h*.9);c.fill();c.fillStyle='#e3e5d8';c.fillRect(102,h*.7,67,h*.11);c.fillStyle='#a0795a';c.fillRect(138,h*.6,14,h*.1);
 }else if(id==='shanghai'){
  c.fillStyle='#607a83';for(let i=0;i<9;i++)c.fillRect(i*30,h*(.35+(i%3)*.08),20,h*.4);c.fillStyle='#986f64';c.fillRect(90,h*.1,6,h*.65);for(const [y,r]of[[.33,17],[.55,24]]){c.beginPath();c.arc(93,h*y,r,0,7);c.fill();}c.fillStyle='#dfc9a0';c.fillRect(179,h*.19,17,h*.55);c.fillRect(184,h*.09,7,h*.1);
 }else if(id==='tokyo'){
  c.fillStyle='#77887f';for(let i=0;i<8;i++)c.fillRect(i*35,h*(.48+(i%3)*.07),23,h*.27);c.strokeStyle='#9b6857';c.lineWidth=3;c.beginPath();c.moveTo(185,h*.72);c.lineTo(209,h*.15);c.lineTo(233,h*.72);c.moveTo(195,h*.48);c.lineTo(225,h*.48);c.moveTo(199,h*.36);c.lineTo(220,h*.36);c.stroke();c.fillStyle='#d9d0b8';c.fillRect(38,h*.6,47,35);c.fillStyle='#4d5e56';c.beginPath();c.moveTo(29,h*.6);c.lineTo(61,h*.45);c.lineTo(95,h*.6);c.fill();
 }else{
  c.fillStyle='#ba9e7d';for(let i=0;i<8;i++)c.fillRect(i*35,h*(.52+(i%3)*.07),28,h*.25);for(const x of[70,86,105,122]){c.fillStyle='#ac9673';c.fillRect(x,h*.32,8,h*.43);c.beginPath();c.moveTo(x-3,h*.32);c.lineTo(x+4,h*.13);c.lineTo(x+11,h*.32);c.fill();}c.fillStyle='#ddc196';c.beginPath();c.arc(213,42,15,0,7);c.fill();
 }
};
