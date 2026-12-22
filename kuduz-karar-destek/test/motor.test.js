// Çalıştırma: node --test kuduz-karar-destek/test/motor.test.js
const { test } = require("node:test");
const a = require("node:assert/strict");
const M = require("../motor.js");

const T = { bugun: "2026-03-10", temasTarihi: "2026-03-10", hayvan: "kopek", temas: "k3", mekanizma: "isirik", bolge: ["diger"], hayvanAsili: "hayir", durum: "gozlenemez", immun: "normal", gecmis: "yok" };
const K = (o) => { const r = M.kuduz({ ...T, ...o }); a.ok(r, "eksik: " + M.eksikler({ ...T, ...o })); return [r.kategori, r.karar, r.rig, r.rejimler.join()]; };

const TABLO = [ // [ad, girdi, [kategori, karar, rig, rejimler]]
  ["Kat I", { temas: "k1" }, [1, "yok", "yok", ""]],
  ["Kat I baskılı", { temas: "k1", immun: "baskili" }, [1, "yok", "yok", ""]],
  ["II-A aşılı, gözlenir", { temas: "k2", hayvanAsili: "evet", durum: "saglikli" }, [2, "gozlem", "yok", ""]],
  ["II-B aşısız, gözlenir", { temas: "k2", durum: "saglikli" }, [2, "gozlem", "yok", ""]],
  ["II-B gözlenemez", { temas: "k2" }, [2, "asi", "yok", "d4,z211"]],
  ["II hayvan öldü", { temas: "k2", durum: "belirti", hayvanAsili: "evet" }, [2, "asi", "yok", "d4,z211"]],
  ["II provoke kedi tırmalaması", { temas: "k2", hayvan: "kedi", mekanizma: "tirmalama", provoke: "evet" }, [2, "yok", "yok", ""]],
  ["II provoke olmayan kedi", { temas: "k2", hayvan: "kedi", mekanizma: "tirmalama", provoke: "hayir" }, [2, "asi", "yok", "d4,z211"]],
  ["II provoke kedi ISIRIĞI istisna değil", { temas: "k2", hayvan: "kedi", provoke: "evet" }, [2, "asi", "yok", "d4,z211"]],
  ["II provoke ama kedi hasta", { temas: "k2", hayvan: "kedi", mekanizma: "tirmalama", provoke: "evet", durum: "belirti" }, [2, "asi", "yok", "d4,z211"]],
  ["II lezyon yüzde → III", { temas: "k2", bolge: ["yuz"] }, [3, "asirig", "hemen", "d4"]],
  ["II provoke kedi yüzde → istisna yok", { temas: "k2", hayvan: "kedi", mekanizma: "tirmalama", provoke: "evet", bolge: ["yuz"] }, [3, "asirig", "hemen", "d4"]],
  ["III-A", { hayvanAsili: "evet", durum: "saglikli" }, [3, "gozlem", "yok", ""]],
  ["III-B gözlenir", { durum: "saglikli" }, [3, "asi", "kosullu", "d4"]],
  ["III gözlenemez", {}, [3, "asirig", "hemen", "d4"]],
  ["III aşılı ama kayıp", { hayvanAsili: "evet" }, [3, "asirig", "hemen", "d4"]],
  ["III mukoza", { temas: "k4", mekanizma: undefined }, [3, "asirig", "hemen", "d4"]],
  ["IV yabani küçük sıyrık", { hayvan: "yabani", temas: "k2", durum: undefined }, [4, "asirig", "hemen", "d4"]],
  ["Çiftlik II", { hayvan: "ciftlik", temas: "k2", durum: undefined }, [2, "asi", "yok", "d4,z211"]],
  ["Çiftlik III", { hayvan: "ciftlik", durum: undefined }, [3, "asirig", "hemen", "d4"]],
  ["Baskılı II, sağlıklı aşılı hayvan", { temas: "k2", immun: "baskili", hayvanAsili: "evet", durum: "saglikli" }, [2, "asirig", "hemen", "d4"]],
  ["Baskılı, önceden aşılı", { immun: "baskili", gecmis: "ts" }, [3, "asirig", "hemen", "d4"]],
  ["Önceden aşılı III", { gecmis: "ts" }, [3, "rapel", "yok", "r2"]],
  ["Temas öncesi aşılı II", { temas: "k2", gecmis: "to" }, [2, "rapel", "yok", "r2"]],
  ["Önceden aşılı, hayvan izlenir + aşılı", { gecmis: "ts", durum: "saglikli", hayvanAsili: "evet" }, [3, "gozlem", "yok", ""]],
  ["Son 6 ay tam doz", { gecmis: "ts6" }, [3, "yok", "yok", ""]],
  ["Son 6 ay, yüz", { gecmis: "ts6", bolge: ["yuz"] }, [3, "rapel", "yok", "r2"]],
  ["Son 6 ay, baskılı", { gecmis: "ts6", immun: "baskili" }, [3, "asirig", "hemen", "d4"]],
  ["Önceden aşılı + yabani", { gecmis: "ts", hayvan: "yabani" }, [4, "vaka", "danis", "d4"]],
  ["Belgesiz/tek doz = aşısız", { gecmis: "eksik" }, [3, "asirig", "hemen", "d4"]],
  ["11 gün önce, köpek sağlam", { temasTarihi: "2026-02-27", durum: "saglikli" }, [3, "yok", "yok", ""]],
  ["10 gün önce: süre henüz aşılmadı", { temasTarihi: "2026-02-28", durum: "saglikli" }, [3, "asi", "kosullu", "d4"]],
  ["Aylar önce, hayvan bilinmiyor", { temasTarihi: "2025-10-01" }, [3, "asirig", "hemen", "d4"]],
  ["Fare", { hayvan: "kemirgen" }, [null, "yok", "yok", ""]],
  ["İnsan", { hayvan: "insan" }, [null, "yok", "yok", ""]],
  ["Ev yarasası", { hayvan: "yarasa_ev" }, [null, "yok", "yok", ""]],
  ["Mağara yarasası", { hayvan: "yarasa_magara" }, [null, "vaka", "yok", ""]],
  ["Kuduz hastası teması", { hayvan: "kuduzhasta", temas: "k4", durum: undefined }, [3, "asirig", "hemen", "d4"]],
  ["Semptomlu", { semptom: true }, [null, "semptom", "yok", ""]],
];
for (const [ad, g, b] of TABLO) test("kuduz: " + ad, () => a.deepEqual(K(g), b));

