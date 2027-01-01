# Ağsaz

Çiy düşmüş bir örümcek ağı, ama her ipi akortlu bir tel. Dokun, tara, çek, yayla sürt ya da üstünden rüzgâr geçir.

**Çal:** https://erenciracioglu-dotcom.github.io/agsaz/

![Ağsaz](ekran.webp)

- **Çal:** Tele dokun ya da tellerin üstünden geç. Bir düğümü çekince bütün ağ bükülür, sesi de onunla kayar. Harf tuşları diziyi çalar.
- **Ör:** Ağa yeni ip ekle, düğümleri taşı, ip kes. Beş ayrı ip malzemesi var.
- **Canlandır:** Çiy akıp damladığı teli çalar, boncuk tınıyı değiştirir, örümcek sese yürür, güve telde çırpınır.
- **Ezberlet:** Sarı ışığa (ya da boşluk tuşuna) bas ve çal. Ateşböceği elinin hareketini öğrenip tekrarlar.
- **Değiştir ve paylaş:** Yedi hazır ağ, beş vakit, yedisi makam olan on iki dizi. Kendi ağını saklayabilir, kodla gönderebilir, sesini dosyaya kaydedebilirsin.

Kulaklıkla daha güzel.

## English

A dew-covered spider web where every thread is a tuned string. Pluck it, sweep across it, pull a knot and bend the whole web, bow it, or let the wind play it. Weave your own web, hang beads, call the spider or a moth, and let a firefly learn your hand and loop it back. Seven webs, five times of day, twelve scales including seven Turkish makams. The interface is in Turkish.

## Nasıl çalışıyor / How it works

No samples. Each thread is a two-way digital waveguide running in an AudioWorklet, and the knots have mass, so a plucked string scatters into its neighbours. The picture reads the same delay lines: what you see vibrating is what you hear, slowed down and enlarged for the eye.

Makam intervals are approximate (Arel-Ezgi commas), without the separate descending pitches.

- `src/dsp.js`, `src/worklet.js` string network and sound
- `src/web.js` the web, its knots and tuning
- `src/gl.js`, `src/sahne.js` drawing (WebGL2)
- `src/hayat.js` dew, spider, moth, fireflies

`index.html` is a single self-contained file: download it and double-click. To rebuild: `npm install && npm run build`.
