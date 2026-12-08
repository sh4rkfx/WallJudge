const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const js=h.split("data-dc-script")[1].split("'>")[1].split('</script>')[0];
const store={};global.window={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}}};
class DCLogic{constructor(){this.props={};this.state=null}setState(s){this.state=s}forceUpdate(){}}
const C=new Function('DCLogic',js+';return Component')(DCLogic);
// 1) Auswerter legt Setup an und verteilt es
const chief=new C();chief.props={scenario:'leer',layout:'tablet-quer'};chief.state=chief.st();let v=chief.renderVals();
chief.state.athletes=chief.tieSet().map(a=>chief.mk(a.id,a.name,null,0,false,a.prev));chief.state.title='West Cup';chief.state.age='U15';chief.state.sex='weiblich';chief.state.mine=[true,false,false,false,true,true,true,true];chief.upd({tab:'austausch'});
v=chief.renderVals();console.log('Chief teilt:',v.outTitle,'|',v.qrInfo);
const setupLink=decodeURIComponent(v.waHref.split('text=')[1]).split('\n').pop();
// 2) Zwei Schiedsrichter-Geräte übernehmen Setup
const mkJudge=(name,mine,fill)=>{const j=new C();j.props={scenario:'eingabe'};j.state=j.seed('eingabe');j.state.athletes=[];j.state.comp='xxx';
 let w=j.renderVals();j.upd(j.parseIn(setupLink,j.st()));w=j.renderVals();console.log(name,'Vorschau:',w.inTitle,'|',w.inLines.map(l=>l.t).join(' / '));
 w.inDo();w=j.renderVals();console.log(name,'nach Übernahme: comp gleich',j.state.comp===chief.state.comp,'Athleten',j.state.athletes.length,'tab',j.state.tab,'|',w.xMsg);
 j.state.mine=mine;j.state.signer=name;fill(j);j.state.signed={name,sig:[],at:Date.now()};return j;};
const src=chief.tieSet();
const j1=mkJudge('Kim Berger',[false,true,true,false,false,false,false,false],j=>j.state.athletes.forEach((a,i)=>{a.b[1]=Object.assign({},src[i].b[1]);a.b[2]=Object.assign({},src[i].b[2]);}));
const j2=mkJudge('Lena Hofer',[false,false,false,true,false,false,false,false],j=>j.state.athletes.forEach((a,i)=>{a.b[3]=Object.assign({},src[i].b[3]);}));
// Chief trägt B1 selbst ein
chief.state.athletes.forEach((a,i)=>{a.b[0]=Object.assign({},src[i].b[0]);});
// 3) Chief liest beide ein
for(const j of [j1,j2]){const w=j.renderVals();const link=decodeURIComponent(w.waHref.split('text=')[1]).split('\n').pop();
 console.log(j.state.signer,'sendet',w.outTitle,'|',w.qrInfo);
 chief.upd(chief.parseIn(link,chief.st()));let cv=chief.renderVals();console.log('  Vorschau:',cv.inLines.map(l=>l.t).join(' / '));cv.inDo();cv=chief.renderVals();console.log('  ',cv.xMsg,'| Abdeckung:',cv.coverText);}
let cv=chief.renderVals();console.log('Rangliste unvollständig?',cv.partial);
const full=new C();full.props={scenario:'x'};const fs2=full.seed('leer');fs2.athletes=src;fs2.round='quali';
console.log('Chief:',chief.rank(chief.state).map(e=>e.nm+' '+e.lab).join(', '));console.log('Soll: ',full.rank(fs2).map(e=>e.nm+' '+e.lab).join(', '));
console.log('Empfangen:',cv.recvList.map(r=>r.t).join(' | '));
// Zelle B2 beim Chief: übernommen, gesperrt
cv=chief.renderVals();chief.state.tab='eingabe';cv=chief.renderVals();console.log('Chief Zellen Anna:',cv.rows[0].cells.map(c=>c.head+'='+c.code+'/'+c.pts).join(' '));
// 4) Fehlerfälle
console.log('falscher Wettbewerb:',(()=>{const o=new C();o.props={scenario:'eingabe'};o.state=o.seed('eingabe');o.state.comp='zzz';const w=j1.renderVals();const l=decodeURIComponent(w.waHref.split('text=')[1]).split('\n').pop();const r=o.parseIn(l,o.state);return r.inbox.title+' / '+r.inbox.lines.map(x=>x.t).join(' / ')})());
console.log('Müll:',chief.parseIn('hallo',chief.state).xMsg);console.log('kaputt:',chief.parseIn('https://johannesvollmer.de/walljudge#w=eyJhYmMi',chief.state).xMsg);
// Konflikt: erneut j1 mit geänderter Zahl
j1.state.athletes[0].b[1]={z:2,t:5,a:5};let w1=j1.renderVals();chief.upd(chief.parseIn(decodeURIComponent(w1.waHref.split('text=')[1]).split('\n').pop(),chief.st()));cv=chief.renderVals();console.log('Konflikt:',cv.inLines.map(l=>l.t).join(' / '));
// QR für Setup mit 40 Athleten
const big=new C();big.props={scenario:'leer'};const bs=big.seed('leer');bs.sc='leer';bs.athletes=Array.from({length:40},(_,i)=>big.mk(i+1,'Teilnehmerin Nummer '+(i+1)));big.state=bs;big.state.ready=true;big.state.tab='austausch';big.state.xOut='setup';
console.log('40 Athleten Setup:',big.renderVals().qrInfo);
