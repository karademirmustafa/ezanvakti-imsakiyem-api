# İmsakiyem API Gizlilik Politikası

**Yürürlük: 27 Aralık 2026** · [English](https://ezanvakti.imsakiyem.com/privacy/en) · [API belgeleri](https://ezanvakti.imsakiyem.com/)

Bu politika, Mustafa Karademir tarafından işletilen **ezanvakti.imsakiyem.com** hizmetine gönderilen istekleri kapsar. API hesap açmanızı, adınızı veya e-posta adresinizi istemez. API'yi kullanan mobil uygulama ve sitelerin kendi veri işlemleri bu politikanın dışındadır.

## Konum nasıl kullanılır?

Uygulamanız HTTPS üzerinden enlem ve boylam gönderirse, en yakın namaz vakti bölgesini bulmak için bu koordinatları sunucuda işleriz. Telefonunuzun konumuna kendiliğimizden erişmeyiz. Uygulama, koordinat göndermeden de ülke, şehir ve ilçe seçimiyle vakitleri alabilir.

Gönderdiğiniz koordinatları, sorgu metnini veya tam istek adresini uygulamanın erişim ve hata günlüklerine ya da MongoDB log koleksiyonuna yazmayız. Konum sorgularında Redis, isteğin özet anahtarını ve eşleşen bölge, mesafe ve vakitler gibi sonuçları en fazla **5 dakika** tutar. Anahtara açık koordinat yazılmaz. Yanıttaki ilçe koordinatları ilçe merkezine aittir. Konumlu yanıtlar için istemcilere `Cache-Control: no-store` gönderilir.

## IP adresi ve teknik kayıtlar

Ağ bağlantısı sırasında sunucu IP adresini görür. Kötüye kullanımı önlemek için uygulama, adresi geçici bir anahtarla dönüştürerek bellekte istek sayar. Hız sınırı penceresi 5 dakikadır. IP adresini veya bu sayaç anahtarını uygulama günlüklerine yazmayız.

Hizmetin çalışmasını izlemek, hataları çözmek ve kapasiteyi yönetmek için zaman, HTTP yöntemi, uç nokta şablonu, sorgulanan konum türü (ülke, il veya ilçe; konum kimliği olmadan), istenen vakit dönemi (günlük, haftalık, aylık, yıllık veya özel aralık), sunucunun rastgele ürettiği istek kimliği, durum kodu, yanıt süresi ve boyutu, önbellek sonucu, hata türü ve yeniden deneme süresini kaydedebiliriz. İstek gövdesini, yönlendiren sayfayı, cihazın kullanıcı aracısı metnini veya istemcinin sağladığı takip kimliklerini bu kayıtlara eklemeyiz.

## Saklama süresi

Uygulama günlüklerinin dosya rotasyonu ve MongoDB'deki aktif teknik kayıtlar için saklama süresi **14 gündür**. MongoDB, süresi dolan kayıtları istek zamanına göre arka planda siler. Temizlik işlemi tam 14. günün sonunda gerçekleşmeyebilir.

27 Aralık 2026 öncesindeki teknik kayıtlar IP ve konum bilgisi içerebiliyordu. Önceki tam veritabanı yedekleri ve çevrimdışı arşivler aktif kayıtların otomatik silme işlemine dahil değildir. Bu kopyalar için aynı süreyi garanti etmiyoruz.

## Altyapı ve paylaşım

API ve aktif veritabanı, Hetzner'in [Helsinki, Finlandiya](https://docs.hetzner.com/cloud/general/locations/) bölgesinde barındırılır. Başka bir ülkeden istek gönderdiğinizde veriler bu bölgeye iletilir. Tüm tarihsel yedeklerin aynı ülkede bulunduğunu garanti etmiyoruz.

Barındırma ve ağ sağlayıcıları bağlantının kurulması ve hizmet güvenliği için gerekli verileri işleyebilir. API isteklerini satmayız, reklam profili oluşturmak için kullanmayız veya reklam ağlarına göndermeyiz. Namaz vakitleri kendi veritabanımızdan sunulur; konum sorgunuzu Diyanet'e iletmeyiz.

## İletişim ve silme talepleri

Bilgi, erişim, düzeltme, silme ve itiraz talepleriniz için **Mustafa Karademir** ile [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) üzerinden iletişime geçebilirsiniz. Yaklaşık tarih, saat, saat dilimi ve varsa yanıtın `X-Request-ID` değeri incelemeye yardımcı olur. Tam konum, parola veya kimlik belgesi göndermeyin. Kişiyle eşleştirilemeyen kayıtlarda tek bir isteğin bulunması mümkün olmayabilir.

Uygulamanızın cihazda tuttuğu veriler ve verdiğiniz konum izni için ilgili uygulamanın geliştiricisine başvurun. Politika güncellendiğinde yürürlük tarihi bu sayfada belirtilir.
