// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: light-gray; icon-glyph: chart-bar;

/************************************************
 SONNTAGSFRAGE – iOS WIDGET
 Private Modernisierung / Fork v3.0.0
 Dezember 2026

 Grundlage: Sonntagsfrage v2.0.3 vom 04.05.2024
 Original: Henning Tillmann
 https://www.henning-tillmann.de/
 https://github.com/henningtillmann/sonntagsfrage
 Lizenz: Apache 2.0
 https://github.com/henningtillmann/sonntagsfrage/blob/main/LICENSE

 Technische Anregungen aus Pull Request #5.
 Modernisierung: ChatGPT für Felix Ramberg.
 Kein offizielles Release des Originalprojekts.

 DATENQUELLEN:
 DAWUM: https://dawum.de/
 Lizenz: ODC-ODbL
 https://opendatacommons.org/licenses/odbl/1-0/
 Wahlrecht.de: https://www.wahlrecht.de/umfragen/

 NEU IN VERSION 3.0.0:
 - Wahlrecht.de als Kontroll- und Ergänzungsquelle.
 - Dublettenerkennung und Quellenabgleich.
 - Erkennung widersprüchlicher Umfragewerte.
 - DAWUM hat bei Widersprüchen Vorrang.
 - Separate Caches und Offline-Fallback.
 - Dynamischer Mittelwertzeitraum: 14–28 Tage.
 - Zeitliche Gewichtung der Umfragen.
 - Begrenzte Stichprobengewichtung.
 - Berücksichtigung des Befragungszeitraums.
 - Gewichtete paarweise Institutsvergleiche.
 - Bisheriges Layout bleibt erhalten.
 - AfD bleibt braun (#8B4513).

 INSTALLATION:
 1. Skript in Scriptable als Sonntagsfrage speichern.
 2. Skript einmal direkt starten.
 3. Scriptable-Widget zum Home-Screen hinzufügen.
 4. Widget lange drücken und bearbeiten.
 5. Script Sonntagsfrage auswählen.
 6. Gewünschten Parameter eintragen.
 Mehrere Widgets können gleichzeitig genutzt werden.

 WIDGETPARAMETER:
 Leer oder alle = neueste Umfrage aller Parlamente.
 Einzelne Zahl = neueste Umfrage des Parlaments.
 Kommagetrennte Zahlen = neueste Umfrage eines
 der angegebenen Parlamente.
 -1 = gewichteter Bundestagsdurchschnitt.
 1998 = historisches Easter Egg aus dem Original.

 BEISPIELE:
 0       Bundestag
 3       Berlin
 13      Sachsen
 0,10    Bundestag oder NRW
 3,5,6   Berlin, Bremen oder Hamburg
 13,16   Sachsen oder Thüringen
 alle    Neueste Umfrage aller Parlamente
 -1      Bundestagsdurchschnitt

 MITTELWERT:
 Je Institut nur die jüngste Umfrage verwenden.
 Normaler Zeitraum: 14 Tage inklusive heute.
 Bei weniger als fünf Instituten Erweiterung
 bis maximal 28 Tage.
 Neuere Erhebungen werden stärker gewichtet.
 Halbwertszeit: sieben Tage.
 Bei bekannten Befragungszeiträumen zählt deren
 Mitte, sonst das Veröffentlichungsdatum.
 Stichprobengewichtung begrenzt auf 0,8–1,25.
 Fehlende Parteiergebnisse sind keine Nullwerte.
 Die Summe kann deshalb von 100 % abweichen.
 "n variiert" = unterschiedliche Institutszahlen
 bei den einzelnen Parteien.
 Deskriptiver Wahltrend, keine Wahlprognose.

 TRENDPFEILE:
 →  ±0   = gerundet unverändert
 ↗  +1,0 = leichter Anstieg
 ↘  −1,0 = leichter Rückgang
 ↑  +3,0 = deutlicher Anstieg
 ↓  −3,0 = deutlicher Rückgang
 ⇈  +4,0 = starker Anstieg
 ⇊  −4,0 = starker Rückgang
 –       = kein Vergleichswert
 Bis 2 Punkte diagonal, bis 3,5 vertikal,
 darüber Doppelpfeile.
 Veränderungen werden in Prozentpunkten angegeben.
 Keine statistische Signifikanzprüfung.

 QUELLEN UND STATUS:
 DAWUM · WR = Abgleich mit Wahlrecht.de.
 Wahlrecht.de = ergänzende Datenquelle.
 ! = Quellenkonflikt; DAWUM hat Vorrang.
 Geprüft = letzter erfolgreicher Datencheck.
 Offline = zwischengespeicherter Datenstand.
 iOS bestimmt tatsächliche Aktualisierungszeiten.
 Vor öffentlicher Weitergabe kombinierter Daten
 Nutzungsbedingungen beider Quellen prüfen.
************************************************/

// ========== KONFIGURATION ==========

const S = {
  // Vergleichswerte und Trendpfeile anzeigen?
  showComparative: true,

  // Sonstige bei kleinen und mittleren Widgets ausblenden?
  ignoreOthersOnSmallAndMedium: true,

  // Normaler Mittelwertzeitraum in Tagen.
  meanDaysAgoPoll: 14,

  // Maximaler Zeitraum bei zu wenigen Instituten.
  meanMaxDays: 28,

  // Angestrebte Mindestzahl an Instituten.
  meanMinInstitutes: 5,

  // Halbwertszeit der zeitlichen Gewichtung in Tagen.
  meanHalfLifeDays: 7,

  // Mindestzahl vergleichbarer Institutspaare.
  meanMinPairs: 2,

  // Wahlrecht.de als Kontrollquelle verwenden?
  useWahlrecht: true,

  // Aktualisierungsintervall Wahlrecht.de in Stunden.
  wahlrechtRefreshHours: 6,

  // Toleranz für abweichende Rundungen in Prozentpunkten.
  conflictTolerance: 0.5,

  // Reguläre Aktualisierung in Stunden.
  refreshHours: 3,

  // Wiederholung bei Fehlern in Minuten.
  retryMinutes: 30,

  // Netzwerk-Timeout in Sekunden.
  timeoutSeconds: 10,

  // Standardparameter bei Start in Scriptable.
  defaultParliament: "",

  // Institutsauswahl; 0 = alle Institute.
  // IDs unter https://api.dawum.de/ in Institutes.
  instituteSelector: 0,

  // Auftraggeberauswahl; 0 = alle Auftraggeber.
  // IDs unter Taskers.
  taskerSelector: 0,

  // Institute vom Mittelwert und Vergleich ausschließen.
  // Beispiel: [1,2]
  meanExcludeInstitutes: [],

  // Paarweiser Vergleich identischer Institute?
  useSameInstitutesForComparison: true,

  // Auch auf Landesebene dasselbe Institut vergleichen?
  compareSameInstituteForStates: true,

  // Vorschaugröße innerhalb von Scriptable.
  // small, medium, large, extraLarge,
  // extraLargePortrait, accessoryCircular,
  // accessoryRectangular, accessoryInline
  previewFamily: "large",

  // Ältere Umfragen farblich hervorheben.
  staleAfterDays: 30
};

