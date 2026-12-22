import { expect, Locator, Page } from '@playwright/test';

// Giriş yapıldıktan sonraki tüm sayfalarda ortak olan üst bar: başlık, sepet ikonu, burger menü.
export class BasePage {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly menu: Locator;
  readonly allItemsLink: Locator;
  readonly dynamicCatalogLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;

  constructor(readonly page: Page) {
    this.title = page.locator('[data-test="title"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    // Menü butonunun ve menü kabının data-test özniteliği yok (data-test="open-menu" butonun içindeki
    // görselde); bu ikisi için id/class kullanılır.
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.menu = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.locator('[data-test="inventory-sidebar-link"]');
    this.dynamicCatalogLink = page.locator('[data-test="dynamic-catalog-sidebar-link"]');
    this.aboutLink = page.locator('[data-test="about-sidebar-link"]');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
    this.resetAppStateLink = page.locator('[data-test="reset-sidebar-link"]');
  }

  // Sepet rozeti: 0 ise rozet hiç görünmez.
  async expectCartCount(count: number) {
    if (count === 0) await expect(this.cartBadge).toHaveCount(0);
    else await expect(this.cartBadge).toHaveText(String(count));
  }

  // Menü kapalıyken de DOM'da (ekran dışında) durduğu için görünürlüğe değil,
  // .bm-menu-wrap üzerindeki aria-hidden değerine bakılır. Tıklama kaçarsa tekrar denenir.
  async openMenu() {
    await expect(() => this.tryOpenMenu()).toPass({ timeout: 15000 });
  }

  // Tek deneme: menü kapalıysa butona basar ve açıldığını kısa süre bekler. Yeniden deneme
  // çağıran metodun toPass'ine bırakılır (iç içe toPass olmasın diye).
  private async tryOpenMenu() {
    if ((await this.menu.getAttribute('aria-hidden')) !== 'false') {
      await this.menuButton.click();
    }
    await expect(this.menu).toHaveAttribute('aria-hidden', 'false', { timeout: 2000 });
  }

  // Menüden bir öğeye tıklar. Sayfa geçişinden hemen sonra site sayfayı bir kez daha çizip
  // açılan menüyü kapatabiliyor (Firefox'ta gözlendi); o durumda menü yeniden açılıp tekrar tıklanır.
  async clickMenuItem(item: Locator) {
    await expect(async () => {
      await this.tryOpenMenu();
      await item.click({ timeout: 3000 });
    }).toPass({ timeout: 20000 });
  }

  async logout() {
    await this.clickMenuItem(this.logoutLink);
    // LoginPage burada kullanılmaz: LoginPage → InventoryPage → BasePage zinciriyle döngüsel import oluşur
    // ve yükleme sırasına göre "Class extends value undefined" hatası verir.
    await expect(this.page).toHaveURL('/');
    await expect(this.page.locator('[data-test="login-button"]')).toBeVisible();
  }

  async resetAppState() {
    await this.clickMenuItem(this.resetAppStateLink);
  }

  // Sepet sayfasına geçer ve sayfanın gerçekten çizildiğini bekler
  // (site önce adresi değiştirip sonra sayfayı çiziyor).
  async openCart() {
    await this.cartLink.click();
    await expect(this.title).toHaveText('Your Cart');
  }
}
