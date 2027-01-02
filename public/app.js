const $=id=>document.getElementById(id);
let K='ramadan_v1';var ME=null;
let S={times:{Fajr:'05:54',Zuhr:'12:42',Asr:'15:50',Maghrib:'18:13',Isha:'19:30'},city:'Mumbai',country:'India',autoTimes:1,ptDate:'',start:'2027-02-08',rmanual:0,hoff:0,rall:0,tint:45,q:{s:0,a:0},qf:{n:1,a:0},qopt:{tr:1,en:1,ur:1},qd:{},days:{},journal:[],fired:{}};
function loadLocal(){try{var r=localStorage.getItem(K);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}}
const save=()=>{S.updated=Date.now();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}push()};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const D=()=>S.days[today()]=S.days[today()]||{};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Automatic Hijri Date & Month Detection ---------- */
const HIJRI_MONTHS=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Sha\'ban','Ramadan','Shawwal','Dhu al-Qi\'dah','Dhu al-Hijjah'];
function tabularHijri(date){
  let d=date.getDate(),m=date.getMonth(),y=date.getFullYear();
  let mPart=m+1,yPart=y;
  if(mPart<3){yPart-=1;mPart+=12}
  let a=Math.floor(yPart/100),b=2-a+Math.floor(a/4);
  if(yPart<1583)b=0;
  let jd=Math.floor(365.25*(yPart+4716))+Math.floor(30.6001*(mPart+1))+d+b-1524;
  let iYear=10631/30,epoch=1948084,shift=8.01/60;
  let z=jd-epoch,cyc=Math.floor(z/10631);
  z=z-10631*cyc;
  let j=Math.floor((z-shift)/iYear);
  let iy=30*cyc+j;
  z=z-Math.floor(j*iYear+shift);
  let im=Math.floor((z+28.5001)/29.5);
  if(im==13)im=12;
  let id=z-Math.floor(29.5001*im-29);
  return {day:Math.max(1,Math.min(30,Math.round(id))),month:im,year:iy};
}
function getHijri(baseDate,applyOffset){
  const dt=new Date((baseDate||new Date()).getTime());
  if(applyOffset!==false && S.hoff)dt.setDate(dt.getDate()+(+S.hoff||0));
  const cals=['islamic-umalqura','islamic-civil','islamic'];
  for(let i=0;i<cals.length;i++){
    try{
      const fmt=new Intl.DateTimeFormat('en-u-ca-'+cals[i],{day:'numeric',month:'numeric',year:'numeric'});
      const parts=fmt.formatToParts(dt);
      const day=+parts.find(p=>p.type=='day').value;
      const month=+parts.find(p=>p.type=='month').value;
      const year=parseInt(parts.find(p=>p.type=='year').value,10);
      if(day>=1&&day<=30&&month>=1&&month<=12&&year>1300){
        return {day,month,year,monthName:HIJRI_MONTHS[month-1]};
      }
    }catch(e){}
  }
  const t=tabularHijri(dt);
  t.monthName=HIJRI_MONTHS[t.month-1];
  return t;
}
function daysUntilNextRamadan(){
  const now=new Date();
  for(let i=1;i<=360;i++){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);
    const h=getHijri(d,true);
    if(h.month===9&&h.day===1)return i;
  }
  return null;
}