test("kritik bilgi eksikken karar verilmez", () => {
  for (const alan of ["hayvan", "temas", "mekanizma", "durum", "immun", "gecmis"]) a.equal(M.kuduz({ ...T, [alan]: undefined }), null, alan);
  a.equal(M.kuduz({ ...T, bolge: [] }), null);
  a.equal(M.kuduz({ ...T, durum: "saglikli", hayvanAsili: undefined }), null);
});

test("takvim", () => {
  a.deepEqual(M.takvim("d4", "2026-02-26").map((x) => [x.gun, x.tarih, x.son]), [[0, "2026-02-26", "2026-02-26"], [3, "2026-03-01", "2026-03-01"], [7, "2026-03-05", "2026-03-05"], [14, "2026-03-12", "2026-03-26"]]);
  a.deepEqual(M.takvim("z211", "2026-01-01").map((x) => [x.gun, x.adet]), [[0, 2], [7, 1], [21, 1]]);
  a.deepEqual(M.takvim("r2", "2026-01-01").map((x) => x.gun), [0, 3]);
  a.deepEqual(M.takvim("to3", "2026-01-01").map((x) => x.gun), [0, 7, 21]);
});

test("tetanoz Tablo 2", () => {
  const t = (o) => { const r = M.tetanoz({ hayvan: "kopek", bolge: ["diger"], ...o }); return [r.td, r.tig]; };
  a.deepEqual(t({ temas: "k2", tetanoz: "az" }), [true, false]);
  a.deepEqual(t({ temas: "k2", kirli: true, tetanoz: "az" }), [true, true]);
  a.deepEqual(t({ temas: "k3", tetanoz: "az" }), [true, true]);
  a.deepEqual(t({ temas: "k2", tetanoz: "5-10" }), [false, false]);
  a.deepEqual(t({ temas: "k2", kirli: true, tetanoz: "5-10" }), [true, false]);
  a.deepEqual(t({ temas: "k2", tetanoz: "10+" }), [true, false]);
  a.deepEqual(t({ temas: "k3", tetanoz: "0-5" }), [false, false]);
  a.deepEqual(t({ temas: "k3", tetanoz: "5-10" }), [true, false]);
  a.deepEqual(t({ temas: "k2", hayvan: "yabani", tetanoz: "az" }), [true, true]);
  a.deepEqual(t({ temas: "k1", tetanoz: "az" }), [false, false]);
});

