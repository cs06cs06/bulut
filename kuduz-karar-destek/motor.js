/* Kuduz riskli temas karar motoru. Arayüzden bağımsızdır; tarayıcıda ve Node'da çalışır.
   Kaynak: T.C. Sağlık Bakanlığı HSGM, Kuduz Profilaksi Rehberi, 2019 (Yayın No 1134). "s." basılı sayfa numarasıdır.
   Rehberde olmayan her öneri "ek" olarak işaretlenir. */
(function (kok) {
  "use strict";

  // ---- Tarih (YYYY-AA-GG; saat diliminden etkilenmez) ----
  const say = (s) => { const [y, a, g] = s.split("-").map(Number); return Date.UTC(y, a - 1, g) / 864e5; };
  const yaz = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  const ekle = (s, g) => yaz(say(s) + g);
  const fark = (a, b) => say(b) - say(a); // a'dan b'ye geçen gün

  // ---- Aşı şemaları: ara[i] = i. dozdan bir sonrakine geçmesi gereken gün ----
  const REJIM = {
    d4: { ad: "4 dozluk şema", ara: [3, 4, 7], doz: [1, 1, 1, 1] },
    z211: { ad: "2-1-1 şeması", ara: [7, 14], doz: [2, 1, 1] },
    r2: { ad: "Daha önce aşılı: 2 doz", ara: [3], doz: [1, 1] },
    to: { ad: "Temas öncesi: 2 doz", ara: [7], doz: [1, 1] },
    to3: { ad: "Temas öncesi, bağışıklığı baskılanmış: 3 doz", ara: [7, 14], doz: [1, 1, 1] },
  };

  // Son dozun esnek penceresi: 4 dozlukta 14-28. gün, temas öncesi 3. dozda 21 veya 28. gün
  function pencereSonu(rejim, sira, ilk, hedef) {
    const son = (rejim === "d4" && sira === 3) || (rejim === "to3" && sira === 2) ? ekle(ilk, 28) : hedef;
    return say(son) > say(hedef) ? son : hedef;
  }

  // 2-1-1'de ilk uygulama iki dozdur: 1-2., 3. ve 4. doz
  const etiket = (rejim, i) => rejim === "z211" ? (i ? `${i + 2}. doz` : "1. ve 2. doz") : `${i + 1}. doz`;

  function takvim(rejim, ilk) {
    const r = REJIM[rejim];
    let t = ilk;
    return r.doz.map((adet, i) => {
      if (i) t = ekle(t, r.ara[i - 1]);
      return { sira: i + 1, ad: etiket(rejim, i), adet, gun: fark(ilk, t), tarih: t, son: pencereSonu(rejim, i, ilk, t) };
    });
  }

  // ---- Yeni temas: kategori ve kuduz kararı ----
  const RISKSIZ = {
    kemirgen: "Fare, sıçan, sincap, hamster, kobay, gerbil, tavşan, yabani tavşan (s. 14), kirpi ve köstebek (SSS 11, 13) ısırıklarında kuduz profilaksisi gerekmez; hayvan sağlığı kurumlarının özel bir bildirimi varsa karar değişir.",
    kanatli: "Kümes hayvanı ve kanatlı ısırıklarında kuduz profilaksisi gerekmez (s. 14, SSS 12).",
    sogukkanli: "Soğukkanlı hayvan (yılan, kertenkele, kaplumbağa) ısırıklarında kuduz profilaksisi gerekmez (s. 14).",
    yarasa_ev: "Eve giren yarasanın ısırığı veya evde yarasa bulunması güncel verilerle profilaksi gerektirmez (s. 14). Rehber, il kuduz merkezi ile temasa geçilip güncel verinin kontrol edilmesini ister (SSS 40).",
    insan: "İnsandan insana ısırıkla kuduz bulaşı gösterilmemiştir; kuduz profilaksisi gerekmez (SSS 38). Antibiyotik ve tetanoz değerlendirmesi yine yapılır.",
  };
  const ONCEKI = {
    to: "temas öncesi tam doz aşılanmış",
    ts6: "son 6 ay içinde tam doz temas sonrası profilaksi almış",
    ts: "6 aydan önce tam doz temas sonrası profilaksi almış",
    iki: "en az iki aralıklı doz aşısı belgeli",
    titre: "belgeli antikor titresi ≥0,5 IU/mL",
  };

  function eksikler(v) {
    if (v.semptom) return [];
    const e = [];
    if (!v.hayvan) e.push("Hayvan türü");
    if (!v.temas) e.push("Temas şekli");
    const yara = v.temas && v.temas !== "k1";
    const riskli = v.hayvan && !(v.hayvan in RISKSIZ);
    if (!v.hayvan || !v.temas) return e;
    if (!yara) return e;
    if (!(v.bolge || []).length) e.push("Temas bölgesi");
    if (v.temas !== "k4" && !v.mekanizma) e.push("Isırık mı, tırmalama mı");
    if (!riskli) return e;
    if (v.hayvan === "kedi" || v.hayvan === "kopek") {
      if (!v.durum) e.push("Hayvanın durumu");
      if (v.durum === "saglikli" && !v.hayvanAsili) e.push("Hayvanın aşısı");
      if (v.hayvan === "kedi" && v.temas === "k2" && v.mekanizma === "tirmalama" && v.durum === "gozlenemez" && !v.provoke) e.push("Provokasyon");
    }
    if (!v.immun) e.push("Hastanın bağışıklık durumu");
    if (!v.gecmis) e.push("Önceki kuduz aşısı");
    return e;
  }

  function lezyon(v) { // hayvandan bağımsız yara sınıfı
    if (!v.temas || v.temas === "k1") return { k: 1 };
    if (v.temas !== "k2") return { k: 3 };
    const b = v.bolge || [];
    if (b.some((x) => ["yuz", "bas", "parmak"].includes(x))) return { k: 3, yukseltme: "Lezyon yüzeyel olsa da kafa, boyun, parmak ucu gibi sinirden zengin bölgede: Kategori III (Tablo 3, s. 22)." };
    if (b.includes("genital")) return { k: 3, ek: "Genital bölge Tablo 3'te adıyla geçmez; sinirden zengin bölge sayılarak güvenli tarafta Kategori III kabul edildi." };
    return { k: 2 };
  }

  function kuduz(v) {
    if (v.semptom) return { karar: "semptom", kategori: null, baslik: "Klinik kuduz şüphesi: aşı ve immünglobulin önerilmez", alt: "İzole ederek yoğun bakım olanağı olan merkeze yönlendirin",
      neden: ["Klinik bulgular geliştikten sonra aşı ve immünglobulin uygulanması önerilmez. Hasta izole edilir; enfeksiyon hastalıkları ve nöroloji uzmanı bulunan, yoğun bakım şartları olan merkezde izlenir."],
      uyari: ["Tanı örnekleri (salya, BOS, ense biyopsisi, serum) İl Sağlık Müdürlüğü bilgisi dahilinde gönderilir."], rejimler: [], rig: "yok" };
    if (eksikler(v).length) return null;
    const c = (o) => Object.assign({ neden, uyari, rejimler: [], rig: "yok", gozlem: false }, o);
    const neden = [], uyari = [];

    if (v.hayvan in RISKSIZ) {
      neden.push(RISKSIZ[v.hayvan]);
      return c({ karar: "yok", kategori: null, baslik: "Kuduz profilaksisi gerekmez", alt: "Yara, tetanoz ve antibiyotik yine değerlendirilir" });
    }
    if (v.hayvan === "yarasa_magara") {
      neden.push("Doğal ortamda, mağarada yarasa teması vaka temelli değerlendirilir (s. 14).");
      uyari.push("İl kuduz merkezi ile görüşün. Ek not: yarasa ısırığı gözle fark edilmeyebilir; iz görülmemesi teması dışlamaz.");
      return c({ karar: "vaka", kategori: null, baslik: "Vaka bazlı karar: il kuduz merkezine danışın", alt: "Rehber mağara yarasası için sabit şema vermiyor" });
    }
    if (v.temas === "k1") {
      neden.push(v.hayvan === "bilinmeyen" ? "Isırık veya tırmalama izi yoksa profilaksi gerekmez (SSS 14)." : "Hayvana dokunma, besleme ve sağlam derinin yalanması Kategori I'dir; işlem gerekmez (Tablo 3, s. 21).");
      return c({ karar: "yok", kategori: 1, baslik: "Profilaksi gerekmez", alt: "Derinin sağlam olduğundan ve mukoza teması olmadığından emin olun" });
    }

    const l = lezyon(v);
    const evcil = v.hayvan === "kedi" || v.hayvan === "kopek";
    const yabani = v.hayvan === "yabani" || v.hayvan === "egzotik";
    const baski = v.immun === "baskili";
    let k = yabani ? 4 : v.hayvan === "kuduzhasta" ? 3 : l.k;
    if (!yabani && v.hayvan !== "kuduzhasta") { if (l.yukseltme) neden.push(l.yukseltme); if (l.ek) uyari.push(l.ek); }

    if (evcil && v.durum === "saglikli" && v.temasTarihi && v.bugun) {
      const g = fark(v.temasTarihi, v.bugun);
      if (g > 10) {
        neden.push(`Temasın üzerinden ${g} gün geçmiş ve bilinen kedi/köpek hâlâ sağlam: profilaksi gerekmez (s. 14).`);
        uyari.push("Sağlam olan hayvanın temas eden hayvanla aynı hayvan olduğunu doğrulayın.");
        return c({ karar: "yok", kategori: k, baslik: "Kuduz profilaksisi gerekmez", alt: "Hayvan 10 günlük süreyi sağlıklı tamamlamış" });
      }
    }

    const oncekiVar = v.gecmis in ONCEKI && !baski;
    if (v.gecmis === "ts6" && !baski && !yabani && !(v.bolge || []).includes("yuz")) {
      neden.push("Son 6 ay içinde tam doz temas sonrası profilaksi uygulanmış, bağışıklığı normal ve yaralanma yüzde değil: yeniden profilaksi gerekmez (s. 15).");
      return c({ karar: "yok", kategori: k, baslik: "Yeniden kuduz profilaksisi gerekmez", alt: "Önceki tam doz profilaksi belgesini görün ve kaydedin" });
    }
    const rapel = (o) => {
      neden.push(`Hasta ${ONCEKI[v.gecmis]}: 0. ve 3. günlerde iki doz aşı yeterlidir, immünglobulin gerekmez (s. 23).`);
      if (v.gecmis === "ts6") neden.push("Yüz yaralanmasında son aşıdan geçen süreye bakılmaksızın profilaksi uygulanır (s. 15).");
      return c(Object.assign({ karar: "rapel", kategori: k, rejimler: ["r2"], baslik: "2 doz aşı (0 ve 3. gün), immünglobulin yok", alt: "Önceden aşılanmış, bağışıklığı normal kişi" }, o));
    };

    if (baski) {
      neden.push(`Bağışıklığı baskılanmış kişide Kategori II, III ve IV temasların hepsinde immünglobulin ile 4 dozluk aşı uygulanır (Tablo 4, s. 23).`);
      if (v.gecmis in ONCEKI) neden.push("Önceki aşılanma bu grupta kısa (0, 3) şemaya geçmeyi sağlamaz (s. 23).");
      uyari.push("Ek doz ihtiyacı immünsüpresyon durumuna göre vaka bazlı değerlendirilir (Tablo 4).");
      const g = evcil && v.durum === "saglikli";
      if (g) uyari.push("Tablo 4 hayvanın sağlıklı olmasına göre ayrım yapmaz. 10. günde hayvan sağlıklıysa kalan dozlar için Tablo 3'teki durdurma kuralını uzman görüşüyle uygulayın.");
      return c({ karar: "asirig", kategori: k, rejimler: ["d4"], rig: "hemen", gozlem: g, baslik: "4 doz aşı ve immünglobulin, hemen", alt: "Bağışıklığı baskılanmış hasta" });
    }

    if (yabani) {
      neden.push("Kuduza yakalanma ihtimali olan yabani hayvanla riskli temas Kategori IV'tür; yara küçük olsa da aşı ve immünglobulin birlikte başlanır. Hayvan gözlemi yapılmaz (Tablo 3, s. 22).");
      if (v.hayvan === "egzotik") uyari.push("Rehber maymun gibi ülke faunasında olmayan memelilerde kuduz riskinin düşünülmesini ister (s. 2) ama kategori vermez; güvenli tarafta Kategori IV kabul edildi. Maymun ısırığında B virüsü açısından da enfeksiyon hastalıklarına danışın (ek not).");
      if (oncekiVar) {
        neden.push(`Hasta ${ONCEKI[v.gecmis]}; ancak rehber 0 ve 3. gün şemasını "vahşi hayvan ısırığı olmamak" koşuluna bağlar (SSS 21-23).`);
        if (v.gecmis === "ts6") uyari.push("s. 15'teki \"son 6 ayda tam doz aldıysa gerekmez\" maddesi yabani hayvan için istisna belirtmez, SSS 21-23 ise belirtir. İki hüküm çeliştiği için karar uzmana bırakıldı.");
        uyari.push("Rehber bu grupta immünglobulini açıkça tarif etmez. DSÖ ve CDC önceden tam aşılılarda immünglobulin önermez. Aşıyı bugün başlatın, immünglobulin için il kuduz merkezi veya enfeksiyon hastalıklarına danışın.");
        return c({ karar: "vaka", kategori: 4, rejimler: ["d4"], rig: "danis", baslik: "Aşıya bugün başlayın, immünglobulin için danışın", alt: "Önceden aşılı kişide yabani hayvan teması: vaka bazlı" });
      }
      return c({ karar: "asirig", kategori: 4, rejimler: ["d4"], rig: "hemen", baslik: "4 doz aşı ve immünglobulin, hemen", alt: "Yabani hayvan teması" });
    }

    if (v.hayvan === "kuduzhasta") neden.push("Kuduz hastasının ısırması, tırmalaması veya salyasının mukoza ya da açık yaraya teması temas sonrası profilaksi gerektirir (s. 8-9); Kategori III uygulanır (SSS 20).");
    if (v.hayvan === "ciftlik") {
      neden.push("10 günlük gözlem yalnız kedi ve köpek için geçerlidir; çiftlik hayvanı gözlenemeyen hayvan gibi ele alınır (s. 3).");
      uyari.push("Tablo 3 son bir yılda aşılı \"evcil hayvan\" için gözlem önerir, metin ise kedi ve köpek dışında gözlemi önermez. Uygulama güvenli tarafı seçti; hayvanın belgeli aşısı varsa il kuduz merkezine danışın.");
    }
    if (v.hayvan === "bilinmeyen") uyari.push("Hayvan görülmediği için gözlenemeyen hayvan kabul edildi. Yabani hayvan olasılığı varsa Kategori IV gibi davranın (aşı + immünglobulin).");

    const saglam = evcil && v.durum === "saglikli";
    const belirti = evcil && v.durum === "belirti";
    const asili = v.hayvanAsili === "evet";

    if (k === 2) {
      if (saglam) {
        neden.push(`Kategori II, hayvan ${asili ? "son bir yılda aşılı" : "aşısız/bilinmiyor"}, sağlıklı ve gözlenebiliyor: aşıya başlamadan 10 gün gözlem (Tablo 3, s. 21).`);
        return c({ karar: "gozlem", kategori: 2, gozlem: true, baslik: "Aşısız izlem: hayvanı 10 gün gözleyin", alt: "Hayvanda değişiklik olursa aşı başlanır",
          kosul: oncekiVar ? "Hayvan hastalanır, ölür, kaçar ya da kaybolursa 0 ve 3. gün iki doz aşı uygulanır; immünglobulin gerekmez." : "Hayvan hastalanır, herhangi bir nedenle ölür, kaçar ya da kaybolursa aşıya hemen başlanır (4 doz veya 2-1-1); immünglobulin gerekmez." });
      }
      if (v.hayvan === "kedi" && v.mekanizma === "tirmalama" && v.provoke === "evet" && !belirti) {
        neden.push("Provokasyonla olmuş, kanamasız, küçük kedi tırmalaması (ısırık değil): kedi gözlenemese de aşı gerekmez (s. 14, Tablo 3).");
        return c({ karar: "yok", kategori: 2, baslik: "Kuduz aşısı gerekmez", alt: "Yara bakımı ve tetanoz değerlendirmesi yeterli" });
      }
      neden.push(belirti ? "Kategori II, hayvan hasta/ölmüş ya da kuduz şüpheli: aşı başlanır, immünglobulin gerekmez (Tablo 3, dipnot 1)." : "Kategori II, hayvan gözlenemiyor: aşıya hemen başlanır, immünglobulin gerekmez (Tablo 3, s. 21).");
      if (oncekiVar) return rapel();
      return c({ karar: "asi", kategori: 2, rejimler: ["d4", "z211"], baslik: "Aşıya hemen başlayın, immünglobulin yok", alt: "4 dozluk şema veya 2-1-1 şeması" });
    }

    // Kategori III
    if (saglam && asili) {
      neden.push("Kategori III, hayvan son bir yılda aşılı ve gözlenebiliyor: aşılamadan 10 gün takip (Tablo 3, s. 22).");
      return c({ karar: "gozlem", kategori: 3, gozlem: true, baslik: "Aşısız izlem: hayvanı 10 gün gözleyin", alt: "Hayvanın aşı belgesini görün",
        kosul: oncekiVar ? "Hayvan hastalanır, ölür, kaçar ya da kaybolursa 0 ve 3. gün iki doz aşı uygulanır; immünglobulin gerekmez." : "Hayvan hastalanır, herhangi bir nedenle ölür, kaçar ya da kaybolursa 4 doz aşı ve immünglobulin hemen başlanır (Şekil 2, s. 25)." });
    }
    if (saglam) {
      neden.push("Kategori III, hayvan aşısız/bilinmiyor ama sağlıklı ve gözlenebiliyor: aşıya hemen başlanır, hayvan 10 gün izlenir, immünglobulin hayvanın akıbetine bağlıdır (Tablo 3, s. 22).");
      const o = { gozlem: true, kosul: "10. günde kedi/köpek sağlıklıysa aşılama durdurulur." };
      if (oncekiVar) return rapel(o);
      return c({ karar: "asi", kategori: 3, rejimler: ["d4"], rig: "kosullu", gozlem: true, baslik: "Aşıya hemen başlayın, hayvanı 10 gün izleyin", alt: "İmmünglobulin yalnız hayvanda değişiklik olursa",
        kosul: "10. günde kedi/köpek sağlıklıysa aşılama durdurulur. Bu sürede hastalanır, herhangi bir nedenle ölür, kaçar ya da kaybolursa immünglobulin yapılır (ilk aşıdan sonra en geç 7 gün içinde) ve aşı 4 doza tamamlanır." });
    }
    neden.push(belirti ? "Kategori III, hayvan hasta/ölmüş ya da kuduz şüpheli: aşı ve immünglobulin hemen (Tablo 3, dipnot 2 ve 4)." : "Kategori III, hayvan gözlenemiyor: aşı ve immünglobulin hemen (Tablo 3, s. 22).");
    if (oncekiVar) return rapel();
    return c({ karar: "asirig", kategori: 3, rejimler: ["d4"], rig: "hemen", baslik: "4 doz aşı ve immünglobulin, hemen", alt: "Kategori III'te yalnız 4 dozluk şema kullanılır" });
  }

  // ---- Tetanoz: Tablo 2 (s. 18) ----
  function tetanoz(v) {
    const k = lezyon(v).k;
    if (k === 1) return { gerek: false, td: false, tig: false, ozet: "Yara yok; tetanoz profilaksisi gerekmez.", neden: "" };
    const yabani = ["yabani", "egzotik", "kuduzhasta"].includes(v.hayvan);
    const agir = k === 3 || yabani || !!v.kirli;
    if (!v.tetanoz) return { eksik: true };
    const sinif = agir ? (k === 2 && !yabani ? "Kirli/dışkıyla bulaşık Kategori II, Kategori III-IV gibi değerlendirilir" : "Kategori III-IV") : "Kategori II";
    if (v.tetanoz === "az") return { td: true, tig: agir, ozet: agir ? "Td ve tetanoz immünglobulini (TIG)" : "Td; TIG gerekmez", neden: `${sinif}, 3 dozdan az veya bilinmiyor (Tablo 2, s. 18).`, tamamla: true };
    const td = v.tetanoz === "10+" || (agir && v.tetanoz === "5-10");
    return { td, tig: false, ozet: td ? "Td tek doz; TIG gerekmez" : "Td ve TIG gerekmez",
      neden: `${sinif}, 3 doz ve üzeri; Td son dozdan ${agir ? "5" : "10"} yıldan fazla geçtiyse yapılır (Tablo 2, s. 18).` };
  }

  // ---- Antibiyotik (s. 16-17) ----
  const f1 = (n) => (Math.round(n * 10) / 10).toLocaleString("tr-TR");
  const f0 = (n) => Math.round(n).toLocaleString("tr-TR");

  function antibiyotik(v) {
    const o = { olcut: [] };
    if (!v.temas || v.temas === "k1") return Object.assign(o, { karar: "hayir", ozet: "Gerekmez", neden: "Yara yok." });
    if (v.enfekte) return Object.assign(o, { karar: "tedavi", ozet: "Profilaksi değil, enfeksiyon tedavisi", neden: "Klinik enfeksiyon bulgusu var. Kültür, debridman ve yatış gereksinimini değerlendirin. Süre profilaksi süresi (3-5 gün) değildir; klinik yanıta göre belirlenir (ek not).", ilac: ilaclar(v) });
    if (v.temas === "k4") return Object.assign(o, { karar: "hayir", ozet: "Rutin gerekmez", neden: "Isırık yok, salya teması var. Önceden var olan açık yarayı klinik olarak değerlendirin (ek not)." });
    if (!v.mekanizma) return Object.assign(o, { karar: "eksik" });
    const b = v.bolge || [];
    const isirik = v.mekanizma === "isirik";
    if (v.hayvan === "insan" && isirik) o.olcut.push("insan ısırığı");
    if (b.includes("yuz")) o.olcut.push("yüz");
    if (b.includes("el") || b.includes("parmak")) o.olcut.push("el");
    if (b.includes("genital")) o.olcut.push("genital bölge");
    if (v.eklem) o.olcut.push("kemik/eklem penetrasyonu olasılığı");
    if (v.protez) o.olcut.push("protez ekleme yakın");
    if (v.immun === "baskili") o.olcut.push("immünyetmezlik");
    if (v.diyabet) o.olcut.push("diyabet");
    if (v.delinme) o.olcut.push("derin delinme yarası");
    if (v.kapatma) o.olcut.push("kapatma gerektiren yara");
    if (v.ezilme && v.ilk8 === "evet") o.olcut.push("ilk 8 saatte ödem/ezilme");
    if (o.olcut.length) return Object.assign(o, isirik
      ? { karar: "evet", ozet: "Antibiyotik profilaksisi verin", neden: `Ölçüt: ${o.olcut.join(", ")} (s. 16).`, ilac: ilaclar(v) }
      : { karar: "degerlendir", ozet: "Hekim değerlendirmesiyle", neden: `Risk ölçütü var: ${o.olcut.join(", ")}. Rehber bu ölçütleri ısırık için tanımlar (s. 16); tırmalamada karar hekimindir.`, ilac: ilaclar(v) });
    if (v.ezilme && !v.ilk8) return Object.assign(o, { karar: "eksik", ozet: "Başvuru süresini seçin", neden: "Ödem/ezilme varsa karar ilk 8 saatte başvuruya bağlıdır (s. 16)." });
    return Object.assign(o, { karar: "hayir", ozet: "Gerekmez", neden: v.ezilme ? "8 saatten sonra başvuru ve enfeksiyon bulgusu yok (s. 17)." : "Rehberdeki ölçütlerden hiçbiri işaretlenmedi (s. 16)." });
  }

  function ilaclar(v) {
    const yas = v.yas, kg = v.kg, pa = v.alerji === "var";
    const out = { sure: v.kirli ? "5 gün (kirli yara)" : "3 gün (belirgin kirli olmayan yara)", liste: [], not: [] };
    if (yas == null) { out.eksik = "Doz için yaşı girin."; return out; }
    if (!v.alerji) { out.eksik = "Doz için penisilin alerjisini seçin."; return out; }
    const L = (ad, doz, not) => out.liste.push({ ad, doz, not });
    if (yas >= 18) {
      if (!pa) L("Amoksisilin-klavulanat", "875/125 mg 2x1 po veya 500/125 mg 3x1 po");
      else if (v.gebe) {
        L("Klindamisin", "300 mg 4x1 po", "Gebede penisilin alerjisinde tercih");
        L("Azitromisin", "500 mg 1x1 po", "Alternatif");
        L("Klaritromisin", "500 mg 2x1 po", "Alternatif");
      } else {
        L("Klindamisin + TMP-SMX forte", "Klindamisin 300 mg 4x1 po + TMP-SMX forte tablet po", "Rehberde TMP-SMX forte \"2x2\" yazılıdır; forte (160/800 mg) tablet için olağan doz 2x1'dir. Reçeteden önce dozu doğrulayın (ek not).");
        L("Doksisiklin + metronidazol", "Doksisiklin 100 mg 2x1 po + metronidazol 500 mg 3x1 po", "Metronidazol yerine klindamisin 300-450 mg 3x1 olabilir");
      }
    } else {
      const d = (mg, bol, ust) => {
        if (!kg) return `${mg[0] === mg[1] ? mg[0] : mg.join("-")} mg/kg/gün, ${bol} (hesap için kiloyu girin)`;
        const a = Math.min(mg[0] * kg, ust), z = Math.min(mg[1] * kg, ust);
        return `${mg[0] === mg[1] ? mg[0] : mg.join("-")} mg/kg/gün = ${a === z ? f0(a) : f0(a) + "-" + f0(z)} mg/gün, ${bol} po`;
      };
      if (!pa) {
        L("Amoksisilin-klavulanat", d([45, 100], "2-3 doza bölünerek", 1750), "İlk seçenek. Amoksisilin üzerinden");
        L("Sefuroksim + metronidazol", `Sefuroksim ${d([10, 10], "2 doza bölünerek", 1000)}; metronidazol ${d([30, 30], "3 doza bölünerek", 1500)}`, "Rehberdeki sefuroksim dozu 10 mg/kg/gün'dür; ürün bilgilerinde yaygın aralık 20-30 mg/kg/gün. Doğrulayın (ek not).");
      } else {
        L("Klaritromisin", d([15, 15], "2 doza bölünerek", 1000));
        L("Azitromisin", d([10, 10], "tek doz", 500));
      }
      if (yas > 8 && !v.gebe) L("Doksisiklin", d([2, 4], "2 doza bölünerek", 200), "Yalnız 8 yaşından büyükte, alternatif");
      out.not.push("Hesaplanan günlük doz olağan erişkin üst sınırında kesilir (ek not).");
      if (v.gebe) out.not.push("18 yaş altı gebede ilaç seçimini kadın doğum ile kararlaştırın.");
    }
    return out;
  }

  // ---- İmmünglobulin dozu (s. 19): insan 20, at 40 IU/kg ----
  function rigDoz(kg, kaynak, konsantrasyon) {
    if (!(kg > 0)) return null;
    const iu = kg * (kaynak === "at" ? 40 : 20);
    return { iu, ml: konsantrasyon > 0 ? iu / konsantrasyon : null };
  }
  const adrenalin = (yas, kg) => yas == null ? null : yas >= 18 ? 0.5 : kg > 0 ? Math.min(0.3, 0.01 * kg) : null;

  // ---- Aksayan doz: kalınan yerden devam ----
  // g: { rejim, dozlar[], bugun, immun, rig: "gerekmez"|"yapildi"|"eksik", hayvanSaglam, yabani, yeniTemas }
  function takip(g) {
    const r = REJIM[g.rejim];
    if (!r) return { eksik: ["Uygulanan şema"] };
    const d = (g.dozlar || []).filter(Boolean);
    if (!d.length) return { eksik: ["Yapılan ilk dozun tarihi"] };
    if (!g.bugun) return { eksik: ["Başvuru tarihi"] };
    for (let i = 0; i < d.length; i++) {
      if (fark(d[i], g.bugun) < 0) return { hata: "Yapılmış doz tarihi başvuru tarihinden sonra olamaz." };
      if (i && fark(d[i - 1], d[i]) <= 0) return { hata: "Doz tarihleri eskiden yeniye ve farklı günlerde olmalı." };
    }
    const n = d.length, ilk = d[0], sirada = etiket(g.rejim, n), temasSonrasi = !["to", "to3"].includes(g.rejim);
    const s = { yapilan: n, toplam: r.doz.length, uyari: [], neden: [], plan: [] };
    for (let i = 1; i < n; i++) {
      const ara = fark(d[i - 1], d[i]), bek = r.ara[i - 1];
      if (ara < bek && fark(ilk, d[i]) < r.ara.slice(0, i).reduce((a, b) => a + b, 0)) s.uyari.push(`${etiket(g.rejim, i)} planlanandan ${bek - ara} gün erken yapılmış. Rehber erken doz için kural vermez; geçerliliğini il kuduz merkezine danışın.`);
    }

    // İmmünglobulin penceresi: ilk aşıdan sonra en geç 7 gün
    const ilkten = fark(ilk, g.bugun);
    if (temasSonrasi && g.rig === "eksik") s.rig = ilkten <= 7
      ? { yap: true, metin: `İmmünglobulini bugün yapın. İlk aşının üzerinden ${ilkten} gün geçmiş; son gün ${ekle(ilk, 7)}.`, son: ekle(ilk, 7) }
      : { yap: false, metin: `İmmünglobulin artık yapılmaz: ilk aşının üzerinden ${ilkten} gün geçmiş (sınır 7 gün). Aşıya devam edilir (s. 19).` };

    if (n >= r.doz.length) {
      s.durum = "tamam"; s.baslik = "Şema tamamlanmış, ek doz gerekmez";
      s.neden.push("Uygun aşılanmış sağlıklı kişide rutin antikor testine gerek yoktur (s. 19).");
      if (g.immun === "baskili") s.uyari.push("Bağışıklığı baskılanmış hastada ek doz ihtiyacı vaka bazlı değerlendirilir (Tablo 4).");
      return s;
    }
    if (temasSonrasi && g.hayvanSaglam && !g.yabani && !g.yeniTemas) {
      s.durum = "durdur"; s.baslik = "Kalan dozlar gerekmez, aşılama durdurulur"; delete s.rig;
      s.neden.push("Temas eden kedi/köpek 10 günlük izlem sonunda sağlıklı: aşılama durdurulur (Tablo 3, dipnot 3).");
      s.uyari.push("Aynı hayvan olduğunu ve 10 günün temas tarihinden itibaren dolduğunu doğrulayın.");
      if (g.immun === "baskili") s.uyari.push("Tablo 4 bağışıklığı baskılanmış hasta için durdurma kuralını tekrar etmez; uzman görüşü alın.");
      return s;
    }

    let hedef = ekle(d[n - 1], r.ara[n - 1]);
    // Önceki doz öne çekildiyse son dozu 14. (temas öncesi 21.) günden erkene almayız
    if (n === r.doz.length - 1 && (g.rejim === "d4" || g.rejim === "to3")) {
      const enErken = ekle(ilk, r.ara.reduce((a, b) => a + b, 0));
      if (say(enErken) > say(hedef)) hedef = enErken;
    }
    const son = pencereSonu(g.rejim, n, ilk, hedef);
    const gecikme = fark(son, g.bugun);
    s.siradaki = n + 1; s.hedef = hedef; s.son = son; s.gecikme = Math.max(0, gecikme);
    const beklemede = fark(g.bugun, hedef) > 0;
    let t = beklemede ? hedef : g.bugun;
    for (let i = n; i < r.doz.length; i++) {
      if (i > n) t = ekle(t, r.ara[i - 1]);
      s.plan.push({ sira: i + 1, ad: etiket(g.rejim, i), adet: r.doz[i], tarih: t, son: i === n && !beklemede ? t : pencereSonu(g.rejim, i, ilk, t), bugun: t === g.bugun });
    }
    if (beklemede) { s.durum = "bekle"; s.baslik = `Gecikme yok: ${sirada}un günü gelmedi`; s.neden.push("Doz, planlanan günden önce yapılmaz."); }
    else if (gecikme <= 0) { s.durum = "zamaninda"; s.baslik = `${sirada}u bugün yapın, gecikme yok`; }
    else {
      s.durum = gecikme > 7 ? "uzun" : "kisa";
      s.baslik = `${sirada}u bugün yapın, baştan başlamayın`;
      s.neden.push(`Aşıya ara verip yeniden başvuranlarda şemaya kalınan yerden devam edilir (s. 19${gecikme > 60 ? ", SSS 28" : ""}). Yapılmış dozlar geçerlidir.`);
      if (n + 1 < r.doz.length) s.neden.push("Kalan dozların tarihi bugünkü dozdan itibaren, dozlar arası süre korunarak yeniden hesaplandı (SSS 26 mantığı; ACIP 2008).");
    }
    if (s.durum === "uzun") s.uyari.push(`Doz ${gecikme} gün gecikmiş. Rehber uzun gecikme için ayrı kural vermez. ACIP belirgin sapmada son dozdan 7-14 gün sonra antikor bakılmasını önerir; il kuduz merkezi veya enfeksiyon hastalıklarına danışın. (7 gün eşiği bu uygulamanın seçimidir.)`);
    if (g.immun === "baskili" && gecikme > 0) s.uyari.push("Bağışıklığı baskılanmış hastada gecikme daha önemlidir: ek doz ve antikor bakılması için uzman görüşü alın (Tablo 4, ek not).");
    if (g.yeniTemas) {
      s.uyari.push("Aşılama sürerken yeni riskli temas: şema aynı şekilde sürdürülür. Yeni temas immünglobulin gerektiriyorsa ve ilk aşıdan sonra 7 gün geçmediyse yapılır, geçtiyse yapılmaz (s. 19, SSS 25 ve 43).");
      if (gecikme > 0) s.uyari.push("Aşı uzun süre bırakıldıktan sonra yeni temas olduysa \"Yeni temas\" bölümünde de değerlendirin: en az iki aralıklı dozu belgeli, bağışıklığı normal kişide yeni temas 0 ve 3. gün şemasıyla yönetilir (s. 23).");
    }
    return s;
  }

  const api = { REJIM, say, ekle, fark, takvim, etiket, eksikler, lezyon, kuduz, tetanoz, antibiyotik, rigDoz, adrenalin, takip, f0, f1 };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else kok.Motor = api;
})(typeof self !== "undefined" ? self : this);
