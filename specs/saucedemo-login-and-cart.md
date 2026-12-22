# Saucedemo Giriş ve Sepet Akışları Test Planı

## Application Overview

https://www.saucedemo.com (Swag Labs) uygulaması için Giriş (Login) ve Sepet (Cart) akışlarının test planı. Tüm senaryolar boş/temiz başlangıç durumunu varsayar (yeni tarayıcı oturumu, giriş yapılmamış, sepet boş). Kullanıcılar: standard_user, locked_out_user, problem_user, performance_glitch_user, error_user, visual_user; ortak şifre: saucedemo giriş sayfasında yazan demo şifresi (testlerde `.env`'deki `SAUCE_PASSWORD`, `data/users.ts` üzerinden; testlere gömülmez). Seçiciler: [data-test="username"], [data-test="password"], [data-test="login-button"], [data-test="error"], [data-test="error-button"], #react-burger-menu-btn, #logout_sidebar_link, .shopping_cart_link, .shopping_cart_badge, [data-test="add-to-cart-sauce-labs-backpack"], [data-test="remove-sauce-labs-backpack"], [data-test="continue-shopping"], [data-test="checkout"], [data-test="continue"], [data-test="cancel"], [data-test="back-to-products"], [data-test="add-to-cart"], [data-test="remove"]. Keşif notları: Sepet kalıcılığı (reload ve logout/login sonrası) çalışıyor; boş sepetle Checkout engellenmiyor; ürün detay sayfası URL'si inventory-item.html?id=N biçimindedir (id=4 Sauce Labs Backpack, id=0 Sauce Labs Bike Light); konsolda 'Permissions policy violation: unload is not allowed' hatası görülür (işlevi etkilemiyor).

## Test Scenarios

### 1. Giriş (Login) Akışları

**Seed:** `tests/seed.spec.ts`

#### 1.1. Başarılı giriş (standard_user)

**File:** `tests/login/successful-login.spec.ts`

**Steps:**
  1. https://www.saucedemo.com/ adresine git. Başlangıç: giriş yapılmamış.
    - expect: Login formu görünür; Username, Password alanları ve Login butonu mevcut
  2. Username alanına standard_user, Password alanına <şifre> yaz
    - expect: Alanlar doldurulur
  3. Login butonuna tıkla
    - expect: URL https://www.saucedemo.com/inventory.html olur
    - expect: Ürün listesi (6 ürün) görünür
    - expect: Hata mesajı görünmez
    - expect: Sepet rozeti (badge) yoktur

#### 1.2. Diğer geçerli kullanıcılarla giriş (problem_user, performance_glitch_user, error_user, visual_user)

**File:** `tests/login/other-valid-users.spec.ts`

**Steps:**
  1. Her kullanıcı için (problem_user, performance_glitch_user, error_user, visual_user) ayrı temiz oturumda <şifre> şifresiyle giriş yap
    - expect: Her biri /inventory.html sayfasına yönlendirilir (performance_glitch_user için yönlendirme gecikebilir, bekleme süresi artırılmalı)
    - expect: Ürün listesi yüklenir

#### 1.3. locked_out_user hata mesajı

**File:** `tests/login/locked-out-user.spec.ts`

**Steps:**
  1. Login sayfasını aç; Username: locked_out_user, Password: <şifre> gir; Login'e tıkla
    - expect: URL / olarak kalır
    - expect: Hata: 'Epic sadface: Sorry, this user has been locked out.' görünür
    - expect: Kullanıcı inventory sayfasına geçmez

#### 1.4. Yanlış şifre ile giriş

**File:** `tests/login/wrong-password.spec.ts`

**Steps:**
  1. Username: standard_user, Password: wrong gir; Login'e tıkla
    - expect: Hata: 'Epic sadface: Username and password do not match any user in this service'
    - expect: Giriş yapılmaz, URL / kalır
    - expect: Username ve Password alanları hata durumunda kırmızı vurgulanır

#### 1.5. Geçersiz kullanıcı adı ile giriş (negatif)

**File:** `tests/login/invalid-username.spec.ts`

**Steps:**
  1. Username: nonexistent_user, Password: <şifre> gir; Login'e tıkla
    - expect: Hata: 'Epic sadface: Username and password do not match any user in this service'
  2. Username: STANDARD_USER (büyük harf) ile dene
    - expect: Kullanıcı adı büyük/küçük harfe duyarlıdır; aynı hata mesajı görünür

#### 1.6. Boş kullanıcı adı

**File:** `tests/login/empty-username.spec.ts`

