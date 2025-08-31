"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/store/cart";
import { CartSidebar } from "@/components/cart-sidebar";
import { useEffect, useState } from "react";

export function Header() {
  const { data: session } = useSession();
  const { getTotalItems } = useCartStore();
  const [isClient, setIsClient] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fix hydration mismatch by only showing cart count on client
  useEffect(() => {
    setIsClient(true);
  }, []);

  const totalItems = isClient ? getTotalItems() : 0;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="bg-secondary shadow-sm border-b border-accent/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center space-x-2 flex-shrink-0"
            >
              <span className="text-xl sm:text-2xl font-bold text-accent">
                FurnitureShop
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6 xl:space-x-8">
              <Link
                href="/"
                className="text-accent hover:text-primary transition-colors duration-200 text-sm xl:text-base font-medium"
              >
                Home
              </Link>
              <Link
                href="/categories"
                className="text-accent hover:text-primary transition-colors duration-200 text-sm xl:text-base font-medium"
              >
                Categories
              </Link>
              <Link
                href="/products"
                className="text-accent hover:text-primary transition-colors duration-200 text-sm xl:text-base font-medium"
              >
                Products
              </Link>
              <Link
                href="/about"
                className="text-accent hover:text-primary transition-colors duration-200 text-sm xl:text-base font-medium"
              >
                About
              </Link>
              <Link
                href="/contact"
                className="text-accent hover:text-primary transition-colors duration-200 text-sm xl:text-base font-medium"
              >
                Contact
              </Link>
            </nav>

            {/* Right side */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 text-accent hover:text-primary transition-colors duration-200"
              >
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-secondary rounded-full text-xs h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center font-medium">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </Link>

              {/* User menu - Desktop */}
              {session ? (
                <div className="hidden sm:flex items-center space-x-3">
                  {session.user?.image && (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      width={32}
                      height={32}
                      className="rounded-full object-cover border-2 border-gray-200"
                    />
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-accent max-w-24 truncate">
                      {session.user?.name}
                    </span>
                    <button
                      onClick={() => signOut()}
                      className="text-xs text-accent/70 hover:text-primary text-left transition-colors duration-200"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/auth/signin"
                  className="hidden sm:flex items-center space-x-2 bg-primary hover:bg-primary-hover text-secondary px-3 py-2 sm:px-4 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span className="hidden lg:inline">Login</span>
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                onClick={toggleMobileMenu}
                className="lg:hidden p-2 text-accent hover:text-primary transition-colors duration-200"
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                ) : (
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-secondary border-t border-accent/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
              {/* Mobile Navigation Links */}
              <nav className="flex flex-col space-y-3 mb-6">
                <Link
                  href="/"
                  onClick={closeMobileMenu}
                  className="text-accent hover:text-primary transition-colors duration-200 py-2 px-3 rounded-md hover:bg-accent/5 font-medium"
                >
                  Home
                </Link>
                <Link
                  href="/categories"
                  onClick={closeMobileMenu}
                  className="text-accent hover:text-primary transition-colors duration-200 py-2 px-3 rounded-md hover:bg-accent/5 font-medium"
                >
                  Categories
                </Link>
                <Link
                  href="/products"
                  onClick={closeMobileMenu}
                  className="text-accent hover:text-primary transition-colors duration-200 py-2 px-3 rounded-md hover:bg-accent/5 font-medium"
                >
                  Products
                </Link>
                <Link
                  href="/about"
                  onClick={closeMobileMenu}
                  className="text-accent hover:text-primary transition-colors duration-200 py-2 px-3 rounded-md hover:bg-accent/5 font-medium"
                >
                  About
                </Link>
                <Link
                  href="/contact"
                  onClick={closeMobileMenu}
                  className="text-accent hover:text-primary transition-colors duration-200 py-2 px-3 rounded-md hover:bg-accent/5 font-medium"
                >
                  Contact
                </Link>
              </nav>

              {/* Mobile User Menu */}
              <div className="border-t border-accent/10 pt-4">
                {session ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {session.user?.image && (
                        <Image
                          src={session.user.image}
                          alt={session.user.name || "User"}
                          width={40}
                          height={40}
                          className="rounded-full object-cover border-2 border-accent/20"
                        />
                      )}
                      <div>
                        <p className="text-sm font-medium text-accent">
                          {session.user?.name}
                        </p>
                        <p className="text-xs text-accent/70">
                          {session.user?.email}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        signOut();
                        closeMobileMenu();
                      }}
                      className="bg-primary hover:bg-primary-hover text-secondary px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/auth/signin"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center space-x-2 bg-primary hover:bg-primary-hover text-secondary px-4 py-3 rounded-md font-medium transition-colors duration-200 w-full"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Login with Google</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Cart Sidebar */}
      <CartSidebar />
    </>
  );
}
