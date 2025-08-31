import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { notFound } from "next/navigation";
import Link from "next/link";

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

async function getCategory(slug: string) {
  const category = await db.category.findUnique({
    where: { slug, isActive: true },
    include: {
      products: {
        where: { isActive: true },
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
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!category) return null;

  // Convert Decimal to number for client components
  return {
    ...category,
    products: category.products.map((product) => ({
      ...product,
      price: Number(product.price),
      salePrice: product.salePrice ? Number(product.salePrice) : null,
      variants: product.variants.map((variant) => ({
        ...variant,
        price: variant.price ? Number(variant.price) : null,
      })),
    })),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const category = await getCategory(params.slug);

  if (!category) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Category Header */}
      <div className="mb-8">
        <nav className="text-sm text-gray-500 mb-4">
          <Link href="/categories" className="hover:text-gray-700">
            Categories
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{category.name}</span>
        </nav>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-gray-600 text-lg max-w-3xl">
            {category.description}
          </p>
        )}
      </div>

      {/* Products Count */}
      <div className="mb-6">
        <p className="text-gray-600">
          {category.products.length}{" "}
          {category.products.length === 1 ? "product" : "products"} found
        </p>
      </div>

      {/* Products Grid */}
      {category.products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {category.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No products in this category yet
          </h3>
          <p className="text-gray-500 mb-6">
            Check back later for new arrivals
          </p>
          <Link
            href="/categories"
            className="bg-gray-900 text-white px-6 py-3 rounded-md hover:bg-gray-800 transition-colors"
          >
            Browse Other Categories
          </Link>
        </div>
      )}
    </div>
  );
}
