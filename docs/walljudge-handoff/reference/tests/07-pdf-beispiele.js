const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'../prototype/Main.dc.html'),'utf8');
const js=h.split("data-dc-script")[1].split("'>")[1].split('</script>')[0];
class DCLogic{constructor(){this.props={};this.state=null}setState(s){this.state=s}forceUpdate(){}}
const C=new Function('DCLogic',js+';return Component')(DCLogic);
const d=new C();d.props={scenario:'abgeschlossen'};d.state=d.seed('abgeschlossen');
fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/b4.pdf'),d.pdfBytes(d.state));
d.state.nB=8;d.state.athletes[0].b[7]={z:10,t:10,a:0,na:false};d.state.athletes[1].b[5]={z:3,t:0,a:0,na:true};
fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/b8.pdf'),d.pdfBytes(d.state));
const l=new C();l.props={scenario:'lead-rangliste'};l.state=l.seed('lead-rangliste');l.state.signed=d.state.signed;fs.writeFileSync(require('path').join(__dirname,'../pdf-beispiele/l.pdf'),l.pdfBytes(l.state));
console.log(d.pdfName(d.state));
