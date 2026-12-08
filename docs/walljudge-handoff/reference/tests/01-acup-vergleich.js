const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const js=h.split("data-dc-script")[1].split("'>")[1].split('</script>')[0];
class DCLogic{constructor(){this.props={};this.state=null}setState(s){this.state=s}forceUpdate(){}}
const C=new Function('DCLogic',js+';return Component')(DCLogic);
const P=s=>s.split(' ').map(c=>{if(c==='0')return null;return c});
// [name, codes for B1..B4 as "t z" (0 = none), qual, official rank, official points]
const W=[['A01','0 0|4 3|5 1|3 2',6,1,74.1],['A02','0 0|0 0|0 1|1 1',4,2,35.0],['A03','0 0|0 0|0 2|7 7',2,3,34.3],['A04','0 0|0 2|0 2|0 2',7,4,29.7],['A05','0 0|0 0|0 1|0 1',3,5,20.0],['A06','0 0|0 0|0 2|0 4',8,6,19.6],['A07','0 0|0 0|0 4|0 2',9,7,19.6],['A08','0 0|0 0|0 2|0 6',5,8,19.4],['A09','0 0|0 0|0 1|0 0',10,9,10.0],['A10','0 0|0 0|0 0|0 2',1,10,9.9]];
const M=[['A11','0 1|2 1|1 1|4 3',1,1,84.6],['A12','0 2|4 3|3 2|2 2',6,2,84.3],['A13','0 4|2 2|3 2|10 3',3,3,83.5],['A14','0 1|0 4|6 6|2 1',2,4,69.1],['A15','0 2|0 6|4 3|9 4',4,5,68.3],['A16','0 1|3 3|0 3|0 8',4,6,53.9],['A17','0 7|0 4|0 5|4 4',7,7,53.4],['A18','0 1|0 0|0 0|6 1',9,8,34.5],['A19','0 6|0 0|0 7|0 0',10,9,18.9],['A20','0 1|0 0|0 0|0 0',8,10,10.0]];
for(const [lab,D] of [['AK weiblich',W],['AK männlich',M]]){
 const c=new C();const s=c.seed('leer');s.disc='boulder';s.nB=4;s.round='finale';
 s.athletes=D.map((d,i)=>c.mk(i+1,d[0],d[1].split('|').map(x=>{const[t,z]=x.split(' ').map(Number);return[z,t,0]}),0,false,d[2]));
 const rk=c.rank(s);console.log('--',lab);
 rk.forEach(e=>{const o=D[e.a.id-1];const ok=(e.place===o[3]&&Math.abs(e.key/10-o[4])<1e-9);console.log((ok?'OK ':'XX '),e.place,o[3],e.nm,e.lab,o[4],'tAtt',e.tAtt,'zAtt(ours)',e.zAtt)});
}