const P={"Fajr":["Fajr: The two sunnah rak'ahs of Fajr are better than this world and everything in it (Sahih Muslim).","It is time for Fajr. A blessed day begins with the morning prayer."],"Zuhr":["Zuhr: The five daily prayers are like a river flowing at your door in which you bathe five times a day; sins are washed away (Bukhari, Muslim).","It is time for Zuhr. Take ten minutes from your day for Allah."],"Asr":["Asr: Whoever misses the Asr prayer, it is as if he has lost his family and his wealth (Sahih Bukhari). Guard your Asr.","It is time for Asr. This prayer has special importance."],"Maghrib":["Maghrib: Prayer is the pillar of faith. After breaking your fast, begin by thanking Allah.","It is time for Maghrib. Make dua at iftar, a time when the dua of a fasting person is hoped to be accepted."],"Isha":["Isha: Praying Isha in congregation is like standing half the night in prayer, and Fajr in congregation as well is like the whole night (Sahih Muslim).","It is time for Isha. Do not skip Taraweeh and Witr."]};
const miss=["It is okay, you can still pray now. It only takes a couple of minutes, and Allah loves those who return to Him.","Better late than never. Begin now; Allah appreciates every step."];
const T=[['Subhan Allah','3'],['Alhamdulillah','3'],['Allahu Akbar','3'],['SubhanAllahi wa bihamdihi','10'],['Astaghfirullah','10'],['La ilaha illallah','10'],['Allahumma salli ala Muhammad','10']];
const TF={"Subhan Allah":"Declaring Allah free of all imperfection. Hadith: SubhanAllah and Alhamdulillah fill what is between the heavens and the earth (Muslim).","Alhamdulillah":"Hadith: Alhamdulillah fills the scale (Sahih Muslim).","Allahu Akbar":"Allah is the Greatest. It is also part of the tasbeeh after prayer.","SubhanAllahi wa bihamdihi":"Hadith: Two phrases, light on the tongue, heavy on the scale, beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil Azeem (Bukhari, Muslim).","Astaghfirullah":"The Prophet (peace be upon him) sought forgiveness more than a hundred times a day (Muslim). Ramadan is the month of forgiveness.","La ilaha illallah":"The best of remembrance (Tirmidhi).","Allahumma salli ala Muhammad":"Whoever sends one blessing upon the Prophet, Allah sends ten blessings upon him (Sahih Muslim)."};
const DU=[
["Dua when you need Allah's help", "رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ", "Rabbi inni lima anzalta ilayya min khayrin faqeer", "My Lord, I am in need of whatever good You send down to me. (Quran 28:24)", "When you need provision, help or any good from Allah."],
["Dua for trust in Allah", "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ", "Hasbiyallahu la ilaha illa huwa 'alayhi tawakkaltu", "Allah is sufficient for me; there is no god but Him; in Him I put my trust. (Quran 9:129)", "When worried or anxious, and in the morning and evening."],
["Dua for ease and confidence", "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي", "Rabbish-rahli sadri wa yassir li amri", "My Lord, expand my chest for me and make my task easy for me. (Quran 20:25-26)", "Before an exam, a meeting, a speech or any difficult task."],
["Dua for forgiveness and repentance", "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", "Rabbighfir li wa tub 'alayya innaka antat-Tawwabur-Raheem", "My Lord, forgive me and accept my repentance; indeed You are the Accepter of repentance, the Merciful. (Abu Dawud, Tirmidhi)", "Any time, especially in Ramadan and after prayer."],
["Dua for the best of this world and the next", "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar", "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire. (Quran 2:201)", "Any time. The Prophet (peace be upon him) often made this dua."],
["Dua in distress (Dua of Yunus)", "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", "La ilaha illa anta subhanaka inni kuntu minaz-zalimin", "There is no god but You; glory be to You; indeed I was among the wrongdoers. (Quran 21:87)", "In times of worry, difficulty or hardship."],
["Dua for protection from Shaytan", "رَبِّ أَعُوذُ بِكَ مِنْ هَمَزَاتِ الشَّيَاطِينِ", "Rabbi a'udhu bika min hamazatish-shayateen", "My Lord, I seek refuge in You from the incitements of the devils. (Quran 23:97)", "When you feel bad thoughts, anger or temptation."],
["Dua for a steadfast heart", "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ", "Ya Muqallibal-qulubi thabbit qalbi 'ala dinik", "O Turner of hearts, keep my heart firm upon Your religion. (Tirmidhi)", "Any time. The Prophet (peace be upon him) made this dua very often."],
["Dua for Suhoor (intention for the fast)", "نَوَيْتُ أَنْ أَصُومَ غَدًا مِنْ فَرْضِ رَمَضَانَ", "Nawaitu an asuma ghadan min farze Ramadan", "I intend to keep tomorrow's fast, the obligatory fast (fard) of Ramadan.", "At suhoor (before Fajr), when you make the intention to fast."],
["Dua for Iftar (when breaking the fast)", "اللَّهُمَّ إِنِّي لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَىٰ رِزْقِكَ أَفْطَرْتُ", "Allahumma inni laka sumtu wa bika aamantu wa alaika tawakkaltu wa ala rizqika aftartu", "O Allah! I fasted for You, I believe in You, I put my trust in You, and with Your provision I break my fast.", "When you break your fast."],
["Dua after breaking the fast", "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ", "Dhahabaz-zama'u wabtallatil-'urooqu wa thabatal-ajru in sha Allah", "The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills. (Abu Dawud)", "After you break your fast."],
["Dua upon waking up", "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", "Alhamdulillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur", "All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection. (Bukhari)", "Right after waking up from sleep."],
["Dua before sleeping", "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", "Bismika Allahumma amutu wa ahya", "In Your name, O Allah, I die and I live. (Bukhari)", "At night before going to sleep."],
["Dua before entering the washroom", "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ", "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith", "O Allah, I seek refuge in You from male and female evil spirits. (Bukhari, Muslim)", "Before stepping into the washroom/toilet."],
["Dua after leaving the washroom", "غُفْرَانَكَ", "Ghufranaka", "I seek Your forgiveness. (Abu Dawud, Tirmidhi)", "After stepping out of the washroom/toilet."],
["Dua before starting Wudu", "بِسْمِ اللَّهِ", "Bismillah", "In the name of Allah. (Abu Dawud, Tirmidhi)", "Before beginning Wudu (ablution)."],
["Dua after completing Wudu", "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ", "Ash-hadu an la ilaha illallahu wahdahu la sharika lahu wa ash-hadu anna Muhammadan 'abduhu wa rasuluhu", "I bear witness that none has the right to be worshipped but Allah alone, and Muhammad is His slave and Messenger. (Muslim)", "Immediately after completing Wudu."],
["Dua when leaving the home", "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", "Bismillahi tawakkaltu 'alallahi wa la hawla wa la quwwata illa billah", "In the name of Allah, I place my trust in Allah; there is no power and no strength except with Allah. (Abu Dawud, Tirmidhi)", "When stepping out of your house."],
["Dua when entering the home", "بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى رَبِّنَا تَوَكَّلْنَا", "Bismillahi walajna wa bismillahi kharajna wa 'ala Rabbina tawakkalna", "In the name of Allah we enter, in the name of Allah we leave, and upon our Lord we rely. (Abu Dawud)", "When entering your home (followed by Salam to family)."],
["Dua when entering the mosque", "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ", "Allahummaf-tah li abwaba rahmatik", "O Allah, open the doors of Your mercy for me. (Muslim)", "When stepping into the mosque with the right foot."],
["Dua when leaving the mosque", "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ", "Allahumma inni as'aluka min fadlik", "O Allah, I ask You from Your bounty. (Muslim)", "When stepping out of the mosque with the left foot."],
["Dua after hearing the Adhan", "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ", "Allahumma Rabba hadhihid-da'watit-tammah was-salatil-qa'imah, ati Muhammadanil-wasilata wal-fadilah, wab'ath-hu maqaman mahmudanil-ladhi wa'adtah", "O Allah, Lord of this perfect call and established prayer, grant Muhammad al-Wasilah and excellence, and raise him to the praiseworthy station You promised him. (Bukhari)", "Right after the Adhan finishes."],
["Dua before eating and drinking", "بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ", "Bismillahi wa 'ala barakatillah", "In the name of Allah and with the blessings of Allah. (Hakim, Mustadrak)", "Before starting any meal or drink."],
["Dua if you forget Bismillah while eating", "بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ", "Bismillahi awwalahu wa akhirahu", "In the name of Allah at its beginning and at its end. (Abu Dawud, Tirmidhi)", "When you remember during a meal that you forgot to say Bismillah."],
["Dua after eating and drinking", "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ", "Alhamdulillahil-ladhi at'amana wa saqana wa ja'alana muslimeen", "All praise is for Allah who fed us, gave us drink, and made us Muslims. (Abu Dawud, Tirmidhi)", "After finishing a meal or drink."],
["Dua when wearing clothes", "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ", "Alhamdulillahil-ladhi kasani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah", "All praise is for Allah who clothed me with this and provided it for me without any power or strength from me. (Abu Dawud, Tirmidhi)", "When putting on clothes (especially new clothes)."],
["Dua when looking in the mirror", "اللَّهُمَّ أَنْتَ حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي", "Allahumma anta hassanta khalqi fahassin khuluqi", "O Allah, just as You have made my creation good, make my character good too. (Ahmad)", "When looking into a mirror."],
["Dua for travelling / riding a vehicle", "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ", "Subhanal-ladhi sakh-khara lana hadha wa ma kunna lahu muqrineen, wa inna ila Rabbina lamunqalibun", "Glory to Him who subjected this to us, and we could never have controlled it; and surely to our Lord we will return. (Quran 43:13-14, Muslim)", "When sitting in a car, bike, train, or plane to travel."],
["Dua when returning from a journey", "آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ", "Ayibuna ta'ibuna 'abiduna li-Rabbina hamidun", "We return, repenting, worshipping, and praising our Lord. (Bukhari, Muslim)", "Upon returning home from a trip or journey."],
["Dua when it rains", "اللَّهُمَّ صَيِّبًا نَافِعًا", "Allahumma sayyiban nafi'an", "O Allah, make it a beneficial rain. (Bukhari)", "When you see rain falling."],
["Dua when hearing thunder", "سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ", "Subhanal-ladhi yusabbihur-ra'du bihamdihi wal-mala'ikatu min khifatih", "Glory to Him whom the thunder glorifies with His praise, and the angels out of awe of Him. (Muwatta Malik)", "When hearing thunder."],
["Dua upon sighting the new moon", "اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ وَالسَّلَامَةِ وَالْإِسْلَامِ رَبِّي وَرَبُّكَ اللَّهُ", "Allahumma ahillahu 'alayna bil-yumni wal-iman, was-salamati wal-islam, Rabbi wa Rabbukallah", "O Allah, bring it over us with blessing, faith, safety, and Islam. My Lord and your Lord is Allah. (Tirmidhi)", "At the start of a new Islamic month (especially Ramadan)."],
["Dua when sneezing (and replying)", "الْحَمْدُ لِلَّهِ (جواب: يَرْحَمُكَ اللَّهُ)", "Alhamdulillah (Reply: Yarhamukallah -> Yahdikumullahu wa yuslihu balakum)", "All praise is for Allah. Reply: May Allah have mercy on you. Rejoinder: May Allah guide you and set your affairs right. (Bukhari)", "When you sneeze or hear a Muslim sneeze and say Alhamdulillah."],
["Dua when angry", "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", "A'udhu billahi minash-shaytanir-rajeem", "I seek refuge in Allah from the accursed Shaytan. (Bukhari, Muslim)", "When you feel anger rising."],
["Dua when visiting a sick person", "لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ", "La ba'sa tahurun in sha Allah", "No harm, it will be a purification (from sins), if Allah wills. (Bukhari)", "When visiting someone who is unwell."],
["Dua for pain in the body", "بِسْمِ اللَّهِ (×٣) أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (×٧)", "Bismillah (3x), A'udhu billahi wa qudratihi min sharri ma ajidu wa uhadhir (7x)", "In the name of Allah (3x). I seek refuge in Allah and His power from the evil of what I feel and fear (7x). (Muslim)", "Place your hand where it hurts and recite."],
["Dua when entering a graveyard", "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَلَاحِقُونَ نَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ", "Assalamu 'alaykum ahlad-diyari minal-mu'minina wal-muslimeen, wa inna in sha Allahu bikum lalahiqun, nas'alullaha lana wa lakumul-'afiyah", "Peace be upon you, O dwellers of the graves from the believers and Muslims; surely we will join you if Allah wills. We ask Allah for well-being for us and you. (Muslim)", "When passing by or entering a Muslim graveyard."],
["Dua for knowledge, provision & accepted deeds", "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا", "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan", "O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds. (Ibn Majah)", "Every morning after Fajr prayer."],
["Sayyidul Istighfar (Best Dua for Forgiveness)", "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", "Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya wa abu'u bidhanbi faghfir li, fa innahu la yaghfirudh-dhunuba illa ant", "O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your servant... forgive me, for none forgives sins except You. (Bukhari)", "Once in the morning and once in the evening."],
["Morning & Evening Protection Dua", "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa huwas-Sami'ul-'Aleem", "In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing. (Abu Dawud, Tirmidhi)", "3 times in the morning and 3 times in the evening."],
["Dua for Parents", "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا", "Rabbir-hamhuma kama rabbayani sagheera", "My Lord, have mercy upon them as they brought me up when I was small. (Quran 17:24)", "In every prayer and whenever making dua for your parents."],
["Dua for Spouse & Children", "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا", "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama", "Our Lord, grant us from among our spouses and offspring comfort to our eyes, and make us leaders for the righteous. (Quran 25:74)", "Any time for family harmony and righteous children."],
["Dua at the end of a gathering (Kaffaratul Majlis)", "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ", "Subhanaka Allahumma wa bihamdika, ash-hadu an la ilaha illa anta, astaghfiruka wa atubu ilayk", "Glory and praise be to You, O Allah. I bear witness that there is no god but You; I seek Your forgiveness and repent to You. (Abu Dawud, Tirmidhi)", "Before standing up to leave a meeting or gathering."],
["Dua for someone who hosts/feeds you", "اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ", "Allahumma barik lahum fima razaqtahum waghfir lahum warhamhum", "O Allah, bless them in what You have provided for them, forgive them, and have mercy on them. (Muslim)", "After eating at someone's house or being hosted."]
];
const AS3=[["رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ","Rabbighfir warham wa anta khayrur-rahimeen","My Lord, forgive and have mercy, for You are the best of those who show mercy (Quran 23:118).","Days 1 to 10: Mercy"],["أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ","Astaghfirullaha rabbi min kulli dhambin wa atubu ilayh","I seek forgiveness from Allah, my Lord, from every sin, and I turn to Him in repentance.","Days 11 to 20: Forgiveness"],["اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","Allahumma innaka afuwwun tuhibbul afwa fa'fu anni","O Allah, You are the One who pardons greatly and loves to pardon, so pardon me (Tirmidhi).","Days 21 to 30: Pardon and Freedom from the Fire"]];
const GOAL=100;
const goalFor=c=>c<100?100:c<500?500:c<1000?1000:(Math.floor(c/500)+1)*500;
const ph=n=>Math.min(2,Math.floor((n-1)/10));
const dayOf=k=>S.rmanual?Math.floor((new Date(k)-new Date(S.start))/864e5)+1:getHijri(new Date(k+'T12:00:00'),true).day;
function tot(a,b){let s=0;for(const k in S.days){const h=getHijri(new Date(k+'T12:00:00'),true);if(!S.rmanual&&h.month!==9)continue;const n=dayOf(k);if(n>=a&&n<=b)s+=S.days[k].cnt||0}return s}
function chv(n){const f=ph(n),p=AS3[f],k=D().cnt||0,T=goalFor(k),a=f==0?-9999:f*10+1,b=f==2?9999:f*10+10,pt=tot(a,b),all=tot(-9999,9999);
return `<p class="mu" style="margin:0"><b>Ramadan Day ${n}</b> · ${p[3]}</p><div class="ar">${p[0]}</div><p style="margin:4px 0"><i>${p[1]}</i></p><p class="mu">${p[2]}</p><div class="bar"><i style="width:${Math.min(100,k/T*100)}%"></i></div><p style="font-size:24px;margin:10px 0"><b>${k}</b> <span class="mu">today · next target: ${T}</span></p><div class="row"><button class="p" onclick="tap()">+1</button><button onclick="tap(10)">+10</button><button onclick="D().cnt=0;D().ch=0;save();chal();prog()">Reset</button></div><p class="mu" style="margin-top:10px">This phase total: <b>${pt}</b> · Total in Ramadan: <b>${all}</b></p>${k>=GOAL?'<p>✅ MashaAllah! Daily goal of 100 reached. Keep going toward '+T+'.</p>':''}<p class="mu" style="font-size:12px">Dividing Ramadan into three tens is a popular practice. The hadith about it is considered weak by many scholars, but these duas are good to recite at any time.</p>`}
function tap(x){const d=D(),o=d.cnt||0,t=goalFor(o);d.cnt=o+(x||1);if(d.cnt>=GOAL)d.ch=1;save();chal();prog();if(d.cnt>=t)toast('MashaAllah! You reached '+t+'. Next target: '+goalFor(d.cnt)+'.')}
function tasP(d){const n=Math.max(1,Math.min(rday(),30)),p=AS3[ph(n)],c=d.cnt||0;return `<div style="margin:10px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--bd)"><b>📿 Tasbeeh Challenge</b><div class="mu">${p[1]}</div><div>Today: <b>${c}</b> ${c>=GOAL?'✅':''} · next target ${goalFor(c)}</div><div>Days 1-10: <b>${tot(-9999,10)}</b> · Days 11-20: <b>${tot(11,20)}</b> · Days 21-30: <b>${tot(21,9999)}</b></div><div>Total in Ramadan: <b>${tot(-9999,9999)}</b></div></div>`}
const GD=['Feed someone who is hungry','Help someone financially','Speak kindly to someone','Help your parents','Forgive someone\'s mistake','Teach someone the Quran or a dua'];
const SU=[["Al-Fatiha",[["بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ","Bismillahir Rahmanir Raheem","In the name of Allah, the Most Gracious, the Most Merciful."],["الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ","Alhamdu lillahi Rabbil 'alameen","All praise is for Allah, Lord of all the worlds."],["الرَّحْمَٰنِ الرَّحِيمِ","Ar-Rahmanir Raheem","The Most Gracious, the Most Merciful."],["مَالِكِ يَوْمِ الدِّينِ","Maliki yawmid-deen","Master of the Day of Judgment."],["إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ","Iyyaka na'budu wa iyyaka nasta'een","You alone we worship, and You alone we ask for help."],["اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ","Ihdinas-siratal mustaqeem","Guide us to the straight path."],["صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ","Siratal-ladhina an'amta 'alayhim ghayril-maghdubi 'alayhim wa lad-dalleen","The path of those You have blessed, not of those who earned Your anger, nor of those who went astray."]]],["Al-Ikhlas",[["قُلْ هُوَ اللَّهُ أَحَدٌ","Qul huwallahu ahad","Say: He is Allah, the One."],["اللَّهُ الصَّمَدُ","Allahus-samad","Allah, the Eternal Refuge (all depend on Him)."],["لَمْ يَلِدْ وَلَمْ يُولَدْ","Lam yalid wa lam yoolad","He neither begets nor is born."],["وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ","Wa lam yakun lahu kufuwan ahad","And there is none comparable to Him."]]]];
const tabs=[['today','Today','🕌'],['ram','Ramadan','🌙'],['quran','Quran','📖'],['tasb','Tasbeeh','📿'],['dua','Dua','🤲'],['chal','Good Deeds','🎯'],['prog','Progress','📈'],['jour','Journal','📔'],['set','Settings','⚙️']];
function show(id){try{save();qShow();tcShow();ramUI();if(id=='prog')prog();if(id=='jour'){favRender();pdRender()}}catch(e){}try{scrollTo({top:0})}catch(e){}document.querySelectorAll('.sec').forEach(s=>s.classList.toggle('on',s.id==id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==id));if(history.replaceState)location.hash=id}
$('nav').innerHTML=tabs.map(t=>`<button data-t="${t[0]}" onclick="show('${t[0]}')"><span>${t[2]}</span>${t[1]}</button>`).join('');