// ========== AB HIER NUR BEI BEDARF ÄNDERN ==========

const DAYS=86400000;
const API="https://api.dawum.de/";
const WR="https://www.wahlrecht.de/umfragen/";

// Parlamentsnummern unverändert zum Original.
const PARLIAMENTS=[
  "Bundestag", // 0 – Bundestag
  "BW",        // 1 – Baden-Württemberg
  "Bayern",    // 2 – Bayern
  "Berlin",    // 3 – Berlin
  "BB",        // 4 – Brandenburg
  "Bremen",    // 5 – Bremen
  "Hamburg",   // 6 – Hamburg
  "Hessen",    // 7 – Hessen
  "MV",        // 8 – Mecklenburg-Vorpommern
  "NDS",       // 9 – Niedersachsen
  "NRW",       // 10 – Nordrhein-Westfalen
  "RLP",       // 11 – Rheinland-Pfalz
  "Saarland",  // 12 – Saarland
  "Sachsen",   // 13 – Sachsen
  "S.-Anhalt", // 14 – Sachsen-Anhalt
  "SH",        // 15 – Schleswig-Holstein
  "Thüringen", // 16 – Thüringen
  "EU-Parl."   // 17 – Europäisches Parlament
];

// Parteifarben: [Hellmodus,Dunkelmodus].
const PALETTE={
  "0":["#777777","#B4B4B4"],
  "1":["#333333","#C7C7C7"],
  "101":["#333333","#C7C7C7"],
  "102":["#333333","#C7C7C7"],
  "2":["#E0001A","#FF4B5D"],
  "3":["#9C8500","#ECD84D"],
  "4":["#39851F","#73C957"],
  "5":["#B52B71","#E96AA7"],
  "6":["#C66B00","#FFAF55"],
  "7":["#8B4513","#8B4513"],
  "8":["#2459A6","#7CA6E5"],
  "9":["#A0522D","#CC936F"],
  "10":["#3333CC","#9292FF"],
  "11":["#1313DD","#9292FF"],
  "13":["#C83232","#FF7777"],
  "14":["#C76D00","#FFAF55"],
  "15":["#005F6A","#51C1CE"],
  "16":["#34348B","#9090DA"],
  "18":["#502379","#B58CDE"],
  "23":["#872B78","#D98BCB"]
};

const SHORT={
  "0":"Sonstige","1":"CDU/CSU","101":"CDU","102":"CSU",
  "2":"SPD","3":"FDP","4":"Grüne","5":"Linke",
  "7":"AfD","8":"F.W.","18":"Volt","23":"BSW"
};

// ========== DATEN UND ZEIT ==========

const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const finite=x=>typeof x==="number"&&Number.isFinite(x);

function day(value){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if(!m)return NaN;
  const ms=Date.UTC(+m[1],+m[2]-1,+m[3]);
  return new Date(ms).toISOString().slice(0,10)===String(value)?ms/DAYS:NaN;
}

function todayDay(now=new Date()){
  return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/DAYS;
}

function parseParameter(input){
  const raw=String(input??"").trim();
  if(raw==="-1")return {mean:true,ids:["0"],raw};
  if(raw==="1998")return {historical:true,raw};
  if(/^\d+(\s*,\s*\d+)*$/.test(raw))
    return {mean:false,ids:[...new Set(raw.split(",").map(x=>String(Number(x))))],raw};
  if(!raw||(!raw.includes(",")&&!/^[+-]?\d/.test(raw)))
    return {mean:false,ids:null,raw};
  return {error:"Ungültiger Widget-Parameter",raw};
}

function resultValues(obj){
  const values=Object.create(null);
  if(!record(obj))return values;
  for(const [id,raw] of Object.entries(obj)){
    if(!/^\d+$/.test(id)||raw===null||
      !["number","string"].includes(typeof raw)||
      (typeof raw==="string"&&raw.trim()===""))continue;
    const value=Number(raw);
    if(finite(value)&&value>=0&&value<=100)values[id]=value;
  }
  return values;
}

function validDB(db){
  return record(db)&&record(db.Database)&&
    Number.isFinite(Date.parse(db.Database.Last_Update))&&
    ["Surveys","Parliaments","Parties","Institutes","Taskers"].every(k=>record(db[k]))&&
    Object.values(db.Surveys).some(p=>record(p)&&finite(day(p.Date))&&
      p.Parliament_ID!=null&&p.Institute_ID!=null&&
      Object.keys(resultValues(p.Results)).length);
}

function sampleSize(raw){
  if(raw==null)return null;
  const s=String(raw).trim();
  if(!/^\d{1,6}$|^\d{1,3}(?:[. ]\d{3})+$/.test(s))return null;
  const n=Number(s.replace(/[. ]/g,""));
  return n>=100&&n<=100000?n:null;
}

function sortedSurveys(db,today){
  return Object.entries(db.Surveys).flatMap(([id,p])=>{
    if(!record(p)||p.Parliament_ID==null||p.Institute_ID==null)return [];
    const date=day(p.Date),values=resultValues(p.Results);
    if(!finite(date)||date>today||!Object.keys(values).length)return [];
    return [{
      id,date,dateText:p.Date,parliament:String(p.Parliament_ID),
      institute:String(p.Institute_ID),tasker:String(p.Tasker_ID??""),
      values,people:sampleSize(p.Surveyed_Persons),
      start:day(p.Survey_Period?.Date_Start),
      end:day(p.Survey_Period?.Date_End),source:"dawum"
    }];
  }).sort((a,b)=>b.date-a.date||Number(b.id)-Number(a.id)||b.id.localeCompare(a.id));
}

// ========== NETZWERK UND CACHE ==========

