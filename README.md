# swarajpublicationgruh.github.io
## स्वराज प्रकाशनगृह

पहिली आणि दुसरीसाठी KTS, मिशन आरंभ आणि BDS, तिसरीसाठी प्रज्ञाशोध, चौथीसाठी शिष्यवृत्ती सराव.

- `src/` मधला कोड बदलल्यावर `npm install && npm run build` चालवा.
- `config.js`: Firebase प्रकल्पाची माहिती.
- `firestore.rules`: Firebase मध्ये टाकताना `OWNER_EMAIL` च्या जागी मालकाचा ईमेल लिहा.
- पेपर Firestore मध्ये आहेत. मालकाने परवानगी दिलेल्या विद्यार्थ्यांनाच ते उघडतात (`firestore.rules`).
- पहिले मोफत पेपर `papers/` मध्ये आहेत (`config.js` मधील `free`).
- रंगीत चित्रे: Google Noto Emoji (Apache License 2.0).
- `img/`: तयार पेपरची चित्रे (Firebase ची रोजची मर्यादा वाचवण्यासाठी इथे).