function rday(){
  if(S.rmanual)return Math.floor((new Date(today())-new Date(S.start))/864e5)+1;
  const h=getHijri(new Date(),true);
  if(h.month===9)return h.day;
  const left=daysUntilNextRamadan();
  return left!=null?(1-left):0;
}
function updateDateUI(){
  const now=new Date(),h=getHijri(now,true),inRam=h.month===9||(S.rmanual&&rday()>=1&&rday()<=30);
  const gStr=now.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  const tStr=now.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
  const hStr=`${h.day} ${h.monthName} ${h.year} AH`;
  const sd=$('sideDate');
  if(sd)sd.innerHTML=`<b>${hStr}</b><br><span class="mu">${gStr} · ${tStr}</span>`;
  const db=$('datebar');
  if(db){
    const left=inRam?null:daysUntilNextRamadan();
    const statusBadge=inRam
      ?`<span class="badge ram">🌙 Ramadan Mubarak · Day ${rday()} of 30</span>`
      :`<span class="badge">📅 ${h.monthName} · ${left?`Ramadan in ~${left} days`:'Auto Hijri Calendar'}</span>`;
    db.innerHTML=`<div class="row sp"><div><div style="font-size:20px;font-weight:700;color:var(--gold)">${hStr}</div><div class="mu">${now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${tStr}</div></div>${statusBadge}</div>`;
  }
}
function head(){
  updateDateUI();
  const h=getHijri(new Date(),true),n=rday(),inRam=isRamActual();
  $('hdr').textContent=inRam
    ?`Ramadan Day ${n} of 30 (${h.day} ${h.monthName} ${h.year} AH)`
    :`${h.day} ${h.monthName} ${h.year} AH${n<1?` · ${1-n} days until Ramadan`:''}`;
  $('lastten').innerHTML=(inRam&&n>=21&&n<=30)?`<div class="card"><h2>🌟 The Last 10 Days</h2><p>Look for Laylatul Qadr in the odd-numbered nights of the last ten nights (Bukhari). Dua:</p><div class="ar">اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي</div><p class="mu">Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni: O Allah, You are the Pardoner and You love to pardon, so pardon me (Tirmidhi).<br>I'tikaf means staying in the mosque for worship. Ask your local mosque or a scholar how to do it. Set a higher Quran goal today, such as one extra page.</p></div>`:'';
}

function prayers(){const d=D();d.pr=d.pr||{};const now=new Date();const m=now.getHours()*60+now.getMinutes();
 $('prayers').innerHTML=Object.keys(S.times).map(k=>{const[h,mi]=S.times[k].split(':');const t=h*60+ +mi;const dn=d.pr[k];const late=!dn&&m>t+30;
 return `<div class="${dn?'done':''}" style="margin:8px 0;padding-bottom:8px;border-bottom:1px solid var(--bd)"><div class="row sp"><b>${k} · ${S.times[k]}</b>${dn?'<span>✅ Done</span>':`<button class="p" onclick="pdone('${k}')">Done</button>`}</div><div class="mu">${P[k][0]}</div>${late?`<div style="color:var(--ac);font-size:14px">💚 ${miss[t%2]}</div>`:''}</div>`}).join('')}
function pdone(k){D().pr[k]=1;save();prayers();prog();toast('MashaAllah! After prayer, say SubhanAllah x33, Alhamdulillah x33 and Allahu Akbar x34.')}

let curT=0;
function randTas(){curT=Math.floor(Math.random()*T.length)}
function tdone(){D().tas=1;save();dayTas();prog();toast('JazakAllah! Dhikr brings peace to the heart. The amount of reward is with Allah, and He is the most generous.')}

function qInit(){if(QX)return qInitF();$('qsel').innerHTML=SU.map((s,i)=>`<option value="${i}">${s[0]}</option>`).join('');qOpen(S.q.s,S.q.a,1)}
function qOpen(s,a,quiet){if(QX)return qOpenF(s,a);s=+s;S.q.s=s;$('qsel').value=s;const ay=SU[s][1];$('qbody').innerHTML=ay.map((x,i)=>`<div style="margin:10px 0;${i==S.q.a?'background:var(--ac2);border-radius:10px;padding:6px':''}"><div class="ar">${x[0]}</div><div><i>${x[1]}</i></div><div class="mu">${x[2]}</div><button onclick="qMark(${s},${i})">I read up to here (Ayah ${i+1})</button></div>`).join('');qinfo()}
function qMark(s,a){if(QX)return qMarkF(s,a);S.q={s,a:Math.min(a+1,SU[s][1].length-1)};const d=D();d.ayat=Math.max(d.ayat||0,0)+1;d.quran=1;save();qOpen(s,S.q.a);prog()}
function qinfo(){if(QX)return qinfoF();$('qlast').textContent=`Last read: ${SU[S.q.s][0]}, Ayah ${S.q.a+1}`;$('qprog').textContent=`${D().ayat||0} ayahs read today`}

function dua(i){var k='app:'+i;return `<div class="tile"><div class="row sp"><b>${DU[i][0]}</b><button class="favb" onclick="favT('${k}')" aria-label="Favourite dua">${stIc(isFav(k))}</button></div><div class="ar">${DU[i][1]}</div><div><i>${DU[i][2]}</i></div><div>${DU[i][3]}</div><div class="mu">When to recite: ${DU[i][4]}</div></div>`}
var _dPick='all';
function dBuildSel(q){
  var sel=$('dsel');if(!sel)return;
  var opts=DU.map((x,j)=>({j:j,t:x[0]})).filter(o=>!q||DU[o.j].some(f=>String(f).toLowerCase().indexOf(q)>=0));
  sel.innerHTML='<option value="all">All Masnoon Duas ('+opts.length+')</option>'+opts.map(o=>'<option value="'+o.j+'">'+(o.j+1)+'. '+esc(o.t)+'</option>').join('');
  if(_dPick!=='all'&&opts.some(o=>String(o.j)===String(_dPick)))sel.value=String(_dPick);
  else{_dPick='all';sel.value='all'}
}
function dFilter(val){
  var q=(val||'').trim().toLowerCase();
  _dPick='all';
  dBuildSel(q);
  duasRender();
}
function dPick(val){
  _dPick=val;
  duasRender();
}
function duasRender(){
  var q=($('dsearch')&&$('dsearch').value||'').trim().toLowerCase();
  var list;
  if(_dPick!=='all'){
    var idx=+_dPick;
    list=DU[idx]?[idx]:[];
  }else{
    list=DU.map((_,j)=>j).filter(j=>!q||DU[j].some(f=>String(f).toLowerCase().indexOf(q)>=0));
  }
  $('dall').innerHTML=list.length?list.map(j=>dua(j)).join(''):'<p class="mu">No matching dua found.</p>';
}
function duas(){
  const i=Math.floor(Date.now()/864e5)%DU.length;
  $('dtoday').innerHTML=dua(i)+`<button onclick="D().dua=1;save();prog();this.textContent='✅ Done'">I learned today's dua</button>`;
  var q=($('dsearch')&&$('dsearch').value||'').trim().toLowerCase();
  dBuildSel(q);
  duasRender();
}
function chal(){const n=Math.max(1,Math.min(rday(),30));$('ctoday').innerHTML=`${chv(n)}`;const g=D().good||[];$('good').innerHTML=GD.map((x,i)=>`<label style="display:block;margin:6px 0"><input type="checkbox" style="width:auto" ${g.includes(i)?'checked':''} onchange="gd(${i},this.checked)"> ${x}</label>`).join('')}
function gd(i,c){const d=D();d.good=(d.good||[]).filter(x=>x!=i);if(c)d.good.push(i);save();prog()}

