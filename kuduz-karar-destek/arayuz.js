/* Arayüz: formları çizer, Motor'u çağırır, sonucu yazar. Tıbbi kurallar motor.js içindedir. */
{
  const M = window.Motor, $ = (i) => document.getElementById(i);
  const ROMA = ["", "I", "II", "III", "IV"];
  const bugun = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-"); };
  const trh = (s) => { const [y, a, g] = s.split("-"); return `${g}.${a}.${y}`; };
  const gunAd = (s) => new Date(s + "T12:00").toLocaleDateString("tr-TR", { weekday: "long" });
  const metinTarih = (t) => t.replace(/\d{4}-\d\d-\d\d/g, trh);

  // ---- Form tanımları: [ad, etiket, tür, seçenekler, açıklama] ----
  const FORM = [
    ["Temas", [
      ["hayvan", "Temas edilen hayvan", "radio", [["kopek", "Köpek"], ["kedi", "Kedi"], ["ciftlik", "Sığır, koyun, keçi, at, eşek"], ["yabani", "Yabani", "kurt, tilki, çakal, domuz, ayı, sansar, kokarca, gelincik"], ["egzotik", "Maymun, ithal memeli"], ["kemirgen", "Fare, sıçan, sincap, hamster, tavşan, kirpi, köstebek"], ["yarasa_ev", "Yarasa (evde)"], ["yarasa_magara", "Yarasa (mağara, doğa)"], ["kanatli", "Kanatlı"], ["sogukkanli", "Yılan, kertenkele, kaplumbağa"], ["insan", "İnsan"], ["kuduzhasta", "Kuduz hastası insan"], ["bilinmeyen", "Görülmedi, bilinmiyor"]]],
      ["temas", "Temas şekli", "dik", [["k1", "Dokunma, besleme, sağlam derinin yalanması"], ["k2", "Kanamasız küçük tırmalama, zedeleme veya hafif sıyrık", "deri altına geçmeyen"], ["k3", "Deriyi zedeleyen ısırma veya tırmalama", "tek veya çok sayıda, kanamalı"], ["k4", "Mukozanın veya açık yaranın salya ile teması"]]],
      ["mekanizma", "Nasıl oldu", "radio", [["isirik", "Isırık"], ["tirmalama", "Tırmalama"]]],
      ["bolge", "Bölge", "check", [["yuz", "Yüz"], ["bas", "Kafa, boyun"], ["parmak", "Parmak ucu"], ["el", "El"], ["genital", "Genital"], ["diger", "Diğer"]], "birden fazla seçilebilir"],
    ]],
    ["Hayvan", [
      ["durum", "Hayvanın şu anki durumu", "dik", [["saglikli", "Sağlıklı ve 10 gün gözlenebilir"], ["gozlenemez", "Gözlenemiyor", "kaçtı, sahipsiz, bulunamıyor"], ["belirti", "Hasta, öldü veya kuduz şüpheli/doğrulanmış"]]],
      ["hayvanAsili", "Son bir yılda kuduz aşısı", "radio", [["evet", "Var, belgeli"], ["hayir", "Yok veya bilinmiyor"]]],
      ["provoke", "Provokasyonla mı tırmaladı", "radio", [["evet", "Evet", "oynarken, tutarken, beslerken"], ["hayir", "Hayır veya bilinmiyor"]]],
    ]],
    ["Hasta", [
      ["_sayi", "", "sayi", [["yas", "Yaş (yıl)", "number", "0", "120", "0.1"], ["kg", "Kilo (kg)", "number", "1", "250", "0.1"], ["temasTarihi", "Temas tarihi", "date"], ["bugun", "Başvuru, 0. gün", "date"]]],
      ["immun", "Bağışıklık durumu", "radio", [["normal", "Normal"], ["baskili", "Baskılanmış", "splenektomi, kemoterapi, immünsüpresif ilaç; HIV: CD4 <200, tedavisiz veya bilinmiyor"]]],
      ["gecmis", "Önceki kuduz aşısı", "dik", [["yok", "Hiç yok"], ["ts6", "Temas sonrası tam doz, son 6 ay içinde"], ["ts", "Temas sonrası tam doz, 6 aydan önce"], ["to", "Temas öncesi tam doz"], ["iki", "En az iki aralıklı doz, belgeli"], ["titre", "Belgeli antikor ≥0,5 IU/mL", "referans laboratuvar"], ["eksik", "Tek doz veya belgesiz", "aşısız kabul edilir"]]],
      ["tetanoz", "Tetanoz aşısı", "radio", [["az", "3 dozdan az veya bilinmiyor"], ["0-5", "≥3 doz, son doz ≤5 yıl"], ["5-10", "≥3 doz, >5-10 yıl"], ["10+", "≥3 doz, >10 yıl"]]],
      ["alerji", "Penisilin alerjisi", "radio", [["yok", "Yok"], ["var", "Var"]]],
      ["ek", "Varsa işaretleyin", "bayrak", [["gebe", "Gebe"], ["diyabet", "Diyabet"], ["semptom", "Hastada kuduz klinik bulgusu", "hidrofobi, aerofobi, ajitasyon, ısırık yerinde parestezi, felç"]]],
    ]],
    ["Yara", [
      ["ek2", "Varsa işaretleyin", "bayrak", [["kirli", "Kirli, dışkı/toprakla bulaşık"], ["delinme", "Derin delinme yarası"], ["ezilme", "Ödem veya ezilme"], ["kapatma", "Dikiş gerektiriyor"], ["eklem", "Kemik/eklem penetrasyonu olası"], ["protez", "Protez ekleme yakın"], ["enfekte", "Enfeksiyon bulgusu var"]]],
      ["ilk8", "Yaralanmadan sonra ilk 8 saatte mi başvurdu", "radio", [["evet", "Evet"], ["hayir", "Hayır"]]],
    ]],
  ];
  const DOZFORM = [
    ["Uygulanan şema", [
      ["rejim", "Hastaya başlanan şema", "dik", [["d4", "4 doz: 0, 3, 7 ve 14-28. gün"], ["z211", "2-1-1: 0. gün iki doz, 7 ve 21. gün"], ["r2", "Önceden aşılı: 0 ve 3. gün"], ["to", "Temas öncesi: 0 ve 7. gün"], ["to3", "Temas öncesi, bağışıklığı baskılanmış: 0, 7 ve 21-28. gün"]]],
    ]],
    ["Yapılmış dozlar", [["_doz", "", "doz"]]],
    ["Hasta ve hayvan", [
      ["rig", "Kuduz immünglobulini", "radio", [["gerekmez", "Gerekmiyordu"], ["yapildi", "Yapıldı"], ["eksik", "Gerekiyordu, yapılmadı veya yarım kaldı"]]],
      ["dimmun", "Bağışıklık durumu", "radio", [["normal", "Normal"], ["baskili", "Baskılanmış"]]],
      ["dek", "Varsa işaretleyin", "bayrak", [["hayvanSaglam", "Kedi/köpek 10 günlük gözlemi sağlıklı tamamladı"], ["yabani", "Temas yabani hayvanlaydı"], ["yeniTemas", "Arada yeni riskli temas oldu"]]],
    ]],
  ];

  const secenek = (ad, tip, [d, e, a]) => `<label><input type="${tip}" name="${ad}" value="${d}" id="${ad}-${d}"><span>${e}${a ? `<small>${a}</small>` : ""}</span></label>`;
  const alan = ([ad, et, tur, sec, ac]) => {
    if (tur === "sayi") return `<div class="izg">${sec.map(([i, e, t, mn, mx, st]) => `<div><label class="lb" for="${i}">${e}</label><input id="${i}" name="${i}" type="${t}"${t === "number" ? ` min="${mn}" max="${mx}" step="${st}" inputmode="decimal"` : ""}></div>`).join("")}</div>`;
    if (tur === "doz") return `<div id="dozlar" class="izg"></div>`;
    const tip = tur === "check" || tur === "bayrak" ? "checkbox" : "radio";
    return `<fieldset id="fs-${ad}"><legend>${et}${ac ? ` <small>(${ac})</small>` : ""}</legend><div class="sec${tur === "dik" ? " dik" : ""}">${sec.map((s) => tur === "bayrak" ? secenek(s[0], tip, ["1", s[1], s[2]]) : secenek(ad, tip, s)).join("")}</div></fieldset>`;
  };
  const ciz = (form) => form.map(([b, a], i) => `<section id="bl-${b.split(" ")[0]}"><h2>${b}</h2>${a.map(alan).join("")}</section>`).join("");
  $("f-yeni").innerHTML = ciz(FORM);
  $("f-doz").innerHTML = ciz(DOZFORM);

  // ---- Durum okuma / yazma ----
  const COK = ["bolge"], SAYI = ["yas", "kg"];
  const BAYRAK = ["gebe", "diyabet", "semptom", "kirli", "delinme", "ezilme", "kapatma", "eklem", "protez", "enfekte", "hayvanSaglam", "yabani", "yeniTemas"];
  function oku(f) {
    const v = { bolge: [] };
    for (const [k, d] of new FormData(f)) {
      if (COK.includes(k)) v[k].push(d);
      else if (BAYRAK.includes(k)) v[k] = true;
      else if (SAYI.includes(k)) { const n = parseFloat(d.replace(",", ".")); const el = $(k); if (Number.isFinite(n) && n >= +el.min && n <= +el.max) v[k] = n; }
      else if (d) v[k] = d;
    }
    return v;
  }
  function doldur(f, v) {
    f.reset();
    for (const [k, d] of Object.entries(v)) for (const x of [].concat(d)) {
      const e = $(`${k}-${x === true ? 1 : x}`);
      if (e) e.checked = true; else if ($(k)) $(k).value = x;
    }
  }

  // ---- Ortak parçalar ----
  const li = (a) => a.map((x) => `<li>${x}</li>`).join("");
  const uyarilar = (a) => a.map((x) => `<p class="uy">${metinTarih(x)}</p>`).join("");
  const blok = (b, s, ic) => `<section class="blok"><h3>${b}${s ? `<span>${s}</span>` : ""}</h3>${ic}</section>`;
  const tkSatir = (t, bg) => `<li class="${t.tarih === bg ? "bg" : ""}">${t.ad}, ${t.gun}. gün<b>${trh(t.tarih)}</b>${t.son !== t.tarih ? `en geç ${trh(t.son)}` : gunAd(t.tarih)}</li>`;

  let secRejim = "d4", rigKaynak = "insan", kons = "", ozetMetin = "", hastaMetin = "";
  const dugmeler = `<section class="blok"><div class="sec"><button type="button" class="ana" data-kopya="ozet">Epikriz metnini kopyala</button><button type="button" data-kopya="hasta">Hasta notunu kopyala</button></div><p class="not" id="kopyaDurum" role="status"></p></section>`;

  const YARA = (v, r) => {
    if (v.temas === "k4") return ["Mukozayı bol su veya serum fizyolojikle yıkayın; açık yarayı su ve sabunla yıkayın."].concat("Yıkama temastan ne kadar geçmiş olursa olsun yapılır (s. 15).");
    const a = ["Yarayı hemen bol, basınçlı akarsu ve sabunla yıkayın (ek not: en az 15 dakika, DSÖ). Büyük enjektörle serum fizyolojik de kullanılabilir.",
      "Yıkama, aradan geçen süreye bakılmaksızın yapılır; antiseptik yıkamanın yerini tutmaz.", "Sonra alkol veya iyotlu antiseptik uygulayın."];
    a.push(v.kapatma ? (r && (r.rig === "hemen" || r.rig === "danis") ? "<b>Dikiş gerekiyorsa:</b> immünglobulini yara içine ve çevresine yaptıktan 2 saat sonra, mümkün olan en az sayıda dikiş." : "<b>Dikiş:</b> mümkünse kaçının; derin ve geniş yarada kozmetik ve enfeksiyon riskini tartın, en az sayıda dikiş atın. İmmünglobulin yapılacaksa 2 saat sonra.") : "Mümkün olduğunca dikiş atmayın.");
    return a;
  };

  function rigBlok(v, r, d0) {
    if (r.rig === "yok") return "";
    const d = M.rigDoz(v.kg, rigKaynak, parseFloat(kons));
    const son = trh(M.ekle(d0, 7));
    const bas = { hemen: "Bugün, ilk aşıyla birlikte", kosullu: "Şimdilik yapılmaz", danis: "Danışarak karar" }[r.rig];
    let h = `<div class="sec"><label><input type="radio" name="rk" value="insan" id="rk-insan"${rigKaynak === "insan" ? " checked" : ""}><span>İnsan kaynaklı, 20 IU/kg</span></label><label><input type="radio" name="rk" value="at" id="rk-at"${rigKaynak === "at" ? " checked" : ""}><span>At kaynaklı, 40 IU/kg</span></label></div>`;
    h += d ? `<div class="dz"><div><b>${M.f0(d.iu)} IU</b>${M.f1(v.kg)} kg için toplam doz</div>${d.ml ? `<div><b>${M.f1(d.ml)} mL</b>${M.f0(parseFloat(kons))} IU/mL üründen</div>` : ""}</div>` : `<p class="hata">Doz için kiloyu girin.</p>`;
    h += `<label class="lb" for="kons">Ürün konsantrasyonu, IU/mL <small>(isteğe bağlı, flakon etiketinden)</small></label><input id="kons" type="number" min="1" max="1000" inputmode="decimal" value="${kons}" style="max-width:180px">`;
    h += r.rig === "kosullu" ? `<p class="kos">Hayvan gözlem süresinde hastalanır, ölür, kaçar ya da kaybolursa yapılır. <b>Son gün ${son}</b> (ilk aşı + 7 gün); sonrasında yapılmaz.</p>` : `<p>Hemen bulunamazsa ilk aşıdan sonra en geç 7 gün içinde: <b>son gün ${son}</b>.</p>`;
    h += `<ul>${li(["Anatomik olarak uygunsa tamamı yara içine ve çevresine; uygun değilse kalanı deltoid veya bacak anterolateraline IM. Gluteal bölgeye yapılmaz.", "Doz yaraya yetmiyorsa steril serum fizyolojikle sulandırın; dozu artırmayın.", "Aşıyla aynı enjektörde ve aynı anatomik bölgede olmaz. Küçük yarada kompartman sendromuna dikkat.", "Alerjik reaksiyon öyküsü gibi özel durumlar dışında deri testi gerekmez."])}</ul>`;
    return blok("Kuduz immünglobulini", bas, h);
  }
  const adrBlok = (v) => { const a = M.adrenalin(v.yas, v.kg); return blok("Uygulama güvenliği", "", `<p>Adrenalin (1 mg/mL) hazır olsun: ${a != null ? `bu hasta için <b>${a.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} mg IM</b>` : "erişkin en çok 0,5 mg, çocuk 0,01 mg/kg, en çok 0,3 mg IM"}, uyluk orta anterolateral; gerekirse 5-15 dakikada bir tekrar (s. 20).</p>`); };

  function yeniCiz() {
    const v = oku($("f-yeni"));
    const d0 = v.bugun || bugun(); v.bugun = d0;
    const evcil = v.hayvan === "kedi" || v.hayvan === "kopek", yara = v.temas && v.temas !== "k1";
    const riskli = v.hayvan && !["kemirgen", "kanatli", "sogukkanli", "yarasa_ev", "yarasa_magara", "insan"].includes(v.hayvan);
    const gor = (i, k) => { $(i).hidden = !k; };
    gor("fs-mekanizma", v.temas === "k2" || v.temas === "k3"); gor("fs-bolge", yara); gor("bl-Yara", yara && v.temas !== "k4");
    gor("bl-Hayvan", evcil && yara);
    gor("fs-hayvanAsili", v.durum === "saglikli");
    gor("fs-provoke", v.hayvan === "kedi" && v.temas === "k2" && v.mekanizma === "tirmalama" && v.durum === "gozlenemez");
    gor("fs-gecmis", !v.hayvan || riskli); gor("fs-ilk8", !!v.ezilme);

    const s = $("s-yeni"), alt = $("alt");
    let hata = "";
    if (v.temasTarihi && M.fark(v.temasTarihi, d0) < 0) hata = "Temas tarihi başvuru tarihinden sonra olamaz.";
    const r = hata ? null : M.kuduz(v), eks = M.eksikler(v);
    if (!r) {
      const basla = v.hayvan || v.temas;
      s.innerHTML = `<div class="bas"><h2>${hata ? "Tarihi düzeltin" : basla ? "Karar için eksik bilgi var" : "Hayvanı ve teması seçin"}</h2><p>${hata || (basla ? "Kalan: " + eks.join(", ").toLocaleLowerCase("tr-TR") + "." : "Öneri burada kendiliğinden oluşur.")}</p></div>
        <ul class="kat"><li class="r1"><b>Kategori I</b>Dokunma, besleme, sağlam derinin yalanması</li><li class="r2"><b>Kategori II</b>Deri altına geçmeyen sıyrık, kanamasız küçük tırmalama</li><li class="r3"><b>Kategori III</b>Deriyi zedeleyen ısırık ve tırmalama, mukoza veya açık yaraya salya; kafa, boyun ve parmak ucu lezyonları</li><li class="r4"><b>Kategori IV</b>Yabani hayvanla riskli temas</li></ul>`;
      alt.className = "alt" + (basla ? " ac" : ""); alt.firstElementChild.textContent = hata || "Eksik: " + (eks[0] || "") + (eks.length > 1 ? ` ve ${eks.length - 1} bilgi` : "");
      ozetMetin = hastaMetin = ""; return;
    }
    if (!r.rejimler.includes(secRejim)) secRejim = r.rejimler[0] || "d4";
    const rk = r.kategori ? "r" + r.kategori : "";
    alt.className = "alt ac " + rk; alt.firstElementChild.textContent = r.baslik;
    let h = `<div class="bas ${rk}"><div class="kt">${r.kategori ? "Kategori " + ROMA[r.kategori] : r.karar === "semptom" ? "Acil" : "Kategori dışı temas"}</div><h2>${r.baslik}</h2><p>${r.alt}</p></div>`;
    h += blok("Gerekçe", "", `<ul>${li(r.neden)}</ul>${uyarilar(r.uyari)}`);
    const oz = [`KUDUZ RİSKLİ TEMAS DEĞERLENDİRMESİ (${trh(d0)})`], hs = ["KUDUZ TEMASI HASTA BİLGİ NOTU"];
    const et = (alanAd, k) => { for (const [, a] of FORM) for (const x of a) if (x[0] === alanAd) return (x[3].find((y) => y[0] === k) || [])[1]; };
    oz.push(`Temas: ${[et("hayvan", v.hayvan), et("temas", v.temas), v.mekanizma && et("mekanizma", v.mekanizma), v.bolge.map((b) => et("bolge", b)).join("+")].filter(Boolean).join(" / ")}${v.temasTarihi ? ", " + trh(v.temasTarihi) : ""}`);
    if (evcil && yara && v.durum) oz.push(`Hayvan: ${et("durum", v.durum)}${v.durum === "saglikli" && v.hayvanAsili ? "; son 1 yılda aşı: " + et("hayvanAsili", v.hayvanAsili) : ""}`);
    if (yara && v.immun) oz.push(`Bağışıklık: ${et("immun", v.immun)}${riskli && v.gecmis ? "; önceki kuduz aşısı: " + et("gecmis", v.gecmis) : ""}`);
    oz.push(`Sonuç: ${r.kategori ? "Kategori " + ROMA[r.kategori] + ". " : ""}${r.baslik}.`);

    if (r.karar !== "semptom") {
      if (r.rejimler.length) {
        const t = M.takvim(secRejim, d0);
        const secim = r.rejimler.length > 1 ? `<div class="sec">${r.rejimler.map((x) => `<label><input type="radio" name="rj" id="rj-${x}" value="${x}"${x === secRejim ? " checked" : ""}><span>${M.REJIM[x].ad}</span></label>`).join("")}</div>` : "";
        h += blok("Kuduz aşısı", M.REJIM[secRejim].ad, `${secim}<ol class="tk">${t.map((x) => tkSatir(x, d0)).join("")}</ol><ul>${li(["Erişkinde deltoid, küçük çocukta uyluk anterolateral, IM. Gluteal bölgeye yapılmaz.", secRejim === "z211" ? "0. gündeki iki doz farklı ekstremitelere yapılır." : "Çocuk, erişkin ve gebede aynı doz ve şema.", "Temastan ne kadar geçmiş olursa olsun başlanır."])}</ul>${r.kosul ? `<p class="kos">${r.kosul}</p>` : ""}`);
        const satir = t.map((x) => `${x.gun}. gün${x.adet > 1 ? " (" + x.adet + " doz)" : ""}: ${trh(x.tarih)}${x.son !== x.tarih ? " - " + trh(x.son) : ""}`);
        oz.push(`Kuduz aşısı (${M.REJIM[secRejim].ad}): ${satir.join("; ")}`); hs.push("Aşı günleriniz:", ...satir.map((x) => "- " + x), "Bir dozu kaçırırsanız beklemeden başvurun; aşıya kaldığı yerden devam edilir.");
      }
      h += rigBlok(v, r, d0);
      if (r.rig !== "yok") { const d = M.rigDoz(v.kg, rigKaynak); oz.push(`Kuduz immünglobulini (${rigKaynak} kaynaklı): ${r.rig === "hemen" ? "endike" : r.rig === "kosullu" ? "hayvanda değişiklik olursa" : "danışarak karar"}${d ? ", " + M.f0(d.iu) + " IU" : ""}, son gün ${trh(M.ekle(d0, 7))}`); }
      if (r.gozlem) {
        const b = v.temasTarihi ? M.ekle(v.temasTarihi, 10) : null;
        h += blok("Hayvan gözlemi", b ? `${trh(b)} tarihine kadar` : "10 gün", `<p>${b ? "Temas tarihinden itibaren 10 gün." : "Bitiş tarihini görmek için temas tarihini girin."} Hastaya hayvandaki her değişiklikte aynı gün başvurmasını söyleyin.</p>${r.kosul && !r.rejimler.length ? `<p class="kos">${r.kosul}</p>` : ""}`);
        oz.push(`Hayvan gözlemi: 10 gün${b ? ", bitiş " + trh(b) : ""}. ${r.kosul || ""}`); hs.push(`Hayvanı ${b ? trh(b) + " tarihine kadar" : "temastan sonra 10 gün"} izleyin. Hastalanır, ölür, kaçar veya kaybolursa aynı gün sağlık kuruluşuna başvurun.`);
      }
      if (yara) {
        const y = YARA(v, r);
        h += blok("Yara bakımı", "Her hastada", `<ol>${li(y)}</ol>`); oz.push("Yara bakımı: su ve sabunla yıkama, antiseptik" + (v.kapatma ? "; dikiş gereksinimi değerlendirildi" : ""));
        const t = M.tetanoz(v);
        if (t.eksik) h += blok("Tetanoz", "Bilgi eksik", `<p class="hata">Tetanoz aşı durumunu seçin.</p>`);
        else {
          const u = [t.neden];
          if (t.tig) u.push("TIG: insan kaynaklı 250 IU IM; at kaynaklıysa 1.500-3.000 IU IM. Td ile farklı bölgeye.");
          if (t.tamamla) u.push("Eksik tetanoz serisini tamamlamak için sonraki dozları planlayın (ek not).");
          if (t.td && v.yas != null && v.yas < 7) u.push("7 yaş altında Td yerine yaşa uygun çocukluk çağı aşısını (DaBT içeren) kullanın (ek not).");
          h += blok("Tetanoz", t.ozet, `<ul>${li(u)}</ul>`); oz.push(`Tetanoz: ${t.ozet}`);
        }
        const a = M.antibiyotik(v);
        if (a.karar === "eksik") h += blok("Antibiyotik", "Bilgi eksik", `<p class="hata">${a.neden || "Isırık mı, tırmalama mı seçin."}</p>`);
        else {
          let ic = `<p>${a.neden}</p>`;
          if (a.ilac) {
            if (a.ilac.eksik) ic += `<p class="hata">${a.ilac.eksik}</p>`;
            ic += `<ul class="ilac">${a.ilac.liste.map((x) => `<li><b>${x.ad}</b>${x.doz}${x.not ? `<small>${x.not}</small>` : ""}</li>`).join("")}</ul>`;
            if (a.karar !== "tedavi") ic += `<p>Süre: <b>${a.ilac.sure}</b>. Tüm hastaları 3. günde yeniden değerlendirin (s. 17).</p>`;
            if (a.ilac.not.length) ic += `<p class="not">${a.ilac.not.join(" ")}</p>`;
          } else ic += `<p class="not">Yara bölümünde işaretlenmeyen özellikler yok sayılır.</p>`;
          h += blok("Antibiyotik", a.ozet, ic); oz.push(`Antibiyotik: ${a.ozet}. ${a.neden}`);
          if (a.karar !== "hayir") hs.push("Yarada kızarıklık, şişlik, akıntı veya ateş olursa beklemeden başvurun. Yaranız 3. günde yeniden görülmelidir.");
        }
      }
      if (r.rejimler.length) h += adrBlok(v);
    }
    h += blok("Kayıt", "", "<p>Profilaksi uygulansın ya da uygulanmasın tüm kuduz riskli temaslar kayıt altına alınır (s. 15).</p>") + dugmeler;
    s.innerHTML = h;
    oz.push("Kaynak: T.C. Sağlık Bakanlığı Kuduz Profilaksi Rehberi 2019."); if (hs.length === 1) hs.push("Bugünkü değerlendirmede kuduz aşısı önerilmedi. Yeni bir temas olursa yarayı hemen su ve sabunla yıkayın ve başvurun.");
    ozetMetin = oz.join("\n"); hastaMetin = hs.join("\n");
  }

  function dozCiz() {
    const v = oku($("f-doz")), r = M.REJIM[v.rejim], kap = $("dozlar");
    const n = r ? r.doz.length : 0;
    if (+kap.dataset.n !== n || kap.dataset.r !== v.rejim) {
      const eski = [...kap.querySelectorAll("[id^=dz]")].map((e) => e.value), bg = $("dbugun") ? $("dbugun").value : bugun();
      let g = 0;
      kap.innerHTML = r ? r.doz.map((ad, i) => { if (i) g += r.ara[i - 1]; return `<div><label class="lb" for="dz${i}">${M.etiket(v.rejim, i)} <small>(${g}. gün)</small></label><input type="date" id="dz${i}" value="${eski[i] || ""}"></div>`; }).join("") + `<div><label class="lb" for="dbugun">Bugünkü başvuru</label><input type="date" id="dbugun" value="${bg}"></div><p class="not" style="grid-column:1/-1">Yalnız gerçekten yapılmış dozların tarihini girin; yapılmayanı boş bırakın.</p>` : `<p class="not">Önce şemayı seçin.</p>`;
      kap.dataset.n = n; kap.dataset.r = v.rejim || "";
    }
    const ts = !["to", "to3"].includes(v.rejim); $("fs-rig").hidden = !ts; $("fs-dek").hidden = !ts;
    const ham = [...kap.querySelectorAll("[id^=dz]")].map((e) => e.value), dozlar = ham.filter(Boolean);
    const s = $("s-doz"), alt = $("alt");
    const eks = [!r && "uygulanan şema", r && !dozlar.length && "yapılan ilk dozun tarihi", r && ts && !v.rig && "immünglobulin durumu", !v.dimmun && "bağışıklık durumu"].filter(Boolean);
    const bosluk = ham.findIndex((x, i) => !x && ham.slice(i + 1).some(Boolean)) >= 0;
    const t = eks.length ? null : M.takip({ rejim: v.rejim, dozlar, bugun: $("dbugun").value, immun: v.dimmun, rig: ts ? v.rig : "gerekmez", hayvanSaglam: ts && v.hayvanSaglam, yabani: v.yabani, yeniTemas: ts && v.yeniTemas });
    const hata = bosluk ? "Arada boş doz bırakmayın. Yapılan dozları sırayla ilk kutulardan başlayarak girin." : t && (t.hata || (t.eksik && t.eksik.join(", ")));
    if (!t || hata) {
      s.innerHTML = `<div class="bas"><h2>${hata ? "Tarihleri kontrol edin" : "Yapılan dozları girin"}</h2><p>${hata || "Kalan: " + eks.join(", ") + "."}</p></div>` + blok("Temel kural", "", `<ul>${li(["Aşıya ara verip yeniden başvuran hastada şema baştan başlatılmaz, kalınan yerden devam edilir (s. 19).", "Kaçırılan doz başvurulan gün yapılır; sonraki dozlar arasındaki süre korunur.", "İmmünglobulin yapılmadıysa yalnız ilk aşıdan sonraki 7 gün içinde yapılır.", "10 günlük gözlemi sağlıklı tamamlayan kedi veya köpek temasında kalan dozlar gerekmez."])}</ul>`);
      alt.className = "alt"; ozetMetin = hastaMetin = ""; return;
    }
    const renk = { durdur: "r1", tamam: "r1", bekle: "r1", zamaninda: "r1", kisa: "r2", uzun: "r3" }[t.durum];
    alt.className = "alt ac " + renk; alt.firstElementChild.textContent = t.baslik;
    let h = `<div class="bas ${renk}"><div class="kt">${t.gecikme ? t.gecikme + " gün gecikme" : `${t.yapilan} / ${t.toplam} uygulama yapılmış`}</div><h2>${t.baslik}</h2><p>${t.siradaki ? `Planlanan: ${trh(t.hedef)}${t.son !== t.hedef ? " - " + trh(t.son) : ""}` : M.REJIM[v.rejim].ad}</p></div>`;
    const oz = [`KUDUZ AŞISI DOZ TAKİBİ (${trh($("dbugun").value)})`, `Şema: ${r.ad}`, `Yapılan: ${dozlar.map(trh).join(", ")}`, `Sonuç: ${t.baslik}${t.gecikme ? ` (${t.gecikme} gün gecikme)` : ""}`], hs = ["KUDUZ AŞISI TAKVİMİNİZ"];
    if (t.plan.length || t.durum === "tamam") h += blok("Güncel takvim", "", `<ol class="tk">${dozlar.map((d, i) => `<li class="ok">${M.etiket(v.rejim, i)}<b>${trh(d)}</b>yapıldı</li>`).join("")}${t.plan.map((x) => `<li class="${x.bugun ? "bg" : ""}">${x.ad}${x.bugun ? ", bugün" : ""}<b>${trh(x.tarih)}</b>${x.son !== x.tarih ? "en geç " + trh(x.son) : gunAd(x.tarih)}</li>`).join("")}</ol>`);
    for (const x of t.plan) { const m = `${x.ad}: ${trh(x.tarih)}${x.son !== x.tarih ? " - " + trh(x.son) : ""}`; oz.push(m); hs.push("- " + m); }
    if (t.rig) { h += blok("Kuduz immünglobulini", t.rig.yap ? "Bugün yapın" : "Yapmayın", `<p>${metinTarih(t.rig.metin)}</p>${t.rig.yap ? "<p>İnsan kaynaklı 20 IU/kg, at kaynaklı 40 IU/kg. Yarım kaldıysa yalnız kalan doz yara çevresine yapılır (SSS 29).</p>" : ""}`); oz.push("İmmünglobulin: " + metinTarih(t.rig.metin)); }
    h += blok("Gerekçe", "", `${t.neden.length ? `<ul>${li(t.neden)}</ul>` : ""}${uyarilar(t.uyari)}${!t.neden.length && !t.uyari.length ? "<p>Şema planlandığı gibi sürüyor.</p>" : ""}`);
    t.uyari.forEach((x) => oz.push("Not: " + metinTarih(x)));
    if (t.plan.length && ts) h += blok("Bugün ayrıca", "", `<ul>${li(["Hayvanın akıbetini sorun: hastalandı, öldü ya da kayboldu mu?", "Tetanoz serisini ve yarada enfeksiyon bulgusunu kontrol edin.", "Dozun neden kaçtığını sorun, yeni tarihleri yazılı verin."])}</ul>`);
    s.innerHTML = h + dugmeler;
    if (!t.plan.length) hs.push(t.durum === "tamam" ? "Aşı şemanız tamamlandı." : "Hayvan sağlıklı olduğu için kalan dozlar gerekmiyor.");
    hs.push("Yeni bir hayvan temasında yarayı hemen su ve sabunla yıkayın ve başvurun.");
    oz.push("Kaynak: T.C. Sağlık Bakanlığı Kuduz Profilaksi Rehberi 2019."); ozetMetin = oz.join("\n"); hastaMetin = hs.join("\n");
  }

  // ---- Rehber özeti ----
  const rz = (k) => `<span class="rz r${k}">Kategori ${ROMA[k]}</span>`;
  const T3 = [
    [rz(1), "Her durumda", "Yok", "Yok", "İşlem gerekmez"],
    [rz(2), "Sağlıklı, gözlenebiliyor (aşılı veya aşısız)", "Yok", "Yok", "10 gün gözlem; hayvan hastalanır, ölür, kaybolursa aşı"],
    [rz(2), "Gözlenemiyor", "4 doz veya 2-1-1", "Yok", "Provokasyonla kanamasız küçük kedi tırmalamasında aşı gerekmez"],
    [rz(3), "Son 1 yılda aşılı, gözlenebiliyor", "Yok", "Yok", "10 gün gözlem; değişiklikte 4 doz aşı + immünglobulin"],
    [rz(3), "Aşısız/bilinmiyor, gözlenebiliyor", "4 doz, hemen", "Hayvanda değişiklik olursa", "10. günde sağlıklıysa aşı durdurulur"],
    [rz(3), "Gözlenemiyor", "4 doz, hemen", "Hemen", ""],
    [rz(4), "Yabani hayvan", "4 doz, hemen", "Hemen", "Gözlem yapılmaz"],
    ["<b>Baskılanmış bağışıklık</b>, Kategori II-IV", "Tablo 4 ayrım yapmaz", "4 doz, hemen", "Hemen", "Ek doz vaka bazlı"],
    ["<b>Önceden tam doz aşılı</b>, bağışıklığı normal", "Aşı gereken durumda", "0 ve 3. gün", "Yok", "Son 6 ayda tam doz aldıysa gerekmez (yüz hariç)"],
  ], SU = ["Kategori", "Hayvanın durumu", "Aşı", "İmmünglobulin", "Not"];
  const OZEL = [
    ["Aşı ve immünglobulin aynı enjektörle yapılmış", "İkisi de hiç yapılmamış kabul edilir; ayrı enjektörlerle, ayrı bölgelere yeniden uygulanır (SSS 24)."],
    ["2-1-1 başlanan hastaya ertesi gün bir doz daha yapılmış", "Sonraki dozlar için son aşının yapıldığı gün ilk doz günü kabul edilir ve aralıklar buna göre belirlenir (SSS 26)."],
    ["İmmünglobulinin yarısı yapılmış", "İlk uygulamanın üzerinden bir hafta geçmediyse kalan doz yara çevresine uygulanır (SSS 29)."],
    ["Köpek 11. günde ölü bulundu", "Ölüm riskli kabul edilir. İlk aşıdan sonra 7 gün geçmediyse immünglobulin yapılır; geçtiyse aşıya devam edilir (SSS 33)."],
    ["Aşı sürerken yeni riskli temas", "Şema aynı sürer. Yeni temas immünglobulin gerektiriyorsa ilk aşıdan sonraki 7 gün içinde yapılır (s. 19, SSS 25, 43)."],
    ["Canlı hayvan aşısı veya oral aşı yemi ile temas", "Açık yara veya mukozanın canlı aşıyla teması ve canlı aşı iğnesinin batması temas sonrası profilaksi gerektirir. İnaktif aşıda yara bakımı ve tetanoz gözden geçirilir (s. 13, SSS 18)."],
    ["Kuduz hayvanın eti veya sütü", "Pişmiş et, kaynatılmış veya pastörize süt profilaksi gerektirmez. Çiğ tüketimde de bugüne kadar bulaş gösterilmemiştir; tüketilmemelidir (s. 14, SSS 15-16)."],
    ["Kuduz çıkan hayvanı kesen kişi", "Eldiven, gözlük gibi koruyucu kullanılmadıysa profilaksi gerekir (SSS 19)."],
    ["Kuduz hastasından örnek alırken yaralanma", "BOS, tükürük veya biyopside Kategori III profilaksi. Kanla bulaş riski yoktur (SSS 20)."],
    ["Aşıya bağlı şiddetli alerji", "Anafilaksi dışında önlem alınarak devam edilir. Anafilakside hastane şartlarında, tercihen başka bir hücre kültürü aşısıyla, ara vermeden sürdürülür (s. 24)."],
    ["Temas öncesi aşılama", "0 ve 7. gün birer doz; bağışıklığı baskılanmışta 21 veya 28. günde üçüncü doz (s. 12)."],
    ["Gebelik, emzirme, araya giren hastalık", "Aynı şema uygulanır; emzirme ve enfeksiyon engel değildir, kullanılan ilaçlara devam edilir (s. 19, SSS 3)."],
  ];
  $("v-rehber").innerHTML = `
    <section><h2>Kategoriye göre kuduz profilaksisi</h2><table class="stack"><thead><tr>${SU.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${T3.map((r) => `<tr>${r.map((x, i) => x || !i ? `<td data-l="${SU[i]}">${x}</td>` : "<td></td>").join("")}</tr>`).join("")}</tbody></table><p class="not" style="margin-top:10px">Tablo 3, Tablo 4 ve Şekil 2'nin özeti (s. 21-25). Gözlem yalnız kedi ve köpek için geçerlidir.</p></section>
    <section><h2>Sık karışan durumlar</h2>${OZEL.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join("")}</section>
    <section><h2>Uygulamanın rehberi yorumladığı yerler</h2><ul>${li([
      "<b>Çiftlik hayvanları:</b> Tablo 3 aşılı \"evcil hayvan\" için gözlem önerir, metin kedi ve köpek dışında gözlem önermez. Uygulama gözlenemeyen hayvan yolunu izler.",
      "<b>Kategori III'te aşılı hayvanın kaybolması:</b> Tablo 3 dipnotu yalnız kuduz belirtisi veya açıklanamayan ölümü, Şekil 2 kaçma ve kaybolmayı da sayar. Şekil 2 esas alındı.",
      "<b>Önceden aşılı kişide yabani hayvan teması:</b> SSS 21-23 kısa şemayı bu durumda dışlar ama yerine ne yapılacağını yazmaz. Uygulama aşıyı başlatıp immünglobulin için danışmayı önerir.",
      "<b>Genital lezyon, maymun ve görülmeyen hayvan:</b> kategori rehberde açık değildir; güvenli taraf seçildi ve sonuçta belirtildi.",
      "<b>Uzun gecikme eşiği:</b> 7 günü aşan gecikmede danışma uyarısı bu uygulamanın seçimidir; rehber gün sınırı vermez.",
      "<b>İki ilaç dozu:</b> TMP-SMX forte 2x2 ve sefuroksim 10 mg/kg/gün rehberde böyle yazar, olağan dozlardan farklıdır. Sonuçta doğrulama notu çıkar."])}</ul></section>
    <section><h2>Kaynaklar</h2><ul>${li([
      `<a href="https://veteriner.erciyes.edu.tr/Dosya/MainContent/kuduzprofilaksirehberi.pdf">Kuduz Profilaksi Rehberi, 2019</a>: T.C. Sağlık Bakanlığı Halk Sağlığı Genel Müdürlüğü, Yayın No 1134, ISBN 978-975-590-728-4. Sayfa ve SSS numaraları bu baskıya aittir. 5 dozluk şemayı anlatan 2014 Kuduz Saha Rehberi yerine kullanıldı.`,
      `<a href="https://www.cdc.gov/mmwr/preview/mmwrhtml/rr5703a1.htm">ACIP, Human Rabies Prevention, 2008</a>: şemadan sapmada dozlar arası sürenin korunması ve antikor bakılması.`,
      `<a href="https://www.who.int/publications/i/item/who-wer9316">DSÖ kuduz aşıları tutum belgesi, Nisan 2018</a>: geciken dozda şema baştan başlatılmaz, sürdürülür.`])}</ul></section>`;

  // ---- Olaylar ----
  const ORNEK = [
    ["Sokak köpeği ısırığı", { hayvan: "kopek", temas: "k3", mekanizma: "isirik", bolge: ["diger"], durum: "gozlenemez", yas: 34, kg: 70, immun: "normal", gecmis: "yok", tetanoz: "az", alerji: "yok", delinme: true }],
    ["Ev kedisi, çocuk, el", { hayvan: "kedi", temas: "k3", mekanizma: "isirik", bolge: ["el"], durum: "saglikli", hayvanAsili: "hayir", yas: 6, kg: 20, immun: "normal", gecmis: "yok", tetanoz: "0-5", alerji: "var" }],
  ];
  $("ornek").innerHTML = ORNEK.map(([a], i) => `<button type="button" data-o="${i}">${a}</button>`).join("");
  let acik = "yeni";
  const cizAcik = () => acik === "doz" ? dozCiz() : acik === "yeni" ? yeniCiz() : ($("alt").className = "alt");
  const gunle = () => { for (const i of ["temasTarihi", "bugun"]) $(i).value = bugun(); };
  function yol() {
    acik = { "#doz": "doz", "#rehber": "rehber" }[location.hash] || "yeni";
    for (const x of ["yeni", "doz", "rehber"]) { $("v-" + x).hidden = x !== acik; const l = document.querySelector(`nav a[href="#${x}"]`); x === acik ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"); }
    cizAcik();
  }
  addEventListener("hashchange", () => { yol(); scrollTo(0, 0); });
  for (const f of ["f-yeni", "f-doz"]) { $(f).addEventListener("input", cizAcik); $(f).addEventListener("submit", (e) => e.preventDefault()); }
  $("sifirla").onclick = () => { $("f-yeni").reset(); gunle(); secRejim = "d4"; rigKaynak = "insan"; kons = ""; yeniCiz(); scrollTo(0, 0); };
  $("sifirla2").onclick = () => { $("f-doz").reset(); $("dozlar").innerHTML = ""; $("dozlar").dataset.n = ""; dozCiz(); scrollTo(0, 0); };
  $("ornek").onclick = (e) => { const b = e.target.closest("[data-o]"); if (b) { doldur($("f-yeni"), ORNEK[b.dataset.o][1]); gunle(); secRejim = "d4"; rigKaynak = "insan"; kons = ""; yeniCiz(); } };
  $("alt").lastElementChild.onclick = () => $("s-" + acik).scrollIntoView({ block: "start" });
  $("s-yeni").addEventListener("change", (e) => {
    const { name, id, value } = e.target;
    if (name === "rj") secRejim = value; else if (name === "rk") { rigKaynak = value; kons = ""; } else if (id === "kons") kons = parseFloat(value) > 0 ? String(parseFloat(value)) : ""; else return;
    const s = $("s-yeni"), y = s.scrollTop; yeniCiz(); s.scrollTop = y; const el = $(id); if (el) el.focus({ preventScroll: true });
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-kopya]"); if (!b) return;
    const p = b.closest("section").querySelector("[role=status]"), m = b.dataset.kopya === "ozet" ? ozetMetin : hastaMetin;
    try { await navigator.clipboard.writeText(m); p.textContent = "Kopyalandı."; }
    catch { p.textContent = "Tarayıcı kopyalamaya izin vermedi; metni seçip kopyalayın:"; const t = document.createElement("pre"); t.style.whiteSpace = "pre-wrap"; t.textContent = m; p.append(t); }
  });

  // Sayfa güncellenirse yarım kalan girişler korunur (yalnız claude.ai'de; kalıcı kayıt yoktur)
  const basla = (d) => {
    gunle(); dozCiz();
    if (d && d.y) { doldur($("f-yeni"), d.y); secRejim = d.sr; rigKaynak = d.rk; kons = d.ko; if (d.d.rejim) { doldur($("f-doz"), d.d); dozCiz(); d.z.forEach((x, i) => { if ($("dz" + i)) $("dz" + i).value = x; }); $("dbugun").value = d.db; } }
    yol();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ y: oku($("f-yeni")), d: oku($("f-doz")), z: [...document.querySelectorAll("[id^=dz]")].map((e) => e.value), db: $("dbugun") ? $("dbugun").value : bugun(), sr: secRejim, rk: rigKaynak, ko: kons }));
  if (hot && hot.ready) hot.ready(basla); else basla(hot && hot.data);
}
