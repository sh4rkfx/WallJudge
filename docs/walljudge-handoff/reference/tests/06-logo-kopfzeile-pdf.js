const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const src=h.slice(h.indexOf('class Component'),h.lastIndexOf('</script>'));
global.window={localStorage:{getItem(){return null},setItem(){},removeItem(){}},location:{hash:''}};
class DCLogic{setState(p){this.state=Object.assign({},this.state,typeof p==='function'?p(this.state):p);}}
const C=new Function('DCLogic',src+';return Component;')(DCLogic);
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL ')+n);if(!c)process.exitCode=1;};
// Kopfzeile: Logo genau einmal, mit Namen für Screenreader
ok('Logo einmal in der Kopfzeile',(h.match(/role="img" aria-label="WallJudge"/g)||[]).length===1);
let c=new C();c.props={scenario:'eingabe'};c.state=c.seed('eingabe');let v=c.renderVals();
ok('ohne Titel: großes Logo, keine sichtbare Überschrift',v.noTitle===true&&v.hasTitle===false&&/height: 28px/.test(v.logoStyle));
c=new C();c.props={scenario:'abgeschlossen'};c.state=c.seed('abgeschlossen');v=c.renderVals();
ok('mit Titel: kleines Logo über dem Titel',v.hasTitle===true&&v.noTitle===false&&/height: 22px/.test(v.logoStyle)&&/West Cup/.test(v.h1Text));
c=new C();c.props={scenario:'desktop',layout:'desktop'};c.state=c.seed('desktop');v=c.renderVals();
ok('Logo behält sein Seitenverhältnis',(()=>{const m=v.logoStyle.match(/height: (\d+)px; width: (\d+)px/);return m&&Math.abs(m[2]/m[1]-4.72)<0.05;})());
// PDF: Logo auf Seite 1, nicht auf Folgeseiten
c=new C();c.props={scenario:'abgeschlossen'};c.state=c.seed('abgeschlossen');
const pdf=Buffer.from(c.pdfBytes(c.state)).toString('latin1');
ok('PDF enthält das Logo genau einmal',pdf.split(c.pdfLogo()).length-1===1);
ok('PDF-Fußzeile nennt WallJudge und die Adresse',pdf.includes('Erstellt mit WallJudge')&&pdf.includes('johannesvollmer.de/walljudge'));
