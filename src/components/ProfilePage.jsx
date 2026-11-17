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
        className="mb-6 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-muted transition-colors hover:text-brand-900"
      >
        <ArrowLeft size={15} />
        Back to shop
      </button>

      <div className="mb-9 flex items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100">
            <Mail size={18} color="#1C5AA7" />
          </div>
          <div>
            <p className="text-[13px] text-[#8A99AB]">Logged in as</p>
            <p className="font-display text-base font-bold text-brand-900">
              {session.user.email}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:border-brand-500 hover:text-brand-700"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>

      <h2 className="mb-5 font-display text-2xl font-bold text-brand-900">
        Your orders
      </h2>

      {loading ? (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading your orders">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-2xl border border-line bg-white p-5" aria-hidden="true">
              <div className="mb-4 flex items-center justify-between">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-5 w-28" />
              </div>
              <div className="skeleton mb-2 h-4 w-3/5" />
              <div className="skeleton h-4 w-2/5" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-dashed border-line px-6 py-16 text-center">
          <Package size={26} color="#8A99AB" className="mx-auto mb-3" />
          <p className="text-sm text-muted">
            You haven't placed any orders yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] text-[#8A99AB]">
                  {new Date(order.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span className="font-display text-lg font-bold text-brand-900">
                  {formatPrice(order.total)}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                {order.items.map((item, i) => (
                  <div
                    key={item.cartId || i}
                    className="flex items-center justify-between text-sm text-[#33465C]"
                  >
                    <span>
                      {item.title}
                      {(item.quantity || 1) > 1 && (
                        <span className="text-[#8A99AB]"> × {item.quantity}</span>
                      )}
                    </span>
                    <span className="text-[#8A99AB]">
                      {formatPrice(item.price * (item.quantity || 1))}
                    </span>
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