const PL=[['pr5','5/5 Prayers'],['quran','Quran reading'],['tas','Daily Tasbeeh'],['dua','Daily Dua'],['sad','Sadaqah / good deed'],['fast','Fasting'],['ch','Tasbeeh challenge (100+)']];
function val(d,k){if(k=='pr5')return Object.keys(d.pr||{}).length==5;if(k=='sad')return (d.good||[]).length>0;return !!d[k]}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var _hMode='month',_hMonth='',_hYear='';
function histSet(mode,val){
  if(mode)_hMode=mode;
  if(_hMode==='month'&&val)_hMonth=val;
  if(_hMode==='year'&&val)_hYear=val;
  histRender();
}
function daySummary(k,x){
  var pr=Object.keys(x.pr||{}).length;
  var qsec=x.qsec||0,ayat=x.ayat||0;
  var tc=(x.tc||0)+(x.cnt||0);
  var h=getHijri(new Date(k+'T12:00:00'),true);
  var done=PLa().filter(function(p){return val(x,p[0])}).length;
  return {k:k,pr:pr,qsec:qsec,ayat:ayat,tc:tc,fast:!!x.fast,done:done,tot:PLa().length,hijri:h.day+' '+h.monthName};
}
function histRender(){
  var el=$('hist');if(!el)return;
  var allKeys=Object.keys(S.days).filter(function(k){return /^\d{4}-\d{2}-\d{2}$/.test(k)}).sort().reverse();
  var curM=today().slice(0,7),curY=today().slice(0,4);
  var months={},years={};
  months[curM]=1;years[curY]=1;
  allKeys.forEach(function(k){months[k.slice(0,7)]=1;years[k.slice(0,4)]=1});
  var mList=Object.keys(months).sort().reverse();
  var yList=Object.keys(years).sort().reverse();
  if(!_hMonth||!months[_hMonth])_hMonth=mList[0];
  if(!_hYear||!years[_hYear])_hYear=yList[0];

  var nav='<div class="row sp" style="margin-bottom:12px"><div class="row"><button class="'+(_hMode==='month'?'p':'')+'" onclick="histSet(\'month\')">Month-wise</button><button class="'+(_hMode==='year'?'p':'')+'" onclick="histSet(\'year\')">Year-wise</button></div>';
  if(_hMode==='month'){
    nav+='<select onchange="histSet(\'month\',this.value)">'+mList.map(function(m){var p=m.split('-');return '<option value="'+m+'"'+(m===_hMonth?' selected':'')+'>'+MONTHS[+p[1]-1]+' '+p[0]+'</option>'}).join('')+'</select></div>';
    var mk=allKeys.filter(function(k){return k.slice(0,7)===_hMonth});
    var sum={days:0,pr:0,qsec:0,ayat:0,tc:0,fast:0};
    var rows=mk.map(function(k){
      var s=daySummary(k,S.days[k]);
      sum.days++;sum.pr+=s.pr;sum.qsec+=s.qsec;sum.ayat+=s.ayat;sum.tc+=s.tc;if(s.fast)sum.fast++;
      return '<tr><td><b>'+k+(k===today()?' (Today)':'')+'</b><div style="font-size:12px" class="mu">'+s.hijri+'</div></td><td>'+s.done+'/'+s.tot+'</td><td>'+s.pr+'/5</td><td>'+fmt(s.qsec)+' · '+s.ayat+' ayahs</td><td>'+s.tc+'</td><td>'+(s.fast?'✅':'—')+'</td></tr>';
    }).join('');
    var summary='<div class="row" style="gap:8px;margin-bottom:10px"><span class="badge">Days: '+sum.days+'</span><span class="badge">Prayers: '+sum.pr+'</span><span class="badge">Quran: '+fmt(sum.qsec)+' ('+sum.ayat+' ayahs)</span><span class="badge">Tasbeeh: '+sum.tc+'</span>'+(sum.fast?'<span class="badge ram">Fasts: '+sum.fast+'</span>':'')+'</div>';
    el.innerHTML=nav+summary+(rows?'<div style="overflow-x:auto"><table class="lg"><tr><th>Date</th><th>Goals</th><th>Prayers</th><th>Quran</th><th>Tasbeeh</th><th>Fast</th></tr>'+rows+'</table></div>':'<p class="mu">No days recorded in this month yet.</p>');
  }else{
    nav+='<select onchange="histSet(\'year\',this.value)">'+yList.map(function(y){return '<option value="'+y+'"'+(y===_hYear?' selected':'')+'>'+y+'</option>'}).join('')+'</select></div>';
    var yk=allKeys.filter(function(k){return k.slice(0,4)===_hYear});
    var ySum={days:0,pr:0,qsec:0,ayat:0,tc:0,fast:0};
    var byM={};
    yk.forEach(function(k){
      var m=k.slice(5,7),s=daySummary(k,S.days[k]);
      byM[m]=byM[m]||{days:0,pr:0,qsec:0,ayat:0,tc:0,fast:0};
      byM[m].days++;byM[m].pr+=s.pr;byM[m].qsec+=s.qsec;byM[m].ayat+=s.ayat;byM[m].tc+=s.tc;if(s.fast)byM[m].fast++;
      ySum.days++;ySum.pr+=s.pr;ySum.qsec+=s.qsec;ySum.ayat+=s.ayat;ySum.tc+=s.tc;if(s.fast)ySum.fast++;
    });
    var yRows=Object.keys(byM).sort().reverse().map(function(m){
      var d=byM[m];
      return '<tr><td><b>'+MONTHS[+m-1]+' '+_hYear+'</b></td><td>'+d.days+'</td><td>'+d.pr+'</td><td>'+fmt(d.qsec)+' · '+d.ayat+' ayahs</td><td>'+d.tc+'</td><td>'+d.fast+'</td></tr>';
    }).join('');
    var ySummary='<div class="row" style="gap:8px;margin-bottom:10px"><span class="badge">Active Days: '+ySum.days+'</span><span class="badge">Prayers: '+ySum.pr+'</span><span class="badge">Quran: '+fmt(ySum.qsec)+' ('+ySum.ayat+' ayahs)</span><span class="badge">Tasbeeh: '+ySum.tc+'</span>'+(ySum.fast?'<span class="badge ram">Fasts: '+ySum.fast+'</span>':'')+'</div>';
    el.innerHTML=nav+ySummary+(yRows?'<div style="overflow-x:auto"><table class="lg"><tr><th>Month</th><th>Days</th><th>Prayers</th><th>Quran</th><th>Tasbeeh</th><th>Fasts</th></tr>'+yRows+'</table></div>':'<p class="mu">No days recorded in '+_hYear+' yet.</p>');
  }
}
function prog(){const d=D();d.fast=d.fast||0;let c=0;$('plist').innerHTML=PLa().map(p=>{const v=val(d,p[0]);if(v)c++;return `<div>${v?'✅':'⬜'} ${p[1]}${p[0]=='pr5'?` (${Object.keys(d.pr||{}).length}/5)`:''}</div>`}).join('')+quranP(d)+(isRam()?tasP(d):'')+tcP(d)+favP(d);
 $('pbar').style.width=(c/PLa().length*100)+'%';$('ptxt').textContent=`${c}/${PLa().length} acts of worship today. Do what you can; Allah sees your intention.`;
 histRender()}

function jr(){$('jlist').innerHTML=S.journal.map((j,i)=>`<div class="card"><b>${esc(j.t)}</b> <span class="mu">${j.d}</span><div style="white-space:pre-wrap">${esc(j.b)}</div><button onclick="jdel(${i})">Delete</button></div>`).join('')}
function jAdd(){const t=$('jt').value.trim(),b=$('jb').value.trim();if(!b)return;S.journal.unshift({t:t||'My dua',b,d:today()});save();$('jt').value=$('jb').value='';jr()}
function jdel(i){if(!confirm('Delete this entry?'))return;S.journal.splice(i,1);save();jr()}

function settings(){$('ptcity').value=S.city||'Mumbai';$('ptcity').onchange=e=>{S.city=e.target.value.trim()||'Mumbai';save()};
 $('ptcountry').value=S.country||'India';$('ptcountry').onchange=e=>{S.country=e.target.value.trim()||'India';save()};
 $('ptauto').checked=S.autoTimes!==0;$('ptauto').onchange=e=>{S.autoTimes=e.target.checked?1:0;save();if(S.autoTimes)fetchPrayerTimes(true)};
 $('ptimes').innerHTML=Object.keys(S.times).map(k=>`<label class="row sp">${k}<input type="time" style="width:auto" value="${S.times[k]}" onchange="S.times['${k}']=this.value;S.autoTimes=0;if($('ptauto'))$('ptauto').checked=false;save();prayers()"></label>`).join('');
 $('hoff').value=String(S.hoff||0);$('hoff').onchange=e=>{S.hoff=+e.target.value||0;save();ramRefresh()};
 $('rmanual').checked=!!S.rmanual;$('rstartWrap').style.display=S.rmanual?'block':'none';
 $('rmanual').onchange=e=>{S.rmanual=e.target.checked?1:0;$('rstartWrap').style.display=S.rmanual?'block':'none';save();ramRefresh()};
 $('rall').checked=!!S.rall;$('rall').onchange=e=>{S.rall=e.target.checked?1:0;save();ramRefresh()};
 $('rstart').value=S.start;$('rstart').onchange=e=>{S.start=e.target.value;save();ramRefresh()};
 $('tint').value=S.tint;$('tint').onchange=e=>{S.tint=+e.target.value||45;save()};
 $('fast').checked=!!D().fast;$('fast').onchange=e=>{D().fast=e.target.checked?1:0;save();prog()};
 ['sehri','iftar'].forEach(k=>{$(k).value=S[k]||(k=='sehri'?'05:00':S.times.Maghrib);$(k).onchange=e=>{S[k]=e.target.value;save()}})}

