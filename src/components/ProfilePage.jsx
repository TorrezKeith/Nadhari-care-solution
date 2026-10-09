import React, { useEffect, useState } from "react";
import { ArrowLeft, Package, LogOut, Mail } from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";
import { formatPrice } from "../lib/formatPrice.js";

export default function ProfilePage({ session, onBack, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setOrders(data);
      }
      setLoading(false);
    };

    loadOrders();
  }, [session.user.id]);

  return (
    <div className="mx-auto max-w-[680px] px-6 pb-16 pt-8">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-[#5A6B7A] transition-colors hover:text-[#10223B]"
      >
        <ArrowLeft size={15} />
        Back to shop
      </button>

      <div className="mb-9 flex items-center justify-between gap-4 border-b border-[#D6E2E8] pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4EEF2]">
            <Mail size={18} color="#1D4E89" />
          </div>
          <div>
            <p className="text-[13px] text-[#9FB4BE]">Logged in as</p>
            <p className="font-serif text-base font-semibold text-[#10223B]">
              {session.user.email}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 rounded-md border border-[#C9D8DE] bg-white px-3 py-2 text-[13px] font-medium text-[#5A6B7A] transition-colors hover:border-[#1D4E89] hover:text-[#1D4E89]"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>

      <h2 className="mb-5 font-serif text-2xl font-semibold text-[#10223B]">
        Your orders
      </h2>

      {loading ? (
        <p className="text-sm text-[#5A6B7A]">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="border border-dashed border-[#D6E2E8] px-6 py-16 text-center">
          <Package size={26} color="#9FB4BE" className="mx-auto mb-3" />
          <p className="text-sm text-[#5A6B7A]">
            You haven't placed any orders yet.
          </p>
        </div>
      ) : (
        <div>
          {orders.map((order) => (
            <div
              key={order.id}
              className="border-b border-[#E1EAEE] py-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] text-[#9FB4BE]">
                  {new Date(order.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span className="font-serif text-lg font-semibold text-[#10223B]">
                  ${order.total}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                {order.items.map((item, i) => (
                  <div
                    key={item.cartId || i}
                    className="flex items-center justify-between text-sm text-[#3D4E49]"
                  >
                    <span>{item.title}</span>
                    <span className="text-[#7B92A0]">${item.price}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}