async function request(url,json){
  const req=new Request(url);
  req.timeoutInterval=S.timeoutSeconds;
  const result=json?await req.loadJSON():await req.loadString();
  const status=req.response&&req.response.statusCode;
  if(!finite(status)||status<200||status>=300)
    throw new Error("HTTP "+status);
  return result;
}

function cacheRead(fm,path){
  for(const file of [path,path+".bak"]){
    try{
      if(!fm.fileExists(file))continue;
      const c=JSON.parse(fm.readString(file));
      if(c.schema===3&&finite(c.checkedAt)&&validDB(c.db))return c;
    }catch(e){console.log("Cache lesen: "+e);}
  }
  return null;
}

function cacheWrite(fm,path,value){
  const tmp=path+"."+Date.now()+"."+Math.random().toString(36).slice(2)+".tmp";
  try{
    fm.writeString(tmp,JSON.stringify(value));
    if(fm.fileExists(path)){
      if(fm.fileExists(path+".bak"))fm.remove(path+".bak");
      fm.move(path,path+".bak");
    }
    fm.move(tmp,path);
  }catch(e){
    console.log("Cache speichern: "+e);
  }finally{
    try{if(fm.fileExists(tmp))fm.remove(tmp);}catch(e){}
  }
}

async function loadData(full,force=false){
  let fm,path,cache=null;
  try{
    fm=FileManager.local();
    path=fm.joinPath(fm.cacheDirectory(),
      "sonntagsfrage-v3-"+(full?"full":"compact")+".json");
    cache=cacheRead(fm,path);
  }catch(e){console.log("Cache nicht verfügbar: "+e);}
  const now=Date.now();
  if(cache&&!force&&finite(cache.retryAt)&&now<cache.retryAt)
    return {...cache,offline:true};
  if(cache&&!force&&now>=cache.checkedAt&&now-cache.checkedAt<S.refreshHours*3600000)
    return {...cache,offline:false};
  try{
    if(cache){
      let stamp=null;
      try{stamp=Date.parse((await request(API+"last_update.txt",false)).trim());}
      catch(e){console.log("Zeitstempel: "+e);}
      if(finite(stamp)&&stamp===Date.parse(cache.db.Database.Last_Update)){
        const updated={...cache,checkedAt:Date.now(),retryAt:0};
        if(fm)cacheWrite(fm,path,updated);
        return {...updated,offline:false};
      }
    }
    const db=await request(full?API:API+"newest_surveys.json",true);
    if(!validDB(db))throw new Error("Ungültige DAWUM-Daten");
    if(cache&&Date.parse(db.Database.Last_Update)<Date.parse(cache.db.Database.Last_Update))
      throw new Error("DAWUM lieferte ältere Daten");
    const result={schema:3,checkedAt:Date.now(),db};
    if(fm)cacheWrite(fm,path,result);
    return {...result,offline:false};
  }catch(e){
    console.log("DAWUM: "+e);
    if(cache){
      const failed={...cache,retryAt:Date.now()+S.retryMinutes*60000};
      if(fm)cacheWrite(fm,path,failed);
      return {...failed,offline:true};
    }
    return null;
  }
}

// ========== WAHLRECHT.DE ==========

// Institutsnamen auf DAWUM-IDs normalisieren.
const INSTITUTES={
  allensbach:"9",verian:"3",verianemnid:"3",emnid:"3",
  forsa:"2",forschgrwahlen:"6",forschungsgruppewahlen:"6",
  gms:"4",infratestdimap:"1",insa:"5",yougov:"13",
  ipsos:"17",civey:"16",trendresearch:"7",
  trendresearchhamburg:"7",dimap:"14",pollytix:"22",
  institutwahlkreisprognose:"24",ifmberlin:"25",policymatters:"21",
  universitathamburg:"18",mentefactum:"15",imfield:"20",
  uniqma:"12",conoscope:"23"
};

const STATE_IDS={
  bw:"1",by:"2",be:"3",bb:"4",hb:"5",hh:"6",he:"7",mv:"8",
  ni:"9",nw:"10",rp:"11",sl:"12",sn:"13",st:"14",sh:"15",th:"16"
};

const WR_NAMES={
  "1":"Infratest dimap","2":"Forsa","3":"Verian (Emnid)",
  "4":"GMS","5":"INSA","6":"Forschungsgruppe Wahlen",
  "7":"Trend Research","9":"Allensbach","13":"YouGov",
  "16":"Civey","17":"Ipsos"
};

function normalize(s){
  return String(s||"").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
}

function instituteID(name,db){
  const key=normalize(name);
  if(!key)return null;
  const exact=Object.entries(db?.Institutes||{})
    .find(([id,i])=>normalize(i.Name)===key);
  return exact?exact[0]:INSTITUTES[key]||null;
}

// HTML-Tabellen defensiv auslesen, ohne WebView.
function htmlText(s){
  const ent={
    nbsp:" ",amp:"&",lt:"<",gt:">",quot:'"',apos:"'",
    ndash:"–",mdash:"—",bull:"•",auml:"ä",ouml:"ö",
    uuml:"ü",Auml:"Ä",Ouml:"Ö",Uuml:"Ü",szlig:"ß"
  };
  return s.replace(/<!--[\s\S]*?-->/g,"").replace(/<[^>]*>/g," ")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(m,k)=>{
      if(k[0]==="#"){
        const n=k[1].toLowerCase()==="x"?parseInt(k.slice(2),16):Number(k.slice(1));
        return n>=0&&n<=0x10ffff?String.fromCodePoint(n):" ";
      }
      return ent[k]??" ";
    }).replace(/\s+/g," ").trim();
}

