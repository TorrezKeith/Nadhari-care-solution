import React, { useState, useEffect } from "react";

import Header from "./components/Header.jsx";
import HomePage from "./components/HomePage.jsx";
import WelcomePage from "./components/WelcomePage.jsx";
import AuthGate from "./components/AuthGate.jsx";
import ResetPassword from "./components/ResetPassword.jsx";
import ProfilePage from "./components/ProfilePage.jsx";
import ListingDetail from "./components/ListingDetail.jsx";
import CartView from "./components/CartView.jsx";
import CheckoutConfirmation from "./components/CheckoutConfirmation.jsx";
import AdminGate from "./components/AdminGate.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import PostForm from "./components/PostForm.jsx";
import Spinner from "./components/Spinner.jsx";
import { supabase } from "./lib/supabaseClient.js";
import { uploadListingImage, removeListingImage } from "./lib/imageUpload.js";

const ADMIN_EMAIL = "nadharicare@gmail.com";
const WHATSAPP_NUMBER = "254703404549"; // digits only: country code + number, no + or leading 0
const MAX_QTY = 99;

export default function App() {
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [view, setView] = useState({ name: "welcome" });
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [entering, setEntering] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  const isAdmin = session?.user?.email === ADMIN_EMAIL;

  // Total number of units in the cart (shown on the cart badge)
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Track the logged-in user/session
  useEffect(() => {
    // If the user arrived from a password-reset email link, show the reset form
    if (window.location.hash.includes("type=recovery")) {
      setView({ name: "resetPassword" });
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);

      // Already logged in? Skip the welcome page so a reload stays in the shop
      if (data.session) {
        setView((current) =>
          current.name === "welcome" ? { name: "home" } : current
        );
      }

      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);
        if (event === "PASSWORD_RECOVERY") {
          setView({ name: "resetPassword" });
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // Load listings from Supabase
  const loadListings = async () => {
    setListingsLoading(true);
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .order("posted_at", { ascending: false });

    if (!error && data) {
      setListings(
        data.map((row) => ({
          ...row,
          posted: timeAgo(row.posted_at),
        }))
      );
    }
    setListingsLoading(false);
  };

  useEffect(() => {
    loadListings();
  }, []);

  const filtered = listings.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;

    const matchesSearch =
      search.trim() === "" ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Throws on failure so PostForm can show the error and stay open
  const handlePublish = async (form) => {
    const imageUrl = form.imageFile
      ? await uploadListingImage(form.imageFile)
      : null;

    const newItem = {
      id: "NC-" + Date.now(),
      title: form.title,
      category: form.category,
      condition: form.condition,
      price: Number(form.price) || 0,
      location: form.location,
      description:
        form.description || "No additional details provided.",
      image_url: imageUrl,
    };

    const { error } = await supabase.from("listings").insert(newItem);
    if (error) {
      await removeListingImage(imageUrl); // don't leave an orphaned photo
      throw new Error("Couldn't publish: " + error.message);
    }

    await loadListings();
    setView({ name: "admin" });
  };

  const handleDelete = async (id) => {
    const item = listings.find((l) => l.id === id);
    if (!window.confirm(`Delete "${item?.title || id}"? This can't be undone.`)) return;

    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) {
      window.alert("Couldn't delete this item: " + error.message);
      return;
    }
    await removeListingImage(item?.image_url);
    await loadListings();
  };

  // Adds `quantity` units; if the item is already in the cart, increases its quantity
  const handleAddToCart = (item, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id
            ? { ...c, quantity: Math.min(MAX_QTY, (c.quantity || 1) + quantity) }
            : c
        );
      }
      return [
        ...prev,
        {
          ...item,
          quantity: Math.min(MAX_QTY, quantity),
          cartId: item.id + "-" + Date.now(),
        },
      ];
    });
  };

  const handleUpdateQuantity = (cartId, quantity) => {
    const next = Math.max(1, Math.min(MAX_QTY, Number(quantity) || 1));
    setCart((prev) =>
      prev.map((c) => (c.cartId === cartId ? { ...c, quantity: next } : c))
    );
  };

  const handleRemoveFromCart = (cartId) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
  };

  const handleCheckout = async () => {
    const total = cart.reduce(
      (sum, item) => sum + item.price * (item.quantity || 1),
      0
    );

    if (session?.user) {
      await supabase.from("orders").insert({
        user_id: session.user.id,
        items: cart,
        total,
      });
    }

    setLastOrder({ items: cart, total });
    setCart([]);
    setView({ name: "checkoutDone" });
  };

  const goHome = () => {
    setView({ name: "home" });
  };

  const goWelcome = () => {
    setView({ name: "welcome" });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCart([]);
    setView({ name: "welcome" });
  };

  const handleEnterShop = () => {
    setEntering(true);
    setTimeout(() => {
      setView({ name: session ? "home" : "auth" });
      setEntering(false);
    }, 400);
  };

  const goAdmin = () => {
    setView({ name: isAdmin ? "admin" : "adminGate" });
  };

  // Wait until we know whether the user is logged in, so the welcome page doesn't flash
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-50">
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-brand-50 font-sans">
      {view.name === "welcome" && (
        <div className={entering ? "animate-slide-out-left" : ""}>
          <WelcomePage onEnter={handleEnterShop} />
        </div>
      )}

      {view.name === "auth" && (
        <div className="animate-slide-in-right">
          <AuthGate
            onBack={goWelcome}
            onAuthenticated={() => setView({ name: "home" })}
          />
        </div>
      )}

      {view.name === "resetPassword" && (
        <ResetPassword
          onDone={() => {
            window.history.replaceState(null, "", window.location.pathname);
            setView({ name: "home" });
          }}
        />
      )}

      {view.name !== "welcome" &&
        view.name !== "auth" &&
        view.name !== "resetPassword" && (
        <div className="animate-slide-in-right">
          <Header
            onHome={goHome}
            onCart={() => setView({ name: "cart" })}
            onAdmin={goAdmin}
            onProfile={() => setView({ name: "profile" })}
            cartCount={cartCount}
            search={search}
            setSearch={setSearch}
            isLoggedIn={!!session}
          />

          <div key={view.name} className="animate-page-in">
            {view.name === "home" && (
              <HomePage
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                filtered={filtered}
                loading={listingsLoading}
                onOpenListing={(item) =>
                  setView({
                    name: "detail",
                    item,
                  })
                }
              />
            )}

            {view.name === "profile" && session && (
              <ProfilePage
                session={session}
                onBack={goHome}
                onLogout={handleLogout}
              />
            )}

            {view.name === "detail" && (
              <ListingDetail
                item={view.item}
                onBack={goHome}
                onAddToCart={handleAddToCart}
                onGoToCart={() => setView({ name: "cart" })}
              />
            )}

            {view.name === "cart" && (
              <CartView
                cart={cart}
                onBack={goHome}
                onRemove={handleRemoveFromCart}
                onUpdateQuantity={handleUpdateQuantity}
                onCheckout={handleCheckout}
              />
            )}

            {view.name === "checkoutDone" && (
              <CheckoutConfirmation
                order={lastOrder}
                whatsappNumber={WHATSAPP_NUMBER}
                onBackToShop={goHome}
              />
            )}

            {view.name === "adminGate" && (
              <AdminGate
                adminEmail={ADMIN_EMAIL}
                onBack={goHome}
                onUnlock={() => setView({ name: "admin" })}
              />
            )}

            {view.name === "admin" && (
              <AdminDashboard
                listings={listings}
                onBack={goHome}
                onAddNew={() =>
                  setView({ name: "adminPost" })
                }
                onDelete={handleDelete}
              />
            )}

            {view.name === "adminPost" && (
              <PostForm
                onCancel={() =>
                  setView({ name: "admin" })
                }
                onSubmit={handlePublish}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes + (minutes === 1 ? " minute ago" : " minutes ago");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
  const days = Math.floor(hours / 24);
  return days + (days === 1 ? " day ago" : " days ago");
}