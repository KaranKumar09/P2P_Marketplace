"use client";

import ImageCarousel from "@/components/ImageCarousel";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Icon } from "@iconify/react";
import Swal from "sweetalert2";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deliveryType } from "@/modules/dataRepo";
import TimeAgoText from "@/components/common/TimeAgoText";
import Image from "next/image";

const TableRow = ({ label, value }) => (
  <tr className="border-b">
    <td className="p-2 font-[500]">{label}</td>
    <td className="p-2 font-[500] text-gray-600">{value}</td>
  </tr>
);

const renderPrice = (item) => {
  if (!item || !item.price) return "N/A";
  
  if (typeof item.price === "object") {
    if (item.price.type === "Fixed" || item.price.type === "Negotiable") {
      return (
        <>
          <span className={`font-[600] text-gray-700`}>रु. </span>
          {item.price.amount?.toLocaleString("en-US") || "0"}
        </>
      );
    } else if (item.price.type === "Free" || item.price.amount === 0) {
      return "FREE";
    }
  }
  
  return "N/A";
};

const renderDeliveryCost = (cost) => {
  if (cost === undefined || cost === null) return "N/A";
  if (cost === 0) {
    return "FREE";
  } else {
    return (
      <>
        <span className={`font-[600] text-gray-700`}>रु. </span>
        {Number(cost).toLocaleString("en-US")}
      </>
    );
  }
};

