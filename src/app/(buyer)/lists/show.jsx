"use client";

import Image from "next/image";
import Link from "next/link";
import Swal from "sweetalert2";
import { Icon } from "@iconify/react";

export default function MyItemList({ items, title, owner}) {
  const status = {
    available: (
      <>
        {
          owner === "me" ? (
            <div className="flex items-center gap-1 text-red-500">
              <Icon icon="octicon:x-circle-fill-16" height="13" width="13" />
              <span className="text-xs">Selling</span>
            </div>
            ) : (
            <div className="flex items-center gap-1 text-green-500">
              <Icon icon="mingcute:check-circle-fill" height="16" width="16" />
              <span className="text-xs">Available</span>
            </div>
          )
        }
      </>
    ),
    sold: (
      <>
        {
          owner === "me" ? (
            <div className="flex items-center gap-1 text-green-500">
              <Icon icon="mingcute:check-circle-fill" height="16" width="16" />
              <span className="text-xs">Sold</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-500">
              <Icon icon="octicon:x-circle-fill-16" height="13" width="13" />
              <span className="text-xs">Sold</span>
            </div>
          )
        }
      </>
    )
  }

  const deleteItem = id => {
    Swal.fire({
      title: "Delete Item",
      text: "Are you sure you want to delete this item?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    })
    .then((result) => {
      if (result.isConfirmed) {
        fetch("/api/DeleteAd", {
          method: "POST",
          body: JSON.stringify({ id })
        })
        .then((res) => res.json())
        .then((data) => {
          window.location.reload();
        })
        .catch((error) => {
          Swal.fire({
            title: "Error",
            text: error.response.data.error,
            icon: "error",
            confirmButtonText: "OK",
          });
        });
      }
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pb-12">
      <div className="max-w-5xl mx-auto mt-[80px] px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="relative mb-8">
            <div className="absolute -left-4 top-0 w-1 h-12 bg-gradient-to-b from-primary via-secondary to-transparent rounded-full"></div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gradient-primary mb-2">{title}</h1>
            <p className="text-lg text-muted-foreground">Manage and view all your marketplace items</p>
          </div>
        </div>
        
        {/* Seller Reminder - Show only for my listings */}
        {owner === "me" && (
          <div className="mb-8 p-5 rounded-2xl border-l-4 border-amber-500 bg-gradient-to-r from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-900/10 dark:border-amber-600">
            <div className="flex items-start gap-3">
              <Icon icon="maki:information" width={24} height={24} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 dark:text-amber-200 text-sm sm:text-base">How It Works</p>
                <p className="text-sm text-amber-800 dark:text-amber-300 mt-2 leading-relaxed">
                  When your item sells, click &quot;Mark as Sold&quot; on the item page. The listing will automatically be deleted after 1 hour.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Items List */}
        <div className="space-y-4">
          {
            items.map((item, index) => {
              return (
                <div key={index} className="group bg-white dark:bg-slate-800 rounded-2xl border border-primary/10 dark:border-primary/20 overflow-hidden hover:shadow-2xl hover:shadow-primary/10 dark:hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 dark:hover:border-primary/40">
                  <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Product Info */}
                    <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0 w-full sm:w-auto">
                      <div className="relative flex-shrink-0">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-primary/20 group-hover:border-primary/40 transition-all">
                          <Image 
                            src={"https://wsrv.nl?url=" + item.images[0] + "&w=80&h=80&fit=cover&a=attention"} 
                            width={80} 
                            height={80} 
                            alt={item.name} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                          />
                        </div>
                        {/* Sold Overlay Badge */}
                        {item.status === "sold" && (
                          <div className="absolute inset-0 bg-red-500/80 rounded-2xl flex items-center justify-center">
                            <span className="text-white font-bold text-xs transform -rotate-12">SOLD</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 flex-1 min-w-0">
                        <h3 className={`text-lg sm:text-xl font-bold line-clamp-2 ${item.status === "sold" ? "text-gray-500" : "text-foreground"}`}>{item.name}</h3>
                        <div className="text-sm sm:text-base flex items-center gap-3 flex-wrap">
                          {
                            typeof item.price === "object" && item.price ? (
                              item.price.type === "Free" || item.price.amount === 0 ? (
                                <span className={`font-bold text-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full ${item.status === "sold" ? "opacity-50" : ""}`}>FREE</span>
                              ) : (
                                <span className={`font-bold text-lg ${item.status === "sold" ? "text-gray-400 line-through" : "text-gradient-primary"}`}>रु. {item.price.amount.toLocaleString("en-US")}</span>
                              )
                            ) : (
                              <span className="font-bold text-lg text-gray-400">Price N/A</span>
                            )
                          }
                          <span className="text-xs sm:text-sm">
                            { item.status === "sold" ? status.sold : status.available}
                          </span>
                        </div>
                        {/* Auto-delete notification for sold items */}
                        {item.status === "sold" && owner === "me" && (
                          <p className="text-xs text-red-500 flex items-center gap-1">
                            <Icon icon="mdi:clock-outline" width={14} height={14} />
                            Auto-deleting soon
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto justify-end">
                      {owner === "me" && (
                        <Link href={"/edit/" + item._id}>
                          <button className="btn btn-circle p-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 h-12 w-12 flex items-center justify-center">
                            <Icon icon="bx:edit" height="20" width="20" />
                          </button>
                        </Link>
                      )}
                      <Link href={"/item/" + item._id}>
                        <button className="btn btn-circle p-3 bg-gradient-to-r from-primary to-indigo-600 text-white hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 h-12 w-12 flex items-center justify-center">
                          <Icon icon="ion:eye" height="20" width="20" />
                        </button>
                      </Link>
                      {owner === "me" && (
                        <button 
                          className="btn btn-circle p-3 bg-gradient-to-r from-red-500 to-pink-500 text-white hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 h-12 w-12 flex items-center justify-center"
                          onClick={() => deleteItem(item._id)}
                        >
                          <Icon icon="tabler:trash" height="20" width="20" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}