test("antibiyotik endikasyonu", () => {
  const b = (o) => M.antibiyotik({ hayvan: "kopek", temas: "k3", mekanizma: "isirik", bolge: ["diger"], ...o }).karar;
  a.equal(b({}), "hayir");
  a.equal(b({ hayvan: "insan" }), "evet");
  for (const x of ["yuz", "el", "parmak", "genital"]) a.equal(b({ bolge: [x] }), "evet", x);
  for (const x of ["eklem", "protez", "diyabet", "delinme", "kapatma"]) a.equal(b({ [x]: true }), "evet", x);
  a.equal(b({ immun: "baskili" }), "evet");
  a.equal(b({ ezilme: true, ilk8: "evet" }), "evet");
  a.equal(b({ ezilme: true, ilk8: "hayir" }), "hayir");
  a.equal(b({ ezilme: true }), "eksik");
  a.equal(b({ enfekte: true }), "tedavi");
  a.equal(b({ mekanizma: "tirmalama", bolge: ["yuz"] }), "degerlendir");
});

test("antibiyotik seçimi güvenliği", () => {
  const i = (o) => M.antibiyotik({ hayvan: "insan", temas: "k3", mekanizma: "isirik", bolge: ["diger"], ...o }).ilac;
  const ad = (o) => i(o).liste.map((x) => x.ad).join("|");
  a.match(ad({ yas: 30, alerji: "yok" }), /^Amoksisilin-klavulanat$/);
  a.doesNotMatch(ad({ yas: 30, alerji: "var" }), /Amoks|Sefur/);
  a.doesNotMatch(ad({ yas: 30, alerji: "var", gebe: true }), /Doksi|TMP|Amoks/);
  a.doesNotMatch(ad({ yas: 8, kg: 25, alerji: "var" }), /Doksi|Amoks|Sefur/);
  a.match(ad({ yas: 9, kg: 28, alerji: "var" }), /Doksi/);
  a.ok(i({ yas: 30 }).eksik);
  a.ok(i({ alerji: "yok" }).eksik);
  a.match(i({ yas: 5, kg: 20, alerji: "yok" }).liste[0].doz, /900-1\.750 mg\/gün/);
  a.match(i({ yas: 5, alerji: "yok", kirli: true }).sure, /^5 gün/);
});

test("immünglobulin ve adrenalin dozu", () => {
  a.deepEqual(M.rigDoz(70, "insan", 150), { iu: 1400, ml: 1400 / 150 });
  a.equal(M.rigDoz(70, "at").iu, 2800);
  a.equal(M.rigDoz(0, "at"), null);
  a.equal(M.adrenalin(40), 0.5);
  a.equal(M.adrenalin(5, 20), 0.2);
  a.equal(M.adrenalin(12, 50), 0.3);
  a.equal(M.adrenalin(5), null);
});