function toast(msg,btn){const t=$('toast');t.innerHTML=`<div>${msg}</div>${btn||''}<button onclick="this.parentNode.style.display='none'">OK</button>`;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',20000)}
const VAPID_PUBLIC_KEY='BDJQz-qbnch1FxvFSACI8lpeePKD4SrXSAy3Gi9tew3SrWg4BDs6O06UojhzYezXho5dxFj4a_gFr-c6sXlqNaY';
function urlB64ToUint8(b64){
  var pad='='.repeat((4-b64.length%4)%4);
  var raw=atob((b64+pad).replace(/-/g,'+').replace(/_/g,'/'));
  var arr=new Uint8Array(raw.length);
  for(var i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i);
  return arr;
}
async function syncPushSub(){
  if(!ME||!SB||!('serviceWorker' in navigator)||!('PushManager' in window))return false;
  if(Notification.permission!=='granted')return false;
  try{
    var reg=await navigator.serviceWorker.ready;
    var sub=await reg.pushManager.getSubscription();
    if(!sub){
      sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToUint8(VAPID_PUBLIC_KEY)});
    }
    var j=sub.toJSON();
    var tz=-new Date().getTimezoneOffset();
    await SB.from('push_subscriptions').upsert({
      user_id:ME.id,
      endpoint:j.endpoint,
      p256dh:j.keys&&j.keys.p256dh||'',
      auth:j.keys&&j.keys.auth||'',
      times:S.times,
      tz_offset:tz,
      sehri:S.sehri||null,
      iftar:S.iftar||null,
      tint:+S.tint||45,
      updated_at:Date.now()
    },{onConflict:'endpoint'});
    return true;
  }catch(e){return false}
}
function notify(title,body){try{if('Notification' in window&&Notification.permission=='granted')new Notification(title,{body})}catch(e){}}
function askNotif(){
  try{
    Notification.requestPermission().then(async function(p){
      if(p=='granted'){
        var ok=await syncPushSub();
        toast(ok?'Background Push Notifications are ON! You will get prayer & dhikr reminders even when the app is closed.':'Notifications are ON while the app is open.');
      }else{
        toast('The browser did not grant permission, but reminders will still appear inside the page.');
      }
    });
  }catch(e){toast('System notifications are not available in this browser; in-app reminders will work.')}
}
function demo(){const k='Fajr';notify('Time for Fajr',P[k][1]);toast(`<b>Time for Fajr</b><br>${P[k][1]}`)}
let lastTas=Date.now(),lastDateStr=today();
function tick(){const n=new Date();const hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');const key=today()+hm;
 if(today()!==lastDateStr){lastDateStr=today();ramRefresh();dayTas();duas();fetchPrayerTimes(false)}else{updateDateUI()}
 Object.keys(S.times).forEach(k=>{if(S.times[k]==hm&&!S.fired[key+k]){S.fired[key+k]=1;const msg=`<b>Time for ${k}</b><br>${P[k][1]}<br><span style="font-size:13px">${P[k][0]}</span>`;notify('Time for '+k,P[k][1]);toast(msg,`<button onclick="pdone('${k}')">Done</button>`)}});
 if(isRamActual()&&S.iftar==hm&&!S.fired[key+'i']){S.fired[key+'i']=1;toast('<b>Time for Iftar</b><br>Remember the dua: Allahumma inni laka sumtu wa bika aamantu wa alaika tawakkaltu wa ala rizqika aftartu');notify('Time for Iftar','Do not forget the iftar dua.')}
 if(isRamActual()&&S.sehri==hm&&!S.fired[key+'s']){S.fired[key+'s']=1;toast('<b>Suhoor time is ending</b><br>Make your intention for the fast in your heart.')}
 if(Date.now()-lastTas>S.tint*6e4){lastTas=Date.now();randTas();const t=T[curT];notify('Time for dhikr',`Say ${t[0]} ${t[1]} times`);toast(`<b>${t[0]}</b> x ${t[1]}<br>${TF[t[0]]}`,`<button onclick="tdone();this.parentNode.style.display='none'">Done</button>`)}
 if(n.getSeconds()<30)prayers()}

function fetchPrayerTimes(force){
  if(S.autoTimes===0&&!force)return;
  var dStr=today();
  if(!force&&S.ptDate===dStr)return;
  var city=encodeURIComponent(S.city||'Mumbai');
  var country=encodeURIComponent(S.country||'India');
  fetch('https://api.aladhan.com/v1/timingsByCity?city='+city+'&country='+country+'&method=1')
    .then(function(r){if(!r.ok)throw 0;return r.json()})
    .then(function(j){
      if(!j||j.code!==200||!j.data||!j.data.timings)throw 0;
      var t=j.data.timings;
      var clean=function(v){return String(v||'').replace(/\s*\(.*\)$/,'').slice(0,5)};
      S.times={
        Fajr:clean(t.Fajr)||S.times.Fajr,
        Zuhr:clean(t.Dhuhr)||S.times.Zuhr,
        Asr:clean(t.Asr)||S.times.Asr,
        Maghrib:clean(t.Maghrib)||S.times.Maghrib,
        Isha:clean(t.Isha)||S.times.Isha
      };
      if(t.Imsak)S.sehri=clean(t.Imsak);
      if(t.Maghrib)S.iftar=clean(t.Maghrib);
      S.ptDate=dStr;
      save();prayers();settings();syncPushSub();
      if(force)toast('Prayer times updated for '+(S.city||'Mumbai')+' ('+S.times.Fajr+' Fajr · '+S.times.Maghrib+' Maghrib).');
    }).catch(function(){if(force)toast('Could not fetch prayer times. Check your internet connection.')});
}
var started=0;
function startApp(){if(started)return;started=1;head();randTas();dayTas();qLoad();duas();chal();prog();jr();settings();prayers();fetchPrayerTimes(false);
show((location.hash||'#today').slice(1)&&document.getElementById((location.hash||'#today').slice(1))?(location.hash||'#today').slice(1):'today');
setInterval(tick,20000);tcInit();favRender();pdRender();ramRefresh();renderAcct();syncPushSub()}

var lastAct=Date.now();['pointermove','keydown','scroll','touchstart','click'].forEach(function(e){addEventListener(e,function(){lastAct=Date.now()},{passive:true})});
function fmt(s){s=Math.round(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+' h ':'')+(h||m?m+' min ':'')+r+' sec'}
function qAll(k){return Object.values(S.days).reduce(function(a,d){return a+(d[k]||0)},0)}
var qRunning=false;
function qShow(){var el=$('qtime'),btn=$('qtimerBtn');if(btn)btn.textContent=qRunning?'⏸ Pause Timer':'▶ Start Timer';if(el)el.innerHTML='⏱ Time read today: <b>'+fmt(D().qsec||0)+'</b>'+(!qRunning?' <span class="badge">'+(D().qsec?'Paused':'Not started')+'</span>':'')+' · Total since Day 1: <b>'+fmt(qAll('qsec'))+'</b><br><span style="font-size:12px">'+(qRunning?'Counting automatically while you read. Tap Pause Timer to stop.':'Click Continue Reading (or Start Timer) to start counting your Quran session.')+'</span>'}
function qToggleTimer(){qRunning=!qRunning;qShow()}
function qtick(){if(!qRunning||document.hidden||!$('quran').classList.contains('on')||Date.now()-lastAct>6e4)return;var d=D();d.qsec=(d.qsec||0)+1;if(d.qsec%10==0)save();if(d.qsec==60&&!d.quran){d.quran=1;save();prog()}qShow()}
function quranP(d){return '<div style="margin:10px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--bd)"><b>📖 Quran Reading</b><div>Time today: <b>'+fmt(d.qsec||0)+'</b> · Ayahs marked: <b>'+(d.ayat||0)+'</b></div><div>Total time since Day 1: <b>'+fmt(qAll('qsec'))+'</b> · Total ayahs: <b>'+qAll('ayat')+'</b></div></div>'}
document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
setInterval(qtick,1000);qShow();
var TD=[['SubhanAllah','سُبْحَانَ اللَّهِ'],['Alhamdulillah','الْحَمْدُ لِلَّهِ'],['Allahu Akbar','اللَّهُ أَكْبَرُ'],['La ilaha illallah','لَا إِلَهَ إِلَّا اللَّهُ'],['Astaghfirullah','أَسْتَغْفِرُ اللَّهَ'],['Durood (Allahumma salli ala Muhammad)','اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ'],['Free counting','']];
function TDall(){return TD.concat((S.tc&&S.tc.custom)||[])}
function tcBuild(){$('tcn').innerHTML=TDall().map(function(x){return '<option>'+esc(x[0])+'</option>'}).join('');$('tcn').value=S.tc.n;$('tct').value=S.tc.t}
function tcInit(){S.tc=S.tc||{n:TD[0][0],c:0,t:33,tot:{}};S.tc.tot=S.tc.tot||{};tcBuild();tcShow()}
function tcSet(){var v=$('tcin').value.trim().slice(0,80);if(!v)return;var c=S.tc;if(!TDall().some(function(x){return x[0]==v})){c.custom=c.custom||[];c.custom.push([v,'']);if(c.custom.length>30)c.custom.shift()}c.n=v;c.c=0;save();tcBuild();$('tcin').value='';tcShow()}
function tcMic(){var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast('Voice input is not supported in this browser. Please type the tasbeeh instead (Chrome works best for voice).');return}var r=new R();r.lang=$('tcvl').value;r.interimResults=false;r.onresult=function(e){$('tcin').value=e.results[0][0].transcript;tcSet()};r.onerror=function(){toast('Could not hear you, or the microphone permission was blocked. Please try again or type it.')};r.onend=function(){$('tcmic').textContent='🎤'};try{$('tcmic').textContent='🔴';r.start()}catch(e){$('tcmic').textContent='🎤';toast('Voice input could not start.')}}
function tcShow(){var c=S.tc;if(!c)return;var a=TDall().filter(function(x){return x[0]==c.n})[0],t=+c.t||0,td=(D().tcd||{})[c.n]||0;$('tcar').textContent=a&&a[1]?a[1]:c.n;$('tcnm').textContent=a&&a[1]?c.n:'';$('tcl').textContent=String(c.c).padStart(4,'0');$('tcb').style.width=(t?(c.c%t)/t*100:0)+'%';$('tcs').innerHTML='Round <b>'+(t?Math.floor(c.c/t):0)+'</b> · Target '+(t||'none')+'<br>'+esc(c.n)+' today: <b>'+td+'</b> · All time: <b>'+(c.tot[c.n]||0)+'</b><br><span style="font-size:12px">RESET only clears the screen counter. Your saved totals stay in Progress.</span>'}
function tcTap(){var c=S.tc,t=+c.t||0;c.c++;c.tot[c.n]=(c.tot[c.n]||0)+1;var d=D();d.tc=(d.tc||0)+1;d.tcd=d.tcd||{};d.tcd[c.n]=(d.tcd[c.n]||0)+1;var hit=t&&c.c%t==0;try{navigator.vibrate&&navigator.vibrate(hit?[80,40,80]:12)}catch(e){}if(hit)toast('MashaAllah! '+c.c+' × '+c.n+' completed.');save();tcShow()}
function tcReset(){S.tc.c=0;save();tcShow()}
function tcP(d){var T=(S.tc&&S.tc.tot)||{},cur=d.tcd||{},ks=Object.keys(cur),rows=ks.length?ks.map(function(k){return '<tr><td>'+esc(k)+'</td><td><b>'+cur[k]+'</b></td><td>'+(T[k]||cur[k])+'</td></tr>'}).join(''):'<tr><td colspan="3" class="mu">No tasbeeh counted yet today.</td></tr>';var days=Object.keys(S.days).filter(function(k){return k!=today()&&S.days[k].tcd}).sort().reverse().slice(0,14).map(function(k){var x=S.days[k].tcd;return '<div style="margin-top:6px"><b>'+k+'</b>: '+Object.keys(x).map(function(n){return esc(n)+' <b>'+x[n]+'</b>'}).join(' · ')+'</div>'}).join('');return '<div style="margin:10px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--bd)"><b>📿 Digital Tasbeeh Log</b><table class="lg"><tr><th>Tasbeeh</th><th>Today</th><th>All time</th></tr>'+rows+'</table>'+(days?'<details style="margin-top:8px"><summary>Previous days</summary>'+days+'</details>':'')+'<div class="mu" style="margin-top:6px;font-size:12px">A new row is added for every tasbeeh you recite. Reset on the counter does not delete this log.</div></div>'}
addEventListener('keydown',function(e){if(e.code=='Space'&&$('tasb').classList.contains('on')&&!/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();tcTap()}});

