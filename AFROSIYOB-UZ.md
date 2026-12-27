# Afrosiyob · Zamonlar osha sayohat

## Ochish

Afrosiyob.html faylini kompyuterda Chrome yoki boshqa WebGL 2 brauzerida oching. Suratlar va mavjud audio fayllar ichiga joylangan. Telefon uchun HTTPS orqali joylangan sayt qulayroq. Birinchi tanlangan til brauzerga bog‘liq. Tilni globus orqali o‘zgartiring.

Sayt ZIP paketining ichidagi fayllarni birga statik hostingga yuklash mumkin. Mahalliy serverda sinash uchun yig‘ma joylashgan katalogda quyidagini bajaring.

    python3 -m http.server 8080 --bind 127.0.0.1

Brauzerda http://127.0.0.1:8080/ ni oching. GitHub Pages uchun avvalgi GitHub Actions jarayoni saqlangan. Kod main tarmog‘iga yuborilganda workflow Wikimedia Commons suratlarini qayta olib, saytni yig‘adi. Shu sababli internetdagi suratlar soni o‘zgarishi mumkin.

## Manba kodi

Node.js 22.12 yoki undan yangi mos versiya kerak. ZIP ichida mahalliy nusxa uchun public/photos katalogi bor. Gitda ushbu katalog e’tiborga olinmaydi. Agar faqat Git nusxasi bo‘lsa, avval npm ci, so‘ng npm run photos bilan suratlarni oling.

    npm ci
    npm run dev
    npm run build
    npm run build:portable

Oddiy yig‘ma dist katalogida, mustaqil fayl dist-single/Afrosiyob.html manzilida. Git patch 2727e58 versiyasiga tayyorlangan. Repozitoriyda avval git apply --check Afrosiyob.patch bilan tekshirish va so‘ng git apply Afrosiyob.patch bilan qo‘llash mumkin.

## Gidni ulash

Hozir mahalliy qidiruv ishlaydi. Yig‘ish muhitida VITE_GUIDE_URL ni HTTPS endpoint manziliga belgilang va saytni qayta yig‘ing. Lokal yig‘mada bu o‘zgaruvchini .env.local faylida belgilash mumkin. Endpoint manzili hammaga ko‘rinadi. Provayder API kalitini faqat serverda saqlang.

Brauzer POST orqali application/json jo‘natadi. Namuna qisqartirilgan.

    {
      "question": "Xitoy elchilari nima keltirgan?",
      "language": "uz",
      "exhibits": [
        {"id":"w-chinese","title":"…","visible":"…","context":"…","sources":["…"]}
      ]
    }

Javob HTTP 200 va application/json bo‘lishi kerak.

    {"id":"w-chinese","answer":"Elchilar buklangan ipak to‘plarini olib kelgan."}

Til qiymatlari uz, ru, en, zh va zhuz. Oxirgi qiymat xitoycha va o‘zbekcha javob uchun. Beshta mos eksponat uzatiladi. Server javobi shu ro‘yxatdan bitta id ni tanlashi kerak. Frontend 15 soniyadan so‘ng mahalliy qidiruvga qaytadi. Serverga faqat savol va muzey matnlari yuboriladi. Sertifikatdagi ism yuborilmaydi.

Server tomonda so‘rov hajmi va tezligini cheklang, yuborilgan id va matnlarni o‘z katalogingizdan tekshiring. Dalil bo‘lmasa buni javobda ochiq ayting. Boshqa domenda joylashgan server uchun sayt manbasiga CORS orqali POST va Content-Type ruxsatini bering. Haqiqiy AI serveri va provayder ushbu paketga kirmaydi.

## Chegaralar

- Devorlarda Wikimedia Commons suratlari ishlatiladi. Sharqiy devor va solishtirish oynasida NAHF raqamli restavratsiyalari bor. Davr jihozlari, qazishma va yo‘nalishlar badiiy taxmin. Har bir detalning mavjud ilmiy izohi va manbalari saqlangan.
- Gid yozuvlari loyihadagi mavjud audio. Lug‘at ovozi qurilmadagi xitoycha nutq sinteziga bog‘liq.
- Veb-saytda dastlabki muvaffaqiyatli yuklanishdan keyin asosiy kod, kichik rasmlar, panorama va asosiy devor suratlari oflayn ishlaydi. To‘liq galereya va audio uchun mustaqil HTML fayldan foydalaning.
- VR to‘rt devorli ko‘rgazma, AR g‘arbiy devorning fazoda joylashtirilgan tasviridir. HTTPS va mos WebXR qurilmasi kerak. Haqiqiy garniturada tekshirilmagan.
- Natijalar shu brauzerda saqlanadi. Sertifikat o‘yin esdaligi hisoblanadi.