export default function ItemClient({ item: initialItem, related }) {
  const session = useSession();
  const [item, setItem] = useState(initialItem);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [chatIcon, setChatIcon] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [markingSold, setMarkingSold] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (session.status === "authenticated") {
      setChatIcon("majesticons:chat-line");
    }
    else if (session.status === "unauthenticated") {
      setChatIcon("material-symbols:lock-outline");
    }
    else {
      setChatIcon("eva:loader-outline");
    }
  }, [session]);

  const handleMarkAsSold = async () => {
    const result = await Swal.fire({
      title: "Mark as Sold?",
      html: `<p>This item will be marked as <strong>SOLD</strong>.</p><p class="text-sm text-gray-500 mt-2">The listing will be automatically deleted after 1 hour.</p>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Mark as Sold",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#10b981",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      setMarkingSold(true);
      try {
        const res = await axios.post("/api/MarkAsSold", { itemId: item._id });
        if (res.status === 200) {
          setItem(prev => ({ ...prev, status: "sold" }));
          Swal.fire({
            title: "Success!",
            text: "Item has been marked as sold. It will be deleted in 1 hour.",
            icon: "success",
            timer: 3000,
            showConfirmButton: false,
          });
        }
      } catch (err) {
        Swal.fire({
          title: "Error",
          text: err.response?.data?.error || "Failed to mark as sold",
          icon: "error",
          confirmButtonText: "OK",
        });
      } finally {
        setMarkingSold(false);
      }
    }
  };

  const chatButtonClicked = async () => {
    if (item.selfOwned) {
      router.push(`/edit/${item._id}`);
      return;
    }
    
    if (session.status === "authenticated") {
      setChatLoading(true);
      const data = {
        item_id: item._id,
        temp_buyer_email: session.data.user.email,
        seller_id: item.seller,
      };

      axios.post("/api/chats/create", data)
      .then((res) => {
        if (res.status === 200) {
          router.push(`/message/${res.data._id}`);
        }
      })
      .catch((err) => {
        setChatLoading(false);
        Swal.fire({
          title: "Error",
          text: err.response.data.error,
          icon: "error",
          confirmButtonText: "OK",
        });
      });
    }
    else if (session.status === "unauthenticated") {
      Swal.fire({
        title: "Login Required",
        text: "You must be logged in to chat with the seller.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Login",
        cancelButtonText: "Cancel",
        reverseButtons: true,
      })
      .then((result) => {
        if (result.isConfirmed) {
          window.location.href = "/login";
        }
      });
    }
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Main Item Section */}
        <div className="max-w-7xl mx-auto mt-[80px] px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left - Image Section */}
            <div className="flex flex-col">
              <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden border border-primary/10 dark:border-primary/20">
                <ImageCarousel images={item.images} activeImageIndex={activeImageIndex} setActiveImageIndex={setActiveImageIndex} />
              </div>
              
              {/* Stats */}
              <div className="flex items-center gap-4 mt-6 bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg border border-primary/10 dark:border-primary/20">
                <div className="flex items-center gap-2 flex-1">
                  <Icon icon="tabler:eye" width={24} height={24} className="text-primary" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Views</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{item.views}</p>
                  </div>
                </div>
                <div className="w-px h-12 bg-primary/20"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                  <p className={`text-lg font-bold ${item.status === "available" ? "text-green-600" : "text-red-600"}`}>
                    {item.status === "available" ? "Available" : "Sold"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right - Info Section */}
            <div className="flex flex-col gap-6">
              {/* Sold Banner (if sold) */}
              {item.status === "sold" && (
                <div className="bg-red-500 text-white rounded-2xl p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <Icon icon="mdi:tag-check" width={32} height={32} />
                    <div>
                      <p className="text-xl font-bold">SOLD</p>
                      <p className="text-sm opacity-90">This item has been sold</p>
                    </div>
                  </div>
                  {item.selfOwned && item.deleteAt && (
                    <div className="mt-3 pt-3 border-t border-white/30 text-sm">
                      <Icon icon="mdi:clock-outline" className="inline mr-1" />
                      This listing will be automatically deleted soon
                    </div>
                  )}
                </div>
              )}

              {/* Title and Price */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 border border-primary/10 dark:border-primary/20">
                <h1 className="text-4xl md:text-5xl font-bold text-gradient-primary mb-6">
                  {item.name}
                </h1>
                
                {/* Price */}
                <div className={`rounded-2xl p-6 mb-6 border ${item.status === "sold" ? "bg-gray-100 dark:bg-gray-700 border-gray-300 opacity-75" : "bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 border-primary/20"}`}>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Price</p>
                  <p className={`text-4xl font-bold ${item.status === "sold" ? "text-gray-500 line-through" : "text-gradient-primary"}`}>
                    {renderPrice(item)}
                  </p>
                  {item.price.type === "Negotiable" && item.status !== "sold" && (
                    <p className="text-sm text-secondary mt-2">💬 Price is negotiable</p>
                  )}
                </div>

                {/* Owner Actions */}
                {item.selfOwned && item.status === "available" && (
                  <button
                    disabled={markingSold}
                    onClick={handleMarkAsSold}
                    className="w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-green-500/50 mb-4"
                  >
                    {markingSold ? (
                      <>
                        <Icon icon="eva:loader-outline" width={28} height={28} className="animate-spin" />
                        Marking as Sold...
                      </>
                    ) : (
                      <>
                        <Icon icon="mdi:check-circle" width={28} height={28} />
                        Mark as Sold
                      </>
                    )}
                  </button>
                )}

                {/* Chat Button */}
                <button
                  disabled={chatLoading || (item.status === "sold" && !item.selfOwned)}
                  className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-2xl ${
                    (chatLoading || (item.status === "sold" && !item.selfOwned))
                      ? "bg-gray-400 cursor-not-allowed text-gray-600"
                      : "bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white hover:shadow-primary/50"
                  }`}
                  onClick={chatButtonClicked}>
                  {item.selfOwned ? (
                    <>
                      <Icon icon="bx:edit" width={28} height={28} />
                      Edit Item
                    </>
                  ) : (
                    <>
                      {item.status === "sold" ? (
                        <>
                          <Icon icon="bx:bx-check" width={28} height={28} />
                          Sold Out
                        </>
                      ) : chatLoading ? (
                        <>
                          <Icon icon="eva:loader-outline" width={28} height={28} className="animate-spin" />
                          Opening Chat...
                        </>
                      ) : (
                        <>
                          <Icon icon={chatIcon} width={28} height={28} />
                          Chat With Seller
                        </>
                      )}
                    </>
                  )}
                </button>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10 dark:border-primary/20 shadow-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Condition</p>
                  <p className="font-bold text-gray-900 dark:text-white">{item.condition}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10 dark:border-primary/20 shadow-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Category</p>
                  <p className="font-bold text-gray-900 dark:text-white">{item.category}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10 dark:border-primary/20 shadow-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Location</p>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{item.my_location}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10 dark:border-primary/20 shadow-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Posted</p>
                  <TimeAgoText date={new Date(item.created_at)} className="font-bold text-gray-900 dark:text-white text-sm" />
                </div>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="mt-12 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 border border-primary/10 dark:border-primary/20">
            <h2 className="text-3xl font-bold text-gradient-primary mb-6">Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Delivery Area</p>
                  <p className="font-bold text-lg text-gray-900 dark:text-white">{deliveryType[item.delivery.type].area}</p>
                </div>
                <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Delivery Type</p>
                  <p className="font-bold text-lg text-gray-900 dark:text-white">{deliveryType[item.delivery.type].type}</p>
                </div>
                {item.delivery.type !== "Door Pickup" && (
                  <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Delivery Cost</p>
                    <p className="font-bold text-lg text-gray-900 dark:text-white">{renderDeliveryCost(item.delivery.cost)}</p>
                  </div>
                )}
              </div>

              {/* Right Column - Seller Info */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border border-primary/20">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Sold By</p>
                <Link href={`/lists/${item.seller}`}>
                  <div className="flex items-center gap-4 p-3 bg-white dark:bg-slate-800 rounded-2xl hover:shadow-lg transition-all duration-300 cursor-pointer">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                      {item.seller_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 dark:text-white">{item.seller_name}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">View Profile →</p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Description */}
            <div className="bg-gray-50 dark:bg-slate-700 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Description</h3>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {item.description}
              </p>
            </div>
          </div>
        </div>

        {/* Related Items Section */}
        <div className="max-w-7xl mx-auto px-4 py-12 border-t border-primary/10 dark:border-primary/20">
          <h2 className="text-3xl font-bold text-gradient-primary mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {related.map((relItem, index) => (
              <Link key={index} href={`/item/${relItem._id}`}>
                <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 hover:-translate-y-1 group h-full flex flex-col border border-primary/10 dark:border-primary/20">
                  <div className="relative w-full h-48 overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
                    <Image
                      src={"https://wsrv.nl?url=" + relItem.images[0] + "&w=200&h=200&fit=cover&a=attention"}
                      alt={relItem.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      height={200}
                      width={200}
                    />
                  </div>
                  <div className="flex flex-col flex-1 p-4">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{relItem.name}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{relItem.category}</p>
                    <p className="text-xl font-bold text-gradient-primary mt-auto">{renderPrice(relItem)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}