function stIc(f){return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="'+(f?'#d99a1c':'none')+'" stroke="#d99a1c" stroke-width="1.8" stroke-linejoin="round"/></svg>'}
function isFav(k){return (S.favs||[]).indexOf(k)>=0}
function favT(k){S.favs=S.favs||[];var i=S.favs.indexOf(k);if(i>=0)S.favs.splice(i,1);else S.favs.push(k);save();duas();pdRender();favRender()}
function dItem(k){if(k.indexOf('app:')==0){var x=DU[+k.slice(4)];return x?{t:x[0],ar:x[1],tr:x[2],m:x[3],src:'Dua tab'}:null}var p=(S.pd||[]).filter(function(q){return 'pd:'+q.id==k})[0];return p?{t:p.t,ar:p.ar,tr:'',m:p.m,src:p.src}:null}
function dTile(k,del){var x=dItem(k);if(!x)return '';var r=(D().fr||{})[k];return '<div class="tile"><div class="row sp"><b>'+esc(x.t)+'</b><button class="favb" onclick="favT(\''+k+'\')" aria-label="Favourite dua">'+stIc(isFav(k))+'</button></div>'+(x.ar?'<div class="ar">'+esc(x.ar)+'</div>':'')+(x.tr?'<div><i>'+esc(x.tr)+'</i></div>':'')+(x.m?'<div style="white-space:pre-wrap">'+esc(x.m)+'</div>':'')+(x.src?'<div class="mu">Source: '+esc(x.src)+'</div>':'')+'<div class="row" style="margin-top:10px"><button class="'+(r?'p':'')+'" onclick="favRead(\''+k+'\')">'+(r?'✔ Read today':'Mark as read today')+'</button>'+(del?'<button onclick="pdDel(\''+k.slice(3)+'\')">Delete</button>':'')+'</div></div>'}
function favList(){return (S.favs||[]).filter(function(k){return dItem(k)})}
function favRender(){var a=favList(),n=a.filter(function(k){return (D().fr||{})[k]}).length;$('favsum').textContent=a.length?'Read today: '+n+' of '+a.length+'. Tap the star on any dua to add or remove it here.':'No favourite duas yet. Tap the ☆ star on any dua in the Dua tab, or save your own below.';$('favbar').style.width=(a.length?n/a.length*100:0)+'%';$('favlist').innerHTML=a.map(function(k){return dTile(k,0)}).join('')}
function pdRender(){var a=S.pd||[];$('pdlist').innerHTML=a.length?a.map(function(q){return dTile('pd:'+q.id,1)}).join(''):'<p class="mu">No personal duas saved yet.</p>'}
function favRead(k){var d=D();d.fr=d.fr||{};if(d.fr[k])delete d.fr[k];else d.fr[k]=1;var a=favList();if(a.length&&a.every(function(x){return d.fr[x]}))d.dua=1;save();favRender();pdRender();prog()}
function pdAdd(){var t=$('pdt').value.trim(),ar=$('pda').value.trim(),m=$('pdm').value.trim(),s=$('pds').value.trim();if(!ar&&!m){toast('Please write the dua (Arabic) or its meaning/notes first.');return}S.pd=S.pd||[];var id=String(Date.now());S.pd.unshift({id:id,t:t||'My dua',ar:ar,m:m,src:s});if($('pdf').checked){S.favs=S.favs||[];S.favs.push('pd:'+id)}['pdt','pda','pdm','pds'].forEach(function(i){$(i).value=''});$('pdf').checked=false;save();pdRender();favRender()}
function pdDel(id){if(!confirm('Delete this dua?'))return;S.pd=(S.pd||[]).filter(function(q){return q.id!=id});S.favs=(S.favs||[]).filter(function(k){return k!='pd:'+id});save();pdRender();favRender()}
function favP(d){var a=favList(),n=a.filter(function(k){return (d.fr||{})[k]}).length;return '<div style="margin:10px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--bd)"><b>⭐ Favourite Duas</b><div>Read today: <b>'+n+' / '+a.length+'</b></div></div>'}

/* ---------- Accounts & Supabase Cloud Sync ---------- */
const SB_URL='https://mwpjkgiebxykijtruvmn.supabase.co';
const SB_KEY='sb_publishable_ru1Y-aZy_t7WRSw2QT9acw_eN1rV8X4';
const SB=(window.supabase&&window.supabase.createClient)?window.supabase.createClient(SB_URL,SB_KEY):null;

function normPhone(v){
  var d=String(v||'').replace(/\D/g,'');
  if(d.length>10&&d.startsWith('91'))d=d.slice(-10);
  return d;
}
function upsertState(){
  if(!ME||!SB)return Promise.resolve();
  var row={user_id:ME.id,email:ME.email||null,phone:ME.phone||null,state:S,updated_at:S.updated||Date.now()};
  return SB.from('user_states').upsert(row,{onConflict:'user_id'});
}
var _pt;
function push(){
  if(!ME||!SB)return;
  clearTimeout(_pt);
  _pt=setTimeout(function(){upsertState().catch(function(){})},1200);
}
function localMode(){ME=null;K='ramadan_v1';loadLocal();startApp()}
function loadFor(){
  K='ramadan_u'+ME.id;
  loadLocal();
  if(!SB){startApp();return}
  SB.from('user_states').select('state,updated_at').eq('user_id',ME.id).maybeSingle().then(function(res){
    var sv=res&&res.data&&res.data.state;
    var svUp=(res&&res.data&&res.data.updated_at)||(sv&&sv.updated)||0;
    if(sv&&svUp>(S.updated||0)){
      S=Object.assign(S,sv);
      try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
    }else if(!sv){
      try{var o=localStorage.getItem('ramadan_v1');if(o&&!S.updated){S=Object.assign(S,JSON.parse(o))}}catch(e){}
      save();
    }else if((S.updated||0)>svUp){
      push();
    }
    startApp();
  }).catch(function(){startApp()});
}
function setME(u){
  ME={id:u.id,email:u.email,phone:(u.user_metadata&&u.user_metadata.phone)||'',name:(u.user_metadata&&u.user_metadata.name)||u.email.split('@')[0]};
}
function boot(){
  if(!SB){showAuth();return}
  SB.auth.onAuthStateChange(function(ev,sess){
    var u=sess&&sess.user;
    if(u&&!started){
      try{localStorage.setItem('qalbi_seen','1')}catch(e){}
      $('auth').style.display='none';
      setME(u);
      loadFor();
    }
  });
  SB.auth.getSession().then(function(res){
    var u=res&&res.data&&res.data.session&&res.data.session.user;
    if(u){
      try{localStorage.setItem('qalbi_seen','1')}catch(e){}
      setME(u);
      loadFor();
    }else{
      showAuth();
      var m=location.hash.match(/error_description=([^&]+)/);
      if(m)$('aerr').textContent=decodeURIComponent(m[1].replace(/\+/g,' '));
    }
  }).catch(showAuth);
}
function showAuth(){
  $('auth').style.display='flex';
  var seen=false;try{seen=!!localStorage.getItem('qalbi_seen')}catch(e){}
  authMode(seen?'login':'signup');
}
function authMode(m){
  window._am=m;
  var isUp=m=='signup';
  $('anm').style.display=isUp?'block':'none';
  $('aph').style.display=isUp?'block':'none';
  $('aem').placeholder=isUp?'Email':'Email or Phone number';
  $('aem').autocomplete=isUp?'email':'username';
  $('abtn').textContent=isUp?'Create account':'Log in';
  $('apw').autocomplete=isUp?'new-password':'current-password';
  $('tl').className=m=='login'?'p':'';
  $('ts').className=isUp?'p':'';
  $('aerr').style.color='#c0392b';$('aerr').textContent='';
}
function authGo(){
  if(!SB){$('aerr').textContent='Cloud service unavailable.';return}
  var m=window._am,ident=$('aem').value.trim(),password=$('apw').value,name=$('anm').value.trim(),phone=normPhone($('aph').value);
  if(m=='signup'){
    if(phone&&phone.length<8){$('aerr').style.color='#c0392b';$('aerr').textContent='Please enter a valid phone number.';return}
    if(!ident||!ident.includes('@')){$('aerr').style.color='#c0392b';$('aerr').textContent='Please enter a valid email.';return}
    if(password.length<6){$('aerr').style.color='#c0392b';$('aerr').textContent='Password must be at least 6 characters.';return}
    $('abtn').disabled=true;$('aerr').textContent='';
    SB.auth.signUp({email:ident,password:password,options:{emailRedirectTo:location.origin+'/',data:{name:name||ident.split('@')[0],phone:phone}}}).then(function(res){
      $('abtn').disabled=false;
      if(res.error){$('aerr').style.color='#c0392b';$('aerr').textContent=res.error.message||'Sign up failed.';return}
      var u=res.data&&res.data.user,sess=res.data&&res.data.session;
      if(u&&!sess){
        $('aerr').style.color='#0b7a5c';
        $('aerr').textContent='Account created! Check your email to verify, or log in.';
        return;
      }
      if(u){
        try{localStorage.setItem('qalbi_seen','1')}catch(e){}
        $('auth').style.display='none';
        setME(u);
        loadFor();
      }
    }).catch(function(){$('abtn').disabled=false;$('aerr').style.color='#c0392b';$('aerr').textContent='Could not reach Supabase.'});
    return;
  }
  if(!ident){$('aerr').style.color='#c0392b';$('aerr').textContent='Enter your email or phone number.';return}
  if(password.length<6){$('aerr').style.color='#c0392b';$('aerr').textContent='Password must be at least 6 characters.';return}
  $('abtn').disabled=true;$('aerr').textContent='';
  var getEmail=ident.includes('@')
    ?Promise.resolve(ident)
    :SB.rpc('lookup_email_by_phone',{p_phone:normPhone(ident)}).then(function(r){return r&&r.data});
  getEmail.then(function(resolvedEmail){
    if(!resolvedEmail){
      $('abtn').disabled=false;
      $('aerr').style.color='#c0392b';
      $('aerr').textContent='No account found for this phone number. Try logging in with email.';
      return;
    }
    return SB.auth.signInWithPassword({email:resolvedEmail,password:password}).then(function(res){
      $('abtn').disabled=false;
      if(res.error){$('aerr').style.color='#c0392b';$('aerr').textContent=res.error.message||'Invalid login.';return}
      var u=res.data&&res.data.user;
      if(u){
        try{localStorage.setItem('qalbi_seen','1')}catch(e){}
        $('auth').style.display='none';
        setME(u);
        loadFor();
      }
    });
  }).catch(function(){$('abtn').disabled=false;$('aerr').style.color='#c0392b';$('aerr').textContent='Could not reach Supabase.'});
}
function renderAcct(){
  var el=$('acct');if(!el)return;
  el.innerHTML=ME
    ?'<h2>Account (Cloud Synced)</h2><p>Signed in as <b>'+esc(ME.name)+'</b><br><span class="mu">'+esc(ME.email)+'</span></p><p class="mu">Your Quran progress, tasbeeh counts, duas and journal are safely saved in Supabase and sync across your devices.</p><div class="row"><button onclick="logout()">Log out</button></div>'
    :'<h2>Account &amp; Cloud Sync</h2><p class="mu">Currently running in Local Mode (saved on this device). Sign in or create an account to save &amp; sync your data in Supabase.</p><button class="p" onclick="showAuth()">Sign in / Create Account</button>';
}
function logout(){if(SB)SB.auth.signOut().then(function(){location.reload()});else location.reload()}
function delAcct(){logout()}
boot();

/* ---------- Full Quran Sharif from Internet Dataset + IndexedDB Offline Cache ---------- */
var QX=null,QC={},QCUR=0,QDB=null;
function qDbOpen(){
  return new Promise(function(res){
    if(QDB)return res(QDB);
    if(!window.indexedDB)return res(null);
    var req=indexedDB.open('ramadan_quran_db',1);
    req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains('quran'))db.createObjectStore('quran')};
    req.onsuccess=function(e){QDB=e.target.result;res(QDB)};
    req.onerror=function(){res(null)};
  });
}
function qDbGet(key){
  return qDbOpen().then(function(db){
    if(!db)return null;
    return new Promise(function(res){
      var tx=db.transaction('quran','readonly').objectStore('quran').get(key);
      tx.onsuccess=function(){res(tx.result||null)};
      tx.onerror=function(){res(null)};
    });
  });
}
function qDbSet(key,val){
  return qDbOpen().then(function(db){
    if(!db)return;
    return new Promise(function(res){
      var tx=db.transaction('quran','readwrite');
      tx.objectStore('quran').put(val,key);
      tx.oncomplete=function(){res()};
      tx.onerror=function(){res()};
    });
  });
}

