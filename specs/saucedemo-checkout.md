# Saucedemo Ödeme (Checkout) Akışları Test Planı

## Application Overview

https://www.saucedemo.com (Swag Labs) uygulamasının Ödeme (Checkout) akışları için test planı. Giriş/Sepet senaryoları specs/saucedemo-login-and-cart.md dosyasında olduğundan burada tekrarlanmaz (checkout-step-one'a ulaşma, First Name / Last Name zorunlu alan hataları, step one'dan Cancel ile sepete dönüş, boş sepetle Checkout'un engellenmemesi). Tüm senaryolar temiz başlangıç durumunu varsayar (yeni tarayıcı oturumu, localStorage boş, sepet boş). Kullanıcı: standard_user / secret_sauce (herkese açık demo bilgileri). Seçiciler: [data-test="firstName"], [data-test="lastName"], [data-test="postalCode"], [data-test="continue"], [data-test="cancel"], [data-test="error"], [data-test="error-button"], [data-test="finish"], [data-test="back-to-products"], [data-test="generate-pdf-order"], .title, .cart_item, .inventory_item_name, .inventory_item_price, .cart_quantity, .summary_subtotal_label, .summary_tax_label, .summary_total_label, .shopping_cart_badge, #react-burger-menu-btn, #reset_sidebar_link, #logout_sidebar_link. Sayfalar: /checkout-step-one.html (başlık 'Checkout: Your Information'), /checkout-step-two.html (başlık 'Checkout: Overview'), /checkout-complete.html (başlık 'Checkout: Complete!'). Fiyatlar: Sauce Labs Backpack $29.99, Sauce Labs Bike Light $9.99, Sauce Labs Bolt T-Shirt $15.99, Sauce Labs Fleece Jacket $49.99, Sauce Labs Onesie $7.99, Test.allTheThings() T-Shirt (Red) $15.99. GÖZLEMLENEN VERGİ ORANI: %8 (Tax = Item total x 0.08, en yakın kuruşa yuvarlanır; 6 farklı sepet bileşiminde doğrulandı). Önemli not: Site bir SPA'dır; URL yeni sayfa render edilmeden önce değişir, bu yüzden beklentilerde yeni sayfayı kanıtlayan bir öğe (ör. .title metni veya [data-test="finish"]) beklenmelidir. Keşif notları (canlı doğrulandı, 2026-12-21): form doğrulaması yalnızca boş alanları yakalar (boşluk, özel karakter, 300 karakter, rakam vb. kabul edilir); checkout-step-two ve checkout-complete adresleri giriş yapılmış kullanıcıda adım atlanarak doğrudan açılabilir; konsolda 'Permissions policy violation: unload is not allowed' ve events.backtrace.io 401 hataları görülür (işlevi etkilemiyor). Doğrulanmayan öğeler ilgili senaryolarda 'DOĞRULANMADI' olarak işaretlenmiştir.

## Test Scenarios

### 1. 3. Ödeme (Checkout) Akışları

**Seed:** `tests/seed.spec.ts`

#### 1.1. 3.1. Tek ürünle tam sipariş akışı (happy path)

**File:** `tests/checkout/complete-order.spec.ts`

**Steps:**
  1. standard_user / secret_sauce ile giriş yap; Sauce Labs Backpack için 'Add to cart'e tıkla; sepet ikonuna tıkla; 'Checkout'a tıkla. Başlangıç: sepet boş.
    - expect: /checkout-step-one.html açılır; .title 'Checkout: Your Information'; placeholder'lar 'First Name', 'Last Name', 'Zip/Postal Code'
    - expect: Sepet rozeti '1'
  2. First Name: Ali, Last Name: Veli, Zip/Postal Code: 12345 gir; 'Continue'a tıkla
    - expect: [data-test="finish"] görünene kadar bekle; URL /checkout-step-two.html; .title 'Checkout: Overview'
    - expect: Satırda QTY 1, 'Sauce Labs Backpack', $29.99
    - expect: 'Payment Information:' altında 'SauceCard #31337'; 'Shipping Information:' altında 'Free Pony Express Delivery!'
    - expect: 'Price Total' altında 'Item total: $29.99', 'Tax: $2.40', 'Total: $32.39'
    - expect: 'Cancel' ve 'Finish' butonları görünür; rozet hâlâ '1'
  3. 'Finish'e tıkla
    - expect: [data-test="back-to-products"] görünene kadar bekle; URL /checkout-complete.html; .title 'Checkout: Complete!'
    - expect: Metin: 'Thank you for your order!' ve 'Your order has been dispatched, and will arrive just as fast as the pony can get there!'
    - expect: 'Back Home' butonu ve 'Generate PDF order' butonu ([data-test="generate-pdf-order"]) görünür (PDF butonunun tıklama davranışı DOĞRULANMADI)
    - expect: Sepet rozeti DOM'dan kalkar (sayısı 0)
  4. 'Back Home'a tıkla
    - expect: URL /inventory.html; ürün listesi görünür
    - expect: 6 ürünün tamamında buton 'Add to cart'; sepet rozeti yok