**Steps:**
  1. Alanları boş bırakıp Login'e tıkla
    - expect: Hata: 'Epic sadface: Username is required'
  2. Sadece Password alanına <şifre> yaz; Login'e tıkla
    - expect: Aynı hata: 'Epic sadface: Username is required'

#### 1.7. Boş şifre

**File:** `tests/login/empty-password.spec.ts`

**Steps:**
  1. Username: standard_user gir, Password boş bırak; Login'e tıkla
    - expect: Hata: 'Epic sadface: Password is required'
    - expect: Giriş yapılmaz

#### 1.8. Hata mesajını X butonuyla kapatma

**File:** `tests/login/dismiss-error.spec.ts`

**Steps:**
  1. Boş alanlarla Login'e tıkla (hata görünür)
    - expect: [data-test="error"] görünür, X butonu ([data-test="error-button"]) mevcut
  2. X butonuna tıkla
    - expect: Hata mesajı DOM'dan kalkar
    - expect: Alanlardaki kırmızı vurgu kalkar
    - expect: Form tekrar kullanılabilir
  3. Geçerli bilgilerle giriş yap
    - expect: Giriş başarılı olur

#### 1.9. Burger menüden çıkış (Logout)

**File:** `tests/login/logout.spec.ts`

**Steps:**
  1. standard_user ile giriş yap
    - expect: /inventory.html açılır
  2. Sol üstteki burger menüyü (Open Menu) aç
    - expect: Menü öğeleri: All Items, Dynamic Catalog, About, Logout, Reset App State
  3. Logout bağlantısına tıkla
    - expect: URL https://www.saucedemo.com/ olur
    - expect: Login formu görünür; alanlar boştur
  4. Tarayıcıda geri (back) git veya /inventory.html'e git
    - expect: Oturum kapalı olduğu için inventory erişilemez; giriş hatası görünür

#### 1.10. Giriş yapmadan /inventory.html'e doğrudan erişim

**File:** `tests/login/direct-access.spec.ts`

**Steps:**
  1. Temiz oturumda https://www.saucedemo.com/inventory.html adresine git
    - expect: Login sayfasına yönlendirilir: URL https://www.saucedemo.com/ olur ve login formu görünür
    - expect: Hata: "Epic sadface: You can only access '/inventory.html' when you are logged in."
  2. Aynı şekilde /cart.html adresini dene
    - expect: URL https://www.saucedemo.com/ olur ve login formu görünür
    - expect: Hata: "Epic sadface: You can only access '/cart.html' when you are logged in."

### 2. Sepet (Cart) Akışları

**Seed:** `tests/seed.spec.ts`

#### 2.1. Envanterden tek ürün ekleme

**File:** `tests/cart/add-single-item.spec.ts`

**Steps:**
  1. standard_user ile giriş yap (sepet boş)
    - expect: Sepet rozeti yok
  2. Sauce Labs Backpack için 'Add to cart' butonuna tıkla
    - expect: Buton 'Remove' olur ([data-test="remove-sauce-labs-backpack"])
    - expect: Sepet rozeti '1' gösterir

#### 2.2. Birden fazla ürün ekleme ve rozet sayısı

**File:** `tests/cart/add-multiple-items.spec.ts`

**Steps:**
  1. standard_user ile giriş yap; Sauce Labs Backpack, Sauce Labs Bike Light ve Sauce Labs Onesie ürünlerini sırayla ekle
    - expect: Rozet her eklemede 1, 2, 3 olarak artar
    - expect: Üç ürünün butonu da 'Remove' olur
  2. Tüm 6 ürünü ekle
    - expect: Rozet '6' gösterir

#### 2.3. Envanter sayfasından ürün çıkarma

**File:** `tests/cart/remove-from-inventory.spec.ts`

**Steps:**
  1. İki ürün ekle (Backpack, Bike Light); rozet '2'
    - expect: Rozet 2
  2. Bike Light için 'Remove' butonuna tıkla
    - expect: Buton tekrar 'Add to cart' olur
    - expect: Rozet '1' olur
  3. Kalan ürünü de çıkar
    - expect: Rozet tamamen kaybolur

#### 2.4. Ürün detay sayfasından ekleme ve çıkarma

**File:** `tests/cart/product-detail-add-remove.spec.ts`

**Steps:**
  1. standard_user ile giriş yap; Sauce Labs Backpack adına tıkla
    - expect: URL inventory-item.html?id=4 olur; ad, açıklama, fiyat ($29.99) ve 'Add to cart' butonu görünür
  2. 'Add to cart' butonuna tıkla
    - expect: Buton 'Remove' olur ([data-test="remove"])
    - expect: Rozet '1'
  3. 'Back to products' butonuna tıkla
    - expect: /inventory.html açılır
    - expect: Backpack butonu 'Remove' durumundadır; rozet '1'
  4. Tekrar ürün detayına gir ve 'Remove'a tıkla
    - expect: Buton 'Add to cart' olur
    - expect: Rozet kaybolur

