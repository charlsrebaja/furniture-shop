import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

async function getFeaturedProducts() {
  const products = await db.product.findMany({
    where: {
      isActive: true,
      isFeatured: true,
    },
    include: {
      category: true,
      images: {
        where: { isMain: true },
        take: 1,
      },
      variants: {
        where: { isDefault: true },
        take: 1,
      },
    },
    take: 6,
    orderBy: { createdAt: "desc" },
  });

  // Convert Decimal to number for client components
  return products.map((product) => ({
    ...product,
    price: Number(product.price),
    salePrice: product.salePrice ? Number(product.salePrice) : null,
    variants: product.variants.map((variant) => ({
      ...variant,
      price: variant.price ? Number(variant.price) : null,
    })),
  }));
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-white">
        {/* Hero Section */}
        <section className="relative bg-secondary py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Left Side - Text Content */}
              <div className="text-center lg:text-left">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-accent mb-6 leading-tight">
                  Quality Furniture for Every Home
                </h1>
                <p className="text-lg md:text-xl text-accent/80 mb-8 max-w-lg mx-auto lg:mx-0">
                  Discover our wide range of premium furniture with modern
                  designs and quality craftsmanship that transforms your living
                  space.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link
                    href="/products"
                    className="inline-block bg-primary text-secondary px-8 py-4 rounded-lg font-semibold hover:bg-primary-hover transition-colors duration-200 text-center"
                  >
                    Shop Now
                  </Link>
                  <Link
                    href="/categories"
                    className="inline-block border-2 border-primary text-primary px-8 py-4 rounded-lg font-semibold hover:bg-primary hover:text-secondary transition-colors duration-200 text-center"
                  >
                    View Categories
                  </Link>
                </div>
              </div>

              {/* Right Side - Product Image */}
              <div className="relative">
                <div className="relative aspect-square lg:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src="/images/product1.jpg"
                    alt="Premium Furniture Collection"
                    fill
                    className="object-cover"
                    priority
                  />
                  {/* Overlay gradient for better text contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-accent/20 to-transparent"></div>
                </div>

                {/* Floating elements for visual interest */}
                <div className="absolute -top-4 -right-4 bg-primary text-secondary px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                  New Arrival
                </div>
                <div className="absolute -bottom-4 -left-4 bg-secondary text-accent px-4 py-2 rounded-full text-sm font-semibold shadow-lg border border-accent/20">
                  Premium Quality
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        {featuredProducts.length > 0 && (
          <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Featured Products
                </h2>
                <p className="text-lg text-gray-600">
                  Discover our most popular and trending furniture pieces
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <div className="text-center mt-12">
                <Link
                  href="/products"
                  className="inline-block bg-gray-900 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                >
                  View All Products
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Choose FurnitureShop?
              </h2>
              <p className="text-lg text-gray-600">
                We&apos;re committed to providing the best furniture shopping
                experience
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🛋️</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  Quality Materials
                </h3>
                <p className="text-gray-600">
                  Premium materials and expert craftsmanship in every piece
                </p>
              </div>

              <div className="text-center">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🚚</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Free Shipping</h3>
                <p className="text-gray-600">
                  Free delivery on orders over $500 within 50 miles
                </p>
              </div>

              <div className="text-center">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">↩️</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Easy Returns</h3>
                <p className="text-gray-600">
                  30-day return policy with hassle-free exchanges
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gray-900 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Transform Your Space?
            </h2>
            <p className="text-lg text-gray-300 mb-8">
              Browse our collection and find the perfect furniture for your home
            </p>
            <Link
              href="/products"
              className="inline-block bg-white text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