#### 1.2. 3.2. Postal Code zorunlu alan hatası ve hatayı X ile kapatma

**File:** `tests/checkout/postal-code-required.spec.ts`

**Steps:**
  1. standard_user ile giriş yap, bir ürün ekle, /checkout-step-one.html sayfasına git
    - expect: Form boş görünür
  2. First Name: A, Last Name: B gir, Postal Code boş bırak; 'Continue'a tıkla
    - expect: URL /checkout-step-one.html olarak kalır
    - expect: [data-test="error"] metni 'Error: Postal Code is required'
    - expect: Girilen First Name ve Last Name değerleri korunur
  3. Hata kutusundaki X butonuna ([data-test="error-button"]) tıkla
    - expect: [data-test="error"] DOM'dan kalkar
    - expect: Alanlardaki değerler (A, B) korunur; form tekrar kullanılabilir
  4. Postal Code'a 12345 yaz; 'Continue'a tıkla
    - expect: /checkout-step-two.html ve .title 'Checkout: Overview' görünür

#### 1.3. 3.3. Overview (step two) içeriği ve vergi/toplam hesabı

**File:** `tests/checkout/overview-contents-and-math.spec.ts`

**Steps:**
  1. Her biri ayrı temiz sepetle (localStorage 'cart-contents' temizlenmiş) şu ürünler için step two'ya ilerle: tek Sauce Labs Bike Light; tek Sauce Labs Fleece Jacket; tek Sauce Labs Onesie; Backpack + Bike Light
    - expect: Bike Light: Item total: $9.99, Tax: $0.80, Total: $10.79
    - expect: Fleece Jacket: Item total: $49.99, Tax: $4.00, Total: $53.99
    - expect: Onesie: Item total: $7.99, Tax: $0.64, Total: $8.63
    - expect: Backpack + Bike Light: Item total: $39.98, Tax: $3.20, Total: $43.18
    - expect: Her satırda QTY 1, ürün adı, açıklama ve fiyat görünür
  2. Tüm 6 ürünü ekleyip step two'ya ilerle
    - expect: 6 satır; her QTY 1; fiyatlar $29.99, $9.99, $15.99, $49.99, $7.99, $15.99
    - expect: Item total: $129.94, Tax: $10.40, Total: $140.34
  3. Her durumda Tax / Item total oranını ve Total = Item total + Tax eşitliğini kontrol et
    - expect: Gözlemlenen vergi oranı %8 (Tax = Item total x 0.08, kuruşa yuvarlanmış)
    - expect: Total = Item total + Tax
    - expect: Payment Information: 'SauceCard #31337'; Shipping Information: 'Free Pony Express Delivery!' tüm durumlarda aynıdır

#### 1.4. 3.4. Step two'da Cancel

**File:** `tests/checkout/cancel-step-two.spec.ts`

**Steps:**
  1. Bike Light ekle, step two'ya ilerle; 'Cancel'a tıkla
    - expect: URL /inventory.html (sepet sayfasına DEĞİL, envantere döner); .inventory_list görünür
    - expect: Sepet rozeti '1' korunur; Bike Light butonu 'Remove' ([data-test="remove-sauce-labs-bike-light"])
    - expect: Sipariş tamamlanmaz
  2. Sepet ikonuna tıkla
    - expect: Bike Light sepette durur (DOĞRULANMADI: sepet sayfasında satırın görünürlüğü yalnızca rozet ve buton durumu üzerinden dolaylı doğrulandı)

