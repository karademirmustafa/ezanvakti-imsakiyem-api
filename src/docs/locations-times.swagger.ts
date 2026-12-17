/**
 * @swagger
 * components:
 *   schemas:
 *     V2Response:
 *       type: object
 *       description: v2 yanıt zarfı. Başarıda `data` ve `meta`, hatada `error` ve `meta` döner. İstek kimliği `x-request-id` başlığındadır.
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           description: Uç noktaya göre nesne ya da dizi.
 *         error:
 *           type: object
 *           properties:
 *             code:
 *               type: string
 *               example: DISTRICT_NOT_FOUND
 *             message:
 *               type: string
 *             details:
 *               type: object
 *         meta:
 *           type: object
 *           properties:
 *             version:
 *               type: string
 *               example: "2"
 */

/**
 * @swagger
 * /api/v2/locations/countries:
 *   get:
 *     summary: Ülkeleri listeler
 *     description: Tüm ülkeler.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Kaynak bulunamadı (hata kodu error.code alanındadır).
 */

/**
 * @swagger
 * /api/v2/locations/countries/{id}:
 *   get:
 *     summary: Ülke detayı
 *     description: Ülke, ilçe sayısı ve bölge (`admin_region`) listesi.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: path
 *         name: id
 *         required: true
 *         description: Ülke ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Kaynak bulunamadı (hata kodu error.code alanındadır).
 */

/**
 * @swagger
 * /api/v2/locations/districts:
 *   get:
 *     summary: İlçeleri listeler
 *     description: Ülke, eyalet, bölge veya ada göre filtrelenebilir, sayfalıdır.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: query
 *         name: countryId
 *         required: false
 *         description: Ülke ID
 *         schema:
 *           type: string
 *       - in: query
 *         name: stateId
 *         required: false
 *         description: Eyalet/il ID
 *         schema:
 *           type: string
 *       - in: query
 *         name: region
 *         required: false
 *         description: Bölge adı (`admin_region`)
 *         schema:
 *           type: string
 *       - in: query
 *         name: q
 *         required: false
 *         description: Ad filtresi (aksan duyarsız)
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         required: false
 *         description: Sayfa (varsayılan 1)
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Sayfa boyutu (1-500, varsayılan 50)
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 */

/**
 * @swagger
 * /api/v2/locations/districts/{id}:
 *   get:
 *     summary: İlçe detayı
 *     description: Koordinat, güven düzeyi, saat dilimi, bölge ve `display_name` ile.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: path
 *         name: id
 *         required: true
 *         description: İlçe ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Kaynak bulunamadı (hata kodu error.code alanındadır).
 */

/**
 * @swagger
 * /api/v2/locations/search:
 *   get:
 *     summary: İlçe arar
 *     description: Aksan duyarsız arama (`sanliurfa` = ŞANLIURFA). Ada göre başlayanlar önce gelir.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: query
 *         name: q
 *         required: true
 *         description: Aranan metin (en az 2 karakter)
 *         schema:
 *           type: string
 *       - in: query
 *         name: country
 *         required: false
 *         description: Ülke ID ile sınırla
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         required: false
 *         description: 1-50, varsayılan 10
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 */

/**
 * @swagger
 * /api/v2/locations/nearest:
 *   get:
 *     summary: Konuma en yakın ilçeler
 *     description: Verilen koordinata yakınlığa göre sıralar. Yarıçap içinde ilçe yoksa 404 (NO_DISTRICT_NEARBY) döner.
 *     tags: [v2 - Konumlar]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: query
 *         name: lat
 *         required: true
 *         description: Enlem (-90..90)
 *         schema:
 *           type: number
 *       - in: query
 *         name: lon
 *         required: true
 *         description: Boylam (-180..180)
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius_km
 *         required: false
 *         description: Yarıçap km (1-500, varsayılan 50)
 *         schema:
 *           type: number
 *       - in: query
 *         name: limit
 *         required: false
 *         description: 1-20, varsayılan 5
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Kaynak bulunamadı (hata kodu error.code alanındadır).
 */

/**
 * @swagger
 * /api/v2/times:
 *   get:
 *     summary: Namaz vakitleri
 *     description: İlçe ID'si (`district`) ya da koordinat (`lat`+`lon`) ile vakitler. Parametresiz tarih = bugün. Yanıttaki `times` her zaman dizidir.
 *     tags: [v2 - Namaz Vakitleri]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: query
 *         name: district
 *         description: İlçe ID. `district` ya da `lat`+`lon` verilir, ikisi birlikte verilemez.
 *         schema:
 *           type: string
 *       - in: query
 *         name: lat
 *         description: Enlem (en yakın ilçeyi bulur)
 *         schema:
 *           type: number
 *       - in: query
 *         name: lon
 *         description: Boylam
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius_km
 *         description: En yakın ilçe arama yarıçapı (varsayılan 50)
 *         schema:
 *           type: number
 *       - in: query
 *         name: date
 *         description: Tek gün ya da `period` için başlangıç (YYYY-AA-GG). Verilmezse ilçenin yerel bugünü.
 *         schema:
 *           type: string
 *       - in: query
 *         name: period
 *         description: daily (varsayılan), weekly, monthly, yearly
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *       - in: query
 *         name: from
 *         description: Aralık başı (to ile birlikte, en fazla 366 gün)
 *         schema:
 *           type: string
 *       - in: query
 *         name: to
 *         description: Aralık sonu
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, LOCATION_REQUIRED, AMBIGUOUS_LOCATION, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Bulunamadı (DISTRICT_NOT_FOUND, NO_DISTRICT_NEARBY, NO_TIMES_FOR_RANGE ...).
 */

/**
 * @swagger
 * /api/v2/times/next:
 *   get:
 *     summary: Sıradaki vakit
 *     description: Şu anki ve sıradaki vakit ile kalan saniye (ilçenin saat dilimine göre).
 *     tags: [v2 - Namaz Vakitleri]
 *     parameters:
 *       - in: query
 *         name: lang
 *         description: Ad dili. Varsayılan `tr`. Seçilen dilde ad yoksa Türkçeye, o da yoksa Diyanet adına düşer.
 *         schema:
 *           type: string
 *           enum: [tr, en, ar]
 *           default: tr
 *       - in: query
 *         name: district
 *         description: İlçe ID. `district` ya da `lat`+`lon` verilir, ikisi birlikte verilemez.
 *         schema:
 *           type: string
 *       - in: query
 *         name: lat
 *         description: Enlem (en yakın ilçeyi bulur)
 *         schema:
 *           type: number
 *       - in: query
 *         name: lon
 *         description: Boylam
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius_km
 *         description: En yakın ilçe arama yarıçapı (varsayılan 50)
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/V2Response'
 *       400:
 *         description: Geçersiz parametre (error.code = VALIDATION_ERROR, LOCATION_REQUIRED, AMBIGUOUS_LOCATION, INVALID_DATE, RANGE_TOO_LARGE ...).
 *       404:
 *         description: Bulunamadı (DISTRICT_NOT_FOUND, NO_DISTRICT_NEARBY, NO_TIMES_FOR_RANGE ...).
 */
