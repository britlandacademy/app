/* Britland Game Mode: one line with every activity (English app only).
   Each lesson has three stations, in this order: Workbook, Grammar, Lesson Check; a Review comes after every 4th lesson of a Stage (not at its end).
   The route is cut into legs of about 6 lessons; each leg is one real line of one city, and Leo flies to the next one.
   Shown only when on(): test students (profiles.is_test) or ?one=1 on this device (?one=0 turns it off).
   legs.js builds what Metro.mount needs; the drawing stays in metro.js. */
(function(){
'use strict';
var W=window,KS=['wb','gr','lc'],NM={wb:'Workbook',gr:'Grammar',lc:'Lesson Check'},SET={wb:'workbook',gr:'grammar',lc:'check'};
/* first lesson, last lesson, line */
var ROUTE=[[1,6,"bak"],[7,12,"i6"],[13,17,"n6"],[18,22,"e1"],[23,27,"s1"],[28,33,"nor"],[34,39,"i4"],[40,44,"t1"],[45,51,"n2"],[52,57,"c1"],[58,63,"cen"],[64,70,"i7"],[71,76,"d1"],[77,82,"n7"],[83,89,"g1"],[90,95,"pic"],[96,101,"i11"],[102,108,"s2"],[109,114,"na"],[115,120,"jub"],[121,126,"i3"],[127,132,"t2"],[133,138,"nq"],[139,144,"dis"],[145,150,"c2"],[151,156,"i5"],[157,162,"nl"],[163,168,"d2"],[169,174,"dlr"],[175,180,"i8"],[181,185,"g2"],[186,190,"ng"],[191,196,"nob"],[197,201,"i2"],[202,206,"nd"]];
/* lines of the new cities (OpenStreetMap; L = station, R = Review, T = passes through) */
var GEO={"Edinburgh":[{"id":"e1","line":"Tram line","color":"#8b1d41","dk":"#6b1230","ink":"#fff","stops":"L|Newhaven|129|96|r;L|Ocean Terminal|142|148|r;T|Port of Leith|163|180|r;L|The Shore|174|216|r;L|Foot of the Walk|186|269|r;L|Balfour Street|200|321|r;L|McDonald Road|211|374|l;L|Picardy Place|219|428|l;L|St Andrew Square|220|482|l;L|Princes Street|225|535|l;R|Edinburgh Castle|222|582|l;L|West End|220|629|l;L|Haymarket|224|683|l;L|Murrayfield Stadium|214|754|l;L|Balgreen|210|812|r;T|Saughton|204|906|r;T|Bankhead|194|979|r;L|Edinburgh Park|183|1026|r;T|Edinburgh Park Central|158|1055|r|-12;T|Gyle Centre|127|1059|l;T|Edinburgh Gateway|115|1088|r;T|Gogarburn|112|1136|r;T|Ingliston Park & Ride|77|1201|r;L|Edinburgh Airport|40|1210|r|-24","night":"#d9698f"}],"Sydney":[{"id":"s1","line":"Light Rail L1","color":"#be1622","dk":"#8f0f19","ink":"#fff","stops":"L|Central|133|96|r;T|Capitol Square|119|131|r;L|Paddy’s Markets|117|169|r;L|Exhibition Centre|105|222|r;L|Convention|79|269|r;L|Pyrmont Bay|62|321|r;L|The Star|52|374|r;R|Pirrama Park|52|421|r;T|John Street Square|51|459|r|12;T|Bank Street|70|484|r;L|Wentworth Park|90|517|r;L|Glebe|105|568|r;L|Jubilee Park|95|629|r;T|Rozelle Bay|75|671|r;L|Lilyfield|88|723|r;L|Leichhardt North|93|797|r;T|Hawthorne|117|846|l;T|Marion|143|865|r|12;L|Taverners Hill|170|892|r;L|Lewisham West|197|938|l;T|Waratah Mills|225|964|r;L|Arlington|242|998|l;T|Dulwich Grove|260|1031|l;L|Dulwich Hill|289|1056|l|-12","night":"#f05a67"},{"id":"s2","line":"Metro M1","color":"#168388","dk":"#0f6266","ink":"#fff","stops":"L|Macquarie University|99|96|r;L|Macquarie Park|114|148|r;T|North Ryde|127|184|l;L|Chatswood|175|188|r;L|Crows Nest|203|234|r;L|Victoria Cross|216|286|l;L|Barangaroo|219|340|l;L|Martin Place|230|393|l;L|Gadigal|230|447|l;L|Central|232|501|l;L|Waterloo|230|555|l;L|Sydenham|200|601|r;L|Marrickville|187|653|r;R|Cooks River|179|699|r;L|Dulwich Hill|172|746|r;L|Hurlstone Park|162|799|r;L|Canterbury|148|851|r;L|Campsie|130|902|r;L|Belmore|118|955|r;L|Lakemba|105|1007|r;L|Wiley Park|97|1060|r;L|Punchbowl|86|1113|r;L|Bankstown|62|1162|r","night":"#4fc0c5"}],"Toronto":[{"id":"t1","line":"Line 2","color":"#00923f","dk":"#006d2f","ink":"#fff","stops":"L|Old Mill|54|96|r;T|Jane|51|173|r;L|Runnymede|64|236|r;L|High Park|80|302|r;L|Keele|92|358|r;L|Dundas West|107|424|r;L|Lansdowne|119|494|r;L|Dufferin|125|548|r;L|Ossington|140|613|r;T|Christie|154|679|r;L|Bathurst|167|732|r;L|Spadina|176|785|r;L|St. George|186|838|r;T|Bay|198|903|r;L|Bloor-Yonge|201|941|r;T|Sherbourne|210|1020|r;T|Castle Frank|219|1072|r;R|Riverdale Park|232|1112|l;L|Broadview|244|1157|l;T|Chester|257|1206|r;L|Pape|268|1265|l;T|Donlands|278|1318|r;L|Greenwood|289|1376|l","night":"#45c47c"},{"id":"t2","line":"Line 1","color":"#f8c300","dk":"#8a6c00","ink":"#10224a","stops":"L|Finch|51|96|r;L|North York Centre|71|205|r;L|Sheppard-Yonge|82|268|r;L|York Mills|113|393|r;L|Lawrence|135|518|r;L|Eglinton|159|643|r;R|Mount Pleasant|164|690|r;L|Davisville|168|737|r;L|St. Clair|191|819|r;L|Summerhill|210|877|r;L|Rosedale|221|930|l;L|Bloor-Yonge|240|985|l;L|Wellesley|252|1038|l;L|College|257|1091|l;L|TMU|269|1144|l;L|Queen|278|1197|l;L|King|289|1250|l;L|Union|273|1302|l;L|St. Andrew|244|1347|l;R|Harbourfront|226|1391|l"}],"Chicago":[{"id":"c1","line":"Red Line","color":"#c60c30","dk":"#960923","ink":"#fff","stops":"L|Howard|52|96|r;T|Jarvis|80|134|r;L|Morse|100|213|r;L|Loyola|124|286|r;T|Granville|139|365|r;T|Thorndale|137|403|r;R|Hollywood Beach|135|441|r;L|Bryn Mawr|133|488|r;L|Berwyn|129|552|r;L|Argyle|126|605|r;T|Lawrence|123|646|r;L|Wilson|122|696|r;T|Sheridan|128|813|r;L|Addison|140|875|r;L|Belmont|134|965|r;L|Fullerton|126|1090|r;L|North/Clybourn|137|1215|l;L|Clark/Division|260|1300|l|-12;L|Chicago|288|1374|l;L|Grand|285|1427|l;L|Lake|280|1500|l;R|Millennium Park|279|1547|l;T|Monroe|277|1584|r;L|Jackson|276|1622|l;T|Harrison|272|1672|r;L|Roosevelt|269|1722|l;L|Cermak-Chinatown|227|1847|l","night":"#ef5d78"},{"id":"c2","line":"Brown Line","color":"#62361b","dk":"#452511","ink":"#fff","stops":"L|Kimball|69|96|r;L|Kedzie|75|150|r|12;L|Francisco|114|187|r|12;T|Rockwell|153|217|r|12;L|Western|188|243|r|12;L|Damen|238|280|l|-12;L|Montrose|245|341|l;R|Welles Park|230|385|l;L|Irving Park|215|430|l;L|Addison|189|495|r;L|Paulina|189|549|l;L|Southport|227|587|l|-12;T|Belmont|271|667|r;L|Wellington|258|703|l;L|Diversey|242|754|l;T|Fullerton|214|827|r;L|Armitage|185|895|r;L|Sedgwick|221|1020|l;L|Chicago|184|1145|r;L|Merchandise Mart|164|1219|r;L|Quincy|120|1326|r|12;L|Adams/Wabash|168|1350|r;R|Grant Park|197|1387|r","night":"#c08a63"}],"Washington":[{"id":"d1","line":"Orange Line","color":"#ed8b00","dk":"#9a5a00","ink":"#10224a","stops":"L|Stadium–Armory|160|96|r;L|Potomac Avenue|206|149|l|-12;L|Eastern Market|187|225|r;R|Library of Congress|187|272|l;L|Capitol South|187|319|r;L|Federal Center SW|192|384|l;L|L’Enfant Plaza|197|438|r;L|Smithsonian|173|487|r;L|Federal Triangle|135|526|r|-12;L|Metro Center|97|564|r|-12;L|McPherson Square|75|613|r;L|Farragut West|79|672|r;L|Foggy Bottom|90|743|r;L|Rosslyn|137|868|r;L|Court House|191|980|r;L|Clarendon|222|1034|l;R|Quincy Park|237|1079|l;L|Virginia Square|253|1123|l;L|Ballston|265|1182|l;L|East Falls Church|260|1307|l"},{"id":"d2","line":"Yellow Line","color":"#ffd100","dk":"#806900","ink":"#10224a","stops":"L|Hyattsville Crossing|289|96|l;L|West Hyattsville|255|173|l|12;L|Fort Totten|128|244|l;L|Petworth|70|362|r;L|Columbia Heights|51|423|r;L|U Street|98|476|r;R|Meridian Hill Park|110|522|r;L|Shaw|122|567|r;L|Mount Vernon Square|137|619|r;L|Gallery Place|150|671|r;L|Archives|160|724|r;L|L’Enfant Plaza|176|776|r;L|Pentagon|76|901|r;L|Pentagon City|67|954|r|12;L|Crystal City|113|983|r;L|National Airport|146|1025|r;T|Potomac Yard|175|1142|r;L|Braddock Road|181|1260|r;L|King Street|167|1312|r;T|Eisenhower Avenue|137|1364|r;L|Huntington|133|1407|r;R|Jones Point|130|1454|r"}],"Singapore":[{"id":"g1","line":"North–South Line","color":"#dc241f","dk":"#a81a16","ink":"#fff","stops":"L|Marina South Pier|51|96|r;L|Marina Bay|73|145|r;L|Raffles Place|81|199|r;L|City Hall|79|253|r;L|Dhoby Ghaut|96|304|r;L|Somerset|115|354|r;L|Orchard|134|405|r;L|Newton|118|457|r;L|Novena|102|508|r;L|Toa Payoh|92|561|r;L|Braddell|94|615|r;L|Bishan|91|669|r;R|Bishan Park|89|716|r;L|Ang Mo Kio|87|763|r;L|Yio Chu Kang|99|816|r;L|Khatib|131|941|r;L|Yishun|126|994|r;L|Canberra|140|1050|r;L|Sembawang|166|1097|l;L|Admiralty|217|1101|l|-34;L|Woodlands|256|1139|l|-34;L|Marsiling|289|1182|b","night":"#f3716d"},{"id":"g2","line":"North East Line","color":"#9016b2","dk":"#6c0f86","ink":"#fff","stops":"L|HarbourFront|65|96|r;L|Outram Park|51|221|r;L|Chinatown|54|275|r;L|Clarke Quay|58|329|r|12;T|Dhoby Ghaut|106|369|r;L|Little India|116|412|r;L|Farrer Park|119|466|r;R|Kallang River|119|513|r;L|Boon Keng|118|560|r;L|Potong Pasir|134|636|r;L|Woodleigh|159|684|r;L|Serangoon|187|738|r;L|Kovan|183|824|r;L|Hougang|199|901|r;L|Buangkok|240|949|l;L|Sengkang|263|998|l;L|Punggol|289|1081|l","night":"#cf6fe8"}]};
var CITY={
Edinburgh:{flag:'sc',art:'church',fly:['Edimburgo','Edimburgo','lm3/castle.webp','b']},
Sydney:{flag:'au',art:'opera',fly:['Sydney','S\u00eddney','lm3/opera.webp','g']},
Toronto:{flag:'ca',art:'houses',fly:['Toronto','Toronto','lm3/casaloma.webp','r']},
Chicago:{flag:'us',art:'houses',fly:['Chicago','Chicago','lm3/watertower.webp','r']},
Washington:{flag:'us',art:'scales',fly:['Washington','Washington','lm3/capitol.webp','b']},
Singapore:{flag:'sg',art:'harbour',fly:['Singapura','Singapur','',"r"]},
London:{fly:['Londres','Londres','leo/fly-london.svg','r']},
'New York':{fly:['Nova York','Nueva York','leo/fly-newyork.svg','b']},
Ireland:{fly:['Irlanda','Irlanda','leo/fly-ireland.svg','g']}};
/* the Irish lines carry the name of their main city */
var IRE={i6:'Dublin',i7:'Dublin',i12:'Dublin',i2:'Cork',i3:'Killarney',i4:'Galway',i5:'Derry',i8:'Sligo',i11:'Waterford',i10:'Athlone'};
var FLAG={"ca":"<svg viewBox=\"0 0 60 40\"><path fill=\"#fff\" d=\"M0 0h60v40H0z\"/><path fill=\"#d52b1e\" d=\"M0 0h15v40H0zM45 0h15v40H45zM30 7l3 6 4-2-1.5 8 4-3 1 3 4 .5-6 6 1 2-7-1v7h-1v-7l-7 1 1-2-6-6 4-.5 1-3 4 3L23 11l4 2z\"/></svg>","sg":"<svg viewBox=\"0 0 60 40\"><path fill=\"#fff\" d=\"M0 0h60v40H0z\"/><path fill=\"#ed2939\" d=\"M0 0h60v20H0z\"/><circle cx=\"14\" cy=\"10\" r=\"7\" fill=\"#fff\"/><circle cx=\"17\" cy=\"10\" r=\"7\" fill=\"#ed2939\"/></svg>","sc":"<svg viewBox=\"0 0 60 40\"><path fill=\"#0065bd\" d=\"M0 0h60v40H0z\"/><path stroke=\"#fff\" stroke-width=\"7\" d=\"M0 0l60 40M60 0L0 40\"/></svg>"};
function on(pf){var q=/[?&]one=([01])\b/.exec((W.location&&W.location.search)||'');try{if(q)localStorage.setItem('bl-one',q[1]);var v=localStorage.getItem('bl-one');if(W.BL_COURSE||W.CBUS)return false;if(v==='1')return true;if(v==='0')return false;}catch(e){}return !!(pf&&pf.is_test);}
function parse(s){return typeof s==='string'?s.split(';').map(function(t){var p=t.split('|');return{k:p[0],n:p[1],x:+p[2],y:+p[3],lb:p[4],up:+p[5]||0};}):s;}
/* give an existing line the stations of a leg: want = 'LLLR...' ; the cheapest way to change as few stops as possible. The stops left at the end are not used. */
function retype(src,want){
  var S=parse(src),n=S.length,m=want.length,INF=1e9,C=[],F=[],i,j;
  for(i=0;i<=n;i++){C.push([]);F.push([]);for(j=0;j<=m;j++){C[i][j]=INF;F[i][j]=0;}}C[0][0]=0;
  for(i=1;i<=n;i++)for(j=0;j<=m;j++){var q=S[i-1],sk=j===m?0:q.k==='T'?0:q.k==='R'?.35:.6,c=C[i-1][j]+sk;C[i][j]=c;F[i][j]=0;
    if(j){c=C[i-1][j-1]+(q.k===want[j-1]?0:want[j-1]==='R'?1.5:q.k==='T'?.8:1.2);if(c<C[i][j]){C[i][j]=c;F[i][j]=1;}}}
  if(C[n][m]>=INF)return null;
  var out=[],used=false;for(i=n,j=m;i>0;i--){var o={},k;for(k in S[i-1])o[k]=S[i-1][k];if(F[i][j]){o.k=want[--j];used=true;}else o.k='T';if(used)out.unshift(o);}
  return out;}
/* the 35 legs: stations, reviews and the line drawn for each */
function legs(stages){
  if(legs.v)return legs.v;var MG=W.Metro&&Metro.geo;if(!MG)return null;
  Object.keys(GEO).forEach(function(c){if(!MG.lines[c])MG.lines[c]=GEO[c];});
  var find=function(id){for(var c in MG.lines)for(var i=0;i<MG.lines[c].length;i++)if(MG.lines[c][i].id===id)return{c:c,g:MG.lines[c][i]};return null;};
  legs.v=ROUTE.map(function(r,ix){
    var a=r[0],b=r[1],st=0,k,l,seq=[],S=[],want='';stages.forEach(function(q,i){if(a>=q[0]&&a<=q[1])st=i;});
    for(l=a;l<=b;l++){KS.forEach(function(kk){S.push({l:l,k:kk});seq.push({t:'L',l:S.length});want+='L';});
      if((l-stages[st][0]+1)%4===0&&l<stages[st][1]){seq.push({t:'R',id:st*10+(l-stages[st][0]+1)/4,from:l-3,to:l,pos:S.length,ri:seq.filter(function(z){return z.t==='R';}).length});want+='R';}}
    var f=find(r[2]),src=f.g,isNew=!!GEO[f.c],stops=isNew?parse(src.stops):retype(src.stops,want),g={},base=f.c;
    for(k in src)g[k]=src[k];delete g.L;delete g.R;g.a=0;g.n=S.length;g.stops=stops;g.src=src;
    var c0=MG.city(base),c={};if(c0)for(k in c0)c[k]=c0[k];var N=CITY[base]||{};
    if(!c0){c.flag=N.flag;c.art=N.art;c.phrase='';c.tr={};c.sp=[];c.stn=stops.map(function(q){return q.n;});}
    c.base=base;c.city=IRE[r[2]]||base;c.line=g.line;c.geo=[g];c.one=1;if(FLAG[c.flag])c.fl=FLAG[c.flag];
    var fly=(N.fly||[]).slice();if(IRE[r[2]])fly[0]=fly[1]=c.city;
    return{ix:ix,key:'leg'+ix,id:r[2],a:a,b:b,stage:st+1,n:S.length,S:S,seq:seq,want:want,c:c,fly:fly};});
  return legs.v;}
/* what Metro.mount gets. d = {upto,lcUp,stages,done(k,l),stars(k,l),pct(k,l),rv(id)->best of the three reviews or null,rtoday(id),pick:{k,l,old}|null} */
function build(d){
  var LG=legs(d.stages);if(!LG)return null;
  var open=function(s){return s.k==='lc'?s.l<=d.lcUp:s.l<=d.upto;},rok=function(id){var v=d.rv(id);return v!=null&&v>=.7;};
  var sg=function(l){var i=0;d.stages.forEach(function(q,k){if(l>=q[0]&&l<=q[1])i=k;});return i;};
  var acts=LG.map(function(g){
    var on=0;for(var i=0;i<g.seq.length;i++){var q=g.seq[i];if(q.t==='L'?open(g.S[q.l-1]):q.to<=d.lcUp)on=i+1;else break;}
    var at=function(p){return g.S[p-1];};
    return{key:g.key,leg:g,one:1,c:g.c,seq:g.seq,n:g.n,openN:on,label:'',short:'',city:g.c.city,at:at,
      done:function(p){var s=at(p);return!!s&&d.done(s.k,s.l);},stars:function(p){var s=at(p);return s?d.stars(s.k,s.l):0;},pct:function(p){var s=at(p);return s?d.pct(s.k,s.l):null;},
      href:function(p){var s=at(p);return{lc:'check.html',gr:'exercises.html',wb:'workbook.html'}[s.k]+'?stage='+(sg(s.l)+1)+'&lesson='+s.l;},
      rdone:rok,rpct:function(id){return d.rv(id);},rtoday:d.rtoday,rstars:function(id){var v=d.rv(id);return!rok(id)?0:v>=.9?3:v>=.6?2:1;},
      rlink:function(r){return'check.html?rev='+r.from+'-'+r.to+'&rid='+r.id+'&stage='+(sg(r.from)+1)+'&mix=1';}};});
  /* where the train stops: the activity chosen by nextup.js, or the first one not done from the start of the Stage; a Review before it comes first, once a day */
  var p=d.pick,leg=-1,pos=0,i,j,q;
  if(!p){var lo=d.stages[sg(Math.max(1,d.upto))][0];for(i=0;i<LG.length&&!p;i++)LG[i].S.forEach(function(s){if(!p&&s.l>=lo&&open(s)&&!d.done(s.k,s.l))p={k:s.k,l:s.l,old:true};});}
  if(p)for(i=0;i<LG.length;i++)for(j=0;j<LG[i].seq.length;j++){q=LG[i].seq[j];if(q.t==='L'&&LG[i].S[q.l-1].l===p.l&&LG[i].S[q.l-1].k===p.k){leg=i;pos=j+1;}}
  if(p){var S0=d.stages[sg(p.l)][0],got=false;for(i=0;i<=leg&&!got;i++)for(j=0;j<acts[i].openN&&!got;j++){q=LG[i].seq[j];if(q.t!=='R'||q.from<S0||q.to>=p.l||rok(q.id)||d.rtoday(q.id))continue;
    var all=true;for(var l=q.from;l<=q.to;l++)KS.forEach(function(k){if(!d.done(k,l))all=false;});if(all){leg=i;pos=j+1;got=true;}}}
  if(leg<0){leg=0;for(i=0;i<LG.length;i++)if(LG[i].a<=Math.max(1,d.upto))leg=i;}
  acts.forEach(function(a,ix){a.cur=ix===leg?pos:0;a.after=ix>leg;a.next=acts[ix+1]||null;});
  return{acts:acts,start:leg,stages:d.stages,done:d.done,upto:d.upto,names:NM,sets:SET,pick:p};}
/* the station of an activity, for the exercise pages: the same answer as Metro.info / Metro.scene */
function where(k,l,stages){var LG=legs(stages||(W.STAGES&&STAGES.map?STAGES.map(function(t){return t.from?[t.from,t.to]:t;}):STG));if(!LG)return null;for(var i=0;i<LG.length;i++)if(l>=LG[i].a&&l<=LG[i].b)for(var j=0;j<LG[i].S.length;j++)if(LG[i].S[j].l===l&&LG[i].S[j].k===k)return{leg:LG[i],i:j};return null;}
var STG=[[1,12],[13,27],[28,44],[45,63],[64,82],[83,101],[102,120],[121,138],[139,156],[157,174],[175,190],[191,206]];
W.BLOne={on:on,build:build,legs:legs,where:function(k,l){return where(k,l,STG);},retype:retype,NM:NM};
})();