function qFetchIndex(){
  return fetch('./quran/index.json')
    .then(function(r){if(!r.ok)throw 0;return r.json()})
    .then(function(j){if(j&&j.surahs&&j.surahs.length===114)return j;throw 0})
    .catch(function(){
      return qDbGet('index').then(function(cached){
        if(cached&&cached.surahs&&cached.surahs.length===114)return cached;
        return fetch('https://api.alquran.cloud/v1/surah')
          .then(function(r){if(!r.ok)throw 0;return r.json()})
          .then(function(j){
            if(!j||j.code!==200||!j.data||j.data.length!==114)throw 0;
            var out={
              bsm:['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'],
              surahs:j.data.map(function(s){
                return {n:s.number,ar:s.name,tr:s.englishName,en:s.englishNameTranslation,t:(s.revelationType||'').toLowerCase(),v:s.numberOfAyahs};
              })
            };
            qDbSet('index',out);
            return out;
          })
          .catch(function(){
            return fetch('https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/en/index.json')
              .then(function(r){if(!r.ok)throw 0;return r.json()})
              .then(function(arr){
                if(!Array.isArray(arr)||arr.length!==114)throw 0;
                var out={
                  bsm:['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'],
                  surahs:arr.map(function(s){return {n:s.id,ar:s.name,tr:s.transliteration,en:s.translation,t:s.type,v:s.total_verses}})
                };
                qDbSet('index',out);
                return out;
              });
          });
      });
    });
}

function qFetchSurah(n){
  if(QC[n])return Promise.resolve(QC[n]);
  return fetch('./quran/'+n+'.json')
    .then(function(r){if(!r.ok)throw 0;return r.json()})
    .then(function(j){if(Array.isArray(j)&&j.length){QC[n]=j;return j}throw 0})
    .catch(function(){
      return qDbGet('s_'+n).then(function(cached){
        if(cached&&cached.length){QC[n]=cached;return cached}
        return fetch('https://api.alquran.cloud/v1/surah/'+n+'/editions/quran-uthmani,en.transliteration,en.sahih,ur.maududi')
          .then(function(r){if(!r.ok)throw 0;return r.json()})
          .then(function(j){
            if(!j||j.code!==200||!j.data||j.data.length<4)throw 0;
            var arA=j.data[0].ayahs,trA=j.data[1].ayahs,enA=j.data[2].ayahs,urA=j.data[3].ayahs;
            var rows=arA.map(function(a,idx){
              var txt=a.text||'';
              if(idx===0&&n!==1&&n!==9){
                txt=txt.replace(/^بِسْمِ\s+[ٱا]للَّهِ\s+[ٱا]لرَّحْمَٰنِ\s+[ٱا]لرَّحِيمِ\s*/,'');
              }
              return [txt,(trA[idx]&&trA[idx].text)||'',(enA[idx]&&enA[idx].text)||'',(urA[idx]&&urA[idx].text)||''];
            });
            QC[n]=rows;
            qDbSet('s_'+n,rows);
            return rows;
          })
          .catch(function(){
            return fetch('https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/en/'+n+'.json')
              .then(function(r){if(!r.ok)throw 0;return r.json()})
              .then(function(ch){
                if(!ch||!ch.verses)throw 0;
                var rows=ch.verses.map(function(v){return [v.text||'',v.transliteration||'',v.translation||'','']});
                QC[n]=rows;
                qDbSet('s_'+n,rows);
                return rows;
              });
          });
      });
    });
}

