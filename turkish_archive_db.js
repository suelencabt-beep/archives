(function (global) {
'use strict';
/**
 * Oğuz Arşiv — Türkiye 81 İl Osmanlı Vilayet/Sancak, 1530 Tahrir, 1831 Nüfus & Soyadı Morfoloji Motoru
 * Tüm analizler kamu kaynaklarına dayalı tarihsel/dilbilimsel bağlam sunar; bireysel soy bağı kanıtı iddiası taşımaz.
 */

function toTrUpper(str) {
  return String(str || '').trim().toLocaleUpperCase('tr-TR');
}

function toTrLower(str) {
  return String(str || '').trim().toLocaleLowerCase('tr-TR');
}

function toTrTitle(str) {
  return String(str || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1).toLocaleLowerCase('tr-TR'))
    .join(' ');
}

function normalizeAsciiFold(str) {
  return toTrLower(str)
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

// ============================================================================
// 1. TÜRKİYE 81 İL OSMANLI ARŞİV & TARİHSEL YERLEŞİM VERİTABANI
// ============================================================================
const PROVINCES_RAW = [
  ['01', 'Adana', 'Adana Vilayeti / Adana Sancağı', 'Adana Eyaleti (1608 sonrası)', '1530 (998 Numaralı Muhâsebe-i Vilâyet-i Diyâr-ı Bekr ve Arab ve Zü’l-Kâdiriyye / Ramazanoğulları)', '1831 sayımında Adana, Sis (Kozan) ve Misis kazaları kısmen kayıtlıdır; Fırka-i Islahiye (1865) sonrası iskân defterleri çok zengindir.', 'Ramazanoğulları döneminden itibaren Yüreğir, Kınık, Varsak ve Avşar Türkmen boyları; 1865 Fırka-i Islahiye ile Çukurova’ya iskân edilen Yörük/Türkmen obaları ile 19. yüzyıl Balkan ve Kafkas muhacirleri.', 'BOA NFS.d ve 1865 sonrası İskân/Temettüat defterlerinde eski kaza adları (Sis/Kozan, Karaisalı, Hamidiye/Ceyhan) ile tarama yapılmalıdır.'],
  ['02', 'Adıyaman', 'Mamuretülaziz (Harput) Vilayeti / Malatya Sancağı (Hısn-ı Mansur Kazası)', 'Dulkadir (Maraş) Eyaleti', '1530 (998 Numaralı Defter — Hısn-ı Mansur ve Kâhta kazaları kayıtlı)', '1831 kayıtları sınırlıdır; 1840–1845 Temettüat ve 1880 sonrası Mamuretülaziz salnameleri temel başvuru kaynağıdır.', 'Anadolu Selçuklu ve Dulkadirli döneminden Türkmen yerleşimleri, Rişvan ve İzol aşiretleri ile Fırat havzasının kadim yerleşik köyleri.', 'BOA aramalarında "Hısn-ı Mansur" (Adıyaman’ın 1926 öncesi resmî adı), "Behisni" (Besni) ve "Kâhta" terimleri kullanılmalıdır.'],
  ['03', 'Afyonkarahisar', 'Hüdavendigâr (Bursa) Vilayeti / Karahisâr-ı Sâhib Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Muhâsebe-i Vilâyet-i Anadolu Defteri — Karahisâr-ı Sâhib Livasında ayrıntılı)', '1831 Nüfus Sayımı mevcuttur; Karahisâr-ı Sâhib, Sandıklı, Bolvadin ve Aziziye (Emirdağ) kazalarına ait NFS.d defterleri zengindir.', 'Germiyanoğulları ve Sahipataoğulları mirası; İç Ege Yörük/Türkmen yerleşimleri (Emirdağ Türkmenleri) ile 1877–1878 (93 Harbi) sonrası Rumeli ve Kafkas muhacir köyleri.', 'BOA katalogunda "Karahisar-ı Sahib", "Aziziye" (Emirdağ) ve "Sincanlı" eski adlarıyla NFS.d ve ML.VRD.TMT.d fonları taranmalıdır.'],
  ['04', 'Ağrı', 'Erzurum Vilayeti / Bayezid Sancağı', 'Erzurum Eyaleti', '1530 tahriri kapsamı dışındadır; 1570’ler sonrası Doğu Anadolu tahrirleri ve 19. yy salnameleri esastır.', '1831 sayımı sınır/savaş koşulları nedeniyle kısmi kalmıştır; 1880 sonrası Bayezid Sancağı nüfus ve askerlik kayıtları daha düzenlidir.', 'Doğu Anadolu yaylak-kışlak kültürünün kavşağı; Celali ve Zilan aşiretleri, Karapapak/Terekeme yerleşimleri ve Osmanlı-Rus savaşları (1828, 1877, 1915) kaynaklı iç göç katmanları.', 'BOA taramalarında "Bayezid" (Doğubayazıt), "Karakilise" (Ağrı merkez), "Eleşkirt" ve "Diyadin" adları kullanılmalıdır.'],
  ['05', 'Amasya', 'Sivas Vilayeti / Amasya Sancağı', 'Rum (Sivas) Eyaleti', '1530 (387 Numaralı Muhâsebe-i Vilâyet-i Karaman ve Rûm Defteri — eksiksiz kayıt)', '1831 Nüfus Sayımı mevcuttur; Amasya, Merzifon, Gümüşhacıköy ve Ladik kazalarının NFS.d defterleri yüksek bütünlük taşır.', 'Danişmendli ve Şehzadeler sancağı mirası; Orta Karadeniz geçiş kuşağındaki kadim Oğuz-Türkmen köyleri ile 19. yüzyıl Kafkasya (Çerkes/Gürcü) ve Rumeli muhacir yerleşimleri.', 'BOA NFS.d ve 1844–1845 Temettüat defterlerinde "Amasya", "Merzifon" ve "Gümüş" mahalle/karye kayıtları lakap bazlı iz sürmeye uygundur.'],
  ['06', 'Ankara', 'Ankara Vilayeti / Ankara Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Ankara, Çubuk, Murtazaabad, Haymana kazaları kayıtlı)', '1831 Nüfus Sayımı ve 1844–1845 Temettüat defterleri Türkiye’nin en eksiksiz arşiv serilerindendir.', 'Ahi geleneği, Bozulus ve Haymana Türkmenleri, Kızılcahamam-Çamlıdere Oğuz boy yerleşimleri ile 19. yy Kırım Tatarı ve Rumeli göçmen köyleri.', 'BOA aramalarında "Engürü", "Zir" (Yenikent), "Murtazaabad" (Kahramankazan), "Yabanabad" (Kızılcahamam) ve "Bâlâ" eski kaza adlarını ekleyin.'],
  ['07', 'Antalya', 'Konya Vilayeti / Teke Sancağı', 'Anadolu Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Teke Livasında detaylı kayıtlı)', '1831 Nüfus Sayımı Teke Sancağı için mevcuttur; özellikle Elmalı, Alâiye (Alanya) ve Antalya merkez defterleri değerlidir.', 'Hamitoğulları ve Tekeoğulları beylik mirası; Toroslar’daki konar-göçer Teke/Sarıkeçili/Karakoyunlu Yörükleri ile 1897 sonrası Girit muhacirleri.', 'BOA katalogunda "Teke Sancağı", "Alâiye" (Alanya), "İstanoz" (Korkuteli) ve "Kaş" adlarıyla tarama yapılmalıdır.'],
  ['08', 'Artvin', 'Erzurum Vilayeti / Çıldır & Batum (Livane) Sancakları', 'Çıldır Eyaleti', '1574–1595 Defter-i Mufassal-ı Vilâyet-i Gürcistan ve Livane tahrirleri esastır (1530’da Osmanlı sancağı henüz teşkil edilmemişti).', '1835 Çıldır/Livane nüfus yoklaması ve 1878 (93 Harbi) sonrası Rus idaresi / Batum muhacir listeleri belirleyicidir.', 'Kıpçak-Atabekler döneminden gelen Doğu Karadeniz/Çoruh boyu Türk yerleşimleri, Artvin-Şavşat-Ardanuç dağ köyleri, Laz ve Hemşin toplulukları; 1878 sonrası Batı Anadolu’ya yoğun muhaceret.', 'BOA taramalarında "Livane" (Artvin merkez), "Ardanuç", "Şavşat", "Hopa" ve "Batum Muhacirleri" anahtar kelimelerini kullanın.'],
  ['09', 'Aydın', 'Aydın Vilayeti / Aydın (Güzelhisar) Sancağı', 'Anadolu Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Aydın Livası eksiksiz)', '1831 Nüfus Sayımı Aydın, Nazilli, Söke ve Bozdoğan kazalarında güçlü biçimde mevcuttur.', 'Aydınoğulları Beyliği mirası, Menderes havzası Yörük-Türkmen yerleşimleri (Zeybek kültürü) ile 19.–20. yüzyıl Balkan, Girit ve 1924 Mübadele muhacirleri.', 'BOA aramalarında "Güzelhisar-ı Aydın", "Tire", "Söke" ve "Kuşadası" kayıtları ile 1844 Temettüat defterleri birlikte incelenmelidir.'],
  ['10', 'Balıkesir', 'Hüdavendigâr (Bursa) Vilayeti / Karesi Sancağı', 'Anadolu Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Karesi Livası ayrıntılı)', '1831 Nüfus Sayımı Karesi Sancağı (Balıkesir, Edremit, Ayvalık, Bandırma, Gönen) için son derece zengindir.', 'Karesioğulları Beyliği’nin Çepni, Karakeçili ve Yağcıbedir Yörük-Türkmen katmanı; 1864 Kafkas (Çerkes/Abaza) ve 1878–1924 Rumeli/Midilli muhacir yerleşimleri.', 'BOA taramalarında "Karesi", "Bigadiç", "Sındırgı", "Erdek" ve "Gönen" adlarıyla NFS.d ve Muhacirin Komisyonu defterlerini kontrol edin.'],
  ['11', 'Bilecik', 'Hüdavendigâr (Bursa) Vilayeti / Ertuğrul Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Söğüt, Bilecik, Gölpazarı, Lefke/Osmaneli kayıtlı)', '1831 Nüfus Sayımı Ertuğrul (Bilecik/Söğüt) kazalarında eksiksiz seriler sunar.', 'Osmanlı Beyliği’nin kuruluş çekirdeği (Kayı ve Karakeçili Yörük yerleşimleri), Sakarya vadisi kadim köyleri ve 93 Harbi sonrası Bulgaristan/Rumeli göçmen köyleri.', 'BOA katalogunda "Ertuğrul Sancağı", "Söğüt", "Lefke" (Osmaneli) ve "Pazarcık" (Pazaryeri) eski adları kullanılmalıdır.'],
  ['12', 'Bingöl', 'Bitlis Vilayeti / Genç Sancağı (Çapakçur Kazası)', 'Diyarbekir / Erzurum Eyaleti', '1530 (998 Numaralı Defter — Çapakçur ve Genç havzası kısmi/beylik statüsünde)', '1831 sayımı Doğu dağlık bölgelerde sınırlıdır; 1880 sonrası Bitlis/Erzurum vilayet nüfus kayıtları ve 1904 sayımı temel alınır.', 'Doğu Anadolu’nun Murat havzası yerleşimleri, Zaza ve Kürt aşiret yapıları ile Kiğı-Yayladere hattındaki eski Türkmen/Anadolu köy dokusu.', 'BOA taramalarında "Çapakçur" (Bingöl’ün 1945 öncesi adı), "Genç" ve "Kiğı" (Erzurum’a bağlıydı) kazaları mutlaka sorgulanmalıdır.'],
  ['13', 'Bitlis', 'Bitlis Vilayeti / Bitlis & Muş Sancakları', 'Van / Diyarbekir Eyaleti', '1530 sonrası (1540/1556 Bitlis ve Ahlat mufassal tahrirleri esastır)', '1831 kayıtları kısıtlıdır; 1879 sonrası kurulan Bitlis Vilayeti nüfus defterleri ve salnameleri ana kaynaktır.', 'Ahlatşahlar (Sökmenliler) döneminden gelen Türkmen mirası, Bitlis Emirliği tarihî dokusu, Van Gölü batısı köyleri ve 1915–1918 muhaceret hareketleri.', 'BOA katalogunda "Bitlis", "Ahlat", "Adilcevaz", "Hizan" ve "Mutki" adlarıyla 1880–1914 nüfus ve iskân belgeleri taranmalıdır.'],
  ['14', 'Bolu', 'Kastamonu Vilayeti / Bolu Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Bolu Livası çok detaylı kayıtlı)', '1831 Nüfus Sayımı Bolu, Gerede, Göynük, Mudurnu ve Mengen kazalarında yüksek doğrulukla mevcuttur.', 'Osmanlı erken dönem akıncı ve Yörük-Türkmen yerleşimleri (Gerede-Mudurnu-Seben hattı), Ahilik/aşçılık lonca geleneği ve 19. yy Kafkas-Balkan muhacir köyleri.', 'BOA NFS.d ve ML.VRD.TMT.d fonlarında "Bolu", "Gerede", "Mudurnu" ve "Viransehir" kayıtları doğrudan hane lakaplarını verir.'],
  ['15', 'Burdur', 'Konya Vilayeti / Burdur Sancağı (Hamid Sancağı’ndan ayrılma)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Hamid Livası altında Burdur, Gölhisar, Ağlasun kayıtlı)', '1831 Nüfus Sayımı Hamid/Burdur kazaları için eksiksiz seriler içerir.', 'Hamitoğulları Beyliği mirası, Teke-Göller Yöresi Yörük-Türkmen boyları (Honamlı, Karakeçili, Karakoyunlu) ve 19. yy Rumeli göçleri.', 'BOA taramalarında "Burdur", "Hamid Sancağı", "Tefenni" ve "Gölhisar" anahtar kelimeleri birlikte kullanılmalıdır.'],
  ['16', 'Bursa', 'Hüdavendigâr Vilayeti / Bursa Sancağı', 'Anadolu Eyaleti', '1530 (453 ve 166 Numaralı Hüdavendigâr Defterleri — Osmanlı’nın en zengin tahrirlerinden)', '1831 Nüfus Sayımı Hüdavendigâr merkez, İnegöl, Mudanya, Yenişehir, Orhaneli (Atranos) ve Gemlik’te eksiksizdir.', 'Osmanlı’nın ilk başkent dokusu (Manav ve Uludağ Yörük/Türkmen köyleri) üzerine 1864 Kafkas (Çerkes/Gürcü), 1878–1912 Rumeli/Bulgaristan ve 1924 Mübadele katmanları.', 'BOA katalogunda "Hüdavendigâr", "Atranos" (Orhaneli), "Kirmasti" (Mustafakemalpaşa) ve "Mihaliç" (Karacabey) eski adlarını kullanın.'],
  ['17', 'Çanakkale', 'Biga Müstakil Sancağı & Cezayir-i Bahr-i Sefid Vilayeti', 'Kaptanpaşa (Cezayir-i Bahr-i Sefid) Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Biga, Gelibolu, Ezine, Bayramiç kayıtlı)', '1831 Nüfus Sayımı Biga, Gelibolu, Lapseki ve Ezine kazalarında ayrıntılıdır.', 'Karesi ve erken Osmanlı Rumeli geçiş kuşağı (Manav ve Yörük-Türkmen köyleri), 19. yy Kafkas-Balkan muhacirleri ve 1924 Mübadele yerleşimleri.', 'BOA aramalarında "Kal’a-i Sultaniye" (Çanakkale merkez), "Biga", "Gelibolu", "İne" (Ezine) ve "Ayvacık" adlarını kullanın.'],
  ['18', 'Çankırı', 'Kastamonu Vilayeti / Kengırı (Çankırı) Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Kengırı Livası tam kayıtlı)', '1831 Nüfus Sayımı Kengırı, Çerkeş, Kurşunlu ve Ilgaz (Koçhisar) kazalarında düzenli mevcuttur.', 'Candaroğulları ve Danişmendli döneminden beri yerleşik Oğuz boy köyleri (Bayat, Kayı, Dodurga, Afşar yer adları çok yoğundur) ve Yâran kültürü.', 'BOA aramalarında "Kengırı" (Çankırı’nın Osmanlıca adı), "Çerkeş", "Koçhisar-ı Bâlâ" (Ilgaz) ve "Şabanözü" adlarıyla sorgulayın.'],
  ['19', 'Çorum', 'Ankara Vilayeti / Çorum Sancağı', 'Rum (Sivas) / Anadolu Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Çorumlu, İskilip, Osmancık kazaları kayıtlı)', '1831 Nüfus Sayımı Çorum, İskilip, Osmancık ve Sungurlu (Budaközü) kazalarında mevcuttur.', 'Oğuz boy adlarının (Kargı, Bayat, Dodurga, Alaca, Karkın) en yoğun yaşadığı İç Anadolu–Karadeniz geçiş hattı; 19. yy Kafkas (Çerkes) ve Balkan muhacirleri.', 'BOA katalogunda "Çorumlu", "Budaközü" (Sungurlu), "Hüseyinabad" (Alaca) ve "İskilip" eski adlarını kullanın.'],
  ['20', 'Denizli', 'Aydın Vilayeti / Denizli Sancağı', 'Anadolu Eyaleti', '1530 (438 ve 166 Numaralı Anadolu Defterleri — Lazkiye/Denizli, Honaz, Tavas, Çal kayıtlı)', '1831 Nüfus Sayımı Denizli, Tavas, Buldan, Sarayköy ve Çivril (Şeyhlü) için zengindir.', 'İnançoğulları ve Germiyanoğulları mirası, Menderes-Çürüksu havzası Yörük-Türkmen köyleri (Avşar, Kayı, Honamlı) ve 19.–20. yy Balkan muhacirleri.', 'BOA taramalarında "Lazkiye" (Denizli), "Şeyhlü" (Işıklı/Çivril), "Garbikaraağaç" (Acıpayam) ve "Tavas" eski adlarını ekleyin.'],
  ['21', 'Diyarbakır', 'Diyarbekir Vilayeti / Diyarbekir Sancağı', 'Diyarbekir Eyaleti', '1530 (998 Numaralı Diyâr-ı Bekr Defteri — Amid, Ergani, Çermik, Silvan ayrıntılı)', '1831 sayımı sınırlıdır; 1840’lar sonrası Diyarbekir nüfus yoklamaları, şer’iyye sicilleri ve 1869 sonrası vilayet salnameleri temeldir.', 'Artuklu, Akkoyunlu ve Osmanlı eyalet merkezi dokusu; Kürt, Zaza, Türkmen (Karakeçili/Bozulus) ve kadim Mezopotamya yerleşim katmanları.', 'BOA katalogunda "Amid" (Diyarbakır merkez), "Ergani Madeni", "Çermik" ve "Silvan" (Meyyafarikin) adlarıyla tarama yapılmalıdır.'],
  ['22', 'Edirne', 'Edirne Vilayeti / Edirne Sancağı', 'Rumeli Eyaleti', '1530 (370 Numaralı Muhâsebe-i Vilâyet-i Rûm-ili Defteri — Edirne, Dimetoka, Keşan, İpsala kayıtlı)', '1831 Nüfus Sayımı Edirne ve Trakya kazalarında son derece ayrıntılı ve eksiksizdir.', 'Osmanlı’nın ikinci başkenti ve Rumeli’ye açılan kapı; Evlâd-ı Fâtihân Yörükleri, Gacal/yerli Trakya köyleri ve 1878, 1912–1913 Balkan Savaşları ile 1924 Mübadele muhacirleri.', 'BOA NFS.d fonunda "Edirne", "Cisr-i Ergene" (Uzunköprü), "Havsa", "Keşan" ve Balkan Muhacir kayıtlarını birlikte tarayın.'],
  ['23', 'Elazığ', 'Mamuretülaziz Vilayeti / Harput Sancağı', 'Diyarbekir / Harput Eyaleti', '1530 (998 Numaralı Defter — Harput, Palu, Çemişgezek, Eğin havzası detaylı)', '1831 kayıtları kısmi olup 1840–1845 Harput Temettüat defterleri ve 1880 sonrası Mamuretülaziz nüfus defterleri çok zengindir.', 'Çubukoğulları, Artuklu ve Akkoyunlu mirası; Harput’un yerleşik Türkmen-Anadolu kültürü, Keban-Ağın-Baskil köyleri ve Palu-Kovancılar hattındaki Zaza/Kürt yerleşimleri.', 'BOA aramalarında "Harput", "Mamuretülaziz" (Elazığ), "Mezraa", "Palu" ve "Keban Madeni" anahtar kelimelerini kullanın.'],
  ['24', 'Erzincan', 'Erzurum Vilayeti / Erzincan Sancağı', 'Erzurum Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Erzincan, Kemah, Tercan kayıtlı)', '1835 Erzurum-Erzincan nüfus sayımı ve 1840’lar sonrası kayıtlar mevcuttur; 1939 depremi nedeniyle yerel sivil belgelerin bir kısmı BOA ve Ankara Nüfus arşivinden tamamlanır.', 'Mengücekliler ve Akkoyunlu mirası; Yukarı Fırat vadisindeki Oğuz-Türkmen köyleri, Tercan-Kemah-Refahiye Alevi/Sünni Anadolu dokusu ve 19. yy göçleri.', 'BOA katalogunda "Erzincan", "Kemah", "Tercan" (Mamahatun), "Kuruçay" (İliç) ve "Gercanis" (Refahiye) eski adlarını arayın.'],
  ['25', 'Erzurum', 'Erzurum Vilayeti / Erzurum Sancağı', 'Erzurum Eyaleti', '1530 sonrası (1540 ve 1591 Erzurum & Pasinler mufassal tahrir defterleri temeldir)', '1835 Erzurum Eyaleti Nüfus Sayımı (NFS.d) çok kıymetlidir; Erzurum merkez, Pasinler, Aşkale, Tercan, Tortum, İspir ve Hınıs kazaları kayıtlıdır.', 'Saltuklular ve Anadolu Selçuklu’nun doğu kalesi; Dadaş/Oğuz-Türkmen (Kıpçak-Bayındır-Salur yankılı) yerleşimleri, 1828–1829, 1877–1878 (93 Harbi) ve 1915–1918 seferberlik/muhaceret hareketleri.', 'BOA katalogunda "Erzurum", "Aşkale", "Pasinler" (Hasankale), "Kiskim" (Yusufeli), "Tortum", "İspir" ve "Ova Nahiyesi" adlarıyla 1835 NFS.d ve Temettüat fonlarını tarayın.'],
  ['26', 'Eskişehir', 'Hüdavendigâr (Bursa) Vilayeti / Kütahya & Ertuğrul Sancakları', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Sultanönü/Eskişehir, Seyitgazi, Sivrihisar, İnönü kayıtlı)', '1831 Nüfus Sayımı Sultanönü (Eskişehir) ve Sivrihisar kazalarında düzenli mevcuttur.', 'Osmanlı kuruluş kuşağı (Sultanönü/Karacahisar Manav ve Yörük-Türkmen köyleri) üzerine 1860–1890 Kırım Tatarı, Nogay, Çerkes ve Rumeli/Bulgaristan muhacir yerleşimleri.', 'BOA aramalarında "Sultanönü", "Eskişehir", "Sivrihisar", "Mihalıççık" ve Kırım/Rumeli Muhacir İskân defterlerini kontrol edin.'],
  ['27', 'Gaziantep', 'Halep Vilayeti / Halep & Maraş Sancakları (Ayıntab Kazası)', 'Dulkadir (Maraş) / Halep Eyaleti', '1530 (998 Numaralı Defter — Ayıntab ve Rumkale kazaları çok detaylı kayıtlı)', '1831 sayımı Ayıntab için kısmi, 1840 sonrası Halep Vilayeti nüfus ve şer’iyye sicilleri (160’tan fazla defter!) olağanüstü zengindir.', 'Dulkadirli ve Barak Türkmenleri (Beydili, Avşar, Çepni boyları), Ayıntab’ın köklü lonca-zanaat şehir kültürü ve Fırat boyu yerleşimleri.', 'BOA katalogunda "Ayıntab" (Gaziantep’in 1921 öncesi adı), "Nizip", "Rumkale" ve "Islahiye" adlarıyla tarama yapılmalıdır.'],
  ['28', 'Giresun', 'Trabzon Vilayeti / Trabzon & Karahisar-ı Şarki Sancakları', 'Trabzon / Rum Eyaleti', '1515–1530 (387 Numaralı Rûm Defteri — Vilâyet-i Çepni, Giresun, Tirebolu, Görele, Şebinkarahisar kayıtlı)', '1835 Trabzon Eyaleti Nüfus Defterleri (NFS.d) Giresun, Tirebolu, Keşap ve Şebinkarahisar’da eksiksiz ve lakaplıdır.', 'Hacıemiroğulları Beyliği ve Oğuzların Çepni boyunun Karadeniz’deki en yoğun yerleşim bölgesi ("Vilâyet-i Çepni"); yayla-sahil dikey göç kültürü.', 'BOA aramalarında "Giresun", "Tirebolu", "Görele", "Karahisar-ı Şarki" (Şebinkarahisar) ve "Alucra" adlarıyla 1835 NFS.d serisine bakın.'],
  ['29', 'Gümüşhane', 'Trabzon Vilayeti / Gümüşhane Sancağı', 'Erzurum / Trabzon Eyaleti', '1530 sonrası (1554/1583 Torul ve Kelkit tahrirleri esastır)', '1835 nüfus yoklaması Torul, Kelkit, Şiran ve Gümüşhane maden kazalarında ayrıntılıdır.', 'Osmanlı’nın tarihî gümüş madeni merkezi (Eski Gümüşhane/Süleymaniye), Kelkit-Şiran-Köse vadisindeki Akkoyunlu-Oğuz Türkmen köyleri ve 19. yy sonu iç göçleri.', 'BOA katalogunda "Gümüşhane", "Torul", "Kelkit", "Şiran" ve "Maden-i Hümayun" kayıtlarını tarayın.'],
  ['30', 'Hakkâri', 'Van Vilayeti / Hakkâri Sancağı', 'Van Eyaleti', '1530 kapsamı dışındadır; 19. yüzyıl Tanzimat sonrası Hakkâri Sancağı salname ve iskân kayıtları esastır.', '1831 sayımı yapılmamıştır; 1847 sonrası merkezî idare kayıtları ve 1904/1914 Osmanlı nüfus istatistikleri temel alınır.', 'Zap havzası ve Cilo-Sat dağlık kuşağının kadim aşiret yerleşimleri ve sınır ötesi yaylak-kışlak hareketleri.', 'BOA aramalarında "Çölemerik" (Hakkâri merkez), "Gevar" (Yüksekova), "Şemdinan" (Şemdinli) ve "Van Vilayeti" fonlarını kullanın.'],
  ['31', 'Hatay', 'Halep Vilayeti / Halep Sancağı (Antakya, İskenderun, Belen, Reyhaniye Kazaları)', 'Halep Eyaleti', '1530 (998 Numaralı Defter — Antakya, Bakras, Kuseyr, Amik havzası detaylı)', '1831–1835 kayıtları kısmi olup 1918–1939 Fransız Mandası / Hatay Devleti nüfus kütükleri ve 1939 Türkiye’ye katılış kayıtları benzersiz ek kaynaklardır.', 'Amik Ovası Bayır-Bucak ve Reyhanlı Türkmenleri (Avşar, Bayat, Beydili), kadim Antakya şehir dokusu, Arap Alevi/Sünni topluluklar ve 19. yy Çerkes yerleşimleri.', 'BOA’da "Antakya", "Belen", "Reyhaniye" (Reyhanlı), "Payas" ve 1939 öncesi Hatay Devleti kütük nakil belgeleri kontrol edilmelidir.'],
  ['32', 'Isparta', 'Konya Vilayeti / Hamidabad (Isparta) Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Hamid Livası eksiksiz kayıtlı)', '1831 Nüfus Sayımı Isparta, Eğirdir, Yalvaç, Uluborlu ve Şarkikaraağaç’ta çok eksiksizdir.', 'Hamitoğulları Beyliği’nin başkenti Eğirdir/Uluborlu hattı, Göller Yöresi Yörük-Türkmen boyları (Sarıkeçili, Karakeçili) ve zanaat/halıcılık geleneği.', 'BOA katalogunda "Hamidabad" (Isparta), "Eğirdir", "Yalvaç", "Uluborlu" ve "Karaağaç-ı Şarki" adlarıyla NFS.d ve Temettüat fonlarını arayın.'],
  ['33', 'Mersin', 'Adana Vilayeti / İçel & Mersin Sancakları', 'Karaman / Kıbrıs / Adana Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — İçel, Silifke, Mut, Anamur, Gülnar kayıtlı)', '1831 Nüfus Sayımı Tarsus, Silifke, Mut ve Anamur kazalarında güçlüdür; 1865 Fırka-i Islahiye iskân kayıtları ek detay verir.', 'Karamanoğulları mirası, Taşeli ve Toroslar’ın köklü Yörük-Türkmen aşiretleri (Sarıkeçili, Bahşiş, Karakoyunlu, Boynuinceli), Tarsus yerleşikleri ve 19. yy Girit-Kıbrıs göçleri.', 'BOA katalogunda "İçel", "Tarsus", "Silifke", "Anamur" ve "Elvanlı" adlarıyla tarama yapılmalıdır.'],
  ['34', 'İstanbul', 'İstanbul Şehremaneti & Çatalca Sancağı', 'Dersaadet (Payitaht)', '1530 sonrası İstanbul Vakıf Tahrirleri (1546) ve 1826/1831 Dersaadet nüfus defterleri esastır.', '1831 ve 1882/1885 Dersaadet Nüfus Sayımları ile "Mürur Tezkereleri" (iç pasaport) taşradan İstanbul’a gelen ataları bulmada eşsizdir.', 'İmparatorluk başkenti; Anadolu, Rumeli, Balkanlar, Kafkasya, Kırım ve Karadeniz’in dört bir yanından yüzyıllar içinde gelen ailelerin birleşim merkezi.', 'BOA’da "Dersaadet", "Bilâd-ı Selâse" (Üsküdar, Galata, Eyüp), "Çatalca", "Şile" ve "Mürur Tezkeresi" fonlarını sorgulayın; e-Devlet’te aile kütüğünün hangi ilden nakil geldiğine dikkat edin.'],
  ['35', 'İzmir', 'Aydın Vilayeti / İzmir Sancağı', 'Anadolu / Cezayir-i Bahr-i Sefid Eyaleti', '1530 (166 Numaralı Anadolu Defteri — İzmir, Birgi, Tire, Ödemiş, Urla, Foça, Bergama kayıtlı)', '1831 Nüfus Sayımı İzmir, Tire, Ödemiş, Bayındır, Bergama, Çeşme ve Menemen’de çok düzenlidir.', 'Aydınoğulları ve Saruhanoğulları Yörük-Türkmen mirası (Ödemiş-Tire-Bergama hattı) ile 19. yy Balkan/Bosna/Girit muhacirleri ve 1924 Mübadele yerleşimleri.', 'BOA katalogunda "İzmir", "Birgi", "Tire", "Nif" (Kemalpaşa), "Bergama" ve Mübadele (1924) Tasfiye Talepnameleri incelenmelidir.'],
  ['36', 'Kars', 'Erzurum Vilayeti / Kars Sancağı (1878–1918 Rus Oblastı)', 'Kars Eyaleti', '1579–1595 Kars tahrirleri esastır (1530’da Osmanlı tahriri henüz yoktu).', '1835 Kars nüfus yoklaması ile 1878 sonrası 93 Harbi muhacir defterleri ve 1886–1897 Rus aile listeleri (kameral sayımlar) kritik kaynaklardır.', 'Kıpçak-Oğuz yerleşimleri, Karapapak/Terekeme ve Azerbaycan Türkleri, Doğu Anadolu Türkmen/Kürt köyleri, 1878 sonrası Batı Anadolu’ya göçen 93 Harbi muhacirleri ve 1920 sonrası geri dönüşler.', 'BOA’da "Kars", "Kağızman", "Sarıkamış", "Arpaçay" (Zaruşat) ve "93 Harbi Muhacirin" kayıtları taranmalıdır.'],
  ['37', 'Kastamonu', 'Kastamonu Vilayeti / Kastamonu Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Kastamonu, Taşköprü, Daday, Araç, İnebolu, Tosya eksiksiz)', '1831 Nüfus Sayımı Kastamonu Vilayeti’nin tamamında son derece eksiksiz ve lakaplıdır.', 'Çobanoğulları ve Candaroğulları Beyliği’nin kesintisiz Oğuz-Türkmen (Kayı, Afşar, Bayat, Kınık) yerleşim dokusu; yüksek arşiv devamlılığı.', 'BOA NFS.d ve 1844 Temettüat defterlerinde "Kastamonu", "Taşköprü", "Tosya", "Daday" ve "Cide" (Hoşalay) adlarıyla çok net sonuç alınır.'],
  ['38', 'Kayseri', 'Ankara Vilayeti / Kayseri Sancağı', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Kayseri ve Develi eksiksiz)', '1831 Nüfus Sayımı Kayseri, Develi, İncesu ve Bünyan’da ayrıntılıdır; 1865 sonrası Avşar iskân defterleri ek zenginlik sunar.', 'Danişmendli, Selçuklu ve Eretna mirası; Pınarbaşı-Sarız-Tomarza hattındaki Dadaloğlu geleneği Avşar Türkmenleri ile 19. yy Kafkas (Uzunyayla Çerkes) muhacirleri.', 'BOA katalogunda "Kayseriye", "Develi", "Everek", "Aziziye" (Pınarbaşı) ve "Bünyan-ı Hamid" eski adlarını kullanın.'],
  ['39', 'Kırklareli', 'Edirne Vilayeti / Kırkkilise Sancağı', 'Rumeli Eyaleti', '1530 (370 Numaralı Rumeli Defteri — Kırkkilise, Vize, Pınarhisar, Babaeski kayıtlı)', '1831 Nüfus Sayımı Vize, Kırkkilise ve Lüleburgaz (Bergos) kazalarında mevcuttur.', 'Trakya yerli (Gacal) ve erken Osmanlı Yörük yerleşimleri üzerine 1878, 1912 Balkan Savaşları ve 1924 Mübadele muhacirleri (Pomak, Rumeli Türkü, Makedonya/Bulgaristan göçmenleri).', 'BOA aramalarında "Kırkkilise" (1924 öncesi resmî ad), "Vize", "Bergos" (Lüleburgaz) ve "Baba-yı Atik" (Babaeski) kullanılmalıdır.'],
  ['40', 'Kırşehir', 'Ankara Vilayeti / Kırşehir Sancağı', 'Karaman / Rum Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Kırşehir, Hacıbektaş, Mucur kayıtlı)', '1831 Nüfus Sayımı Kırşehir, Mucur, Mecidiye (Çiçekdağı) ve Keskin havzasında düzenli mevcuttur.', 'Ahi Evran ve Hacı Bektaş-ı Veli geleneğinin merkezi; Bozok, Boynuinceli, Barak ve Dulkadirli Türkmen aşiretlerinin yoğun yerleşim alanı.', 'BOA katalogunda "Kırşehri", "Mucur", "Mecidiye" (Çiçekdağı) ve "Avanos" adlarıyla NFS.d ve Temettüat defterlerini inceleyin.'],
  ['41', 'Kocaeli', 'İzmit Müstakil Sancağı', 'Anadolu / Kaptanpaşa Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Kocaeli, İznikmid, Kandıra, Gebze, Karamürsel kayıtlı)', '1831 Nüfus Sayımı İzmit, Kandıra, Gebze ve Karamürsel’de çok eksiksizdir.', 'Akçakoca döneminden gelen köklü Manav Türkmen köyleri (Kandıra-İzmit-Gebze) üzerine 19. yy Kafkasya (Gürcü/Laz/Çerkes/Abaza) ve Balkan/Rumeli muhacirleri.', 'BOA katalogunda "İzmit" (İznikmid), "Kocaeli", "Kandıra", "Yalakabad" (Yalova/Karamürsel) ve Muhacirin İskân fonlarını tarayın.'],
  ['42', 'Konya', 'Konya Vilayeti / Konya Sancağı', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Konya, Akşehir, Beyşehir, Ereğli, Bozkır, Ilgın eksiksiz)', '1831 Nüfus Sayımı ve 1844 Temettüat defterleri Konya Vilayeti’nde Anadolu’nun en kapsamlı serilerindendir.', 'Anadolu Selçuklu ve Karamanoğulları başkenti; Atçeken, Turgutlu, Bayburtlu, Hotamış, Boynuinceli ve Sarıkeçili Yörük-Türkmen oymakları; 19. yy Kırım Tatarı ve Kafkas/Balkan göçleri.', 'BOA aramalarında "Konya", "Saideli" (Kadınhanı), "Esbkeşan" (Atçeken), "Hadim", "Bozkır" ve "Akşehir" adlarıyla yüksek verim alınır.'],
  ['43', 'Kütahya', 'Hüdavendigâr (Bursa) Vilayeti / Kütahya Sancağı', 'Anadolu Eyaleti (Başkent)', '1530 (438 Numaralı Anadolu Defteri — Anadolu Eyaleti merkezi Kütahya eksiksiz kayıtlı)', '1831 Nüfus Sayımı Kütahya, Simav, Gediz, Tavşanlı ve Emet kazalarında son derece ayrıntılıdır.', 'Germiyanoğulları başkenti ve yüzyıllarca Anadolu Eyaleti’nin merkezi; Karakeçili, Kayı ve İç Ege Yörük-Türkmen köyleri ile 19. yy Rumeli-Kafkas göçleri.', 'BOA NFS.d ve ML.VRD.TMT.d fonlarında "Kütahya", "Tavşanlı", "Gedüs" (Gediz), "Simav" ve "Emet" (Eğrigöz) adlarını kullanın.'],
  ['44', 'Malatya', 'Mamuretülaziz Vilayeti / Malatya Sancağı', 'Dulkadir (Maraş) Eyaleti', '1530 (998 Numaralı Defter — Malatya, Darende, Arapgir, Hekimhan kazaları çok detaylı)', '1831–1835 nüfus kayıtları ve 1844 Temettüat defterleri Malatya, Arapgir ve Darende için oldukça zengindir.', 'Danişmendli, Selçuklu ve Dulkadirli Türkmen mirası (İzol, Parçikan, Drejan, Atma ve Bozulus oymakları); Battalgazi (Eski Malatya) ve Fırat geçiş kuşağı.', 'BOA katalogunda "Malatya" (Eski Malatya/Aspuzu), "Arapgir", "Darende", "Akçadağ" ve "Hekimhan" adlarıyla sorgulama yapın.'],
  ['45', 'Manisa', 'Aydın Vilayeti / Saruhan Sancağı', 'Anadolu Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Saruhan Livası şehzade sancağı olarak eksiksiz)', '1831 Nüfus Sayımı Manisa, Akhisar, Salihli, Turgutlu, Alaşehir, Soma ve Demirci’de eksiksiz mevcuttur.', 'Saruhanoğulları Beyliği ve Osmanlı Şehzadeler Sancağı; Gediz havzası ve Yuntdağı/Spil Yörük-Türkmen köyleri ile 19.–20. yy Balkan ve 1924 Mübadele muhacirleri.', 'BOA katalogunda "Saruhan", "Mağnisa", "Kasaba" (Turgutlu), "Alaşehir", "Gördes" ve "Kula" adlarıyla arama yapın.'],
  ['46', 'Kahramanmaraş', 'Halep Vilayeti / Maraş Sancağı', 'Dulkadir (Maraş) Eyaleti', '1530 (998 Numaralı Defter — Maraş, Elbistan, Göksun, Andırın eksiksiz)', '1831–1835 kayıtları kısmi olmakla birlikte 1840’lar sonrası Maraş ve Elbistan nüfus/temettüat ile 1865 Fırka-i Islahiye kayıtları çok zengindir.', 'Dulkadiroğulları Beyliği’nin merkezi; Bayat, Afşar, Beydili, Karkın, Cerit ve Tecirli Türkmen boyları ile Göksun-Andırın hattında 19. yy Çerkes muhacirleri.', 'BOA aramalarında "Maraş", "Elbistan", "Zeytun" (Süleymanlı), "Pazarcık" ve "Göksun" adlarını kullanın.'],
  ['47', 'Mardin', 'Diyarbekir Vilayeti / Mardin Sancağı', 'Diyarbekir / Bağdat Eyaleti', '1530 (998 Numaralı Diyâr-ı Bekr Defteri — Mardin, Savur, Nusaybin, Midyat detaylı)', '1831 sayımı sınırlıdır; 1840 sonrası Mardin şer’iyye sicilleri ve 1870–1914 Diyarbekir Vilayeti nüfus kayıtları temeldir.', 'Artuklu ve Akkoyunlu mirası; Yukarı Mezopotamya’nın çok katmanlı Kürt, Arap, Süryani ve Türkmen yerleşim dokusu.', 'BOA katalogunda "Mardin", "Midyat", "Nusaybin", "Savur" ve "Cizre" adlarıyla vilayet kayıtlarını tarayın.'],
  ['48', 'Muğla', 'Aydın Vilayeti / Menteşe Sancağı', 'Anadolu Eyaleti', '1530 (166 Numaralı Anadolu Defteri — Menteşe Livası Milas, Peçin, Köyceğiz, Megri/Fethiye eksiksiz)', '1831 Nüfus Sayımı Menteşe Sancağı (Muğla, Milas, Bodrum, Marmaris, Fethiye/Megri, Köyceğiz) için son derece zengindir.', 'Menteşeoğulları Beyliği mirası, Güneybatı Anadolu’nun köklü Yörük-Türkmen boyları (Karakeçili, Honamlı, Sarıkeçili) ve 19.–20. yy Adalar/Girit muhacirleri.', 'BOA taramalarında "Menteşe", "Megri" (Fethiye), "Peçin", "Milas", "Eskihisar" (Yatağan) ve "Bozöyük" eski adlarını kullanın.'],
  ['49', 'Muş', 'Bitlis Vilayeti / Muş Sancağı', 'Erzurum / Van Eyaleti', '1530 sonrası (1556/1571 Muş ve Malazgirt tahrir defterleri temeldir)', '1835 kısmi yoklama ve 1880 sonrası Bitlis Vilayeti Muş Sancağı nüfus defterleri esas alınır.', '1071 Malazgirt kapısı ve Doğu Anadolu yayla havzası; Kürt aşiretleri, Türkmen/Karapapak yerleşimleri ve 19. yy Kafkas (Çerkes/Çeçen) muhacir köyleri.', 'BOA katalogunda "Muş", "Malazgirt", "Bulanık", "Varto" ve "Sason" kazalarını Bitlis/Erzurum vilayet fonlarında sorgulayın.'],
  ['50', 'Nevşehir', 'Konya Vilayeti / Niğde Sancağı (Nevşehir ve Ürgüp Kazaları)', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Ürgüp, Muşkara, Avanos, Hacıbektaş kayıtlı)', '1831 Nüfus Sayımı Nevşehir, Ürgüp ve Gülşehir (Arabsun) kazalarında çok ayrıntılıdır.', 'Kapadokya havzasının Selçuklu-Karamanoğlu Türkmen yerleşimleri, Damat İbrahim Paşa’nın kurduğu Nevşehir (Muşkara) şehir dokusu ve 1924 Mübadele yerleşimleri.', 'BOA katalogunda "Nevşehir", "Muşkara", "Arabsun" (Gülşehir), "Ürgüp" ve "Hacıbektaş" adlarını arayın.'],
  ['51', 'Niğde', 'Konya Vilayeti / Niğde Sancağı', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Niğde, Bor, Şücaeddin/Ulukışla eksiksiz)', '1831 Nüfus Sayımı Niğde, Bor ve Ulukışla kazalarında eksiksiz seriler sunar.', 'Anadolu Selçuklu ve Karamanoğulları mirası; Toros geçitleri ve Orta Anadolu Türkmen/Yörük oymakları ile 1924 Mübadele (Selanik/Drama) yerleşimleri.', 'BOA NFS.d ve Temettüat fonlarında "Niğde", "Bor", "Şücaeddin" (Ulukışla) ve "Andaval" adlarını kullanın.'],
  ['52', 'Ordu', 'Trabzon Vilayeti / Canik & Trabzon Sancakları (Ordu, Ünye, Fatsa Kazaları)', 'Rum / Trabzon Eyaleti', '1455 ve 1530 (387 Numaralı Rûm Defteri — Bayramlu/Ordu, Habsamana/Gölköy, Ünye, Fatsa çok detaylı)', '1835 Trabzon Eyaleti Nüfus Sayımı Ordu, Ünye, Fatsa, Perşembe ve Mesudiye (Hamidiye) için eksiksizdir.', 'Hacıemiroğulları Beyliği’nin Çepni ve Oğuz Türkmen yerleşimleri (1455 tahriri Türkiye’nin en erken tam tahrirlerindendir) ile 1878 sonrası Batum/Artvin Gürcü muhacirleri.', 'BOA aramalarında "Bayramlu" (Ordu’nun eski adı), "Bucak", "Habsamana" (Gölköy), "Hamidiye" (Mesudiye) ve "Ünye" adlarını ekleyin.'],
  ['53', 'Rize', 'Trabzon Vilayeti / Lazistan Sancağı (Rize, Atina/Pazar, Of-İkizdere)', 'Trabzon Eyaleti', '1530 (387 Numaralı Rûm Defteri — Rize, Hemşin, Atina/Pazar eksiksiz kayıtlı)', '1835 Trabzon/Lazistan Nüfus Defterleri (NFS.d) Rize ve ilçelerindeki sülale lakaplarını (-oğlu biçiminde) olağanüstü net verir.', 'Doğu Karadeniz vadi yerleşimleri; Oğuz-Türkmen/Kıpçak unsurları, Hemşin ve Laz toplulukları; 1878 sonrası Batum/Hopa hattından gelen hareketlilik.', 'BOA NFS.d fonunda "Rize", "Atina" (Pazar), "Hemşin", "Mapavri" (Çayeli) ve "Kura-i Seb’a" (İkizdere) adlarıyla tarama yapın.'],
  ['54', 'Sakarya', 'İzmit Müstakil Sancağı & Hüdavendigâr Vilayeti (Adapazarı, Geyve, Akyazı, Hendek)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Ada/Adapazarı, Geyve, Akyazı, Taraklı, Sapanca kayıtlı)', '1831 Nüfus Sayımı Adapazarı, Geyve, Sapanca ve Akyazı’da çok zengindir; 1864–1890 Muhacirin İskân defterleri kritik ek kaynaktır.', 'Osmanlı kuruluş dönemi Manav Türkmen köyleri üzerine 1864 Kafkasya (Abaza, Çerkes, Gürcü), 1878–1912 Balkan/Rumeli ve Doğu Karadeniz göçlerinin yoğunlaştığı Anadolu mozaiği.', 'BOA katalogunda "Adapazarı", "Akyazı", "Geyve", "Taraklı", "Karasu" ve Muhacirin Komisyonu defterlerini birlikte sorgulayın.'],
  ['55', 'Samsun', 'Trabzon Vilayeti / Canik Sancağı', 'Rum / Trabzon Eyaleti', '1530 (387 Numaralı Rûm Defteri — Canik, Samsun, Bafra, Çarşamba, Terme, Kavak eksiksiz)', '1835 Canik Sancağı Nüfus Sayımı Samsun, Bafra, Çarşamba, Terme ve Vezirköprü’de eksiksizdir.', 'Taceddinoğulları ve Kubadoğulları Türkmen mirası (Çepni/Oğuz yerleşimleri) üzerine 1864 Kafkas (Çerkes/Gürcü), Doğu Karadeniz ve 1924 Mübadele (Selanik/Kavala) göçleri.', 'BOA katalogunda "Canik Sancağı", "Bafra", "Çarşamba", "Terme", "Ladik" ve "Köprü" (Vezirköprü) adlarını kullanın.'],
  ['56', 'Siirt', 'Bitlis Vilayeti / Siirt Sancağı', 'Diyarbekir / Bitlis Eyaleti', '1530 sonrası (1540–1560 Siirt ve Eruh mufassal tahrirleri esastır)', '1831 kayıtları kısıtlı olup 1879 sonrası Bitlis Vilayeti Siirt Sancağı nüfus ve şer’iyye kayıtları temel alınır.', 'Botan ve Garzan havzasının kadim Arap, Kürt ve Türkmen etkileşimli yerleşim dokusu; medrese ve vakıf kayıtları zengindir.', 'BOA katalogunda "Siird", "Şirvan", "Garzan" (Kurtalan), "Pervari" ve "Eruh" adlarıyla arama yapılmalıdır.'],
  ['57', 'Sinop', 'Kastamonu Vilayeti / Sinop Sancağı', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Sinop, Boyabad, Gerze, Ayandon/Ayancık eksiksiz)', '1831 Nüfus Sayımı Sinop, Boyabat, Gerze ve Ayancık’ta tam seriler hâlinde mevcuttur.', 'Pervaneoğulları ve Candaroğulları Beyliği’nin Oğuz-Türkmen mirası; 1864 sonrası Kafkas (Çerkes/Gürcü) ve 1878 sonrası Batum/Balkan muhacir köyleri.', 'BOA NFS.d ve Temettüat fonlarında "Sinob", "Boyabad", "Ayandon" (Ayancık), "Gerze" ve "İstefan" (Türkeli) adlarını kullanın.'],
  ['58', 'Sivas', 'Sivas Vilayeti / Sivas Sancağı', 'Rum (Sivas) Eyaleti (Başkent)', '1530 (387 Numaralı Karaman ve Rûm Defteri — Sivas, Divriği, Darende, Yıldızeli, Kangal, Zara eksiksiz)', '1831–1835 Sivas Eyaleti Nüfus Sayımı ve 1844 Temettüat defterleri çok zengindir.', 'Danişmendli, Selçuklu, Eretna ve Rum Eyaleti merkezi; Bozok, Avşar, Çepni, Şarkışla/Emlek Türkmen köyleri, Alevi-Bektaşi ocakları ile 19. yy Çerkes (Uzunyayla) ve 93 Harbi muhacirleri.', 'BOA katalogunda "Sivas", "Tonus" (Altınyayla), "Tenus/Şarkışla", "Koçgiri" (Zara), "Hafik" ve "Divriği" eski adlarıyla tarayın.'],
  ['59', 'Tekirdağ', 'Edirne Vilayeti / Tekfurdağı (Rodoscuk) Sancağı', 'Rumeli Eyaleti', '1530 (370 Numaralı Rumeli Defteri — Rodoscuk, Malkara, Hayrabolu, Çorlu eksiksiz)', '1831 Nüfus Sayımı Tekfurdağı, Malkara, Çorlu ve Hayrabolu’da oldukça eksiksizdir.', 'Osmanlı Rumeli geçiş hattı (Evlâd-ı Fâtihân ve yerli Trakya köyleri) üzerine 1878 (93 Harbi), 1912–1913 Balkan Savaşları ve 1924–1938 Balkan/Romanya muhacirleri.', 'BOA katalogunda "Tekfurdağı", "Rodoscuk", "Malkara", "Hayrabolu", "Çorlu" ve "Şarköy" adlarıyla sorgulayın.'],
  ['60', 'Tokat', 'Sivas Vilayeti / Tokat Sancağı', 'Rum (Sivas) Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Tokat, Niksar, Zile, Turhal, Erbaa eksiksiz)', '1831 Nüfus Sayımı Tokat, Zile, Niksar, Erbaa ve Artova’da yüksek bütünlükle mevcuttur.', 'Danişmendli başkenti Niksar ve Selçuklu Tokat mirası; Orta Karadeniz–İç Anadolu geçişindeki kadim Oğuz-Türkmen köyleri ile 19. yy Kafkas (Çerkes/Gürcü) ve 93 Harbi muhacirleri.', 'BOA NFS.d ve Temettüat defterlerinde "Tokad", "Niksar", "Zile", "Erek" (Erbaa), "Kazabad" (Pazar) ve "Artukabad" (Artova) adlarını kullanın.'],
  ['61', 'Trabzon', 'Trabzon Vilayeti / Trabzon Sancağı', 'Trabzon Eyaleti', '1486, 1523 ve 1530 (387 Numaralı Defter — Trabzon, Akçaabat, Maçka, Sürmene, Of, Vakfıkebir eksiksiz)', '1835 Trabzon Eyaleti Nüfus Sayımı Türkiye’deki en ayrıntılı ve sülale lakaplarını en net koruyan serilerdendir.', '1461 sonrası Çepni ve Anadolu Türkmen iskânı, Of-Sürmene-Akçaabat-Tonya-Maçka vadilerinin özgün Karadeniz kültürü ve sülale (-oğlu) devamlılığı.', 'BOA 1835 NFS.d fonunda "Trabzon", "Polathane" (Akçaabat), "Vakf-ı Kebir", "Görele", "Sürmene", "Of" ve "Maçka" kazalarını tarayın.'],
  ['62', 'Tunceli', 'Mamuretülaziz Vilayeti / Dersim Sancağı', 'Erzurum / Diyarbekir Eyaleti', '1518 ve 1530 (998 Numaralı Defter — Çemişgezek, Mazgirt, Pertek, Sağman kayıtlı)', '1831 sayımı sınırlıdır; 1880 sonrası Dersim Sancağı (Hozat) nüfus kayıtları ile 1518–1541 Çemişgezek tahrirleri temeldir.', 'Munzur havzasının kadim Zaza/Kürt ve Alevi ocak geleneği, Çemişgezek-Pertek-Mazgirt hattındaki tarihî yerleşimler ve 1938 sonrası zorunlu iskân/nakil kayıtları.', 'BOA katalogunda "Dersim", "Hozat", "Çemişgezek", "Pertek", "Mazgirt", "Ovacık" ve "Pülümür" adlarıyla tarama yapın.'],
  ['63', 'Şanlıurfa', 'Halep Vilayeti / Urfa Müstakil Sancağı', 'Rakka / Halep Eyaleti', '1518 ve 1530 (998 Numaralı Defter — Ruha/Urfa, Birecik, Harran, Siverek detaylı)', '1831–1835 kayıtları kısmi olmakla birlikte 1840’lar sonrası Urfa şer’iyye sicilleri ve Rakka İskân Defterleri (1691 sonrası) olağanüstü değerlidir.', 'Bozulus, Beydili, Karakeçili ve Döğer Türkmenleri (Rakka iskânı), Harran-Siverek-Suruç hattındaki Arap ve Kürt aşiretleri ile kadim Ruha şehir kültürü.', 'BOA aramalarında "Ruha" (Urfa’nın eski adı), "Birecik", "Siverek", "Harran" ve "Rakka İskânı" terimlerini kullanın.'],
  ['64', 'Uşak', 'Hüdavendigâr Vilayeti / Kütahya Sancağı (Uşak Kazası)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Uşak, Banaz, Ulubey, Selendi, Eşme kayıtlı)', '1831 Nüfus Sayımı ve 1844 Temettüat defterleri Uşak ve Banaz kazalarında eksiksizdir.', 'Germiyanoğulları mirası; İç Batı Anadolu Yörük-Türkmen (Karakeçili, Avşar, Kayı) köyleri, tarihî Uşak halıcılık loncaları ve 19. yy Balkan göçleri.', 'BOA katalogunda "Uşak", "Banaz", "Göbek" (Ulubey), "Karahallı" ve "Takmak" (Eşme) eski kaza adlarıyla sorgulayın.'],
  ['65', 'Van', 'Van Vilayeti / Van Sancağı', 'Van Eyaleti', '1530 kapsamı dışındadır; 1548 sonrası Van, Erciş ve Adilcevaz tahrirleri ile 19. yy salnameleri temeldir.', '1831 sayımı sınırlıdır; 1880–1914 Van Vilayeti nüfus yoklamaları ve 1915–1918 muhaceret kayıtları kritik dönem belgeleridir.', 'Karakoyunlu ve Osmanlı doğu serhat kültürü; Van Gölü havzası, Erciş-Muradiye-Gevaş köyleri, Kürt aşiretleri, Türkmen yerleşimleri ve 1915 sonrası iç göçler.', 'BOA katalogunda "Van", "Erciş", "Bargiri" (Muradiye), "Gevaş" (Vastan), "Şatak" (Çatak) ve "Başkale" adlarını kullanın.'],
  ['66', 'Yozgat', 'Ankara Vilayeti / Yozgat (Bozok) Sancağı', 'Rum (Sivas) / Ankara Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Bozok Sancağı Dulkadirli Türkmen oymaklarıyla eksiksiz)', '1831 Nüfus Sayımı Bozok (Yozgat), Boğazlıyan, Akdağmadeni ve Sorgun’da son derece ayrıntılıdır.', 'Çapanoğulları mirası ve Oğuz Bozok kolunun (Kayı, Bayat, Afşar, Kızık, Karkın) Anadolu’daki adını taşıyan merkezi; 19. yy Çerkes (Sorgun/Çekerek) ve 93 Harbi muhacir köyleri.', 'BOA katalogunda "Bozok", "Yozgad", "Sorgun" (Köhne), "Boğazlıyan" ve "Akdağmadeni" adlarıyla NFS.d fonunu tarayın.'],
  ['67', 'Zonguldak', 'Kastamonu Vilayeti / Bolu Sancağı (Ereğli ve Devrek Kazaları)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Ereğli, Devrek, Çaycuma/Çarşamba kayıtlı)', '1831 Nüfus Sayımı Ereğli ve Devrek kazalarında mevcuttur; 1848 sonrası Ereğli Kömür Havzası (Dilaver Paşa Nizamnamesi) işçi/mükellefiyet defterleri eşsizdir.', 'Batı Karadeniz’in kadim Oğuz-Türkmen orman köyleri ile 19. yy ikinci yarısında kömür madenleri etrafında Trabzon, Rize, Bartın ve Kastamonu’dan gelen madenci aileler.', 'BOA katalogunda "Ereğli-i Bahr-i Siyah", "Devrek", "Çarşamba" (Çaycuma), "Zonguldak" ve "Maadin-i Hümayun" fonlarını inceleyin.'],
  ['68', 'Aksaray', 'Konya Vilayeti / Niğde Sancağı (Aksaray Kazası)', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Aksaray ve Eyübili/Eskil eksiksiz)', '1831 Nüfus Sayımı ve 1844 Temettüat defterleri Aksaray’da yüksek bütünlükle mevcuttur.', 'Anadolu Selçuklu ve Karamanoğulları mirası; Boynuinceli, Bekdik, Bozulus ve Turgutlu Türkmen aşiretleri ile Tuz Gölü çevresi yerleşimleri.', 'BOA katalogunda "Aksaray", "Eyübili", "Koçhisar" ve "Ortaköy" adlarıyla NFS.d ve ML.VRD.TMT.d kayıtlarını tarayın.'],
  ['69', 'Bayburt', 'Erzurum Vilayeti / Erzurum Sancağı (Bayburt Kazası)', 'Erzurum Eyaleti', '1516–1530 (387 Numaralı Rûm Defteri — Bayburt Livası eksiksiz kayıtlı)', '1835 Erzurum-Bayburt Nüfus Sayımı (NFS.d) çok zengindir; Çoruh vadisi köyleri hane ve lakap bazlı kayıtlıdır.', 'Dede Korkut anlatılarının kadim yurdu; Saltuklu-Akkoyunlu Oğuz-Türkmen mirası, 1828–1829 ve 1916 işgal/muhaceret hareketleri.', 'BOA 1835 NFS.d ve 1516–1530 Tahrir defterlerinde "Bayburd", "Hart" (Aydıntepe) ve "Pulur" (Gökçedere/Demirözü) eski adlarını kullanın.'],
  ['70', 'Karaman', 'Konya Vilayeti / Konya Sancağı (Larende/Karaman & Ermenek Kazaları)', 'Karaman Eyaleti', '1530 (387 Numaralı Karaman ve Rûm Defteri — Larende, Ermenek, Gaferyat/Kazımkarabekir eksiksiz)', '1831 Nüfus Sayımı Larende (Karaman) ve Ermenek’te eksiksizdir.', 'Karamanoğulları Beyliği’nin başkenti ve Türkçenin resmî dil ilan edildiği merkez; Avşar, Bayburtlu, Hotamış ve Toros Yörük-Türkmen oymakları.', 'BOA katalogunda "Larende" (Karaman’ın Osmanlıca adı), "Ermenek", "Gaferyat" (Kazımkarabekir) ve "Ayrancı" adlarıyla sorgulayın.'],
  ['71', 'Kırıkkale', 'Ankara Vilayeti / Ankara & Kırşehir Sancakları (Keskin ve Balışeyh Kazaları)', 'Anadolu / Rum Eyaleti', '1530 (438 ve 387 Numaralı Defterler — Keskin, Denekmadeni, Kırıkköy havzası kayıtlı)', '1831 Nüfus Sayımı Keskin ve Kalecik kazalarında eksiksizdir.', 'Kızılırmak kavsindeki köklü Oğuz-Türkmen (Bozulus, Karakeçili, Çelebi, Cerit) yerleşimleri ve Cumhuriyet dönemi savunma sanayii göçleri.', 'BOA aramalarında "Keskin", "Denekmadeni", "Kalecik" ve "Sulakyurt" (Konur) eski idari adlarını kullanın.'],
  ['72', 'Batman', 'Diyarbekir & Bitlis Vilayetleri / Siirt & Mardin Sancakları (Beşiri, Garzan, Sason)', 'Diyarbekir Eyaleti', '1530 sonrası (Hasankeyf ve Garzan tahrirleri temeldir)', '1831 sayımı sınırlıdır; 1880 sonrası Siirt/Diyarbekir nüfus kayıtları ve 1950’ler petrol sonrası kütük nakilleri incelenmelidir.', 'Artuklu-Eyyubi başkenti Hasankeyf mirası, Garzan ve Raman havzası Kürt aşiret yerleşimleri ile 1950 sonrası hızlı şehirleşme.', 'BOA katalogunda "İluh" (Batman’ın eski köy adı), "Beşiri", "Hasankeyf", "Garzan" ve "Sason" adlarıyla arama yapın.'],
  ['73', 'Şırnak', 'Diyarbekir & Van Vilayetleri / Mardin & Hakkâri Sancakları (Cizre, Şırnak)', 'Diyarbekir / Van Eyaleti', '1530 sonrası (Cizre beyliği ve 19. yy Tanzimat sonrası kayıtlar esastır)', '1831 sayımı yapılmamıştır; 1847 sonrası Cizre/Mardin nüfus ve salname belgeleri başvuru kaynağıdır.', 'Cudi-Dicle kuşağı, tarihî Cizre (Cezire-i İbn Ömer) yerleşimi ve bölgenin kadim aşiret dokusu.', 'BOA katalogunda "Cizre" (Cezire-i İbn Ömer), "Şırnak", "Beytüşşebab", "İdil" (Hazak) ve "Silopi" adlarını kullanın.'],
  ['74', 'Bartın', 'Kastamonu Vilayeti / Bolu Sancağı (Bartın ve Amasra Kazaları)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Bartın, Amasra, Ulus kayıtlı)', '1831 Nüfus Sayımı Bartın ve Ulus kazalarında eksiksiz ve ayrıntılıdır.', 'Candaroğulları mirası, Batı Karadeniz ahşap gemi yapımcılığı ve ticaret geleneği, kadim Oğuz-Türkmen köyleri ve 19. yy Kafkas/Kırım sahil yerleşimleri.', 'BOA NFS.d ve Temettüat defterlerinde "Bartın", "Amasra", "Ulus" ve "Kurucaşile" adlarını tarayın.'],
  ['75', 'Ardahan', 'Erzurum Vilayeti / Çıldır & Kars Sancakları (1878–1918 Rus İdaresi)', 'Çıldır Eyaleti', '1595 Defter-i Mufassal-ı Vilâyet-i Gürcistan (Ardahan-ı Büzürg, Posof, Çıldır, Göle eksiksiz kayıtlı!)', '1835 Çıldır/Ardahan nüfus yoklaması ile 1878 sonrası 93 Harbi muhacir listeleri ve 1886 Rus aile sayımları çok değerlidir.', 'Kıpçak-Atabekler ve Çıldır Eyaleti Türkmen/Karapapak/Terekeme yerleşimleri; 1878 sonrası Batı ve İç Anadolu’ya yoğun muhaceret.', 'BOA katalogunda "Ardahan", "Göle", "Posof" (Poshov), "Çıldır", "Hanak" ve "93 Harbi Muhacirleri" anahtar kelimelerini arayın.'],
  ['76', 'Iğdır', 'Erivan Hanlığı / 1828–1917 Rus Sürmeli Uyezdi (1920’de Türkiye’ye katıldı)', 'Revan / Kars Serhat Hattı', '1590 ve 1728 Revan Eyaleti Mufassal Tahrir Defterleri (Iğdır/Sürmeli kayıtlıdır).', '1828 Türkmençay sonrası Osmanlı 1831 sayımına girmedi; 1831/1842/1886 Rus Sürmeli (Surmali) kameral sayımları ve 1920 sonrası T.C. kütükleri esastır.', 'Oğuzların Üçok kolundan Iğdır boyunun adını taşıyan Aras ovası; Azerbaycan Türkleri, Karapapak/Terekeme ve Doğu Anadolu Kürt yerleşimleri.', 'BOA’da 1728 Revan Tahriri ile "Sürmeli", "Tuzluca" (Kulp), "Aralık" (Başköy) ve 1920 sonrası Cumhuriyet Arşivi iskân belgelerine bakın.'],
  ['77', 'Yalova', 'İzmit Müstakil Sancağı & Hüdavendigâr Vilayeti (Yalakabad Kazası)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Yalakabad ve Armutlu kayıtlı)', '1831 Nüfus Sayımı Yalakabad (Yalova) kazasında mevcuttur; 1878–1912 muhacir kayıtları çok yoğundur.', 'Osmanlı kuruluş dönemi Manav köyleri üzerine 19. yüzyıl sonu Kafkasya (Çerkes, Gürcü, Laz, Dağıstan) ve Balkan/Rumeli muhacir yerleşimleri.', 'BOA katalogunda "Yalakabad" (Yalova’nın eski adı), "Karamürsel", "Armutlu" ve Muhacirin İskân defterlerini tarayın.'],
  ['78', 'Karabük', 'Kastamonu Vilayeti / Kastamonu & Bolu Sancakları (Safranbolu, Eflani, Yenice, Eskipazar)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Taraklıborlu/Safranbolu, Eflani, Viranşehir eksiksiz)', '1831 Nüfus Sayımı Safranbolu ve Eflani’de son derece eksiksizdir.', 'Candaroğulları mirası Safranbolu’nun köklü ahilik-lonca ve Oğuz-Türkmen köy dokusu ile 1937 Demir-Çelik sonrası Anadolu’nun her yanından gelen sanayi göçü.', 'BOA katalogunda "Zağferanborlu" / "Taraklıborlu" (Safranbolu), "Eflani", "Viranşehir" (Eskipazar) ve "Ovacık" adlarını kullanın.'],
  ['79', 'Kilis', 'Halep Vilayeti / Halep Sancağı (Kilis Kazası)', 'Halep Eyaleti', '1530 (998 Numaralı Defter — Kilis ve Azaz kazaları çok detaylı kayıtlı)', '1831–1835 kayıtları kısmi olmakla birlikte 19. yy Halep Vilayeti Kilis nüfus defterleri ve şer’iyye sicilleri zengindir.', 'Canbolatoğulları mirası, Barak/Bayat/Beydili Türkmen oymakları, Halep-Antep ticaret hattının köklü şehir ve sınır köyleri.', 'BOA katalogunda "Kilis", "Azaz", "Polateli" ve "Halep Vilayeti" fonlarını birlikte tarayın.'],
  ['80', 'Osmaniye', 'Adana Vilayeti / Cebel-i Bereket Sancağı', 'Adana / Dulkadir Eyaleti', '1530 (998 Numaralı Defter — Kınık, Haruniye, Bahçe havzası kayıtlı)', '1831 kayıtları kısmi; 1865 Fırka-i Islahiye sonrası kurulan "Cebel-i Bereket" (Osmaniye/Yarpuz) sancağı iskân ve nüfus defterleri olağanüstü zengindir.', 'Oğuzların Kınık, Ulaşlı, Tecirli, Cerit ve Avşar Türkmen aşiretlerinin 1865’te yerleşik hayata geçirildiği Çukurova–Amanos geçiş kuşağı.', 'BOA katalogunda "Cebel-i Bereket", "Yarpuz", "Haruniye" (Düziçi), "Kadirli" (Kars-ı Zülkadriye) ve "Fırka-i Islahiye" terimlerini arayın.'],
  ['81', 'Düzce', 'Kastamonu Vilayeti / Bolu Sancağı (Üskübü / Konuralp & Düzce Kazası)', 'Anadolu Eyaleti', '1530 (438 Numaralı Anadolu Defteri — Konrapa/Üskübü, Akçaşehir/Akçakoca kayıtlı)', '1831 Nüfus Sayımı Üskübü (Konuralp) ve Akçakoca’da mevcut; 1864–1880 Kafkas/Balkan Muhacirin İskân defterleri Düzce’nin ana omurgasını oluşturur.', 'Konuralp Bey döneminden kalan Manav köyleri üzerine 1864 sonrası Çerkes, Abaza, Gürcü, Laz, Hemşin, Ordulu ve Balkan muhacirlerinin yerleştiği çok kültürlü Batı Karadeniz ovası.', 'BOA katalogunda "Üskübü" (Konuralp), "Düzce", "Akçaşehir" (Akçakoca), "Gölyaka" ve Muhacirin İskân kayıtlarını sorgulayın.']
];

const PROVINCES = PROVINCES_RAW.map(p => ({
  plate: p[0],
  name: p[1],
  ottomanAdmin: p[2],
  eyalet: p[3],
  tahrir1530: p[4],
  nufus1831: p[5],
  migrationLayers: p[6],
  archiveTip: p[7]
}));

const PROVINCE_MAP = new Map();
for (const prov of PROVINCES) {
  PROVINCE_MAP.set(normalizeAsciiFold(prov.name), prov);
  PROVINCE_MAP.set(prov.plate, prov);
}

function findProvince(input) {
  if (!input) return null;
  const raw = String(input).trim();
  const byExact = PROVINCE_MAP.get(normalizeAsciiFold(raw));
  if (byExact) return byExact;
  // Try stripping plate prefix like "25 - Erzurum"
  const cleaned = raw.replace(/^\d{1,2}\s*[-–·:\s]+\s*/, '');
  const byClean = PROVINCE_MAP.get(normalizeAsciiFold(cleaned));
  if (byClean) return byClean;
  // Partial match
  const norm = normalizeAsciiFold(cleaned);
  for (const prov of PROVINCES) {
    if (normalizeAsciiFold(prov.name).includes(norm) || norm.includes(normalizeAsciiFold(prov.name))) {
      return prov;
    }
  }
  return null;
}

// ============================================================================
// 2. TÜRKÇE SOYADI MORFOLOJİ & KÖK VERİTABANI (95+ KÖK & EK)
// ============================================================================
const SUFFIX_RULES = [
  {
    pattern: /(oğlu|oğulları)$/i,
    label: '-oğlu / -oğulları',
    category: 'Soy Bağı & Sülale Lakabı (Patronymic)',
    law1934Class: '1934 Soyadı Kanunu öncesi Osmanlı sülale lakabının ("...zâde" veya "...oğlu") doğrudan ya da sadeleştirilerek resmîleştirilmesi',
    explanation: 'Türkçe soyadlarında en kadim kalıptır. 1831 ve 1835 Osmanlı nüfus defterlerinde aileler genellikle "Filanoğlu" veya "...zâde" biçiminde kaydedildiğinden, 1934 sonrası bu kalıbı koruyan soyadları arşiv taramasında doğrudan hane/sülale lakabına bağlanma şansı en yüksek gruplardandır.'
  },
  {
    pattern: /(giller|gil)$/i,
    label: '-gil / -giller',
    category: 'Aile Topluluğu & Ağız Geleneği',
    law1934Class: 'Anadolu yerel ağızlarındaki aile/ocak topluluk ekinin 1934’te resmî soyadına dönüşmesi',
    explanation: 'Anadolu Türkçesinde "-gil / -giller" eki belirli bir hane reisine veya ocağa mensubiyeti ("...lerin evi / sülalesi") ifade eder; 2525 Sayılı Kanun’da yasaklanan aşiret/yabancı ırk adlarından ayrışarak yerli aile mensubiyeti kalıbı olarak tescil edilmiştir.'
  },
  {
    pattern: /(çek|çik|çık|çuk|çük|cek|cik|cık|cuk|cük)$/i,
    label: '-çek / -çik / -cek / -cik',
    category: 'Küçültme, Sevgi, Ağız Varyantı veya Nitelik Eki',
    law1934Class: '1934 Soyadı Kanunu — Kişisel Lakap, Nitelik veya Yerel Ağız Biçiminin Tescili',
    explanation: 'Türkçede "-çik / -cik / -çek / -cek" ekleri hem küçültme/sevgi/benzerlik anlamı taşır hem de özellikle Doğu ve Kuzeydoğu Anadolu ağızlarında (Erzurum, Kars, Bayburt, Erzincan) meslek, unvan veya fiziksel özellik bildiren lakaplara ("küçük pir / genç usta / ince yapılı / belirli bir nitelik taşıyan") eklenerek kalıplaşır. Ayrıca bazı durumlarda askerlik veya nüfus kaydı sırasında söylenişin yerel ağızla yazıya geçmesiyle (ör. -çik → -çek) kalıcı hâle gelmiştir.'
  },
  {
    pattern: /(cı|ci|cu|cü|çı|çi|çu|çü)$/i,
    label: '-cı / -ci / -çı / -çi',
    category: 'Meslek, Zanaat & Uğraş Bildiren Yapım Eki',
    law1934Class: '1934 Soyadı Kanunu — Meslek ve Zanaat Kökenli Soyadı Sınıfı',
    explanation: 'Türkçenin en işlevsel meslek yapım ekidir. 1844–1845 Osmanlı Temettüat (gelir/vergi) defterlerinde hane reislerinin geçim kaynağı ve esnaf loncası bu ekle kaydedildiği için, aile büyüklerinin 19. yüzyıldaki mesleki geçmişini doğrulamada güçlü bir dilbilimsel ipucu verir.'
  },
  {
    pattern: /(lı|li|lu|lü)$/i,
    label: '-lı / -li / -lu / -lü',
    category: 'Coğrafi Köken, Memleket veya Nitelik Eki',
    law1934Class: '1934 Soyadı Kanunu — Coğrafi Köken / Sıfat Sınıfı',
    explanation: 'Bir köye, kasabaya, coğrafi bölgeye veya belirgin bir niteliğe aidiyet bildirir. 1934 sonrasında göçmen (muhacir) veya başka bir vilayetten göçmüş ailelerin geldikleri eski yerleşimi yaşatmak amacıyla sıkça seçtikleri bir kalıptır.'
  },
  {
    pattern: /(er|eri)$/i,
    label: '-er',
    category: 'Yiğitlik, Askerlik & İnsan Unsuru Kökü',
    law1934Class: '1934 Soyadı Kanunu — Millî / Askerî ve Karakter Nitelikli Soyadı Sınıfı',
    explanation: 'Eski Türkçeden beri "yiğit, asker, olgun insan" anlamına gelen "-er" unsuru, 1934 Soyadı Kanunu sonrası nüfus memurları ve askerlik şubeleri tarafından verilen/önerilen soyadlarında en sık kullanılan Cumhuriyet dönemi yapılarından biridir.'
  },
  {
    pattern: /(kaya|taş|dağ|tepe|ova|dere|pınar|su|ırmak|çay|göl|deniz|orman|bağ|yurt|alan|köy|kale)$/i,
    label: 'Doğa & Coğrafya Unsuru',
    category: 'Tabiat, Dayanıklılık & Coğrafi Yerleşim Kalıbı',
    law1934Class: '1934 Soyadı Kanunu — Doğa ve Coğrafya Sembolizmi Sınıfı',
    explanation: '24 Aralık 1934 tarihli Soyadı Nizamnamesi sonrasında en çok tercih edilen kategoridir. Hem köy/yayla coğrafyasından (ör. Ballıtaş, Kayadibi, Akpınar) esinlenilerek hem de dayanıklılık ve köklülük sembolü olarak seçilmiştir.'
  },
  {
    pattern: /(demir|çelik|polat|tunç|altın|gümüş|bakır|kılıç|ok|yay|kalkan|süngü)$/i,
    label: 'Maden & Savunma Sembolizmi',
    category: 'Sağlamlık, Zanaat & Askerî Metafor',
    law1934Class: '1934 Soyadı Kanunu — Metanet ve Maden/Zanaat Sembolizmi',
    explanation: 'Demir, çelik ve polat gibi unsurlar hem Türk destan geleneğindeki sağlamlık simgesini hem de demircilik/madencilik zanaatlarını ya da askerlik hatıralarını yansıtır.'
  },
  {
    pattern: /(yılmaz|korkmaz|sönmez|dönmez|solmaz|şaşmaz|durmaz|ölmez|yorulmaz|bükülmez|eğilmez|yenilmez|almaz|vermez|tutmaz|bilmez)$/i,
    label: '-maz / -mez (Geniş Zaman Olumsuz Sıfat-Fiil)',
    category: 'Karakter, Direnç & Cumhuriyet Dönemi İdealizmi',
    law1934Class: '1934 Soyadı Kanunu — Karakter ve Metanet Bildiren Öz Türkçe Sınıfı',
    explanation: 'Türkçeye özgü geniş zaman olumsuz sıfat-fiil kalıbıyla türetilen bu soyadları, 1934–1936 döneminde özellikle Millî Mücadele ve Birinci Dünya Savaşı kuşağının direncini vurgulamak üzere yaygın biçimde benimsenmiştir.'
  },
  {
    pattern: /(soy|kan|türk|alp|han|bay|bey|tekin|turan|oğuz|boz)$/i,
    label: '-soy / -kan / -türk / -alp / -han / -bay / -tekin',
    category: 'Eski Türkçe Unvan & Tarihsel Köken Yankısı',
    law1934Class: '1934 Soyadı Kanunu — Tarihsel & Öz Türkçe İhya Sınıfı',
    explanation: '1934 Soyadı Kanunu ile rütbe/imtiyaz bildiren eski unvanlar (Paşa, Bey, Efendi, Ağa) resmî sıfat olarak kaldırılırken, Türk Dil Kurumu’nun da etkisiyle Eski Türkçe ve Orhun/Oğuz geleneğinden gelen "-soy, -kan, -alp, -tekin, -han, -türk" unsurları yeni soyadlarında yoğun biçimde kullanılmıştır.'
  },
  {
    pattern: /(man|men)$/i,
    label: '-man / -men',
    category: 'Nitelik, Büyüklük veya Türkmen Geleneği Eki',
    law1934Class: '1934 Soyadı Kanunu — Nitelik / Tarihsel Köken Sınıfı',
    explanation: 'Türkçede "-man / -men" eki (Türkmen, Karaman, Kocaman, Şişman, Düşman, Akman) hem belirgin bir niteliği pekiştirir hem de tarihsel Anadolu beylik ve boy adlandırmalarında sıkça görülür.'
  },
  {
    pattern: /(ar|er|ır|ir|ur|ür)$/i,
    label: 'Fiil Köklü Geniş Zaman / Ortaç Yapısı',
    category: 'Eylem ve Süreklilik Bildiren Soyadı',
    law1934Class: '1934 Soyadı Kanunu — Öz Türkçe Eylem/Dilek Sınıfı',
    explanation: 'Türkçe fiil köklerinden türeyen (Yaşar, Bakar, Akar, Koşar, Uçar, Çakar, Sever) soyadları, 1934 döneminde hem sade Türkçe üretkenliğini hem de aileye dair temenni veya belirgin bir huyu yansıtır.'
  }
];

const ROOT_LEXICON = [
  // Manevi, Unvan, Tarihsel & Ağız Kökleri (Pir dahil!)
  { key: 'pir', display: 'Pir / Pîr', origin: 'Farsça kökenli olup Anadolu Türkçesine Selçuklu döneminden beri tamamen yerleşmiş tarihî sözcük', meaning: 'Yaşlı bilge, ocak/tarikat kurucusu, bir zanaatın (loncanın) en kıdemli ustası, saygın büyük; Anadolu ağızlarında ayrıca "pirçek / perçem" (alın saçı, zülüf) kelimesiyle fonetik/ağız etkileşimi de görülür.', layer: 'Lonca/Ahilik ustalığı, ocak/manevi saygınlık veya Doğu Anadolu ağızlarında "pirçek/perçem" (alın saçı, saç tutamı) lakabı.' },
  { key: 'pirçek', display: 'Pirçek (Perçem / Ağız Varyantı)', origin: 'Anadolu & Doğu Anadolu Türkçesi ağız sözlüğü (TDK Derleme Sözlüğü)', meaning: 'Doğu Anadolu (özellikle Erzurum, Erzincan, Kars, Bayburt, Sivas, Elazığ) ve Azerbaycan Türkçesinde "pirçek / pürçek / birçek" sözcüğü "saç tutamı, perçem, zülüf, alın saçı, püskül" anlamına gelir; aynı zamanda "pir" (usta/bilge) + "-çek" (küçültme/nitelik) morfolojisiyle de çift katmanlı okunabilir.', layer: 'TDK Derleme Sözlüğü’nde özellikle Erzurum ve Doğu Anadolu’da canlı olarak belgelenen özgün yerel sözcük/lakap; askerlikte veya 1934 kaydında fiziksel bir özellikten (saç/perçem) ya da aile lakabından verilmiş olması dilbilimsel olarak çok güçlü bir olasılıktır.' },
  { key: 'perçem', display: 'Perçem', origin: 'Farsça → Osmanlı Türkçesi', meaning: 'Alın üzerine düşen saç tutamı, tuğ püskülü.', layer: 'Fiziksel lakap veya tuğ/sancak geleneği yankısı.' },
  { key: 'dede', display: 'Dede', origin: 'Eski Türkçe (dede/ata)', meaning: 'Aile büyüğü, saygın yaşlı, ocak lideri.', layer: 'Aile içi saygınlık lakabı veya Alevi-Bektaşi/Ahilik geleneği.' },
  { key: 'baba', display: 'Baba', origin: 'Türkçe', meaning: 'Ata, koruyucu, tekke büyüğü.', layer: 'Tarihsel lakap ve saygı unvanı.' },
  { key: 'hacı', display: 'Hacı', origin: 'Arapça → Osmanlı Türkçesi', meaning: 'Hac ibadetini yerine getirmiş kişi; 19. yy Osmanlı defterlerinde çok sık görülen hane ön adı.', layer: 'Osmanlı nüfus ve temettüat defterlerinde aile kolunu ayıran en güçlü ön-lakap işaretlerinden biri.' },
  { key: 'molla', display: 'Molla', origin: 'Arapça (mevlâ) → Osmanlı Türkçesi', meaning: 'Medrese eğitimi görmüş kişi, hukuk/din bilgini, köy okuryazarı.', layer: 'Osmanlı köy ve kasabalarında okuryazarlık ve ilmiye sınıfı lakabı.' },
  { key: 'hoca', display: 'Hoca', origin: 'Farsça (hâce) → Osmanlı Türkçesi', meaning: 'Öğretmen, bilgin, tüccar büyüğü.', layer: 'Eğitim ve meslek kökenli aile lakabı.' },
  { key: 'kadı', display: 'Kadı', origin: 'Arapça → Osmanlı Hukuk Terimi', meaning: 'Osmanlı kazasının yargıcı ve idari amiri.', layer: 'İlmiye/yargı görevi kökenli tarihsel sülale lakabı.' },
  { key: 'imam', display: 'İmam', origin: 'Arapça → Osmanlı Türkçesi', meaning: 'Cemaat önderi, mahalle/köy temsilcisi (Osmanlı’da muhtarlık öncesi mahalle kaydı tutan görevli).', layer: 'Mahalle ve köy idaresi geleneği.' },
  { key: 'seyit', display: 'Seyit / Seyyid', origin: 'Arapça → Osmanlı Türkçesi', meaning: 'Saygın önder, nakibüleşraf kayıtlarıyla ilişkili tarihî unvan.', layer: 'Tarihsel saygı ve şecere geleneği.' },
  { key: 'eren', display: 'Eren', origin: 'Eski Türkçe (er- fiilinden)', meaning: 'Olgunlaşmış kişi, gönül eri, alp-eren.', layer: 'Anadolu’nun yerleşim ve manevi tarihinden gelen öz Türkçe kök.' },
  { key: 'abdal', display: 'Abdal', origin: 'Arapça → Anadolu Tasavvuf & Folklor Geleneği', meaning: 'Derviş, gezgin ozan, gönül eri.', layer: 'Anadolu müzik, ozanlık ve tasavvuf geleneği.' },
  { key: 'gazi', display: 'Gazi', origin: 'Arapça → Osmanlı Askerî Geleneği', meaning: 'Savaştan sağ dönen muharip, kahraman.', layer: '1877–1922 arası savaşlarda cephe görmüş dedelere verilen onur lakabı.' },
  { key: 'çavuş', display: 'Çavuş', origin: 'Eski Türkçe (çavuş — habercilik/komuta)', meaning: 'Askerî astsubay rütbesi, Osmanlı divan görevlisi.', layer: 'Askerlik hizmeti veya Osmanlı teşkilat görevinden kalma lakap.' },
  { key: 'onbaşı', display: 'Onbaşı', origin: 'Türkçe (on + başı)', meaning: 'On askerden sorumlu manga komutanı.', layer: 'Askerî hizmet kökenli aile lakabı.' },
  { key: 'yüzbaşı', display: 'Yüzbaşı', origin: 'Türkçe (yüz + başı)', meaning: 'Bölük komutanı.', layer: 'Askerî rütbe kökenli sülale lakabı.' },
  { key: 'ağa', display: 'Ağa', origin: 'Eski Türkçe (aka/ağa)', meaning: 'Büyük kardeş, yerel eşraf, askeri birlik amiri.', layer: '1934’te resmî unvan olarak kaldırıldığı için sıklıkla bileşik soyadları içinde yaşatılmıştır.' },
  { key: 'paşa', display: 'Paşa', origin: 'Türkçe (baş ağa / beşe)', meaning: 'Üst düzey Osmanlı askerî/mülkî unvanı.', layer: 'Tarihsel rütbe veya halk arasında saygı/fiziksel lakap.' },
  { key: 'bey', display: 'Bey / Beg', origin: 'Eski Türkçe (beg)', meaning: 'Boy lideri, yönetici, saygın kişi.', layer: 'Eski Türkçe yönetim geleneği.' },
  // Renkler & Yön Sembolizmi (Türk kozmolojisi!)
  { key: 'kara', display: 'Kara', origin: 'Eski Türkçe', meaning: 'Siyah rengin ötesinde Türk kültüründe "büyük, güçlü, kuzey, kara toprağa ait, köklü" anlamlarını taşır (ör. Karahanlı, Karakeçili, Karamanoğlu).', layer: 'Eski Türk yön-renk kozmolojisi ve fiziksel/karakter lakabı.' },
  { key: 'ak', display: 'Ak', origin: 'Eski Türkçe', meaning: 'Beyaz, temiz, dürüst, batı yönü (ör. Akkoyunlu, Akdeniz).', layer: 'Eski Türk renk kozmolojisi ve dürüstlük/saflık vurgusu.' },
  { key: 'kızıl', display: 'Kızıl', origin: 'Eski Türkçe', meaning: 'Kırmızı, güney yönü, demir/toprak rengi (ör. Kızılırmak, Kızılcahamam).', layer: 'Coğrafi yer adları ve Oğuz yerleşim izleri.' },
  { key: 'sarı', display: 'Sarı', origin: 'Eski Türkçe (sarığ)', meaning: 'Sarı renk, merkez yönü, sarışın fiziksel özellik (ör. Sarıkeçili).', layer: 'Fiziksel lakap veya Yörük aşiret/yer adı yankısı.' },
  { key: 'gök', display: 'Gök', origin: 'Eski Türkçe (kök)', meaning: 'Gökyüzü, mavi, doğu yönü, yücelik (ör. Göktürk, Göksu).', layer: 'Eski Türk kozmolojisi ve tabiat sembolizmi.' },
  { key: 'boz', display: 'Boz', origin: 'Eski Türkçe', meaning: 'Kül rengi, bozkır toprağı, işlenmemiş tabiat (ör. Bozok, Bozulus).', layer: 'Bozkır kültürü ve Oğuz Bozok kolu yankısı.' },
  { key: 'al', display: 'Al', origin: 'Eski Türkçe', meaning: 'Parlak kırmızı, sancak rengi, seçkinlik.', layer: 'Sancak ve renk sembolizmi.' },
  { key: 'yeşil', display: 'Yeşil', origin: 'Eski Türkçe (yaşıl)', meaning: 'Doğa, bereket, yayla ve orman.', layer: 'Tabiat ve coğrafya sembolizmi.' },
  // Hayvan / Totem / Doğa Sembolleri
  { key: 'kurt', display: 'Kurt', origin: 'Eski Türkçe', meaning: 'Türk destan geleneğinin yol gösterici ve direnç sembolü (Bozkurt).', layer: 'Destansı sembolizm ve yiğitlik vurgusu.' },
  { key: 'aslan', display: 'Aslan / Arslan', origin: 'Eski Türkçe (arslan)', meaning: 'Güç, cesaret, Selçuklu hükümdarlık unvanı (Alp Arslan).', layer: 'Tarihsel unvan ve cesaret sembolizmi.' },
  { key: 'arslan', display: 'Arslan', origin: 'Eski Türkçe', meaning: 'Aslan’ın tarihî ve edebi biçimi; Selçuklu/Oğuz geleneğinde hükümdar ve alp unvanı.', layer: 'Klasik Türk onomastiğinin en köklü unsurlarından biri.' },
  { key: 'şahin', display: 'Şahin', origin: 'Farsça → Osmanlı Türkçesi', meaning: 'Yırtıcı kuş, keskin görüş, hız; Oğuz boy ongun (totem) geleneğiyle örtüşen yırtıcı kuş sembolizmi.', layer: 'Ongun/yırtıcı kuş sembolizmi ve cesaret metaforu.' },
  { key: 'doğan', display: 'Doğan', origin: 'Eski Türkçe (toğan)', meaning: 'Avcı yırtıcı kuş (Oğuz boy ongun geleneği) ve "güneş gibi doğan".', layer: 'Eski Türk yırtıcı kuş adlandırması.' },
  { key: 'kartal', display: 'Kartal', origin: 'Eski Türkçe', meaning: 'Yükseklik, hâkimiyet, Selçuklu çift başlı kartal sembolü.', layer: 'Hâkimiyet ve tabiat sembolizmi.' },
  { key: 'koç', display: 'Koç', origin: 'Eski Türkçe', meaning: 'Yiğit, önder, hayvancılık ve Akkoyunlu/Karakoyunlu koçbaşı mezar taşı geleneği.', layer: 'Yiğitlik ve konar-göçer yayla kültürü.' },
  { key: 'kaplan', display: 'Kaplan', origin: 'Eski Türkçe', meaning: 'Çeviklik, güç, cesaret.', layer: 'Yiğitlik ve doğa sembolizmi.' },
  { key: 'boğa', display: 'Boğa / Buga', origin: 'Eski Türkçe (buka)', meaning: 'Güç, dayanıklılık; Dede Korkut geleneğinde yiğitlik unvanı (Boğaç Han).', layer: 'Destansı güç ve kırsal üretim kültürü.' },
  { key: 'ceyhan', display: 'Ceyhan', origin: 'Coğrafi nehir adı', meaning: 'Çukurova’nın büyük nehri.', layer: 'Coğrafi/bölgesel aidiyet.' },
  { key: 'turna', display: 'Turna', origin: 'Eski Türkçe', meaning: 'Anadolu türkülerinde ve Alevi-Bektaşi geleneğinde haberci, zarafet ve göç kuşu.', layer: 'Anadolu halk kültürü ve folklor mirası.' },
  // Meslek & Zanaat Kökleri
  { key: 'demirci', display: 'Demirci', origin: 'Türkçe (demir + -ci)', meaning: 'Demir işleyen usta; geleneksel Türk toplumunda stratejik zanaat.', layer: '1844 Temettüat defterlerinde doğrudan takip edilebilen meslek sülalesi.' },
  { key: 'demir', display: 'Demir', origin: 'Eski Türkçe (temür)', meaning: 'Sağlamlık, direnç, demir işleme zanaatı.', layer: 'Metanet ve zanaat sembolizmi.' },
  { key: 'çelik', display: 'Çelik', origin: 'Türkçe', meaning: 'Sertleştirilmiş demir, dayanıklılık.', layer: '1934 sonrası en sık seçilen sağlamlık soyadlarından biri.' },
  { key: 'polat', display: 'Polat', origin: 'Farsça (pûlâd) → Anadolu Türkçesi', meaning: 'Su verilmiş sert çelik; Doğu Anadolu ve halk hikâyelerinde yiğitlik simgesi.', layer: 'Dayanıklılık ve destansı güç.' },
  { key: 'çiftçi', display: 'Çiftçi', origin: 'Farsça-Türkçe (çift + -çi)', meaning: 'Toprak işleyen rençber, köy ekonomisinin omurgası.', layer: '19. yy Temettüat defterlerinde "erbâb-ı ziraat" kaydıyla örtüşen meslek soyadı.' },
  { key: 'çoban', display: 'Çoban', origin: 'Farsça → Anadolu Türkçesi', meaning: 'Sürü güden, yayla ve hayvancılık kültürünün taşıyıcısı.', layer: 'Yaylacılık/Yörük ekonomisi ve dürüstlük metaforu.' },
  { key: 'avcı', display: 'Avcı', origin: 'Türkçe (av + -cı)', meaning: 'Avcılık yapan, nişancı; Osmanlı’da avcı birlikleri (şikâr) geleneği.', layer: 'Meslek, nişancılık veya askerî birlik hatırası.' },
  { key: 'balcı', display: 'Balcı', origin: 'Türkçe (bal + -cı)', meaning: 'Arıcılık ve bal ticaretiyle uğraşan aile.', layer: 'Kırsal üretim ve zanaat geçmişi.' },
  { key: 'bakırcı', display: 'Bakırcı', origin: 'Türkçe (bakır + -cı)', meaning: 'Bakır kap işleyen şehir/çarşı esnafı.', layer: 'Osmanlı lonca zanaatı.' },
  { key: 'kalaycı', display: 'Kalaycı', origin: 'Türkçe', meaning: 'Bakır kapları kalaylayan zanaatkâr.', layer: 'Gezici veya çarşı esnafı geleneği.' },
  { key: 'terzi', display: 'Terzi', origin: 'Farsça (derzî) → Osmanlı Türkçesi', meaning: 'Giysi diken esnaf.', layer: 'Şehir ve kasaba zanaat loncası.' },
  { key: 'berber', display: 'Berber', origin: 'İtalyanca → Osmanlı Türkçesi', meaning: 'Saç-sakal kesen, eski dönemlerde küçük cerrahi/sülük işlemi de yapan esnaf.', layer: 'Osmanlı çarşı esnafı geleneği.' },
  { key: 'ekmekçi', display: 'Ekmekçi', origin: 'Türkçe', meaning: 'Fırıncı, ekmek üreten esnaf.', layer: 'Temel gıda loncası.' },
  { key: 'kasap', display: 'Kasap', origin: 'Arapça → Osmanlı Türkçesi', meaning: 'Et ticareti yapan esnaf.', layer: 'Osmanlı celebkeşan ve çarşı esnafı.' },
  { key: 'değirmenci', display: 'Değirmenci', origin: 'Türkçe', meaning: 'Su veya yel değirmeni işleten usta.', layer: '1530 Tahrir ve 1844 Temettüat’ta vergi kalemi olarak kayıtlı (âsiyâb) meslek.' },
  { key: 'marangoz', display: 'Marangoz', origin: 'İtalyanca → Osmanlı Türkçesi', meaning: 'Ahşap ustası, dülger.', layer: 'Zanaat ve yapı ustalığı.' },
  { key: 'dülger', display: 'Dülger', origin: 'Farsça → Osmanlı Türkçesi', meaning: 'Ahşap ev ve çatı ustası.', layer: 'Geleneksel Anadolu yapı ustalığı.' },
  { key: 'nalbant', display: 'Nalbant', origin: 'Arapça-Farsça → Osmanlı Türkçesi', meaning: 'At ve binek hayvanlarına nal çakan usta.', layer: 'Osmanlı menzil ve ulaşım ağının vazgeçilmez zanaatı.' },
  { key: 'semerci', display: 'Semerci', origin: 'Türkçe', meaning: 'Yük hayvanlarına semer yapan esnaf.', layer: 'Kervan ve kasaba ticaret geleneği.' },
  { key: 'tüfekçi', display: 'Tüfekçi', origin: 'Türkçe', meaning: 'Silah ustası veya Osmanlı saray/taşra tüfekçi muhafızı.', layer: 'Zanaat veya güvenlik görevi kökeni.' },
  { key: 'katip', display: 'Kâtip / Katip', origin: 'Arapça → Osmanlı Bürokrasi Terimi', meaning: 'Yazıcı, mahkeme/devlet dairesi kâtibi.', layer: 'Okuryazar bürokrasi ailesi.' },
  { key: 'yazıcı', display: 'Yazıcı', origin: 'Türkçe', meaning: 'Kâtip, defter tutucu; özellikle Karadeniz ve Anadolu’da köklü sülale lakabı.', layer: 'Okuryazarlık ve defter kâtipliği geleneği.' },
  { key: 'kuyumcu', display: 'Kuyumcu', origin: 'Türkçe (kuy- eritmek)', meaning: 'Altın ve gümüş işleyen usta.', layer: 'Şehir lonca esnafı.' },
  // Doğa, Kozmoloji & Coğrafya Kökleri
  { key: 'kaya', display: 'Kaya', origin: 'Eski Türkçe', meaning: 'Sert, yıkılmaz taş kütlesi; dayanıklılık simgesi.', layer: 'Türkiye’nin en yaygın öz Türkçe doğa soyadlarından biri.' },
  { key: 'taş', display: 'Taş', origin: 'Eski Türkçe (tâş)', meaning: 'Sağlamlık, kalıcılık, taş ustalığı veya taşlı coğrafya (ör. Ballıtaş, Aktaş).', layer: 'Coğrafya ve sağlamlık sembolizmi.' },
  { key: 'dağ', display: 'Dağ', origin: 'Eski Türkçe (tağ)', meaning: 'Yücelik, sığınak, yayla kültürü.', layer: 'Anadolu’nun dağ-yayla coğrafyası.' },
  { key: 'yıldız', display: 'Yıldız', origin: 'Eski Türkçe (yultuz)', meaning: 'Göksel ışık, rehberlik, bayrak sembolü.', layer: 'Kozmolojik ve millî sembolizm.' },
  { key: 'ay', display: 'Ay', origin: 'Eski Türkçe', meaning: 'Aydınlık, güzellik, hilal sembolü.', layer: 'Kozmolojik ve Cumhuriyet dönemi idealizmi.' },
  { key: 'güneş', display: 'Güneş', origin: 'Eski Türkçe (kün)', meaning: 'Işık, sıcaklık, dirilik.', layer: 'Tabiat ve aydınlık sembolizmi.' },
  { key: 'aydın', display: 'Aydın', origin: 'Türkçe', meaning: 'Işıklı, bilgili, açık görüşlü; ayrıca Ege’de Aydınoğulları/Aydın vilayeti adı.', layer: 'Aydınlanma ideali veya coğrafi/tarihsel yankı.' },
  { key: 'yıldırım', display: 'Yıldırım', origin: 'Türkçe', meaning: 'Hız, çarpıcı güç; Osmanlı tarihinde Yıldırım Bayezid anımsatması.', layer: 'Doğa gücü ve tarihî çağrışım.' },
  { key: 'şimşek', display: 'Şimşek', origin: 'Türkçe', meaning: 'Anî parıltı, hız ve enerji.', layer: 'Doğa olayı sembolizmi.' },
  { key: 'bulut', display: 'Bulut', origin: 'Eski Türkçe', meaning: 'Bereket, gökyüzü, yükseklik.', layer: 'Doğa sembolizmi.' },
  { key: 'toprak', display: 'Toprak', origin: 'Eski Türkçe', meaning: 'Vatan, bereket, köklülük.', layer: 'Kırsal aidiyet ve vatan sembolizmi.' },
  { key: 'deniz', display: 'Deniz', origin: 'Eski Türkçe (tengiz)', meaning: 'Enginlik, bereket, sahil kültürü.', layer: 'Tabiat ve enginlik metaforu.' },
  { key: 'pınar', display: 'Pınar', origin: 'Türkçe (bıngar)', meaning: 'Kaynak suyu, hayat kaynağı.', layer: 'Köy/yayla coğrafyası ve bereket sembolü.' },
  { key: 'ateş', display: 'Ateş', origin: 'Farsça → Anadolu Türkçesi', meaning: 'Ocak ateşi, canlılık, enerji.', layer: 'Ocak ve dinamizm sembolizmi.' },
  { key: 'ışık', display: 'Işık', origin: 'Eski Türkçe (yaşuk)', meaning: 'Aydınlık, bilgi, yol göstericilik.', layer: 'Cumhuriyet dönemi aydınlanma teması.' },
  { key: 'gül', display: 'Gül', origin: 'Farsça → Osmanlı Türkçesi', meaning: 'Çiçek, zarafet, Anadolu edebiyatında gönül sembolü.', layer: 'Estetik ve kültürel sembolizm.' },
  { key: 'çiçek', display: 'Çiçek', origin: 'Eski Türkçe (çeçek)', meaning: 'Bahar, tazelik, güzellik.', layer: 'Tabiat ve zarafet.' },
  { key: 'can', display: 'Can', origin: 'Farsça → Anadolu Türkçesi', meaning: 'Yaşam, ruh, samimiyet.', layer: 'İnsani sıcaklık ve tasavvufi yankı.' },
  // Karakter, Fiziksel Lakap & Boy/Tarih Kökleri
  { key: 'yılmaz', display: 'Yılmaz', origin: 'Türkçe (yıl- + -maz)', meaning: 'Geri adım atmayan, cesur, dirençli.', layer: 'Türkiye’nin en yaygın Cumhuriyet dönemi karakter soyadı.' },
  { key: 'çetin', display: 'Çetin', origin: 'Türkçe', meaning: 'Zorlu, sağlam, kolay eğilmeyen.', layer: 'Karakter dayanıklılığı.' },
  { key: 'sağlam', display: 'Sağlam', origin: 'Türkçe', meaning: 'Güçlü, güvenilir, sarsılmaz.', layer: 'Karakter ve güven sembolü.' },
  { key: 'keskin', display: 'Keskin', origin: 'Türkçe', meaning: 'Net, hızlı, zeki; ayrıca İç Anadolu’da tarihî Keskin kazası adı.', layer: 'Karakter niteliği veya coğrafi köken.' },
  { key: 'yücel', display: 'Yücel', origin: 'Türkçe (yüce + -l)', meaning: 'Yükselmek, değer kazanmak.', layer: '1934 öz Türkçe temenni soyadı.' },
  { key: 'uzun', display: 'Uzun', origin: 'Eski Türkçe', meaning: 'Uzun boylu (fiziksel lakap); ayrıca Akkoyunlu hükümdarı Uzun Hasan gibi tarihî kullanım.', layer: 'Fiziksel özellik kökenli en yaygın Osmanlı lakaplarından biri.' },
  { key: 'küçük', display: 'Küçük', origin: 'Eski Türkçe (kiçig)', meaning: 'Yaşça veya boyca küçük, ailenin genç kolu.', layer: 'Osmanlı nüfus kayıtlarında aynı köyden iki kolu ayırmak için sık kullanılan lakap.' },
  { key: 'büyük', display: 'Büyük', origin: 'Eski Türkçe (bedük)', meaning: 'Ailenin büyük kolu, kıdemli hane.', layer: 'Hane kolu ayrımı ve fiziksel lakap.' },
  { key: 'genç', display: 'Genç', origin: 'Türkçe', meaning: 'Dinç, taze; ayrıca Bingöl’de tarihî Genç sancağı adı.', layer: 'Nitelik veya coğrafi yankı.' },
  { key: 'yaşar', display: 'Yaşar', origin: 'Türkçe (yaşa- + -r)', meaning: 'Uzun ömürlü olsun temennisiyle konulan geleneksel ad/soyadı.', layer: 'Geleneksel Türk koruyucu adlandırma kültürü.' },
  { key: 'duran', display: 'Duran', origin: 'Türkçe (dur- + -an)', meaning: 'Hayatta kalan, sebat eden, yerleşik kalan.', layer: 'Koruyucu adlandırma ve yerleşiklik.' },
  { key: 'kılıç', display: 'Kılıç', origin: 'Eski Türkçe (kılınç)', meaning: 'Keskinlik, adalet, muhariplik.', layer: 'Askerî/tarihsel sembolizm.' },
  { key: 'türk', display: 'Türk', origin: 'Eski Türkçe (türük — güçlü/töreli)', meaning: 'Millî kimlik ve 1934 Soyadı Kanunu’nun en yoğun benimsenen köklerinden biri.', layer: 'Cumhuriyet dönemi kimlik vurgusu.' },
  { key: 'oğuz', display: 'Oğuz', origin: 'Eski Türkçe (ok + -uz)', meaning: 'Anadolu’yu yurt tutan 24 boyluk tarihsel Türkmen federasyonunun adı.', layer: 'Tarihsel boy ve kimlik bilinci.' },
  { key: 'kayı', display: 'Kayı', origin: 'Eski Türkçe (sağlam/güçlü)', meaning: '24 Oğuz boyundan Bozok koluna bağlı boy; Anadolu’da çok sayıda köy adına yansımıştır.', layer: 'Oğuz boy adı yankısı (bireysel boy kanıtı değil, tarihsel/onomastik bağlam).' },
  { key: 'avşar', display: 'Avşar / Afşar', origin: 'Eski Türkçe (çevik/avcı)', meaning: '24 Oğuz boyundan biri; özellikle Orta Anadolu, Toroslar ve Çukurova’da yoğun yerleşim izi taşır.', layer: 'Oğuz boy adı / tarihsel yerleşim yankısı.' },
  { key: 'bayat', display: 'Bayat', origin: 'Eski Türkçe (devletli/nimeti bol)', meaning: '24 Oğuz boyundan biri; Anadolu’da en fazla köy adına sahip Oğuz boylarındandır.', layer: 'Oğuz boy adı / coğrafi yerleşim yankısı.' },
  { key: 'çepni', display: 'Çepni', origin: 'Eski Türkçe (düşmanla savaşan yiğit)', meaning: '24 Oğuz boyundan Üçok koluna bağlı boy; Doğu Karadeniz’den Ege’ye geniş tarihî yayılım gösterir.', layer: 'Oğuz boy adı / bölgesel tarih yankısı.' },
  { key: 'yörük', display: 'Yörük', origin: 'Türkçe (yürü- + -k)', meaning: 'Anadolu ve Rumeli’de konar-göçer yaylak-kışlak hayatı süren Oğuz-Türkmen toplulukları.', layer: 'Konar-göçer Türkmen kültürü.' },
  { key: 'türkmen', display: 'Türkmen', origin: 'Eski Türkçe', meaning: 'İslamiyet sonrası Oğuz boylarının tarihî adı.', layer: 'Tarihsel kimlik ve yerleşim mirası.' },
  { key: 'turan', display: 'Turan', origin: 'Tarihsel coğrafya terimi', meaning: 'Orta Asya Türk yurtlarını ifade eden klasik adlandırma.', layer: '1934 sonrası tarihî/kültürel idealizm.' },
  { key: 'şeker', display: 'Şeker', origin: 'Farsça → Osmanlı Türkçesi', meaning: 'Tatlı dilli, güler yüzlü lakap veya şekerleme esnaflığı.', layer: 'Karakter lakabı veya zanaat.' },
  { key: 'bal', display: 'Bal', origin: 'Eski Türkçe', meaning: 'Tatlılık, bereket, arıcılık.', layer: 'Bereket ve kırsal üretim.' },
  { key: 'öz', display: 'Öz', origin: 'Eski Türkçe', meaning: 'Asıl, saf, içten, kendi özü; ayrıca Anadolu’da "vadi/dere yatağı" anlamında yer adlarında geçer.', layer: '1934 Soyadı Kanunu’nun en üretken öz Türkçe ön-eki (Öztürk, Özdemir, Özkan).' },
  { key: 'tunc', display: 'Tunç', origin: 'Türkçe', meaning: 'Bakır-kalay alaşımı, dayanıklılık.', layer: 'Maden ve sağlamlık sembolizmi.' },
  { key: 'tunç', display: 'Tunç', origin: 'Türkçe', meaning: 'Bakır-kalay alaşımı, dayanıklılık.', layer: 'Maden ve sağlamlık sembolizmi.' }
];

// ============================================================================
// 3. AİLE NOTU / GÖÇ BİLGİSİ ANALİZ MOTORU
// ============================================================================
const FAMILY_NOTE_PATTERNS = [
  {
    id: 'military',
    regex: /(asker|askerlik|seferberlik|çanakkale|savaş|harb|cephe|gazi|şehit|yedek|terhis|komutan|kışla)/i,
    badge: 'Askerî Kayıt & Seferberlik İzleği',
    title: 'Askerlikte Verilen Soyadı / Askerî Arşiv İpucu',
    insight: '1934 Soyadı Kanunu yürürlüğe girdiğinde (2 Ocak 1935) askerde bulunan veya 1914–1922 seferberlik döneminden kalma lakaplarla anılan pek çok yurttaşın soyadı, birlik yazıcıları ya da askerlik şubesi kayıtları üzerinden nüfusa tescil edilmiştir. Bu nedenle aynı köyden kardeşlerin bile farklı soyadları taşıdığı ("kardeş soyadı ayrışması") sıkça görülür.',
    actionStep: 'e-Devlet’te dedenizin baba adı ve doğum yılını teyit ettikten sonra, aynı köyde aynı baba adına kayıtlı diğer kardeş/amca kollarının farklı bir soyadı alıp almadığını kontrol edin; ayrıca MSB Arşiv ve Askerî Tarih Daire Başkanlığı (msb.gov.tr) şehit/gazi/seferberlik sorgusunu tarayın.'
  },
  {
    id: 'mubadele',
    regex: /(mübadele|1924|1923|selanik|drama|kavala|girit|yanya|kesriye|serez|vodina|florina|karacaova|midilli|lazan|lozan)/i,
    badge: '1923–1924 Mübadele Arşivi',
    title: 'Lozan Mübadelesi & Tasfiye Talepnamesi İpucu',
    insight: '1923–1924 Türk-Yunan Nüfus Mübadelesi ile gelen aileler, yalnızca normal nüfus kütüklerinde değil, Devlet Arşivleri Cumhuriyet Arşivi’ndeki "Toprak ve İskân Genel Müdürlüğü (272.0.0.2)" fonu ve "Tasfiye Talepnameleri" içinde geldikleri köy, bıraktıkları mülk ve gemi/vapur listeleriyle ayrıntılı biçimde kayıtlıdır.',
    actionStep: 'katalog.devletarsivleri.gov.tr üzerinde "Cumhuriyet Arşivi" sekmesini seçip dedenizin adı + geldiği kaza/köy adı + "mübadil" veya "tasfiye talepnamesi" kelimeleriyle tarama yapın.'
  },
  {
    id: 'balkan',
    regex: /(balkan|rumeli|bulgar|bulgaristan|makedon|makedonya|bosna|arnavut|kosova|prizren|üsküp|filibe|şumnu|razgrad|kırcaali|deliorman|dobruca|romanya|yugoslav|93 harbi|1877|1912|muhacir|macır|göçmen)/i,
    badge: 'Rumeli & Balkan Muhaceret İzleği',
    title: 'Balkan Muhacirleri & İskân Defterleri İpucu',
    insight: '1877–1878 (93 Harbi), 1912–1913 Balkan Savaşları ve Cumhuriyet dönemi Balkan göçleri sırasında gelen ailelerin büyük bölümü Osmanlı Muhacirin Komisyonu defterlerine ve iskân edildikleri vilayetlerin yeni kurulan muhacir köylerine kaydedilmiştir.',
    actionStep: 'BOA katalogunda "Muhacirin Komisyonu (A.MKT.MHM / DH.MKT / İ.DH)" fonlarında göç edilen eski Balkan kazası ve yeni yerleşilen Anadolu köyünün adını birlikte arayın.'
  },
  {
    id: 'caucasus',
    regex: /(kafkas|çerkes|abaza|gürcü|batum|artvin|ahıska|karapapak|terekeme|dağıstan|çeçen|oset|laz|kırım|tatar|nogay|1864|1878|azerbaycan|revan|erivan)/i,
    badge: 'Kafkasya & Kırım Muhaceret İzleği',
    title: 'Kafkas / 93 Harbi / Kırım Muhacir Kayıtları İpucu',
    insight: '1864 Büyük Kafkas Sürgünü ve 1877–1878 (93 Harbi) Batum-Kars-Ardahan muhacereti sonrasında Anadolu’ya yerleşen aileler, çoğu zaman eski memleket veya kabile/vadi adlarını mahalle/köy kayıtlarına taşımıştır. e-Devlet kayıtları bu ailelerde genellikle 1880’lerdeki ilk Anadolu iskânında başlar.',
    actionStep: 'BOA katalogunda "Muhacir" + iskân edilen köy/kaza adı ile tarama yapın; 1878 sonrası Batum/Kars/Ardahan kökenliyseniz 1835 Çıldır/Erzurum NFS.d defterlerini de kontrol edin.'
  },
  {
    id: 'village',
    regex: /(köy|köyü|mahalle|yayla|mezra|oba|bucak|nahiye)/i,
    badge: 'Yerel Köy & Toponimi (Yer Adı) İzleği',
    title: 'Köy Adı Değişiklikleri & Eski Ad Eşleştirmesi',
    insight: 'Türkiye’de 1940–1980 yılları arasında binlerce köyün adı değiştirildiğinden, bugünkü köy adıyla 1831/1835 Osmanlı defterlerinde doğrudan sonuç çıkmayabilir. Eski ad (karye adı) tespit edilmeden yapılan BOA aramaları eksik kalır.',
    actionStep: 'İlk adım olarak Nişanyan Yeradları (nisanyanyeradlari.com) üzerinden köyünüzün 1928 "Son Teşkilât-ı Mülkiyede Köylerimizin Adları" listesindeki ve 16.–19. yüzyıl Osmanlı tahrirlerindeki eski adını (karye adını) doğrulayın.'
  },
  {
    id: 'nomad',
    regex: /(yörük|türkmen|aşiret|oymak|avşar|çepni|kayı|bayat|karakeçili|sarıkeçili|konar|göçer|iskân|iskan)/i,
    badge: 'Konar-Göçer & Aşiret İskân İzleği',
    title: 'Yörük / Türkmen Aşiret & İskân Kayıtları İpucu',
    insight: 'Konar-göçer Yörük ve Türkmen toplulukları 1831 sayımında çoğu zaman köy defterlerinden ayrı olarak "Aşair / Yörükân" defterlerine kaydedilmiş, 1865 Fırka-i Islahiye ve 19. yüzyıl sonu iskânlarıyla belirli köylere bağlanmıştır.',
    actionStep: 'BOA NFS.d taramasında yalnızca köy adıyla değil, bölgedeki "Aşiret / Cemaat / Yörükân" başlıklarıyla da sorgulama yapın.'
  }
];

function detectFamilyNoteInsights(familyNote, district) {
  const combined = `${familyNote || ''} ${district || ''}`.trim();
  const matched = [];
  if (combined) {
    for (const pat of FAMILY_NOTE_PATTERNS) {
      if (pat.regex.test(combined)) {
        matched.push({
          id: pat.id,
          badge: pat.badge,
          title: pat.title,
          insight: pat.insight,
          actionStep: pat.actionStep
        });
      }
    }
  }
  if (matched.length === 0) {
    matched.push({
      id: 'general',
      badge: 'Standart Osmanlı → Cumhuriyet Arşiv İzleği',
      title: '1934 Öncesi Lakap Köprüsü Kurma Stratejisi',
      insight: 'Osmanlı nüfus ve temettüat kayıtlarında bugünkü Cumhuriyet soyadları yer almaz; aileler "Baba Adı + Hane Lakabı + Köy/Mahalle" üçlüsüyle takip edilir. Bu nedenle 1934’te alınan soyadının arkasındaki eski aile lakabını yaşlı kuşaktan veya e-Devlet notlarından tespit etmek en kritik adımdır.',
      actionStep: 'e-Devlet Alt-Üst Soy Belgesindeki en eski doğum kaydının (genellikle 1840–1885 arası) ilçe, köy, cilt/hane numarası ve baba adını çalışma tablosuna aktararak BOA araştırmasına başlayın.'
    });
  }
  return matched;
}

// ============================================================================
// 4. ANA ANALİZ FONKSİYONU: analyzeSurname()
// ============================================================================
function analyzeSurname(surnameInput, provinceInput, districtInput = '', familyNoteInput = '') {
  const rawSurname = String(surnameInput || '').trim();
  const cleanSurname = rawSurname.replace(/[^\p{L}\s'-]/gu, '').replace(/\s+/g, ' ').trim();
  if (!cleanSurname || cleanSurname.length < 2) {
    throw new Error('Geçerli bir soyadı giriniz (en az 2 harf).');
  }

  const prov = findProvince(provinceInput);
  if (!prov) {
    throw new Error('Lütfen 81 ilden geçerli bir il seçiniz.');
  }

  const surnameTitle = toTrTitle(cleanSurname);
  const surnameUpper = toTrUpper(cleanSurname);
  const surnameLower = toTrLower(cleanSurname);
  const surnameAscii = normalizeAsciiFold(cleanSurname);
  const districtClean = toTrTitle(String(districtInput || '').trim().slice(0, 80));
  const familyNoteClean = String(familyNoteInput || '').trim().slice(0, 280);

  // 1) Exact or sub-root matching
  const matchedRoots = [];
  const exactRoot = ROOT_LEXICON.find(r => toTrLower(r.key) === surnameLower || normalizeAsciiFold(r.key) === surnameAscii);
  if (exactRoot) {
    matchedRoots.push({ ...exactRoot, matchType: 'Tam Kök / Yerel Sözcük Eşleşmesi' });
  }

  // Sort by key length descending to match longest stems first
  const sortedLexicon = [...ROOT_LEXICON].sort((a, b) => b.key.length - a.key.length);
  for (const item of sortedLexicon) {
    if (exactRoot && item.key === exactRoot.key) continue;
    const itemLower = toTrLower(item.key);
    const itemAscii = normalizeAsciiFold(item.key);
    if (itemLower.length < 2) continue;
    // Match prefix or suffix or clear component (avoid tiny 2-letter false hits in middle)
    const startsWith = surnameLower.startsWith(itemLower) || surnameAscii.startsWith(itemAscii);
    const endsWith = surnameLower.endsWith(itemLower) || surnameAscii.endsWith(itemAscii);
    const containsLong = itemLower.length >= 4 && (surnameLower.includes(itemLower) || surnameAscii.includes(itemAscii));
    if ((startsWith && (itemLower.length >= 3 || surnameLower.length <= 5)) || (endsWith && itemLower.length >= 3) || containsLong) {
      if (!matchedRoots.some(m => m.display === item.display)) {
        matchedRoots.push({
          ...item,
          matchType: startsWith ? 'Ön Kök / Gövde Eşleşmesi' : endsWith ? 'Son Bileşen Eşleşmesi' : 'İç Kök Bileşeni'
        });
      }
    }
    if (matchedRoots.length >= 3) break;
  }

  // 2) Suffix matching
  let matchedSuffix = null;
  for (const rule of SUFFIX_RULES) {
    if (rule.pattern.test(surnameLower)) {
      matchedSuffix = {
        label: rule.label,
        category: rule.category,
        law1934Class: rule.law1934Class,
        explanation: rule.explanation
      };
      break;
    }
  }

  // 3) Morphological segmentation for visual diagram
  let stemPart = surnameUpper;
  let suffixPart = '';
  if (matchedSuffix) {
    const m = surnameLower.match(
      SUFFIX_RULES.find(r => r.label === matchedSuffix.label).pattern
    );
    if (m && m[0] && m[0].length < surnameLower.length - 1) {
      const cutIdx = surnameLower.length - m[0].length;
      stemPart = toTrUpper(cleanSurname.slice(0, cutIdx));
      suffixPart = '-' + toTrUpper(cleanSurname.slice(cutIdx));
    }
  }

  // Vowel harmony & phonological fingerprint
  const backVowels = (surnameLower.match(/[aıou]/g) || []).length;
  const frontVowels = (surnameLower.match(/[eiöü]/g) || []).length;
  let phonologyNote = '';
  if (backVowels > 0 && frontVowels === 0) {
    phonologyNote = 'Kalın ünlülerle (a, ı, o, u) kurulmuş olup Büyük Ünlü Uyumuna tam uyar; tipik Türkçe/Anadolu ses yapısını yansıtır.';
  } else if (frontVowels > 0 && backVowels === 0) {
    phonologyNote = 'İnce ünlülerle (e, i, ö, ü) kurulmuş olup Büyük Ünlü Uyumuna tam uyar; sade ve akıcı Türkçe/Anadolu ağız ses yapısını taşır.';
  } else if (backVowels > 0 && frontVowels > 0) {
    phonologyNote = 'İnce ve kalın ünlüleri bir arada barındırır; bu durum bileşik bir yapıya (iki ayrı sözcüğün birleşimi), yerel ağız ses değişimine veya Osmanlı Türkçesinde yerleşmiş tarihî bir kök sözcüğe işaret eder.';
  } else {
    phonologyNote = 'Kısa ve vurgulu ünsüz ağırlıklı bir yapıya sahiptir.';
  }

  // Build scholarly narrative synthesis
  let primaryOriginSummary = '';
  let law1934Category = '';
  let morphologyDetail = '';

  if (matchedRoots.length > 0 && matchedSuffix) {
    const r0 = matchedRoots[0];
    primaryOriginSummary = `"${surnameTitle}" soyadı morfolojik olarak "${r0.display}" kök/sözcük katmanı ile "${matchedSuffix.label}" ekinin birleşimi veya yerel ağızda kalıplaşmış bir biçimi olarak okunur. ${r0.meaning}`;
    law1934Category = matchedSuffix.law1934Class;
    morphologyDetail = matchedSuffix.explanation;
  } else if (matchedRoots.length > 0) {
    const r0 = matchedRoots[0];
    primaryOriginSummary = `"${surnameTitle}" soyadı, Türk onomastiğinde "${r0.display}" kök katmanıyla doğrudan bağlantılıdır (${r0.origin}). ${r0.meaning}`;
    law1934Category = `1934 Soyadı Kanunu (2525 Sayılı Kanun) — ${r0.layer}`;
    morphologyDetail = `Bu kök, 21 Haziran 1934 tarihli ve 2525 Sayılı Soyadı Kanunu’nun yürürlüğe girdiği dönemde (1935–1936) Anadolu’da ailelerin hem geleneksel lakaplarını hem de kültürel değerlerini sade Türkçeyle tescil etme eğilimini yansıtır.`;
  } else if (matchedSuffix) {
    primaryOriginSummary = `"${surnameTitle}" soyadı, kök yapısında yerel bir aile lakabı, yer adı (toponim) veya eski Anadolu ağız sözcüğünü barındırırken, sonundaki "${matchedSuffix.label}" ekiyle "${matchedSuffix.category}" sınıfına yerleşmektedir.`;
    law1934Category = matchedSuffix.law1934Class;
    morphologyDetail = matchedSuffix.explanation;
  } else {
    primaryOriginSummary = `"${surnameTitle}" soyadı, standart büyük şehir kalıplarından ziyade yerel bir aile lakabına, köy/mezra yer adına (toponim), eski Anadolu ağız sözcüğüne veya 1934–1936 tescili sırasında nüfus memuru/askerlik kaydıyla kalıplaşmış özgün bir kök biçimine işaret etmektedir.`;
    law1934Category = '1934 Soyadı Kanunu (2525 Sayılı Kanun) — Özgün Yerel Lakap / Toponim / Ağız Biçimi Sınıfı';
    morphologyDetail = 'Türkiye’deki soyadlarının önemli bir bölümü büyük sözlüklerdeki standart kelimelerden değil, TDK Derleme Sözlüğü’nde yer alan yerel ağız kelimelerinden, köy içi lakaplardan veya 1934’te aile büyüğünün/memurun seçtiği nadir Türkçe bileşimlerden doğmuştur. Bu nadirlik, aynı soyadının belirli bir ilçe/köy havzasında kümelenmesini sağladığı için arşiv taramasında aslında bir avantajdır.';
  }

  // Family note insights
  const familyInsights = detectFamilyNoteInsights(familyNoteClean, districtClean);

  // Build customized BOA search keywords
  const locationLabel = districtClean ? `${prov.name} · ${districtClean}` : prov.name;
  const boaKeywords = [
    `${prov.name} NFS.d`,
    `${prov.ottomanAdmin.split('/')[0].trim()}`,
    districtClean ? `${districtClean} nüfus defteri` : `${prov.name} temettüat`,
    districtClean ? `${districtClean} karye` : `${prov.name} 1831 nüfus`
  ];
  if (familyNoteClean) {
    // Extract potential village word from familyNote if present
    const vMatch = familyNoteClean.match(/([A-ZÇĞİÖŞÜa-zçğıöşü]{3,})\s+köy/i);
    if (vMatch && vMatch[1]) {
      boaKeywords.push(`${toTrTitle(vMatch[1])} karyesi`);
    }
  }

  // Deterministic Archive Reference Code
  const now = new Date();
  const dateIso = now.toISOString().slice(0, 10);
  const hashSeed = `${surnameAscii}-${prov.plate}-${districtClean.toLowerCase()}-${dateIso}`;
  let h = 2166136261;
  for (let i = 0; i < hashSeed.length; i++) {
    h ^= hashSeed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const refSuffix = Math.abs(h).toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  const archiveRef = `OGZ-${prov.plate}-${refSuffix}`;

  const trMonths = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];
  const generatedDateTr = `${now.getDate()} ${trMonths[now.getMonth()]} ${now.getFullYear()}`;

  return {
    meta: {
      archiveRef,
      generatedDateTr,
      generatedDateIso: dateIso,
      channel: '@OguzDamgasi'
    },
    input: {
      surname: surnameTitle,
      surnameUpper,
      province: prov.name,
      provinceUpper: toTrUpper(prov.name),
      plate: prov.plate,
      district: districtClean,
      districtUpper: districtClean ? toTrUpper(districtClean) : '',
      locationLabel,
      locationUpper: toTrUpper(locationLabel),
      familyNote: familyNoteClean
    },
    morphology: {
      stemPart,
      suffixPart,
      matchedRoots,
      matchedSuffix,
      phonologyNote,
      primaryOriginSummary,
      law1934Category,
      morphologyDetail
    },
    region: prov,
    familyInsights,
    boaKeywords,
    // 3-point concise preview for Step 1 card
    previewPoints: [
      {
        badge: '1 · SOYADI MORFOLOJİSİ & 1934 SINIFI',
        title: `${surnameUpper} — ${matchedSuffix ? matchedSuffix.category : (matchedRoots[0] ? matchedRoots[0].display : 'Özgün Yerel Lakap / Ağız Yapısı')}`,
        body: primaryOriginSummary
      },
      {
        badge: `2 · ${toTrUpper(prov.name)} OSMANLI ARŞİV HARİTASI`,
        title: prov.ottomanAdmin,
        body: `${prov.nufus1831} Bölgesel katman: ${prov.migrationLayers}`
      },
      {
        badge: '3 · KİŞİSELLEŞTİRİLMİŞ ARŞİV BAŞLANGIÇ İPUCU',
        title: familyInsights[0].title,
        body: `${familyInsights[0].insight} ${prov.archiveTip}`
      }
    ]
  };
}



global.OguzDB = {
  PROVINCES,
  findProvince,
  analyzeSurname,
  toTrUpper,
  toTrLower,
  toTrTitle
};
})(typeof window !== 'undefined' ? window : globalThis);
