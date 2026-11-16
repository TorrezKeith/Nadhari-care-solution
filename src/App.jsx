import React, { useState, useEffect } from "react";

import Header from "./components/Header.jsx";
import HomePage from "./components/HomePage.jsx";
import WelcomePage from "./components/WelcomePage.jsx";
import AuthGate from "./components/AuthGate.jsx";
import ProfilePage from "./components/ProfilePage.jsx";
import ListingDetail from "./components/ListingDetail.jsx";
import CartView from "./components/CartView.jsx";
import CheckoutConfirmation from "./components/CheckoutConfirmation.jsx";
import AdminGate from "./components/AdminGate.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import PostForm from "./components/PostForm.jsx";
import { supabase } from "./lib/supabaseClient.js";
import { uploadListingImage, removeListingImage } from "./lib/imageUpload.js";

const ADMIN_EMAIL = "nadharicare@gmail.com";
const WHATSAPP_NUMBER = "254703404549 "; // digits only: country code + number, no + or leading 0

export default function App() {
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [view, setView] = useState({ name: "welcome" });
  const [session, setSession] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [entering, setEntering] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  const isAdmin = session?.user?.email === ADMIN_EMAIL;

  // Track the logged-in user/session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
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

  const handleAddToCart = (item) => {
    setCart([
      ...cart,
      {
        ...item,
        cartId: item.id + "-" + Date.now(),
      },
    ]);
  };

  const handleRemoveFromCart = (cartId) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
  };

  const handleCheckout = async () => {
    const total = cart.reduce((sum, item) => sum + item.price, 0);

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

      {view.name !== "welcome" && view.name !== "auth" && (
        <div className="animate-slide-in-right">
          <Header
            onHome={goWelcome}
            onCart={() => setView({ name: "cart" })}
            onAdmin={goAdmin}
            onProfile={() => setView({ name: "profile" })}
            cartCount={cart.length}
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