const D = (o) => M.takip({ immun: "normal", rig: "gerekmez", ...o });
const P = (s) => s.plan.map((x) => x.tarih);
test("aksayan doz: ACIP örneği (7. gün dozu 10. günde)", () => {
  const s = D({ rejim: "d4", dozlar: ["2026-01-01", "2026-01-04"], bugun: "2026-01-11" });
  a.equal(s.durum, "kisa"); a.equal(s.gecikme, 3);
  a.deepEqual(P(s), ["2026-01-11", "2026-01-18"]);
  a.equal(s.plan[1].son, "2026-01-29");
});
test("aksayan doz: 8 ay sonra kaldığı yerden (SSS 28)", () => {
  const s = D({ rejim: "d4", dozlar: ["2025-07-01", "2025-07-04"], bugun: "2026-03-04" });
  a.equal(s.durum, "uzun"); a.equal(s.siradaki, 3);
  a.deepEqual(P(s), ["2026-03-04", "2026-03-11"]);
  a.equal(s.plan[1].son, "2026-03-11");
});
test("aksayan doz: 4. doz 14-28 penceresi gecikme değildir", () => {
  const z = ["2026-01-01", "2026-01-04", "2026-01-08"];
  a.equal(D({ rejim: "d4", dozlar: z, bugun: "2026-01-14" }).durum, "bekle");
  a.equal(D({ rejim: "d4", dozlar: z, bugun: "2026-01-15" }).durum, "zamaninda");
  a.equal(D({ rejim: "d4", dozlar: z, bugun: "2026-01-29" }).durum, "zamaninda");
  a.equal(D({ rejim: "d4", dozlar: z, bugun: "2026-01-30" }).gecikme, 1);
});
test("aksayan doz: 2-1-1 ve 2 dozluk şema", () => {
  a.deepEqual(P(D({ rejim: "z211", dozlar: ["2026-01-01"], bugun: "2026-01-12" })), ["2026-01-12", "2026-01-26"]);
  a.deepEqual(P(D({ rejim: "r2", dozlar: ["2026-01-01"], bugun: "2026-01-06" })), ["2026-01-06"]);
});
test("aksayan doz: immünglobulin 7 gün sınırı", () => {
  const g = (bugun) => D({ rejim: "d4", dozlar: ["2026-01-01"], bugun, rig: "eksik" }).rig.yap;
  a.equal(g("2026-01-08"), true); a.equal(g("2026-01-09"), false);
});
test("aksayan doz: durdurma, tamamlanma, hatalar", () => {
  const z = { rejim: "d4", dozlar: ["2026-01-01"], bugun: "2026-01-12" };
  a.equal(D({ ...z, hayvanSaglam: true }).durum, "durdur");
  a.notEqual(D({ ...z, hayvanSaglam: true, yabani: true }).durum, "durdur");
  a.notEqual(D({ ...z, hayvanSaglam: true, yeniTemas: true }).durum, "durdur");
  a.equal(D({ rejim: "r2", dozlar: ["2026-01-01", "2026-01-04"], bugun: "2026-01-12" }).durum, "tamam");
  a.ok(D({ ...z, dozlar: ["2026-02-01"] }).hata);
  a.ok(D({ ...z, dozlar: ["2026-01-05", "2026-01-01"] }).hata);
  a.ok(D({ rejim: "d4", dozlar: ["2026-01-01", "2026-01-02"], bugun: "2026-01-03" }).uyari[0].includes("erken"));
});
test("2-1-1 doz numaraları", () => {
  a.deepEqual(M.takvim("z211", "2026-01-01").map((x) => x.ad), ["1. ve 2. doz", "3. doz", "4. doz"]);
  a.match(D({ rejim: "z211", dozlar: ["2026-01-01"], bugun: "2026-01-12" }).baslik, /^3\. dozu bugün/);
});