#### 1.5. 3.5. Birden fazla ürünle sipariş tamamlama

**File:** `tests/checkout/multiple-items-order.spec.ts`

**Steps:**
  1. Backpack, Bike Light, Bolt T-Shirt, Fleece Jacket, Onesie ve Test.allTheThings() T-Shirt (Red) ürünlerini ekle; rozet '6' olmalı; sepet > Checkout; formu doldur; Continue
    - expect: Step two'da 6 satır, hepsi QTY 1
    - expect: Item total: $129.94; Tax: $10.40; Total: $140.34
  2. 'Finish'e tıkla
    - expect: /checkout-complete.html; .title 'Checkout: Complete!'
    - expect: Rozet kalkar
    - expect: 'Back Home' sonrası tüm butonlar 'Add to cart'

#### 1.6. 3.6. Boşluk ve özel karakterli form girdileri (sitenin kabul ettiği davranış)

**File:** `tests/checkout/form-input-variations.spec.ts`

**Steps:**
  1. Sepette ürün varken her denemede /cart.html > Checkout ile formu aç ve sırayla şu üçlüleri dene: ('   ','   ','   '), ('<script>alert(1)</script>', "O'Brien-Çelik", '!@#$%^&*()'), ('a' x 300, 'b', 'c'), ('Ömer','Şahin','34000'), ('123','456','abc'), (' ','B','1')
    - expect: GÖZLEM: Tüm girdiler kabul edilir; hata mesajı çıkmaz ve /checkout-step-two.html (Checkout: Overview) açılır
    - expect: Yalnızca tamamen boş alanlar hata verir (boşluk-only geçerli sayılır: olası doğrulama eksikliği)
    - expect: Script içeren girdi çalıştırılmaz (alert/diyalog görülmedi); step two'da girilen ad bilgileri gösterilmez, bu yüzden çıktı kaçışı DOĞRULANMADI

#### 1.7. 3.7. Giriş yapmadan checkout sayfalarına doğrudan erişim (negatif)

**File:** `tests/checkout/direct-access-unauthenticated.spec.ts`

**Steps:**
  1. Temiz oturumda sırayla /checkout-step-one.html, /checkout-step-two.html, /checkout-complete.html adreslerine git
    - expect: Her birinde login formu görünür ([data-test="login-button"]); URL https://www.saucedemo.com/ olur
    - expect: Hata: "Epic sadface: You can only access '/checkout-step-one.html' when you are logged in." (step-two ve complete için dosya adı ilgili sayfa olur)
    - expect: Checkout içeriği gösterilmez

#### 1.8. 3.8. Girişli kullanıcıda adımları atlayarak doğrudan erişim

**File:** `tests/checkout/direct-access-skip-steps.spec.ts`

