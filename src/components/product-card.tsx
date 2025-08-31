"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { toast } from "@/components/ui/toaster";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice?: number | null;
    images: { url: string; altText?: string | null }[];
    category: { name: string };
    variants?: { id: string; price?: number | null }[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const { data: session } = useSession();
  const router = useRouter();

  const displayPrice = product.salePrice || product.price;
  const originalPrice = product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Check if user is authenticated
    if (!session) {
      // Redirect to signin page if not authenticated
      router.push("/auth/signin");
      return;
    }

    try {
      // Proceed with normal cart functionality if authenticated
      await addItem({
        productId: product.id,
        variantId: product.variants?.[0]?.id,
        quantity: 1,
      });

      toast({
        type: "success",
        title: "Added to cart",
        description: `${product.name} has been added to your cart`,
      });
    } catch (error) {
      console.error("Error adding item to cart:", error);
      toast({
        type: "error",
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
      });
    }
  };

  return (
    <Link href={`/products/${product.slug}`}>
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden group">
        {/* Product Image */}
        <div className="relative aspect-[4/3] bg-gray-100">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].altText || product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-200"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-accent/60 text-lg">No Image</span>
            </div>
          )}

          {hasDiscount && (
            <div className="absolute top-2 left-2 bg-primary text-secondary px-2 py-1 text-sm rounded">
              Sale
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4">
          <p className="text-sm text-accent/70 mb-1">{product.category.name}</p>
          <h3 className="font-semibold text-accent mb-2 line-clamp-2">
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-accent">
                {formatPrice(displayPrice)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-accent/70 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="w-full bg-primary text-secondary py-2 px-4 rounded-md hover:bg-primary-hover transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </Link>
  );
}