function qLoad(){
  qFetchIndex().then(function(j){
    if(j&&j.surahs&&j.surahs.length===114)QX=j;
  }).catch(function(){QX=null}).then(function(){qInit()});
}
function qS(n){return QX.surahs[n-1]}
function qCont(){qRunning=true;qShow();if(QX)qOpenF(S.qf.n,S.qf.a);else qOpen(S.q.s,S.q.a)}
function normQ(s){
  return String(s||'').toLowerCase()
    .replace(/\bsurah\b|\bsura\b/g,'')
    .replace(/[-'\s`’]/g,'')
    .replace(/ee/g,'i').replace(/oo/g,'u').replace(/aa/g,'a').replace(/eh/g,'ah');
}
function qBuildSelect(filter){
  if(!QX)return;
  var raw=(filter||'').trim().toLowerCase();
  var nq=normQ(raw);
  var list=QX.surahs.filter(function(s){
    if(!raw)return true;
    return String(s.n)===raw
      ||s.tr.toLowerCase().indexOf(raw)>=0
      ||s.en.toLowerCase().indexOf(raw)>=0
      ||s.ar.indexOf(filter.trim())>=0
      ||(nq&&normQ(s.tr).indexOf(nq)>=0)
      ||(nq&&normQ(s.en).indexOf(nq)>=0);
  });
  $('qsel').innerHTML=list.length?list.map(function(s){return '<option value="'+s.n+'">'+s.n+'. '+s.tr+' — '+s.en+' ('+s.ar+')</option>'}).join(''):'<option value="">No matching Surah</option>';
  var qm=$('qmatches');
  if(qm){
    qm.innerHTML=raw?(list.length?list.slice(0,8).map(function(s){return '<button class="'+(s.n===QCUR?'p':'')+'" style="padding:4px 10px;font-size:13px" onclick="qOpenF('+s.n+',0)">'+s.n+'. '+esc(s.tr)+'</button>'}).join(''):'<span class="mu">No matching Surah found.</span>'):'';
  }
  if(list.length&&!raw)$('qsel').value=QCUR||S.qf.n||1;
}
function qFilter(val){
  qBuildSelect(val);
  var sel=$('qsel');
  if(val.trim()&&sel.value&&+sel.value!==QCUR)qOpenF(+sel.value,0,1);
}
function qInitF(){
  S.qf=S.qf||{n:1,a:0};S.qopt=S.qopt||{tr:1,en:1,ur:1};
  $('qopts').style.display='flex';
  var cb=$('qopts').querySelectorAll('input');
  ['tr','en','ur'].forEach(function(k,i){cb[i].checked=!!S.qopt[k]});
  qBuildSelect('');
  $('qnote').textContent='Full Quran Sharif (114 Surahs) loaded from Al-Quran Cloud (api.alquran.cloud) with quran-json fallback: Uthmani Arabic, English Transliteration, Saheeh International English, and Abul A\'ala Maududi Urdu. Cached locally for offline reading.';
  qOpenF(S.qf.n,S.qf.a,1);
}
function sc(el,pos){try{el&&el.scrollIntoView&&el.scrollIntoView({block:pos})}catch(e){}}
function qOpenF(n,a,first){
  n=+n;a=+a||0;if(!(n>=1&&n<=114))return;
  QCUR=n;if($('qsel').querySelector('option[value="'+n+'"]'))$('qsel').value=n;
  var render=function(rows){
    if(QCUR!=n)return;
    var s=qS(n),cur=(S.qf.n==n)?S.qf.a:-1;
    var h='<div style="text-align:center;margin:6px 0 10px"><div class="ar" style="text-align:center;border:0;background:none;font-size:40px;padding:0">'+esc(s.ar)+'</div><div><b>'+s.n+'. '+esc(s.tr)+'</b> · '+esc(s.en)+'</div><div class="mu">'+(s.t=='meccan'?'Meccan':'Medinan')+' · '+s.v+' ayahs</div></div>';
    if(n!=1&&n!=9)h+='<div class="ar" style="text-align:center;background:none;border:0;font-size:30px">'+esc(QX.bsm[0])+'</div>';
    h+=rows.map(function(r,i){return '<div class="ay'+(i==cur?' cur':'')+'" id="ay'+i+'"><div class="row sp"><span class="ayn">'+(i+1)+'</span><button onclick="qMarkF('+n+','+i+')">I read up to here</button></div><div class="ar">'+esc(r[0])+'</div>'+(r[1]?'<div class="qtr"><i>'+esc(r[1])+'</i></div>':'')+(r[2]?'<div class="qen">'+esc(r[2])+'</div>':'')+(r[3]?'<div class="qur ur">'+esc(r[3])+'</div>':'')+'</div>'}).join('');
    $('qbody').innerHTML=h;qClass();qNav(n);qinfoF();
    if(a>0)sc($('ay'+a),'center');else if(!first)sc($('qsel'),'start');
  };
  if(QC[n])render(QC[n]);
  else{
    $('qbody').innerHTML='<p class="mu">Loading Surah '+n+'…</p>';
    qFetchSurah(n).then(render).catch(function(){
      $('qbody').innerHTML='<p class="mu">Could not load this surah. Please check your internet connection and try again.</p>';
    });
  }
}
function qClass(){var b=$('qbody');['tr','en','ur'].forEach(function(k){b.classList.toggle('hide-'+k,!S.qopt[k])})}
function qOpt(k,v){S.qopt=S.qopt||{tr:1,en:1,ur:1};S.qopt[k]=v?1:0;save();qClass()}
function qNav(n){$('qnav').innerHTML=(n>1?'<button onclick="qOpen('+(n-1)+',0)">← '+esc(qS(n-1).tr)+'</button>':'<span></span>')+(n<114?'<button class="p" onclick="qOpen('+(n+1)+',0)">'+esc(qS(n+1).tr)+' →</button>':'<span></span>')}
function qinfoF(){var s=qS(S.qf.n);$('qlast').textContent='Last read: '+s.tr+' ('+s.ar+'), Ayah '+(S.qf.a+1);$('qprog').textContent=(D().ayat||0)+' ayahs read today'}
function qMarkF(n,i){var rows=QC[n];if(!rows)return;var d=D(),p=S.qf,delta=(p.n==n&&i>=p.a)?(i-p.a+1):1;d.ayat=(d.ayat||0)+delta;d.quran=1;var done=i+1>=rows.length;if(done)S.qf=n<114?{n:n+1,a:0}:{n:114,a:i};else S.qf={n:n,a:i+1};save();if(done)toast('MashaAllah! You completed Surah '+qS(n).tr+'.');qOpenF(S.qf.n,S.qf.a);prog()}
async function qDownloadAll(){
  if(!QX){toast('Quran index is still loading. Please check your internet connection.');return}
  var btn=$('qdlBtn'),p=$('qdlProg');
  btn.disabled=true;
  var done=0,failed=0;
  for(var n=1;n<=114;n++){
    try{await qFetchSurah(n);done++}catch(e){failed++}
    p.textContent='Downloading for offline reading: '+done+' / 114 Surahs'+(failed?' ('+failed+' failed)':'')+'…';
  }
  btn.disabled=false;
  if(!failed){p.textContent='✅ All 114 Surahs saved offline!';toast('MashaAllah! Full Quran Sharif (all 114 Surahs) is now saved for offline reading.')}
  else p.textContent='Saved '+done+' / 114 Surahs. Tap again to retry the rest.';
}

/* ---------- Today's Tasbeeh: one tasbeeh for each day of the week ---------- */
var WD=[['Sunday','حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',"Hasbunallahu wa ni'mal wakeel",'Allah is sufficient for us and He is the best disposer of affairs (Quran 3:173).'],
['Monday','لَا إِلَهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ','La ilaha illallah Muhammadur Rasulullah','There is no god but Allah, and Muhammad is the Messenger of Allah.'],
['Tuesday','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ','La hawla wa la quwwata illa billahil Aliyyil Azeem','There is no power and no strength except with Allah, the Most High, the Mighty.'],
['Wednesday','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ','SubhanAllahi wa bihamdihi, SubhanAllahil Azeem','Glory and praise be to Allah; glory be to Allah, the Mighty.'],
['Thursday','قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ','Qul huwallahu ahad, Allahus-samad, lam yalid wa lam yoolad, wa lam yakun lahu kufuwan ahad','Surah Al-Ikhlas (Quran 112).'],
['Friday','صَلَّى اللَّهُ عَلَى مُحَمَّدٍ صَلَّى اللَّهُ عَلَىهِ وَآلِهِ وَسَلَّمَ','Sallallahu ala Muhammad, sallallahu alayhi wa aalihi wa sallam','May Allah send blessings upon Muhammad, and blessings and peace upon him and his family. (Durood)'],
['Saturday','أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ','Astaghfirullaha rabbi min kulli dhambin wa atubu ilayh','I seek forgiveness from Allah, my Lord, from every sin, and I turn to Him in repentance.']];
function dayTas(){var n=new Date().getDay(),w=WD[n],d=D(),el=$('tasbeeh');if(!el)return;var all=WD.map(function(x,i){return '<div style="margin:8px 0'+(i==n?';font-weight:700':'')+'"><b>'+x[0]+'</b>: <i>'+esc(x[2])+'</i></div>'}).join('');
el.innerHTML='<p class="mu" style="margin:0">'+w[0]+'’s Tasbeeh</p><div class="ar">'+w[1]+'</div><p style="margin:4px 0"><i>'+esc(w[2])+'</i></p><p class="mu">'+esc(w[3])+'</p>'+(d.tas?'<p>✅ Tasbeeh done for today</p>':'<button class="p" onclick="tdone()">Done ✔</button>')+'<details style="margin-top:12px"><summary>See the tasbeeh for all 7 days</summary>'+all+'<p class="mu" style="font-size:12px">A different tasbeeh for each day of the week is a popular practice. All of these are good words of dhikr, and you can recite any of them on any day.</p></details>'}

/* ---------- Start-up screen (stays until user taps to continue) ---------- */
function hideSplash(){var s=$('splash');if(!s||s.dataset.h)return;s.dataset.h=1;s.style.opacity=0;setTimeout(function(){s.style.display='none'},650)}

/* ---------- Ramadan-only features: automatic from Hijri Month 9 (Ramadan) ---------- */
function isRamActual(){
  if(S.rmanual){var n=rday();return n>=1&&n<=30}
  return getHijri(new Date(),true).month===9;
}
function isRam(){return !!S.rall||isRamActual()}
function PLa(){return PL.filter(function(p){return isRam()||(p[0]!='fast'&&p[0]!='ch')})}
function ramUI(){
  var r=isRam();
  document.querySelectorAll('.ramonly').forEach(function(el){el.style.display=r?'':'none'});
  document.querySelectorAll('.notram').forEach(function(el){el.style.display=r?'none':''});
  if($('rallQuick'))$('rallQuick').checked=!!S.rall;
  var n=$('ramnote');
  if(n){
    var h=getHijri(new Date(),true),left=daysUntilNextRamadan();
    n.textContent='Current Islamic Date: '+h.day+' '+h.monthName+' '+h.year+' AH. '+(left?'Ramadan starts in about '+left+' days. ':'')+'All Ramadan features (Suhoor & Iftar, Fasting tracker, 30-Day Tasbeeh Challenge, Dua of the Ashra, and Last 10 Days) appear here automatically during Ramadan.';
  }
}
function ashraRender(){var el=$('ashra');if(!el)return;var n=rday(),f=(isRamActual()&&n>=1&&n<=30)?ph(n):-1;el.innerHTML=AS3.map(function(p,i){var on=i==f;return '<div class="tile'+(on?' cur':'')+'"><div class="mu" style="margin:0"><b>'+esc(p[3])+'</b>'+(on?' · <b>today is Day '+n+'</b>':'')+'</div><div class="ar">'+p[0]+'</div><div><i>'+esc(p[1])+'</i></div><div class="mu">'+esc(p[2])+'</div></div>'}).join('')}
function ramRefresh(){ramUI();ashraRender();chal();prog();head()}

/* ---------- PWA Service Worker & Install Prompt ---------- */
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(function(){});
}
var deferredPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){
  e.preventDefault();
  deferredPrompt=e;
  if($('installBtn'))$('installBtn').style.display='inline-block';
  if($('installSide'))$('installSide').style.display='block';
});
window.addEventListener('appinstalled',function(){
  deferredPrompt=null;
  if($('installBtn'))$('installBtn').style.display='none';
  if($('installSide'))$('installSide').style.display='none';
  if($('installMsg'))$('installMsg').textContent='✅ App is installed on your device!';
});
function installApp(){
  if(!deferredPrompt){toast('Use your browser menu → "Install app" or "Add to Home Screen".');return}
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(function(){deferredPrompt=null});
}