function htmlRows(html){
  if(typeof html!=="string"||html.length>2000000)return [];
  const table=html.match(/<table\b[^>]*class\s*=\s*["'][^"']*\bwilko\b[^"']*["'][^>]*>([\s\S]*?)<\/table\s*>/i);
  if(!table)return [];
  return [...table[1].matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr\s*>/gi)].map(m=>{
    const cells=[];
    for(const c of m[2].matchAll(/<t[dh]\b([^>]*)>([\s\S]*?)<\/t[dh]\s*>/gi)){
      cells.push(htmlText(c[2]));
      const span=Number((c[1].match(/\bcolspan\s*=\s*["']?(\d+)/i)||[])[1]||1);
      for(let j=1;j<Math.min(span,30);j++)cells.push("");
    }
    return {id:(m[1].match(/\bid\s*=\s*["']([^"']+)["']/i)||[])[1]||"",cells};
  });
}

function germanDate(s){
  const m=String(s).match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})\b/);
  if(!m)return null;
  const value=(m[3].length===2?"20"+m[3]:m[3])+"-"+
    m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");
  return finite(day(value))?value:null;
}

function wrValue(s){
  const m=String(s||"").match(/^([\d]{1,3}(?:[,.]\d+)?)\s*%$/);
  if(!m)return null;
  const v=Number(m[1].replace(",","."));
  return finite(v)&&v>=0&&v<=100?v:null;
}

function wrSample(s){
  const m=String(s||"").match(/•\s*(\d{1,3}(?:[. ]\d{3})+|\d{3,6})\b/);
  return m?sampleSize(m[1]):null;
}

function fieldDays(s,date){
  const m=String(s||"").match(/(\d{1,2})\.(\d{1,2})\.\s*[-–—]\s*(\d{1,2})\.(\d{1,2})\./);
  if(!m)return {};
  const pub=day(date),b=Number(date.slice(0,4));
  const resolve=(d,mo,before)=>{
    for(const y of [b,b-1]){
      const x=day(y+"-"+mo.padStart(2,"0")+"-"+d.padStart(2,"0"));
      if(finite(x)&&x<=before&&before-x<=90)return x;
    }
    return null;
  };
  const end=resolve(m[3],m[4],pub);
  const start=end!=null?resolve(m[1],m[2],end):null;
  return {start,end};
}

// Nur plausible, hinreichend vollständige Umfragen ergänzen.
function plausible(values,parliament){
  const union=parliament==="0"?"1":parliament==="2"?"102":"101";
  if(![union,"2","4","5","7"].every(id=>has(values,id)))return false;
  const sum=Object.values(values).reduce((a,b)=>a+b,0);
  return Object.keys(values).length>=6&&sum>=96&&sum<=104&&has(values,"0");
}

function wrPoll(parliament,institute,dateText,values,people=null,period={},complete=true){
  return {
    id:"wr:"+parliament+":"+institute+":"+dateText,
    parliament,institute,dateText,date:day(dateText),tasker:"",
    values,people,start:period.start??null,end:period.end??null,
    source:"wr",complete
  };
}

function parseWRFederal(html,db,today){
  const rows=htmlRows(html);
  const head=rows.find(r=>normalize(r.cells[0])==="institut");
  const dates=rows.find(r=>r.id==="datum"||normalize(r.cells[0])==="veroffentl");
  const sample=rows.find(r=>r.id==="erhebung");
  if(!head||!dates||head.cells.length!==dates.cells.length)return [];
  const mapping={
    cdu:"1",afd:"7",spd:"2",gruene:"4",grune:"4",
    linke:"5",dielinke:"5",bsw:"23",fdp:"3",son:"0",sonstige:"0"
  };
  const result=[];
  for(let col=0;col<head.cells.length;col++){
    const institute=instituteID(head.cells[col],db);
    const dateText=germanDate(dates.cells[col]);
    if(!institute||!dateText||day(dateText)>today)continue;
    const values={};
    for(const row of rows){
      const id=mapping[row.id]||mapping[normalize(row.cells[0])];
      if(!id||row.cells.length!==head.cells.length)continue;
      const v=wrValue(row.cells[col]);
      if(v!==null)values[id]=v;
    }
    if(!plausible(values,"0"))continue;
    const field=sample?.cells[col]||"";
    result.push(wrPoll("0",institute,dateText,values,wrSample(field),fieldDays(field,dateText)));
  }
  return result;
}

function parseWRStates(html,db,today){
  const rows=htmlRows(html);
  const head=rows.find(r=>r.cells.some(c=>normalize(c)==="institutdatum")&&
    r.cells.some(c=>normalize(c)==="cducsu"));
  if(!head)return [];
  const mapping={
    cducsu:"101",spd:"2",grune:"4",fdp:"3",
    linke:"5",afd:"7",bsw:"23",sonstige:"0"
  };
  const extras={
    fw:"8",freiewahler:"8",volt:"18",ssw:"10",
    tg:"29",son:"0",sonst:"0",sonstige:"0"
  };
  const idx=head.cells.findIndex(c=>normalize(c)==="institutdatum");
  const result=[];
  for(const row of rows){
    const parliament=STATE_IDS[row.id];
    if(!parliament||row.cells.length!==head.cells.length)continue;
    const cell=row.cells[idx];
    const dateText=germanDate(cell);
    const institute=instituteID(cell.replace(/\s*\(\d{1,2}\.\d{1,2}\.\d{2,4}\)\s*$/,""),db);
    if(!dateText||day(dateText)>today||!institute)continue;
    let complete=true;
    const values={};
    head.cells.forEach((c,j)=>{
      let id=mapping[normalize(c)];
      if(!id)return;
      if(id==="101"&&parliament==="2")id="102";
      const v=wrValue(row.cells[j]);
      if(v!==null){values[id]=v;return;}
      if(id!=="0")return;
      const raw=row.cells[j];
      const parts=[...raw.matchAll(/([\p{L}./ -]+?)\s+(\d{1,3}(?:[,.]\d+)?)\s*%/gu)];
      const rest=raw.replace(/([\p{L}./ -]+?)\s+(\d{1,3}(?:[,.]\d+)?)\s*%/gu,"").trim();
      if(rest||!parts.length)complete=false;
      for(const m of parts){
        const pid=extras[normalize(m[1])];
        if(!pid||has(values,pid)){complete=false;continue;}
        const value=Number(m[2].replace(",","."));
        if(!finite(value)||value<0||value>100){complete=false;continue;}
        values[pid]=value;
      }
    });
    if(!["2","4","5","7",parliament==="2"?"102":"101"].every(id=>has(values,id)))continue;
    result.push(wrPoll(parliament,institute,dateText,values,null,{},
      complete&&plausible(values,parliament)));
  }
  return result;
}

// Wahlrecht-Cache unabhängig vom DAWUM-Cache.
async function loadWR(kind,db,force=false){
  let fm,path,cache=null;
  try{
    fm=FileManager.local();
    path=fm.joinPath(fm.cacheDirectory(),"sonntagsfrage-wr-v1-"+kind+".json");
    for(const f of [path,path+".bak"]){
      try{
        if(fm.fileExists(f)){
          const c=JSON.parse(fm.readString(f));
          if(c.schema===1&&finite(c.checkedAt)&&Array.isArray(c.polls)&&
            c.polls.length&&c.polls.every(p=>record(p)&&finite(p.date)&&record(p.values))){
            cache=c;break;
          }
        }
      }catch(e){}
    }
  }catch(e){console.log("WR Cache: "+e);}
  const now=Date.now();
  if(cache&&!force&&finite(cache.retryAt)&&now<cache.retryAt)
    return {...cache,offline:true};
  if(cache&&!force&&now>=cache.checkedAt&&now-cache.checkedAt<S.wahlrechtRefreshHours*3600000)
    return {...cache,offline:false};
  try{
    const html=await request(WR+(kind==="states"?"landtage/":""),false);
    const today=todayDay();
    const polls=kind==="states"?parseWRStates(html,db,today):parseWRFederal(html,db,today);
    if(polls.length<(kind==="states"?8:4))throw Error("Tabellenstruktur nicht erkannt");
    const result={schema:1,checkedAt:Date.now(),polls};
    if(fm)cacheWrite(fm,path,result);
    return {...result,offline:false};
  }catch(e){
    console.log("Wahlrecht "+kind+": "+e);
    if(cache){
      const failed={...cache,retryAt:Date.now()+S.retryMinutes*60000};
      if(fm)cacheWrite(fm,path,failed);
      return {...failed,offline:true};
    }
    return null;
  }
}

// ========== DUBLETTEN UND QUELLENKONFLIKTE ==========

function fingerprint(p){
  return Object.keys(p.values).sort().map(id=>id+":"+p.values[id]).join("|");
}

function compareValues(a,b){
  const ak=Object.keys(a.values).filter(id=>id!=="0").sort().join(",");
  const bk=Object.keys(b.values).filter(id=>id!=="0").sort().join(",");
  const shared=Object.keys(a.values).filter(id=>has(b.values,id)&&(id!=="0"||ak===bk));
  const diffs=shared.map(id=>({
    id,a:a.values[id],b:b.values[id],diff:Math.abs(a.values[id]-b.values[id])
  }));
  return {shared:shared.length,max:Math.max(0,...diffs.map(d=>d.diff)),diffs};
}

function sameField(a,b){
  return !!a.people&&a.people===b.people&&finite(a.start)&&finite(a.end)&&
    a.start===b.start&&a.end===b.end;
}

function sortPolls(polls){
  return polls.sort((a,b)=>b.date-a.date||
    (a.source===b.source?0:a.source==="dawum"?-1:1)||
    (Number(b.id)-Number(a.id)||b.id.localeCompare(a.id)));
}

function mergePolls(primary,secondary){
  const merged=[],groups=new Map(),seen=new Set();
  const stats={duplicates:0,checked:0,conflicts:0,added:0,ignored:0};
  const key=p=>p.parliament+":"+p.institute;

  // Primärdaten bereinigen.
  for(const p of primary){
    const sig=key(p)+":"+p.date+":"+fingerprint(p)+":"+
      (p.people??"")+":"+(p.start??"")+":"+(p.end??"");
    if(seen.has(sig)||(groups.get(key(p))||[]).some(q=>
      Math.abs(q.date-p.date)<=1&&sameField(q,p)&&fingerprint(q)===fingerprint(p))){
      stats.duplicates++;continue;
    }
    seen.add(sig);
    const q={...p,source:"dawum"};
    merged.push(q);
    if(!groups.has(key(q)))groups.set(key(q),[]);
    groups.get(key(q)).push(q);
  }

  // Sekundärquelle vergleichen und gegebenenfalls ergänzen.
  for(const p of secondary){
    const same=groups.get(key(p))||[];
    const sameDay=same.filter(q=>q.date===p.date);
    const matches=sameDay.map(q=>({q,...compareValues(q,p)}))
      .filter(x=>x.shared>=5)
      .sort((a,b)=>a.max-b.max||b.shared-a.shared);
    const best=matches[0];
    const near=!sameDay.length?same.filter(q=>Math.abs(q.date-p.date)<=1)
      .map(q=>({q,...compareValues(q,p)}))
      .filter(x=>x.shared>=5&&(sameField(x.q,p)||
        (x.max<=0.01&&(!p.people||!x.q.people||p.people===x.q.people))))
      .sort((a,b)=>a.max-b.max||b.shared-a.shared)[0]:null;
    const match=best||near;
    if(match){
      const q=match.q;
      stats.duplicates++;
      if(match.max<=S.conflictTolerance){
        q.crossChecked=true;
        stats.checked++;
        if(!q.people&&p.people)q.people=p.people;
      }else{
        q.conflict=true;
        stats.conflicts++;
        console.log("Quellenkonflikt "+key(q)+" "+q.dateText+" "+
          JSON.stringify(match.diffs.filter(d=>d.diff>S.conflictTolerance)));
      }
      continue;
    }
    if(sameDay.length){stats.ignored++;continue;}
    if(!p.complete){stats.ignored++;continue;}
    if(same.some(q=>q.date>p.date)){stats.ignored++;continue;}
    merged.push({...p});
    stats.added++;
    if(!groups.has(key(p)))groups.set(key(p),[]);
    groups.get(key(p)).push(p);
  }
  console.log("Quellenabgleich "+JSON.stringify(stats));
  return {polls:sortPolls(merged),stats};
}

// ========== EINZELUMFRAGEN ==========

function singlePoll(surveys,selection){
  const candidates=surveys.filter(p=>
    (!selection.ids||selection.ids.includes(p.parliament))&&
    (!S.instituteSelector||p.institute===String(S.instituteSelector))&&
    (!S.taskerSelector||p.tasker===String(S.taskerSelector)));
  const current=candidates[0];
  if(!current)return null;
  const sameInstitute=current.parliament==="0"||
    S.compareSameInstituteForStates||S.instituteSelector>0;
  const previous=S.showComparative?candidates.find(p=>
    p.date<current.date&&p.parliament===current.parliament&&
    (!sameInstitute||p.institute===current.institute)):null;
  return {
    ...current,mean:false,conflict:!!(current.conflict||previous?.conflict),
    previousDate:previous?.dateText,
    results:Object.entries(current.values).map(([id,value])=>({
      id,value,delta:previous&&has(previous.values,id)?value-previous.values[id]:null
    })).sort((a,b)=>b.value-a.value)
  };
}

// ========== GEWICHTETER WAHLTREND ==========

function onePerInstitute(polls){
  const found=new Map();
  for(const p of polls)if(!found.has(p.institute))found.set(p.institute,p);
  return found;
}

function pollWeight(p,reference){
  let effective=p.date;
  if(finite(p.start)&&finite(p.end)&&p.start<=p.end&&
    p.end<=p.date&&p.date-p.start<=90)
    effective=(p.start+p.end)/2;
  const age=Math.max(0,reference-effective);
  const n=sampleSize(p.people);
  const size=n?Math.max(0.8,Math.min(1.25,Math.sqrt(n/1500))):1;
  return Math.pow(0.5,age/Math.max(1,S.meanHalfLifeDays))*size;
}

function weighted(items){
  const sum=items.reduce((s,x)=>s+x.w,0);
  return sum>0?items.reduce((s,x)=>s+x.v*x.w,0)/sum:null;
}

function meanPoll(surveys,today){
  const base=Math.max(1,Math.trunc(S.meanDaysAgoPoll)||14);
  const cap=Math.max(base,Math.trunc(S.meanMaxDays)||28);
  const excluded=new Set(S.meanExcludeInstitutes.map(String));
  const eligible=surveys.filter(p=>p.parliament==="0"&&!excluded.has(p.institute));
  let n=base,current;
  // Zeitraum dynamisch erweitern.
  do{
    current=onePerInstitute(eligible.filter(p=>p.date>=today-n+1&&p.date<=today));
    if(current.size>=S.meanMinInstitutes||n>=cap)break;
    n++;
  }while(true);
  if(!current.size)return null;
  const first=today-n+1,previousFirst=first-n;
  const previous=onePerInstitute(eligible.filter(p=>p.date>=previousFirst&&p.date<first));
  const polls=[...current.values()],old=[...previous.values()];
  const ids=new Set(polls.flatMap(p=>Object.keys(p.values)));
  const results=[...ids].map(id=>{
    const items=polls.filter(p=>has(p.values,id))
      .map(p=>({p,v:p.values[id],w:pollWeight(p,today)}));
    const value=weighted(items);
    let delta=null,pairs=0;
    if(S.showComparative&&S.useSameInstitutesForComparison){
      const diffs=items.flatMap(x=>{
        const q=previous.get(x.p.institute);
        return q&&has(q.values,id)?[{
          v:x.v-q.values[id],
          w:Math.sqrt(x.w*pollWeight(q,first-1))
        }]:[];
      });
      pairs=diffs.length;
      if(pairs>=S.meanMinPairs)delta=weighted(diffs);
    }else if(S.showComparative){
      const historic=old.filter(p=>has(p.values,id))
        .map(p=>({v:p.values[id],w:pollWeight(p,first-1)}));
      if(historic.length)delta=value-weighted(historic);
    }
    return {id,value,delta,count:items.length,pairs};
  }).filter(r=>finite(r.value)).sort((a,b)=>b.value-a.value);
  const hasWR=polls.some(p=>p.source==="wr");
  const hasDAWUM=polls.some(p=>p.source!=="wr");
  return {
    ...polls[0],mean:true,results,count:polls.length,days:n,
    partial:results.some(r=>r.count!==polls.length),
    lowN:polls.length<S.meanMinInstitutes,
    source:hasWR?(hasDAWUM?"mixed":"wr"):"dawum",
    crossChecked:polls.some(p=>p.crossChecked),
    conflict:polls.some(p=>p.conflict)
  };
}

// Historisches Easter Egg aus dem Original.
function historicalPoll(){
  return {
    parliament:"0",date:day("1998-09-27"),dateText:"1998-09-27",
    historical:true,mean:false,
    results:[["2",40.9],["1",35.1],["4",6.7],["3",6.2],["5",5.1]]
      .map(([id,value])=>({id,value,delta:null}))
  };
}

// ========== DARSTELLUNG ==========

const families=["small","medium","large","extraLarge","extraLargePortrait",
  "accessoryCircular","accessoryRectangular","accessoryInline"];
const family=families.includes(config.widgetFamily)?config.widgetFamily:
  (families.includes(S.previewFamily)?S.previewFamily:"large");
const accessory=family.startsWith("accessory");
const small=family==="small",medium=family==="medium";
const big=!accessory&&!small&&!medium;
const fg=Color.dynamic(new Color("#171717"),new Color("#F5F5F5"));
const muted=Color.dynamic(new Color("#62626C"),new Color("#A9A9B2"));
const track=Color.dynamic(new Color("#E6E6EB"),new Color("#3A3A43"));
const warning=Color.dynamic(new Color("#996000"),new Color("#F2BB55"));
const num=v=>(Math.round(v*10)/10).toFixed(1).replace(".",",");
const dateDE=d=>String(d).split("-").reverse().join(".");

function partyName(db,id){
  return SHORT[id]||db?.Parties?.[id]?.Shortcut||
    db?.Parties?.[id]?.Name||"Partei "+id;
}

function partyColor(id){
  const p=PALETTE[id]||["#777777","#AAAAAA"];
  return Color.dynamic(new Color(p[0]),new Color(p[1]));
}

function label(parent,value,size,bold=false,color=fg){
  const t=parent.addText(String(value));
  t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);
  if(!accessory)t.textColor=color;
  t.lineLimit=1;
  t.minimumScaleFactor=0.78;
  return t;
}

function ageText(p,today){
  const days=today-p.date;
  return days===0?"Heute":days===1?"Gestern":"vor "+days+" Tagen";
}

function trend(delta){
  if(!finite(delta))return "–";
  const rounded=Math.round(Math.abs(delta)*10)/10;
  if(rounded===0)return "±0";
  return (delta>0?"+":"−")+num(rounded);
}

function trendArrow(delta){
  if(!finite(delta))return "–";
  const a=Math.round(Math.abs(delta)*10)/10;
  if(a===0)return "→";
  if(a<=2)return delta>0?"↗":"↘";
  if(a<=3.5)return delta>0?"↑":"↓";
  return delta>0?"⇈":"⇊";
}

function combinedTrend(delta){
  return finite(delta)?trendArrow(delta)+" "+trend(delta):"–";
}

// Widgetbreite anhand der Bildschirmgröße abschätzen.
function widgetLayout(){
  let screenWidth=402,screenHeight=874,ipad=false;
  try{
    const d=Device.screenSize();
    screenWidth=Math.min(d.width,d.height);
    screenHeight=Math.max(d.width,d.height);
    ipad=Device.isPad();
  }catch(e){}
  let wide;
  if(ipad||screenWidth>=600){
    wide=family==="extraLarge"?
      Math.min(660,Math.floor(screenWidth*0.84)):
      Math.min(350,Math.floor(screenWidth*0.43));
  }else{
    if(screenWidth===402)wide=349;
    else if(screenWidth<=320)wide=291;
    else if(screenWidth===375)wide=screenHeight<=667?322:329;
    else if(screenWidth===414)wide=screenHeight<=736?348:360;
    else wide=Math.floor(screenWidth*0.86);
  }
  if(config.runsInApp&&!config.runsInWidget&&!ipad)wide-=11;
  const horizontal=small?10:medium?12:16;
  const vertical=small?10:medium?9:15;
  const gap=small?8:medium?14:16;
  const width=small?Math.floor((wide-20)/2):wide;
  const usable=Math.max(80,width-horizontal*2-2);
  const column=Math.floor((usable-gap)/2);
  return {horizontal,vertical,gap,usable,column};
}

// Grafische Balken mit einheitlicher Skala 0–100 %.
function bar(parent,value,color,width,height=5){
  const outer=parent.addStack();
  outer.layoutHorizontally();
  outer.size=new Size(width,height);
  outer.cornerRadius=height/2;
  outer.backgroundColor=track;
  if(value>0){
    const fill=outer.addStack();
    fill.size=new Size(Math.max(1,width*value/100),height);
    fill.backgroundColor=color;
    fill.cornerRadius=height/2;
  }
  outer.addSpacer();
}

// Parteiansicht mit Prozentwert und Trendpfeil.
function partyCell(parent,r,p,db,width,dense){
  const item=parent.addStack();
  item.layoutVertically();
  item.size=new Size(width,0);
  item.spacing=0;
  const color=partyColor(r.id);
  const compare=S.showComparative&&!p.historical;
  const nameRow=item.addStack();
  nameRow.layoutHorizontally();
  nameRow.centerAlignContent();
  const dot=nameRow.addStack();
  dot.size=new Size(small?5:7,small?5:7);
  dot.cornerRadius=4;
  dot.backgroundColor=color;
  nameRow.addSpacer(3);
  label(nameRow,partyName(db,r.id)+
    (big&&p.mean&&r.count<p.count?" ("+r.count+"/"+p.count+")":""),
    small?10:medium?12:dense?13:15,true,fg);
  nameRow.addSpacer();
  if(small&&compare)label(nameRow,trendArrow(r.delta),11,true,muted);
  if(medium)label(nameRow,num(r.value)+" %",16,true,fg);
  if(small||big){
    const row=item.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    label(row,num(r.value)+" %",small?11:dense?18:22,true,fg);
    row.addSpacer();
    if(compare)label(row,small?trend(r.delta):combinedTrend(r.delta),
      small?9:dense?11:13,true,muted);
  }
  if(medium){
    item.addSpacer(2);
    const line=item.addStack();
    line.layoutHorizontally();
    line.centerAlignContent();
    bar(line,r.value,color,compare?Math.max(30,width-49):width,5);
    if(compare){
      line.addSpacer();
      label(line,combinedTrend(r.delta),11,true,muted);
    }
  }
  if(big){
    item.addSpacer(2);
    bar(item,r.value,color,width,6);
  }
  return item;
}

// ========== WIDGET ERSTELLEN ==========

function render(p,db,meta,selection,message){
  const w=new ListWidget(),today=todayDay();
  const offline=!!meta?.offline;
  const L=widgetLayout();
  w.refreshAfterDate=new Date(Date.now()+
    (offline||!p&&!selection.error?S.retryMinutes*60000:S.refreshHours*3600000));
  w.url="scriptable:///run/"+encodeURIComponent(Script.name())+
    "?p="+encodeURIComponent(selection.raw);

  if(!accessory){
    w.backgroundColor=Color.dynamic(new Color("#FAFAFC"),new Color("#1C1C22"));
    w.setPadding(L.vertical,L.horizontal,L.vertical,L.horizontal);
  }
  if(!p){
    label(w,"Sonntagsfrage",accessory?12:15,true);
    label(w,message||"Keine Umfrage verfügbar",accessory?10:12,false,muted);
    return w;
  }

  const name=PARLIAMENTS[Number(p.parliament)]||
    db?.Parliaments?.[p.parliament]?.Shortcut||"Parlament";
  const heading=name+(p.mean?" Ø":"");
  const results=p.results.filter(r=>!(S.ignoreOthersOnSmallAndMedium&&
    (small||medium||accessory)&&r.id==="0"));

  // Sperrbildschirm.
  if(accessory){
    const tag=offline?" · offline":
      (!p.historical&&today-p.date>S.staleAfterDays?" · alt":"");
    const compare=S.showComparative&&!p.historical;
    if(family==="accessoryInline"){
      const r=results[0];
      label(w,heading+(r?" "+partyName(db,r.id)+" "+num(r.value)+"%"+
        (compare?" "+trendArrow(r.delta):""):"")+tag,12,true);
    }else{
      label(w,heading+tag,11,true);
      for(const r of results.slice(0,family==="accessoryCircular"?1:2)){
        const change=family==="accessoryCircular"?
          trendArrow(r.delta):combinedTrend(r.delta);
        label(w,partyName(db,r.id)+" "+num(r.value)+"%"+
          (compare?" "+change:""),11,true);
      }
      if(family==="accessoryRectangular")label(w,dateDE(p.dateText),9);
    }
    return w;
  }

  // Home-Screen: zwei gleich breite Spalten.
  label(w,(small?"":"Sonntagsfrage ")+heading,small?14:big?19:16,true);
  w.addSpacer(big?8:4);
  const rows=results.slice(0,big?10:6);
  const dense=rows.length>8;
  for(let i=0;i<rows.length;i+=2){
    const row=w.addStack();
    row.layoutHorizontally();
    row.size=new Size(L.usable,0);
    partyCell(row,rows[i],p,db,L.column,dense);
    if(i+1<rows.length){
      row.addSpacer(L.gap);
      partyCell(row,rows[i+1],p,db,L.column,dense);
    }else row.addSpacer();
    if(i+2<rows.length)w.addSpacer();
  }
  w.addSpacer();

  // Institut, Alter, Quellen und Konfliktstatus.
  const info=p.historical?"Bundestagswahl 1998":p.mean?
    p.count+" Inst. · "+p.days+" T."+
    (p.partial?" · n variiert":"")+
    (p.lowN?" · wenig n":"")+
    (S.showComparative&&S.useSameInstitutesForComparison?" · Paartrend":""):
    (db?.Institutes?.[p.institute]?.Name||WR_NAMES[p.institute]||"Institut "+p.institute);
  const age=(p.mean?"Neueste: ":"")+ageText(p,today)+(offline?" · Offline":"");
  const statusColor=offline||p.conflict||p.lowN||
    (!p.historical&&today-p.date>S.staleAfterDays)?warning:muted;
  const sourceText=p.source==="wr"?"Wahlrecht.de":
    p.source==="mixed"?"DAWUM + WR":p.crossChecked?"DAWUM · WR":"DAWUM";
  const sourceMark=p.conflict?" !":"";
  const sourceDetail=sourceText+sourceMark+(p.source==="wr"?"":" · ODbL");
  let check="";
  if(meta){
    const fmt=new DateFormatter();
    fmt.dateFormat=big?"dd.MM. HH:mm":"dd.MM.";
    check=fmt.string(new Date(meta.checkedAt));
  }

  // Kleines Widget.
  if(small){
    label(w,info,8,false,muted);
    label(w,age+" · "+sourceText+sourceMark,8,false,statusColor);

  // Mittleres Widget.
  }else if(medium){
    const footer=w.addStack();
    footer.layoutHorizontally();
    footer.size=new Size(L.usable,0);
    label(footer,info,10,false,muted);
    footer.addSpacer();
    if(!p.mean)label(footer,age,10,false,statusColor);
    const bottom=w.addStack();
    bottom.layoutHorizontally();
    bottom.size=new Size(L.usable,0);
    label(bottom,p.mean?age:sourceDetail,9,false,p.mean?statusColor:muted);
    bottom.addSpacer();
    if(check)label(bottom,(p.mean?sourceText+sourceMark+" ":"Geprüft ")+check,9,false,muted);

  // Großes Widget.
  }else{
    const first=w.addStack();
    first.layoutHorizontally();
    first.size=new Size(L.usable,0);
    label(first,info,11,true,muted);
    first.addSpacer();
    if(!p.mean)label(first,age,10,false,statusColor);
    else label(w,age,10,false,statusColor);
    if(!p.historical&&!p.mean&&p.tasker&&db?.Taskers?.[p.tasker]?.Name)
      label(w,"Für "+db.Taskers[p.tasker].Name,10,false,muted);
    if(p.conflict)label(w,"Quellenkonflikt: DAWUM beibehalten",9,false,warning);
    if(p.mean&&S.showComparative)
      label(w,S.useSameInstitutesForComparison?
        "Trend: gewichtet, paarweise · Prozentpunkte":
        "Trend: gewichtete Mittelwerte · Prozentpunkte",9,false,muted);
    else if(p.previousDate)
      label(w,"Vergleich: "+dateDE(p.previousDate)+" · Prozentpunkte",9,false,muted);
    const last=w.addStack();
    last.layoutHorizontally();
    last.size=new Size(L.usable,0);
    const source=label(last,sourceDetail,9,false,p.conflict?warning:muted);
    source.url=p.source==="wr"?WR:"https://dawum.de/API/";
    last.addSpacer();
    if(check)label(last,"Geprüft: "+check,9,false,muted);
  }
  return w;
}

// ========== SKRIPTSTART ==========

const raw=args.widgetParameter??args.queryParameters?.p??S.defaultParliament;
const selection=parseParameter(raw);
let meta=null,poll=null,message=selection.error;

try{
  if(selection.historical){
    poll=historicalPoll();
  }else if(!message){
    const full=S.showComparative||selection.mean||S.taskerSelector>0;
    const force=config.runsInApp&&!config.runsInWidget;
    const today=todayDay();
    const primary=await loadData(full,force);
    const db=primary?.db;
    let wr=[];

    // Nur benötigte Wahlrecht-Übersichten abrufen.
    if(S.useWahlrecht){
      const ids=selection.ids;
      const kinds=[];
      if(!ids||ids.includes("0"))kinds.push("federal");
      if(!selection.mean&&(!ids||ids.some(id=>Number(id)>=1&&Number(id)<=16)))
        kinds.push("states");
      wr=(await Promise.all(kinds.map(kind=>loadWR(kind,db,force)))).filter(Boolean);
    }

    // Datenquellen abgleichen.
    const primaryPolls=db?sortedSurveys(db,today):[];
    const supplemental=wr.flatMap(x=>x.polls).filter(p=>p.date<=today);
    const merged=mergePolls(primaryPolls,supplemental);
    poll=selection.mean?meanPoll(merged.polls,today):singlePoll(merged.polls,selection);
    if(!poll)message=selection.mean?
      "Keine Umfrage im Mittelwertzeitraum":"Keine passende Umfrage";
    if(!primary&&!wr.length)message="Keine Datenquelle erreichbar";

    if(poll){
      const relevant=wr.filter(x=>x.polls.some(p=>
        selection.mean?p.parliament==="0":p.parliament===poll.parliament));
      const usesWR=poll.source==="wr"||poll.source==="mixed";
      const dates=[
        ...(poll.source!=="wr"&&primary?[primary.checkedAt]:[]),
        ...(usesWR?relevant.map(x=>x.checkedAt):[])
      ];
      meta={
        db,
        checkedAt:dates.length?Math.min(...dates):Date.now(),
        offline:(poll.source!=="wr"&&!!primary?.offline)||
          (usesWR&&relevant.some(x=>x.offline))
      };
    }else meta=primary;
  }
}catch(e){
  console.log("Sonntagsfrage: "+e);
  message="Daten konnten nicht verarbeitet werden";
}

// ========== AUSGABE ==========

const widget=render(poll,meta?.db,meta,selection,message);
Script.setWidget(widget);

if(config.runsInApp&&!config.runsInWidget){
  const method={
    small:"presentSmall",medium:"presentMedium",large:"presentLarge",
    extraLarge:"presentExtraLarge",extraLargePortrait:"presentExtraLargePortrait",
    accessoryCircular:"presentAccessoryCircular",
    accessoryRectangular:"presentAccessoryRectangular",
    accessoryInline:"presentAccessoryInline"
  }[family];

  if(typeof widget[method]==="function"){
    try{await widget[method]();}
    catch(e){await widget.presentLarge();}
  }else await widget.presentLarge();
}

Script.complete();

// Ende – Sonntagsfrage v3.1.0
// Private Modernisierung auf Basis von Henning Tillmann v2.0.3.
