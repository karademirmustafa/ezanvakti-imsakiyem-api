/**
 * @swagger
 * tags:
 *   - name: v2 - Lokasyonlar
 *     description: RESTful ve çok dilli (lang=tr|en|ar) konum uçları
 *   - name: v2 - Namaz Vakitleri
 *     description: İlçe bazlı kısayol namaz vakti uçları (today/week/month/year + tarih aralığı)
 */

/**
 * @swagger
 * /api/v2/countries:
 *   get:
 *     summary: Tüm ülkeleri listeler (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200:
 *         description: Ülkeler başarıyla getirildi.
 */

/**
 * @swagger
 * /api/v2/countries/{countryId}:
 *   get:
 *     summary: Ülke detayı (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: path
 *         name: countryId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Ülke detayı getirildi. }
 *       404: { description: Ülke bulunamadı. }
 */

/**
 * @swagger
 * /api/v2/countries/{countryId}/states:
 *   get:
 *     summary: Bir ülkenin şehirleri (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: path
 *         name: countryId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Şehirler getirildi. }
 */

/**
 * @swagger
 * /api/v2/states/{stateId}:
 *   get:
 *     summary: Şehir detayı (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: path
 *         name: stateId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Şehir detayı getirildi. }
 *       404: { description: Şehir bulunamadı. }
 */

/**
 * @swagger
 * /api/v2/states/{stateId}/districts:
 *   get:
 *     summary: Bir şehrin ilçeleri (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: path
 *         name: stateId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: İlçeler getirildi. }
 */

/**
 * @swagger
 * /api/v2/districts/{districtId}:
 *   get:
 *     summary: İlçe detayı (state + country ile birlikte) (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: path
 *         name: districtId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: İlçe detayı getirildi. }
 *       404: { description: İlçe bulunamadı. }
 */

/**
 * @swagger
 * /api/v2/search:
 *   get:
 *     summary: Konum arama (tip + sorgu) (v2)
 *     tags: [v2 - Lokasyonlar]
 *     parameters:
 *       - in: query
 *         name: type
 *         required: true
 *         schema: { type: string, enum: [countries, states, districts] }
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string, minLength: 1, maxLength: 50 }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Arama sonuçları getirildi. }
 */

/**
 * @swagger
 * /api/v2/districts/{districtId}/prayer-times/{scope}:
 *   get:
 *     summary: İlçe için kısayol namaz vakitleri (today/week/month/year) (v2)
 *     description: Konum bilgisi yanıtta bir kez döner; her kayıtta tekrar etmez.
 *     tags: [v2 - Namaz Vakitleri]
 *     parameters:
 *       - in: path
 *         name: districtId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: scope
 *         required: true
 *         schema: { type: string, enum: [today, week, month, year] }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Namaz vakitleri getirildi. }
 *       404: { description: İlçe bulunamadı. }
 */

/**
 * @swagger
 * /api/v2/districts/{districtId}/prayer-times:
 *   get:
 *     summary: İlçe için tarih aralığında namaz vakitleri (v2)
 *     tags: [v2 - Namaz Vakitleri]
 *     parameters:
 *       - in: path
 *         name: districtId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: from
 *         required: true
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         required: true
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 366 }
 *       - $ref: '#/components/parameters/LangParam'
 *     responses:
 *       200: { description: Namaz vakitleri getirildi. }
 *       404: { description: İlçe bulunamadı. }
 */

/**
 * @swagger
 * components:
 *   parameters:
 *     LangParam:
 *       in: query
 *       name: lang
 *       required: false
 *       description: Yanıt dili (tr, en, ar, varsayılan tr).
 *       schema:
 *         type: string
 *         enum: [tr, en, ar]
 *         default: tr
 */