**Steps:**
  1. standard_user ile giriş yap; sepeti boş bırak; /checkout-step-two.html adresine git
    - expect: GÖZLEM: Sayfa engellenmez; 'Checkout: Overview' görünür, satır yok, 'Item total: $0', 'Tax: $0.00', 'Total: $0.00' (Item total'da ondalık yok), Cancel/Finish görünür
  2. 'Finish'e tıkla
    - expect: GÖZLEM: /checkout-complete.html ve 'Checkout: Complete!' açılır; boş sepet/bilgi formu atlanmasına rağmen sipariş tamamlanır (olası iş kuralı hatası)
  3. Boş sepette doğrudan /checkout-complete.html adresine git
    - expect: GÖZLEM: 'Checkout: Complete!', 'Thank you for your order!' metni ve 'Back Home' açılır; 'Generate PDF order' butonu bu doğrudan erişimde metinde görülmedi (DOĞRULANMADI, yalnızca bir kez gözlendi)
  4. Sepette 6 ürün varken (yeni temiz oturumda, ürünleri ekle) doğrudan /checkout-step-two.html ve /checkout-complete.html adreslerine git
    - expect: step-two ürünleri ve toplamları gösterir; complete sayfası açılır
    - expect: GÖZLEM: complete sayfasına doğrudan gidildiğinde sepet temizlenmez, rozet '6' kalır

#### 1.9. 3.9. problem_user ile checkout (belgelenmiş hata davranışı)

**File:** `tests/checkout/problem-user-checkout.spec.ts`

**Steps:**
  1. Local storage temizlenmiş oturumda problem_user / secret_sauce ile giriş yap; Backpack, Bike Light, Bolt T-Shirt, Fleece Jacket, Onesie, Test.allTheThings() T-Shirt (Red) için sırayla 'Add to cart'e tıkla
    - expect: GÖZLEM: Backpack, Bike Light ve Onesie 'Remove' olur; Bolt T-Shirt, Fleece Jacket ve Test.allTheThings() T-Shirt (Red) için buton 'Add to cart' olarak kalır; rozet '3'
    - expect: Sepet sayfasının içeriği tutarsız gözlendi: bir çalıştırmada 6 satır (rozet 3), başka bir çalıştırmada (Backpack + Fleece Jacket denemesi) yalnızca Backpack satırı; tutarsızlık DOĞRULANMADI/kesinleşmedi
  2. Checkout'a tıkla; First Name: Ali yaz, sonra Last Name: Veli, Postal Code: 12345 yaz
    - expect: GÖZLEM (hata): Last Name alanına yazılan değer First Name alanına gider; First Name 'Veli', Last Name boş, Postal Code '12345'
  3. 'Continue'a tıkla
    - expect: GÖZLEM: URL /checkout-step-one.html kalır; hata 'Error: Last Name is required'; Last Name alanı doldurulamadığı için problem_user checkout'u tamamlayamaz

#### 1.10. 3.10. error_user ile checkout (belgelenmiş hata davranışı)

**File:** `tests/checkout/error-user-checkout.spec.ts`

**Steps:**
  1. Local storage temizlenmiş oturumda error_user / secret_sauce ile giriş yap; 6 ürün için 'Add to cart'e tıkla
    - expect: GÖZLEM: Backpack, Bike Light, Onesie 'Remove' olur; Bolt T-Shirt, Fleece Jacket, Test.allTheThings() T-Shirt (Red) 'Add to cart' kalır; rozet '3'; sepette Backpack, Bike Light, Onesie
  2. Checkout'a tıkla; First Name Ali, Last Name Veli, Postal Code 12345 yaz
    - expect: GÖZLEM (hata): Last Name alanı boş kalır (değer 'Veli' kabul edilmez); First Name 'Ali', Postal Code '12345'
  3. 'Continue'a tıkla
    - expect: GÖZLEM (hata): Last Name boş olmasına rağmen hata verilmez; /checkout-step-two.html açılır; Item total: $47.97, Tax: $3.84, Total: $51.81 (3 ürün, %8 vergi tutarlı)
  4. 'Finish'e tıkla
    - expect: GÖZLEM (hata): URL /checkout-step-two.html ve 'Checkout: Overview' olarak kalır; sayfada hata mesajı görünmez; sipariş tamamlanamaz (konsolda ek hatalar kaydedildi, içerikleri DOĞRULANMADI)

#### 1.11. 3.11. Complete sayfasından tarayıcı Geri (Back) / İleri davranışı

**File:** `tests/checkout/browser-back-from-complete.spec.ts`

**Steps:**
  1. Bir ürünle siparişi tamamla (/checkout-complete.html); tarayıcıda geri git
    - expect: GÖZLEM: URL /checkout-step-two.html; .title 'Checkout: Overview'
    - expect: Sepet temizlendiği için satır yok; 'Item total: $0', 'Tax: $0.00', 'Total: $0.00'; Cancel ve Finish görünür
  2. 'Finish'e tekrar tıkla
    - expect: GÖZLEM: Boş sepetle tekrar /checkout-complete.html ve 'Checkout: Complete!' açılır (mükerrer sipariş tamamlama engellenmez)
  3. Geri git, sonra tarayıcıda ileri git
    - expect: İleri gidince /checkout-complete.html ve 'Checkout: Complete!' tekrar görünür
    - expect: Oturum açık kalır; login sayfasına yönlendirme olmaz
