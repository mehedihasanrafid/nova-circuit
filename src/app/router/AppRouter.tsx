import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreShell } from '@/app/layout/StoreShell';
import { HomePage } from '@/features/home/HomePage';
import { CatalogListingPage } from '@/features/catalog/CatalogListingPage';
import { CategoriesDirectoryPage } from '@/features/catalog/CategoriesDirectoryPage';
import { BrandsDirectoryPage } from '@/features/catalog/BrandsDirectoryPage';
import { ProductDetailPage } from '@/features/product/ProductDetailPage';
import { OffersDirectoryPage } from '@/features/offers/OffersDirectoryPage';
import { CartPage } from '@/features/cart/CartPage';
import { CheckoutPage } from '@/features/checkout/CheckoutPage';
import { LoginPage, RegistrationPage } from '@/features/account/AuthPages';
import {
  AccountAddressesPage,
  AccountOrderDetailPage,
  AccountOrdersPage,
  AccountOverviewPage,
  ComparePage,
  OrderTrackingPage,
  WishlistPage,
} from '@/features/account/AccountPages';
import {
  CorporatePage,
  FeedbackPage,
  PreOrderPage,
  StoresPage,
  SupportPage,
  TradeInPage,
} from '@/features/services/ServicePages';
import {
  AboutUsPage,
  AnnouncementsPage,
  BlogDetailPage,
  BlogsListPage,
  CareerDetailPage,
  CareerListPage,
  ComponentGalleryPage,
  FaqPage,
  NewsletterUnsubscribePage,
  NotFoundPage,
  PolicyPage,
  SitemapPage,
} from '@/features/content/ContentPages';
import { catalogRepo } from '@/services/mock/repository';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export function AppRouter() {
  const policies = catalogRepo.getPolicies();

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<StoreShell />}>
          <Route index element={<HomePage />} />

          {/* Catalog & Brands */}
          <Route path="/categories" element={<CategoriesDirectoryPage />} />
          <Route path="/categories/:slug" element={<CatalogListingPage mode="category" />} />
          <Route path="/categories/:slug/:subslug" element={<CatalogListingPage mode="category" />} />
          <Route path="/brands" element={<BrandsDirectoryPage />} />
          <Route path="/brands/:slug" element={<CatalogListingPage mode="brand" />} />
          <Route path="/search" element={<CatalogListingPage mode="search" />} />

          {/* Merchandising Collections */}
          <Route path="/trending-now" element={<CatalogListingPage mode="collection" collectionKey="trending-now" collectionTitle="Trending Now" />} />
          <Route path="/new-arrivals" element={<CatalogListingPage mode="collection" collectionKey="new-arrivals" collectionTitle="New Arrivals" />} />
          <Route path="/most-popular" element={<CatalogListingPage mode="collection" collectionKey="most-popular" collectionTitle="Popular Products" />} />
          <Route path="/hot-deal" element={<CatalogListingPage mode="collection" collectionKey="hot-deal" collectionTitle="Daily Deals" />} />
          <Route path="/feature-product" element={<CatalogListingPage mode="collection" collectionKey="feature-product" collectionTitle="Featured Products" />} />
          <Route path="/online-exclusive" element={<CatalogListingPage mode="collection" collectionKey="online-exclusive" collectionTitle="Online Exclusive" />} />

          {/* Product Details */}
          <Route path="/product/:slug" element={<ProductDetailPage />} />

          {/* Campaigns */}
          <Route path="/offer" element={<OffersDirectoryPage />} />
          <Route path="/offer/:slug" element={<CatalogListingPage mode="campaign" />} />

          {/* Commerce & Account */}
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/registration" element={<RegistrationPage />} />
          <Route path="/account" element={<AccountOverviewPage />} />
          <Route path="/account/orders" element={<AccountOrdersPage />} />
          <Route path="/account/orders/:id" element={<AccountOrderDetailPage />} />
          <Route path="/account/addresses" element={<AccountAddressesPage />} />
          <Route path="/account/wishlist" element={<WishlistPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/order-tracking" element={<OrderTrackingPage />} />

          {/* Services */}
          <Route path="/pre-order" element={<PreOrderPage />} />
          <Route path="/trade-in" element={<TradeInPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/corporate" element={<CorporatePage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/stores" element={<StoresPage />} />

          {/* Editorial & Company */}
          <Route path="/blogs" element={<BlogsListPage />} />
          <Route path="/blogs/:slug" element={<BlogDetailPage />} />
          <Route path="/about-us" element={<AboutUsPage />} />
          <Route path="/career" element={<CareerListPage />} />
          <Route path="/career/:slug" element={<CareerDetailPage />} />
          <Route path="/press-coverage" element={<AnnouncementsPage kind="press" />} />
          <Route path="/announcement" element={<AnnouncementsPage kind="announcement" />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/newsletter-unsubscribe" element={<NewsletterUnsubscribePage />} />
          <Route path="/sitemap" element={<SitemapPage />} />
          <Route path="/dev/components" element={<ComponentGalleryPage />} />

          {/* All 15 Policy Routes */}
          {policies.map((p) => (
            <Route key={p.slug} path={`/${p.slug}`} element={<PolicyPage slug={p.slug} />} />
          ))}

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
