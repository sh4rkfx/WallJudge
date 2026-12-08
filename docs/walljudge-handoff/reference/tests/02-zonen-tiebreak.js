const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const js=h.split("data-dc-script")[1].split("'>")[1].split('</script>')[0];
class DCLogic{constructor(){this.props={};this.state=null}setState(s){this.state=s}forceUpdate(){}}
const C=new Function('DCLogic',js+';return Component')(DCLogic);
// official Score column: [name, codes, tops, zones, tAtt, zAtt]
const D=[['A01','0 0|4 3|5 1|3 2',3,3,12,6],['A02','0 0|0 0|0 1|1 1',1,2,1,2],['A03','0 0|0 0|0 2|7 7',1,2,7,9],['A04','0 0|0 2|0 2|0 2',0,3,0,6],['A05','0 0|0 0|0 2|0 6',0,2,0,8],
['A06','0 1|2 1|1 1|4 3',3,4,7,6],['A07','0 2|4 3|3 2|2 2',3,4,9,9],['A08','0 4|2 2|3 2|10 3',3,4,15,11],['A09','0 1|0 4|6 6|2 1',2,4,8,12],['A10','0 2|0 6|4 3|9 4',2,4,13,15],['A11','0 1|3 3|0 3|0 8',1,4,3,15],['A12','0 7|0 4|0 5|4 4',1,4,4,20],['A13','0 1|0 0|0 0|6 1',1,2,6,2],['A14','0 6|0 0|0 7|0 0',0,2,0,13]];
const c=new C();const s=c.seed('leer');s.nB=4;let bad=0;
D.forEach((d,i)=>{const a=c.mk(i,d[0],d[1].split('|').map(x=>{const[t,z]=x.split(' ').map(Number);return[z,t,0]}));const e=c.ev(a,i,s);
 const ok=e.tops===d[2]&&e.zones===d[3]&&e.tAtt===d[4]&&e.zAtt===d[5];if(!ok)bad++;console.log(ok?'OK':'XX',d[0],e.tops+'T '+e.zones+'z '+e.tAtt+' '+e.zAtt,'| offiziell',d[2]+'T '+d[3]+'z '+d[4]+' '+d[5]);});
console.log('Abweichungen:',bad);
// Tie-Break C entscheidet: gleiche Punkte, gleiche Top-Versuche, Zonen auf getopptem Boulder verschieden
const s2=c.seed('leer');s2.nB=2;s2.athletes=[c.mk(1,'X',[[3,4,0],[0,0,0]]),c.mk(2,'Y',[[1,4,0],[0,0,0]])];
console.log('C-Test:',c.rank(s2).map(e=>e.place+'. '+e.nm+' '+e.lab+' zAtt '+e.zAtt).join(' | '));