#### 2.5. Sepet sayfası içeriği (ad, fiyat, adet)

**File:** `tests/cart/cart-page-contents.spec.ts`

**Steps:**
  1. Backpack ve Bike Light ekle; sepet ikonuna tıkla
    - expect: URL /cart.html; başlık 'Your Cart'; 'QTY' ve 'Description' sütunları görünür
  2. Satırları kontrol et
    - expect: Sauce Labs Backpack: QTY 1, $29.99, açıklama ve 'Remove' butonu
    - expect: Sauce Labs Bike Light: QTY 1, $9.99
    - expect: Rozet 2
    - expect: 'Continue Shopping' ve 'Checkout' butonları görünür
  3. Sepetteki ürün adına tıkla
    - expect: Ürün detay sayfası açılır

#### 2.6. Continue Shopping

**File:** `tests/cart/continue-shopping.spec.ts`

**Steps:**
  1. Bir ürün ekle, sepet sayfasına git, 'Continue Shopping'e tıkla
    - expect: /inventory.html açılır
    - expect: Ürün 'Remove' durumunda ve rozet korunur

#### 2.7. Sepet sayfasından ürün çıkarma

**File:** `tests/cart/remove-from-cart-page.spec.ts`

**Steps:**
  1. Backpack ve Onesie ekle; sepet sayfasını aç
    - expect: 2 satır
  2. Onesie için 'Remove'a tıkla
    - expect: Satır kaybolur; rozet '1'
  3. Backpack'i de çıkar
    - expect: Sepet boş; rozet yok
  4. Continue Shopping ile envantere dön
    - expect: Çıkarılan ürünlerin butonları 'Add to cart' durumundadır

#### 2.8. Sepetin sayfa yenileme sonrası kalıcılığı

**File:** `tests/cart/persistence-reload.spec.ts`

**Steps:**
  1. Backpack ekle; envanter sayfasını yenile (F5)
    - expect: Rozet '1' kalır; buton 'Remove'
  2. Sepet sayfasında yenile
    - expect: Ürün sepette durur

#### 2.9. Sepetin logout/login sonrası kalıcılığı

**File:** `tests/cart/persistence-logout-login.spec.ts`

**Steps:**
  1. standard_user ile giriş yap, Backpack ekle
    - expect: Rozet 1
  2. Burger menüden Logout yap; tekrar standard_user ile giriş yap
    - expect: Rozet '1' korunur (gözlem: sepet tarayıcı depolamasında tutulur)
    - expect: Sepet sayfasında Backpack görünür
  3. Farklı kullanıcıyla (örn. problem_user) giriş yap
    - expect: Sepet durumu not edilir (aynı tarayıcıda paylaşılabilir; sonucu belgeleyin)
  4. Burger menüden 'Reset App State' seç
    - expect: Sepet temizlenir, rozet kaybolur

#### 2.10. Checkout başlatma (bilgi adımına geçiş)

**File:** `tests/cart/checkout-start.spec.ts`

**Steps:**
  1. Bir ürün ekle, sepete git, 'Checkout'a tıkla
    - expect: URL /checkout-step-one.html; alanlar First Name, Last Name, Zip/Postal Code; 'Cancel' ve 'Continue' butonları
  2. Alanları boş bırakıp 'Continue'a tıkla
    - expect: Hata: 'Error: First Name is required'
  3. Sadece First Name doldur, Continue
    - expect: Hata: 'Error: Last Name is required'
  4. Cancel'a tıkla
    - expect: /cart.html'e dönülür; ürün sepette durur

#### 2.11. Boş sepet durumu

**File:** `tests/cart/empty-cart.spec.ts`

**Steps:**
  1. Yeni oturumda giriş yap; sepet ikonuna tıkla
    - expect: /cart.html açılır; ürün satırı yok; rozet yok; Continue Shopping ve Checkout görünür
  2. Boş sepetle 'Checkout'a tıkla
    - expect: Gözlem: site engellemez, /checkout-step-one.html açılır (potansiyel iş kuralı hatası; beklenen davranış ürün ekibiyle doğrulanmalı)

#### 2.12. Giriş yapmadan sepete doğrudan erişim (negatif)

**File:** `tests/cart/cart-unauthenticated.spec.ts`

**Steps:**
  1. Temiz oturumda /cart.html adresine git
    - expect: Login sayfasına yönlendirilir; sepet içeriği gösterilmez
