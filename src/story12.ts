// BONGO CITY 1.2 DLC — "Njia za Mikoani" (The Regional Roads).
// A long new arc after Chapter 6: the market wants to become a company,
// the regions want their share, and a Mwanza fisherman named Omari
// arrives with a boat, a debt and a plan. Crime and legitimate paths
// both pay — the legitimate one just pays like Tanzania actually pays.
// Original story, original people. Rewards are deliberately realistic:
// a million shillings is an achievement here, not pocket change.
import type { Line4, Mission4 } from "./story";

const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 =>
  ({ who, en, sw, ...extra });

export const MISSIONS12: Mission4[] = [
  {
    id: "dlc1", title: "Barua kutoka Mwanza", sub: "DLC · Njia za Mikoani 1 of 8",
    giver: "mama", marker: "mamaLishe", letter: "M", color: "#ffb35e", reward: 45000, rep: 4,
    brief: { en: "Mama Nia has a letter from Mwanza — and a name you have not heard since childhood.", sw: "Mama Nia ana barua kutoka Mwanza — na jina hujalisikia tangu utotoni." },
    steps: [
      { k: "scene", scene: {
        title: "NJIA ZA MIKOANI", sub: "DLC — The Regional Roads", cast: ["mama"], mood: "day",
        lines: [
          ln("mama", "Sit. Eat first, then we talk about the letter. A hungry man reads bad news worse.", "Kaa. Kula kwanza, halafu tuzungumze kuhusu barua. Mtu mwenye njaa husoma habari mbaya vibaya zaidi.", { pose: "point", shot: "two" }),
          ln("baraka", "Mama, your face says the letter already ate. Who is it from?", "Mama, uso wako unasema barua tayari imeshakula. Imetoka kwa nani?", { pose: "talk", shot: "ots" }),
          ln("mama", "Omari. Your cousin. The fisherman from Mwanza — the one who taught you to swim by throwing you in.", "Omari. Binamu yako. Mvuvi wa Mwanza — yule aliyekufundisha kuogelea kwa kukutupa majini.", { pose: "talk" }),
          ln("baraka", "Omari is alive? Last I heard the lake took his boat and he owed half of Kirumba.", "Omari yuko hai? Mara ya mwisho nilisikia ziwa lilichukua boti yake na anadaiwa nusu ya Kirumba.", { pose: "shrug" }),
          ln("mama", "The lake gave the boat back. The debts stayed. He is coming to Dar with a plan and no money, which in this family means he is coming to you.", "Ziwa lilirudisha boti. Madeni yalibaki. Anakuja Dar akiwa na mpango na bila pesa, jambo ambalo katika familia hii linamaanisha anakuja kwako.", { pose: "point", shot: "close" }),
          { choice: { id: "omariWelcome", who: "mama", prompt: { en: "Will you meet him at the port, Baraka?", sw: "Utakutana naye bandarini, Baraka?" }, options: [
            { id: "family", en: "\"Family is family. I will be there.\"", sw: "\"Familia ni familia. Nitakuwepo.\"", flag: "omariFamily", rep: 3, reply: [
              ln("mama", "Good. That is why the market trusts you. Go — his boat docks at the fish market.", "Vizuri. Ndiyo maana soko linakuamini. Nenda — boti yake inatia nanga soko la samaki.", { pose: "talk" })] },
            { id: "careful", en: "\"I will meet him. But his debts stay his.\"", sw: "\"Nitakutana naye. Lakini madeni yake yabaki yake.\"", flag: "omariCareful", rep: 2, reply: [
              ln("mama", "Hm. A city answer. Just remember the lake does not care about your boundaries.", "Hm. Jibu la mjini. Kumbuka tu ziwa halijali mipaka yako.", { pose: "talk" })] },
          ] } },
        ] } },
      { k: "goto", loc: "fishMarket", r: 7, label: { en: "Meet Omari's boat at the fish market", sw: "Kutana na boti ya Omari soko la samaki" }, cp: true },
      { k: "scene", scene: {
        cast: ["omari"], loc: "fishMarket", mood: "sunset",
        lines: [
          ln("omari", "BARAKA! Look at you — shoes with no holes! Dar es Salaam has polished my little cousin!", "BARAKA! Tazama — viatu bila mashimo! Dar es Salaam imemng'arisha binamu yangu mdogo!", { act: "walkin", pose: "wave", shot: "wide" }),
          ln("baraka", "Omari. You smell like Lake Victoria and trouble, in that order.", "Omari. Unanukia Ziwa Victoria na matatizo, kwa mpangilio huo.", { pose: "talk", shot: "ots" }),
          ln("omari", "Trouble second? You have become polite. Listen — I have a boat, a cold box, and buyers in Tanga and Zanzibar who pay real money for real fish. What I do not have is a road man. A city man. You.", "Matatizo ya pili? Umekuwa mstaarabu. Sikiliza — nina boti, boksi la baridi, na wanunuzi Tanga na Zanzibar wanaolipa pesa halisi kwa samaki halisi. Nisichokuwa nacho ni mtu wa barabarani. Mtu wa mjini. Wewe.", { pose: "point", shot: "close" }),
          ln("baraka", "And the debts in Kirumba?", "Na madeni ya Kirumba?", { pose: "talk" }),
          ln("omari", "Small debts. Honest debts. I pay them from the first season, with witnesses. I am done running from paper, Baraka. I want a company. Legitimate. With a stamp and everything.", "Madeni madogo. Madeni ya uaminifu. Nitayalipa msimu wa kwanza, mbele ya mashahidi. Nimemaliza kukimbia karatasi, Baraka. Nataka kampuni. Halali. Yenye muhuri na kila kitu.", { pose: "talk" }),
          ln("baraka", "A stamp. Omari, who are you and what did the lake do to you?", "Muhuri. Omari, wewe ni nani na ziwa limekufanyia nini?", { pose: "laugh" }),
          ln("omari", "It taught me the price of everything. Come — drive me to Kariakoo. I want to see this market that adopted you, and I want pilau that did not swim here.", "Lilinifundisha bei ya kila kitu. Njoo — niendeshe Kariakoo. Nataka kuona soko hili lililokuchukua, na nataka pilau ambayo haikuogelea kuja hapa.", { pose: "point" }),
        ] } },
      { k: "getCar", loc: "fishMarket", carKind: "pickup", carColor: 0x2e6fc2, label: { en: "Take Omari's pickup", sw: "Chukua pickup ya Omari" }, cp: true },
      { k: "do", join: "omari" },
      { k: "goto", loc: "kariakoo", vehicle: true, r: 8, label: { en: "Drive Omari to Kariakoo", sw: "Mendeshe Omari Kariakoo" } },
      { k: "scene", scene: {
        cast: ["omari", "neema"], loc: "kariakoo",
        lines: [
          ln("neema", "So this is the famous Omari. Baraka talks about you like weather — dangerous and impossible to avoid.", "Basi huyu ndiye Omari maarufu. Baraka anazungumza juu yako kama hali ya hewa — hatari na haiwezekani kuiepuka.", { pose: "talk", shot: "two" }),
          ln("omari", "And you are Neema. He talks about you like a house he is building. Carefully. With permits.", "Na wewe ni Neema. Anazungumza juu yako kama nyumba anayoijenga. Kwa uangalifu. Na vibali.", { pose: "laugh" }),
          ln("neema", "Permits. Interesting word from a fisherman. What is the plan, Omari? The real one.", "Vibali. Neno la kuvutia kutoka kwa mvuvi. Mpango ni nini, Omari? Wa kweli.", { pose: "point", shot: "close" }),
          ln("omari", "Fish from Mwanza and the coast, cold chain to Tanga, Moshi, Mbeya, Zanzibar. Kitenge and spices on the return leg. One company, four drivers, no bribes at the weighbridge. Slow money. Real money.", "Samaki kutoka Mwanza na pwani, mnyororo wa baridi hadi Tanga, Moshi, Mbeya, Zanzibar. Vitenge na viungo safari ya kurudi. Kampuni moja, madereva wanne, hakuna rushwa mizani. Pesa ya polepole. Pesa halisi.", { pose: "talk" }),
          ln("baraka", "Four drivers. You, me, Deo… and Neema runs the books so we do not eat the company.", "Madereva wanne. Wewe, mimi, Deo… na Neema anaendesha vitabu ili tusile kampuni.", { pose: "talk" }),
          ln("neema", "I will run the books. And I will charge you all for it. Family rates — which means higher, because I know you.", "Nitaendesha vitabu. Na nitawatoza wote. Bei za familia — maana yake juu zaidi, kwa sababu nawajua.", { pose: "laugh" }),
        ] } },
      { k: "do", leave: "omari", sms: ["omari", "Binamu, nimefika. Kesho tunaanza — Tanga kwanza. Lala mapema, dereva."] },
    ],
  },
  {
    id: "dlc2", title: "Barabara ya Tanga", sub: "DLC · Njia za Mikoani 2 of 8",
    giver: "omari", marker: "kariakoo", letter: "O", color: "#38b6d8", reward: 70000, rep: 5,
    brief: { en: "First cold-chain run: fish to Tanga, sisal money back. The weighbridge has opinions.", sw: "Safari ya kwanza ya baridi: samaki Tanga, pesa ya mkonge kurudi. Mizani ina maoni." },
    steps: [
      { k: "scene", scene: {
        cast: ["omari", "deo"], loc: "kariakoo", mood: "day",
        lines: [
          ln("deo", "Tanga! Sisal, caves, and my auntie who still thinks I am twelve. I drive, you two supervise my genius.", "Tanga! Mkonge, mapango, na shangazi yangu anayefikiri bado nina miaka kumi na miwili. Naendesha, nyinyi wawili msimamie ujanja wangu.", { pose: "wave", shot: "wide" }),
          ln("omari", "The fish must arrive cold and the papers must arrive boring. Boring papers are the whole business, Deo.", "Samaki lazima wafike wakiwa baridi na karatasi lazima zifike zikiwa za kuchosha. Karatasi za kuchosha ndiyo biashara yenyewe, Deo.", { pose: "point" }),
          ln("baraka", "You heard the fisherman. No shortcuts, no stories at the weighbridge.", "Umesikia mvuvi. Hakuna njia za mkato, hakuna hadithi mizani.", { pose: "talk" }),
        ] } },
      { k: "pickup", loc: "kariakoo", label: { en: "Load the cold boxes", sw: "Pakia maboksi ya baridi" }, cp: true },
      { k: "goto", loc: "tangaTown", vehicle: true, r: 10, timer: 420, label: { en: "Drive the cold chain to Tanga", sw: "Endesha mnyororo wa baridi hadi Tanga" } },
      { k: "scene", scene: {
        cast: ["omari"], loc: "tangaTown", mood: "sunset",
        lines: [
          ln("omari", "Cold. All of it cold. Do you know what that means, Baraka? It means we are not fishermen anymore. We are a company with a thermometer.", "Baridi. Yote baridi. Unajua maana yake, Baraka? Maana yake hatuwi wavuvi tena. Sisi ni kampuni yenye kipimajoto.", { pose: "laugh", shot: "close" }),
          ln("baraka", "The buyer paid without arguing. I almost cried.", "Mnunuzi amelipa bila kubishana. Karibu nilie.", { pose: "talk" }),
          ln("omari", "That is the sound of legitimate money. Quieter than the other kind. It lasts longer in the pocket.", "Hiyo ndiyo sauti ya pesa halali. Kimya zaidi kuliko ile nyingine. Inakaa mfukoni muda mrefu zaidi.", { pose: "talk" }),
        ] } },
      { k: "do", cash: 30000, sms: ["neema", "Tanga imelipa. Vitabu vinasema kampuni ipo kweli. Msiharibu."] },
    ],
  },
  {
    id: "dlc3", title: "Kahawa ya Moshi", sub: "DLC · Njia za Mikoani 3 of 8",
    giver: "neema", marker: "neemaShop", letter: "N", color: "#ff7ab0", reward: 80000, rep: 5,
    brief: { en: "Neema's kitenge goes up the mountain; Moshi coffee comes down. Someone is copying her designs.", sw: "Vitenge vya Neema vinapanda mlimani; kahawa ya Moshi inashuka. Mtu anaiga miundo yake." },
    steps: [
      { k: "scene", scene: {
        cast: ["neema"], loc: "neemaShop",
        lines: [
          ln("neema", "Look at this. My print. My colours. Sold in Moshi with another woman's label sewn over mine. She did not even change the border, Baraka.", "Tazama hii. Mchoro wangu. Rangi zangu. Inauzwa Moshi ikiwa na lebo ya mwanamke mwingine iliyoshonwa juu ya yangu. Hakubadilisha hata mpaka, Baraka.", { pose: "angry", shot: "close" }),
          ln("baraka", "We can go up there and talk. Or go up there and not talk. Your shop, your call.", "Tunaweza kwenda juu kuzungumza. Au kwenda juu bila kuzungumza. Duka lako, uamuzi wako.", { pose: "talk", shot: "ots" }),
          { choice: { id: "copycat", who: "neema", prompt: { en: "How do we handle the copycat, Baraka?", sw: "Tumshughulikieje mwiga, Baraka?" }, options: [
            { id: "lawful", en: "\"Papers. Registration, a lawyer's letter, her stall becomes your outlet.\"", sw: "\"Karatasi. Usajili, barua ya wakili, duka lake linakuwa tawi lako.\"", flag: "neemaLawful", rep: 4, cash: 20000, reply: [
              ln("neema", "An outlet. I like it. She sells my cloth, I take my cut, and Moshi learns my name properly.", "Tawi. Napenda. Anauza nguo zangu, nachukua fungu langu, na Moshi inajifunza jina langu ipasavyo.", { pose: "talk" })] },
            { id: "street", en: "\"We visit. She stops. Simple.\"", sw: "\"Tunatembelea. Anaacha. Rahisi.\"", flag: "neemaStreet", rep: 2, heat: 60, reply: [
              ln("neema", "Simple. And when the next one copies me in Mbeya, we visit there too? Baraka, I am building a label, not a gang.", "Rahisi. Na mwingine akiniga Mbeya, tunatembelea huko pia? Baraka, najenga lebo, si genge.", { pose: "angry" })] },
          ] } },
        ] } },
      { k: "pickup", loc: "neemaShop", label: { en: "Load Neema's kitenge bales", sw: "Pakia marobota ya vitenge vya Neema" }, cp: true },
      { k: "goto", loc: "moshiTown", vehicle: true, r: 10, timer: 480, label: { en: "Drive to Moshi under Kilimanjaro", sw: "Endesha hadi Moshi chini ya Kilimanjaro" } },
      { k: "scene", scene: {
        cast: ["neema"], loc: "moshiTown", mood: "day",
        lines: [
          ln("neema", "She cried, then she signed. NEEMA Moshi opens next month. My name, on a mountain, Baraka.", "Alilia, halafu akasaini. NEEMA Moshi inafunguliwa mwezi ujao. Jina langu, mlimani, Baraka.", { pose: "talk", shot: "close" }),
          ln("baraka", "And the coffee?", "Na kahawa?", { pose: "talk" }),
          ln("neema", "Two sacks, fair price, receipts. The mountain provides — when you ask it properly.", "Magunia mawili, bei ya haki, risiti. Mlima unatoa — unapouomba ipasavyo.", { pose: "laugh" }),
        ] } },
      { k: "do", love: ["neema", 6], sms: ["deo", "Moshi! Mletee ndizi za kupika, binamu. Na usiangalie mlima ukiendesha."] },
    ],
  },
  {
    id: "dlc4", title: "Mizani ya Kibaha", sub: "DLC · Njia za Mikoani 4 of 8",
    giver: "deo", marker: "daladalaStendi", letter: "D", color: "#3ddc8e", reward: 60000, rep: 6,
    brief: { en: "A weighbridge officer wants a 'facilitation fee'. Deo wants to facilitate him into the ditch.", sw: "Afisa wa mizani anataka 'ada ya kurahisisha'. Deo anataka kumrahisisha mtaroni." },
    steps: [
      { k: "scene", scene: {
        cast: ["deo", "omari"], loc: "daladalaStendi",
        lines: [
          ln("deo", "Fifty thousand, he says. For 'facilitation'. Our papers are clean, our load is legal, and he still wants fifty!", "Elfu hamsini, anasema. Kwa 'kurahisisha'. Karatasi zetu ni safi, mzigo wetu ni halali, na bado anataka hamsini!", { pose: "angry", shot: "wide" }),
          ln("omari", "If we pay, we pay every week, on every road, forever. That is not a fee, Deo. That is rent on our own country.", "Tukilipa, tutalipa kila wiki, kila barabara, milele. Hiyo si ada, Deo. Hiyo ni kodi ya nchi yetu wenyewe.", { pose: "point" }),
          { choice: { id: "weighbridge", who: "deo", prompt: { en: "So what do we do, boss?", sw: "Basi tufanye nini, bosi?" }, options: [
            { id: "report", en: "\"We record, we report, we wait. The law is slow but it is ours.\"", sw: "\"Tunarekodi, tunaripoti, tunasubiri. Sheria ni polepole lakini ni yetu.\"", flag: "wbReport", rep: 6, reply: [
              ln("omari", "Three hours we waited. Then his supervisor arrived, read our papers, and waved us through like royalty. Boring papers, Deo. Boring papers win.", "Tulisubiri saa tatu. Halafu msimamizi wake akafika, akasoma karatasi zetu, akatupisha kama wafalme. Karatasi za kuchosha, Deo. Karatasi za kuchosha hushinda.", { pose: "laugh" })] },
            { id: "pay", en: "\"Pay him. Time is fish, and fish is money.\"", sw: "\"Mlipe. Muda ni samaki, na samaki ni pesa.\"", flag: "wbPay", cash: -50000, reply: [
              ln("deo", "Paid. And he smiled like he will see us next week. Because he will, Baraka. Because he will.", "Imelipwa. Na akatabasamu kama atatuona wiki ijayo. Kwa sababu atatuona, Baraka. Kwa sababu atatuona.", { pose: "shrug" })] },
          ] } },
        ] } },
      { k: "goto", loc: "kibahaTown", vehicle: true, r: 9, label: { en: "Take the load through Kibaha", sw: "Pitisha mzigo Kibaha" }, cp: true },
      { k: "fight", loc: "kibahaTown", n: 3, gang: "thugs", label: { en: "Roadside thieves want the cold boxes", sw: "Wezi wa barabarani wanataka maboksi ya baridi" } },
      { k: "scene", scene: {
        cast: ["deo"], loc: "kibahaTown", mood: "sunset",
        lines: [
          ln("deo", "Thieves, officers, potholes. The regional roads test everything except the driving.", "Wezi, maafisa, mashimo. Barabara za mikoani hujaribu kila kitu isipokuwa uendeshaji.", { pose: "laugh", shot: "two" }),
          ln("baraka", "And yet the boxes are still cold and still ours.", "Na bado maboksi ni baridi na bado ni yetu.", { pose: "talk" }),
          ln("deo", "Company motto. Put it on the truck. 'Still cold, still ours.'", "Kaulimbiu ya kampuni. Iweke kwenye lori. 'Bado baridi, bado yetu.'", { pose: "point" }),
        ] } },
    ],
  },
  {
    id: "dlc5", title: "Viungo vya Zanzibar", sub: "DLC · Njia za Mikoani 5 of 8",
    giver: "omari", marker: "ferryTerminal", letter: "O", color: "#38b6d8", reward: 90000, rep: 6,
    brief: { en: "Cloves and spice money in Stone Town. An old smuggler offers a faster, dirtier route.", sw: "Karafuu na pesa ya viungo Mji Mkongwe. Msafirishaji haramu wa zamani anatoa njia ya haraka na chafu." },
    steps: [
      { k: "scene", scene: {
        cast: ["omari"], loc: "ferryTerminal", mood: "day",
        lines: [
          ln("omari", "Zanzibar, Baraka. My grandfather sold cloves there when the doors were carved by hand and the money was honest because there was no other kind.", "Zanzibar, Baraka. Babu yangu aliuza karafuu huko milango ilipokuwa inachongwa kwa mkono na pesa ilikuwa ya uaminifu kwa sababu hakukuwa na aina nyingine.", { pose: "talk", shot: "wide" }),
          ln("baraka", "And the man who called you last night? The one with the fast boat and no papers?", "Na mtu aliyekupigia simu jana usiku? Yule mwenye boti ya haraka bila karatasi?", { pose: "talk", shot: "ots" }),
          ln("omari", "He offers double. Double, Baraka. For one night run with boxes we do not open. I told him I would ask my partner. So I am asking.", "Anatoa mara mbili. Mara mbili, Baraka. Kwa safari moja ya usiku na maboksi tusiyofungua. Nilimwambia nitamuuliza mshirika wangu. Basi nakuuliza.", { pose: "talk" }),
          { choice: { id: "smuggle", who: "omari", prompt: { en: "Double money, no questions. Yes or no?", sw: "Pesa mara mbili, bila maswali. Ndiyo au hapana?" }, options: [
            { id: "refuse", en: "\"No. We built this clean. We keep it clean.\"", sw: "\"Hapana. Tumejenga hii safi. Tunaendelea safi.\"", flag: "zanzibarClean", rep: 7, reply: [
              ln("omari", "I hoped you would say that. I already told him no — I just needed to hear my partner say it too. Ferry tickets, two. Stone Town, here we come.", "Nilitarajia utasema hivyo. Tayari nilimwambia hapana — nilihitaji tu kusikia mshirika wangu akisema pia. Tiketi za feri, mbili. Mji Mkongwe, tunakuja.", { pose: "laugh" })] },
            { id: "accept", en: "\"One run. Then never again.\"", sw: "\"Safari moja. Halafu kamwe tena.\"", flag: "zanzibarDirty", cash: 180000, heat: 160, reply: [
              ln("omari", "One run. That is what every fisherman says before the lake keeps him. ...Fine. Tonight. And Baraka — if it goes wrong, it was my boat, my fault. Remember that.", "Safari moja. Hivyo ndivyo kila mvuvi anavyosema kabla ziwa halijamchukua. ...Sawa. Usiku huu. Na Baraka — ikiharibika, ilikuwa boti yangu, kosa langu. Kumbuka hilo.", { pose: "talk" })] },
          ] } },
        ] } },
      { k: "goto", loc: "zanzibarTown", r: 10, label: { en: "Reach Mji Mkongwe, Zanzibar", sw: "Fika Mji Mkongwe, Zanzibar" }, cp: true },
      { k: "scene", scene: {
        cast: ["omari"], loc: "zanzibarTown", mood: "sunset",
        lines: [
          ln("omari", "Smell that? Cloves, sea salt, and money that took the long way. My grandfather would recognise this street. He would not recognise us — we have receipts.", "Unanusa hiyo? Karafuu, chumvi ya bahari, na pesa iliyopita njia ndefu. Babu yangu angetambua mtaa huu. Asingetutambua sisi — tuna risiti.", { pose: "talk", shot: "wide" }),
          ln("baraka", "Stone Town suits you, Omari.", "Mji Mkongwe unakufaa, Omari.", { pose: "talk" }),
          ln("omari", "Everything suits a man whose debts are shrinking. Come — the spice buyer is waiting, and she haggles like Mama Nia with a law degree.", "Kila kitu humfaa mtu ambaye madeni yake yanapungua. Njoo — mnunuzi wa viungo anasubiri, na anabishana kama Mama Nia mwenye shahada ya sheria.", { pose: "laugh" }),
        ] } },
      { k: "do", cash: 40000, sms: ["neema", "Zanzibar imelipa. Nimeandika kila shilingi. Kila. Shilingi."] },
    ],
  },
  {
    id: "dlc6", title: "Chai ya Mbeya", sub: "DLC · Njia za Mikoani 6 of 8",
    giver: "neema", marker: "neemaShop", letter: "N", color: "#ff7ab0", reward: 95000, rep: 6,
    brief: { en: "The long southern run: Mbeya tea and potatoes, highland roads, and a company decision.", sw: "Safari ndefu ya kusini: chai na viazi vya Mbeya, barabara za milimani, na uamuzi wa kampuni." },
    steps: [
      { k: "scene", scene: {
        cast: ["neema", "omari", "deo"], loc: "neemaShop",
        lines: [
          ln("neema", "Books, everyone. Six months of the company. We are profitable — barely, honestly, and without owing anyone except the tax office, who we pay on time like saints.", "Vitabu, kila mtu. Miezi sita ya kampuni. Tunapata faida — kidogo, kwa uaminifu, na bila kudaiwa na yeyote isipokuwa ofisi ya kodi, ambao tunawalipa kwa wakati kama watakatifu.", { pose: "point", shot: "wide" }),
          ln("deo", "Saints with a pickup. I want it on the truck too.", "Watakatifu wenye pickup. Nataka hiyo pia kwenye lori.", { pose: "laugh" }),
          ln("omari", "Mbeya next. Tea down, fish up, and my Kirumba debts finish this season. All of them. With witnesses, like I promised.", "Mbeya inayofuata. Chai inashuka, samaki wanapanda, na madeni yangu ya Kirumba yanaisha msimu huu. Yote. Mbele ya mashahidi, kama nilivyoahidi.", { pose: "talk" }),
          ln("baraka", "Then we are not four people with a truck anymore. We are a company that survived its first year.", "Basi hatuwi watu wanne wenye lori tena. Sisi ni kampuni iliyookoka mwaka wake wa kwanza.", { pose: "talk", shot: "close" }),
        ] } },
      { k: "pickup", loc: "kariakoo", label: { en: "Load for the southern run", sw: "Pakia kwa safari ya kusini" }, cp: true },
      { k: "goto", loc: "mbeyaTown", vehicle: true, r: 10, timer: 540, label: { en: "Drive the highland road to Mbeya", sw: "Endesha barabara ya milimani hadi Mbeya" } },
      { k: "scene", scene: {
        cast: ["omari"], loc: "mbeyaTown", mood: "day",
        lines: [
          ln("omari", "Green hills, cold air, tea as far as the eye can argue. Tanzania is not one country, Baraka. It is thirty countries holding hands.", "Vilima vya kijani, hewa baridi, chai mpaka macho yanapobishana. Tanzania si nchi moja, Baraka. Ni nchi thelathini zilizoshikana mikono.", { pose: "talk", shot: "wide" }),
          ln("baraka", "And now our truck knows the way to most of them.", "Na sasa lori letu linajua njia ya nyingi zao.", { pose: "talk" }),
          ln("omari", "Most. There is still Kigoma. And the lake I owe money to. We finish the map, cousin. All of it.", "Nyingi. Bado kuna Kigoma. Na ziwa ninalodaiwa. Tunamaliza ramani, binamu. Yote.", { pose: "point" }),
        ] } },
    ],
  },
  {
    id: "dlc7", title: "Deni la Kirumba", sub: "DLC · Njia za Mikoani 7 of 8",
    giver: "omari", marker: "kariakoo", letter: "O", color: "#38b6d8", reward: 70000, rep: 8,
    brief: { en: "Mwanza. Omari pays the last of his debts in public — unless the collectors want more than money.", sw: "Mwanza. Omari analipa deni lake la mwisho hadharani — isipokuwa wakusanyaji wanataka zaidi ya pesa." },
    steps: [
      { k: "scene", scene: {
        cast: ["omari"], loc: "kariakoo", mood: "day",
        lines: [
          ln("omari", "Tomorrow I stand in Kirumba market and pay the last shilling. In front of everyone. My mother will cry, the collectors will count twice, and I will be a free man with a company.", "Kesho nitasimama soko la Kirumba na kulipa shilingi ya mwisho. Mbele ya kila mtu. Mama yangu atalia, wakusanyaji watahesabu mara mbili, na nitakuwa mtu huru mwenye kampuni.", { pose: "talk", shot: "close" }),
          ln("baraka", "You want me there.", "Unataka niwepo.", { pose: "talk" }),
          ln("omari", "I want my partner there. And Deo, because a celebration without Deo is just a meeting. And Neema, because she has the receipts and she does not trust collectors' arithmetic. Rightly.", "Nataka mshirika wangu awepo. Na Deo, kwa sababu sherehe bila Deo ni mkutano tu. Na Neema, kwa sababu ana risiti na haamini hesabu za wakusanyaji. Kwa haki.", { pose: "laugh" }),
        ] } },
      { k: "goto", loc: "mwanzaTown", r: 12, label: { en: "Travel to Mwanza — Kirumba market", sw: "Safiri Mwanza — soko la Kirumba" }, cp: true },
      { k: "scene", scene: {
        cast: ["omari", "deo", "neema"], loc: "mwanzaTown", mood: "sunset",
        lines: [
          ln("omari", "Kirumba! You knew me when I owed. Know me now: Omari, of the cold-chain company, debt-free, in front of witnesses!", "Kirumba! Mlinijua nilipokuwa nadaiwa. Nijue sasa: Omari, wa kampuni ya mnyororo wa baridi, bila deni, mbele ya mashahidi!", { pose: "wave", shot: "wide" }),
          ln("deo", "He rehearsed that. Twice. In the truck. With gestures.", "Aliifanyia mazoezi. Mara mbili. Ndani ya lori. Na ishara.", { pose: "laugh" }),
          ln("neema", "Every receipt matches. Every shilling accounted. The collectors are almost disappointed — they liked chasing him.", "Kila risiti inalingana. Kila shilingi imehesabiwa. Wakusanyaji karibu wahuzunike — walipenda kumkimbiza.", { pose: "talk" }),
          ln("baraka", "Free man. Company man. What now, Omari?", "Mtu huru. Mtu wa kampuni. Sasa nini, Omari?", { pose: "talk", shot: "close" }),
          ln("omari", "Now we do the thing I actually came to Dar for. We buy the second truck. And then, cousin — we put our name on a warehouse by the port, and Kifaru's ghost can watch.", "Sasa tunafanya jambo nililokuja Dar kwalo hasa. Tunanunua lori la pili. Na halafu, binamu — tunaweka jina letu kwenye ghala karibu na bandari, na mzimu wa Kifaru unaweza kutazama.", { pose: "point" }),
        ] } },
      { k: "fight", loc: "mwanzaTown", n: 4, gang: "thugs", label: { en: "Old collectors test the celebration", sw: "Wakusanyaji wa zamani wanajaribu sherehe" } },
      { k: "do", rep: 4, sms: ["mama", "Omari amelipa. Mama yake amepiga simu analia. Umefanya jambo zuri, mtoto wangu."] },
    ],
  },
  {
    id: "dlc8", title: "Ghala la Bandari", sub: "DLC · Njia za Mikoani 8 of 8 — Finale",
    giver: "neema", marker: "port", letter: "N", color: "#fcd116", reward: 250000, rep: 12,
    brief: { en: "The port warehouse auction. A rival with dirty money wants it. The company decides what it is.", sw: "Mnada wa ghala la bandari. Mpinzani mwenye pesa chafu analitaka. Kampuni inaamua ni nini." },
    steps: [
      { k: "scene", scene: {
        title: "GHALA LA BANDARI", sub: "Njia za Mikoani — Finale", cast: ["neema", "omari", "deo"], loc: "port", mood: "day",
        lines: [
          ln("neema", "The warehouse. Port side, cold rooms, room for three trucks. Our loan is approved — real bank, real interest, real signatures. We can bid up to the number in this folder and not one shilling more.", "Ghala. Upande wa bandari, vyumba vya baridi, nafasi ya malori matatu. Mkopo wetu umeidhinishwa — benki halisi, riba halisi, saini halisi. Tunaweza kupiga bei mpaka namba iliyo kwenye folda hii na si shilingi moja zaidi.", { pose: "point", shot: "wide" }),
          ln("deo", "And the other bidder? The man with the gold watch and the two quiet friends?", "Na mpiga bei mwingine? Mtu mwenye saa ya dhahabu na marafiki wawili kimya?", { pose: "talk" }),
          ln("omari", "He launders money through fish. Everyone at the port knows. If he wins, the warehouse becomes a washing machine with a roof.", "Anasafisha pesa kupitia samaki. Kila mtu bandarini anajua. Akishinda, ghala linakuwa mashine ya kufulia yenye paa.", { pose: "angry" }),
          ln("baraka", "We bid clean, we bid our number, and if we lose we lose like a company — not like a gang.", "Tunapiga bei safi, tunapiga namba yetu, na tukishindwa tunashindwa kama kampuni — si kama genge.", { pose: "talk", shot: "close" }),
          { choice: { id: "auction", who: "neema", prompt: { en: "He just bid above our number. Baraka?", sw: "Ameipiga bei juu ya namba yetu. Baraka?" }, options: [
            { id: "discipline", en: "\"We stop. Discipline is the whole company.\"", sw: "\"Tunasimama. Nidhamu ndiyo kampuni yenyewe.\"", flag: "auctionDiscipline", rep: 8, reply: [
              ln("neema", "We stopped. He won the warehouse — and three weeks later the revenue authority froze it, and the port authority offered it to the clean bidder. Us. At our number. Patience, Baraka. Patience is also a weapon.", "Tulisimama. Alishinda ghala — na wiki tatu baadaye mamlaka ya mapato ililigandisha, na mamlaka ya bandari ililitoa kwa mpiga bei safi. Sisi. Kwa namba yetu. Subira, Baraka. Subira pia ni silaha.", { pose: "talk" })] },
            { id: "overbid", en: "\"One more bid. We did not come this far to watch.\"", sw: "\"Bei moja zaidi. Hatukufika hapa kutazama.\"", flag: "auctionOverbid", cash: -150000, rep: 4, reply: [
              ln("omari", "We won it. We also owe the bank a number that will keep us honest for five years. Neema has already made a spreadsheet called 'Baraka's Impulse'. It has charts.", "Tumelishinda. Pia tunadaiwa na benki namba itakayotuacha waaminifu kwa miaka mitano. Neema tayari ametengeneza lahajedwali inayoitwa 'Msukumo wa Baraka'. Ina chati.", { pose: "laugh" })] },
          ] } },
        ] } },
      { k: "goto", loc: "warehouse", r: 8, label: { en: "Open the company warehouse", sw: "Fungua ghala la kampuni" }, cp: true },
      { k: "scene", scene: {
        cast: ["omari", "neema", "deo", "mama"], loc: "warehouse", mood: "sunset",
        lines: [
          ln("mama", "Look at this. Four children of the market with a warehouse, a loan, and clean hands. I fed all of you at my stall. I claim full credit.", "Tazama hii. Watoto wanne wa soko wenye ghala, mkopo, na mikono safi. Niliwalisha wote dukani kwangu. Nadai sifa zote.", { pose: "laugh", shot: "wide" }),
          ln("deo", "Still cold, still ours. It is on the truck, Mama. It is basically scripture now.", "Bado baridi, bado yetu. Iko kwenye lori, Mama. Sasa ni kama maandiko.", { pose: "point" }),
          ln("neema", "Company meeting, first item: Baraka, Omari, Deo — you are all getting salaries. Real ones. With tax. Welcome to adulthood.", "Mkutano wa kampuni, jambo la kwanza: Baraka, Omari, Deo — nyote mtapata mishahara. Halisi. Na kodi. Karibuni utu uzima.", { pose: "talk" }),
          ln("omari", "From Mwanza debts to a port warehouse. Cousin — the lake was right to give my boat back.", "Kutoka madeni ya Mwanza hadi ghala la bandari. Binamu — ziwa lilikuwa sahihi kunirudishia boti yangu.", { pose: "talk", shot: "close" }),
          ln("baraka", "The roads are ours now. All of them. Kariakoo to Kigoma — still cold, still ours.", "Barabara ni zetu sasa. Zote. Kariakoo hadi Kigoma — bado baridi, bado yetu.", { pose: "talk" }),
        ] } },
      { k: "do", flag: "dlcDone", sms: ["neema", "Ghala limefunguliwa. Mishahara inaanza mwezi huu. Najivunia sisi, Baraka."] },
    ],
  },
];
