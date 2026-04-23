"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Swal from "sweetalert2";

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [chats, setChats] = useState([]);

  const checkAdminAccess = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.status === 403) {
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You don't have admin privileges"
        }).then(() => router.push("/"));
        return;
      }
    } catch (error) {
      console.error("Error checking admin access:", error);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === "users") {
        const response = await fetch("/api/admin/users");
        const data = await response.json();
        if (data.success) setUsers(data.users);
      } else if (activeTab === "listings") {
        const response = await fetch("/api/admin/listings");
        const data = await response.json();
        if (data.success) setListings(data.listings);
      } else if (activeTab === "chats") {
        const response = await fetch("/api/admin/chats");
        const data = await response.json();
        if (data.success) setChats(data.chats);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      Swal.fire("Error", "Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAdminAccess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const promoteToAdmin = async (userId) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "promote_admin" })
      });
      const data = await response.json();
      if (data.success) {
        Swal.fire("Success", "User promoted to admin", "success");
        loadDashboardData();
      }
    } catch (error) {
      Swal.fire("Error", "Failed to promote user", "error");
    }
  };

  const demoteFromAdmin = async (userId) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "demote_admin" })
      });
      const data = await response.json();
      if (data.success) {
        Swal.fire("Success", "User demoted from admin", "success");
        loadDashboardData();
      }
    } catch (error) {
      Swal.fire("Error", "Failed to demote user", "error");
    }
  };

  const deleteUser = async (userId, userName) => {
    const confirm = await Swal.fire({
      title: "Delete User?",
      text: `Are you sure you want to delete ${userName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel"
    });

    if (confirm.isConfirmed) {
      try {
        const response = await fetch("/api/admin/users", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId })
        });
        const data = await response.json();
        if (data.success) {
          Swal.fire("Success", "User deleted", "success");
          loadDashboardData();
        }
      } catch (error) {
        Swal.fire("Error", "Failed to delete user", "error");
      }
    }
  };

  const deleteListing = async (listingId) => {
    const confirm = await Swal.fire({
      title: "Delete Listing?",
      text: "Are you sure you want to delete this listing?",
      icon: "warning",
      showCancelButton: true
    });

    if (confirm.isConfirmed) {
      try {
        const response = await fetch("/api/admin/listings", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingId })
        });
        const data = await response.json();
        if (data.success) {
          Swal.fire("Success", "Listing deleted", "success");
          loadDashboardData();
        }
      } catch (error) {
        Swal.fire("Error", "Failed to delete listing", "error");
      }
    }
  };

  const deleteChat = async (chatId) => {
    const confirm = await Swal.fire({
      title: "Delete Chat?",
      text: "Are you sure you want to delete this chat?",
      icon: "warning",
      showCancelButton: true
    });

    if (confirm.isConfirmed) {
      try {
        const response = await fetch("/api/admin/chats", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatId })
        });
        const data = await response.json();
        if (data.success) {
          Swal.fire("Success", "Chat deleted", "success");
          loadDashboardData();
        }
      } catch (error) {
        Swal.fire("Error", "Failed to delete chat", "error");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">👨‍💼 Admin Dashboard</h1>
            <p className="text-indigo-100 mt-2">Manage users, listings, and chats</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-lg transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-4 mb-8 border-b border-primary/20">
          {[
            { id: "users", label: "👥 Users", icon: "mdi:account-multiple" },
            { id: "listings", label: "📦 Listings", icon: "mdi:shopping" },
            { id: "chats", label: "💬 Chats", icon: "mdi:chat-multiple" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-semibold transition-all ${
                activeTab === tab.id
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin">
              <Icon icon="mdi:loading" width={40} height={40} className="text-primary" />
            </div>
          </div>
        ) : (
          <>
            {/* Users Tab */}
            {activeTab === "users" && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">Total Users: {users.length}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-primary/10 to-secondary/10">
                      <tr>
                        <th className="px-6 py-3 text-left">Name</th>
                        <th className="px-6 py-3 text-left">Email</th>
                        <th className="px-6 py-3 text-left">Role</th>
                        <th className="px-6 py-3 text-left">Status</th>
                        <th className="px-6 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user._id} className="border-b hover:bg-primary/5 transition-colors">
                          <td className="px-6 py-4">{user.name}</td>
                          <td className="px-6 py-4">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              user.isAdmin 
                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100" 
                                : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100"
                            }`}>
                              {user.isAdmin ? "Admin" : "User"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 rounded-full text-sm">
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 flex gap-2">
                            {user.isAdmin ? (
                              <button
                                onClick={() => demoteFromAdmin(user._id)}
                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded transition-colors"
                              >
                                Demote
                              </button>
                            ) : (
                              <button
                                onClick={() => promoteToAdmin(user._id)}
                                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded transition-colors"
                              >
                                Make Admin
                              </button>
                            )}
                            <button
                              onClick={() => deleteUser(user._id, user.name)}
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition-colors"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Listings Tab */}
            {activeTab === "listings" && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">Total Listings: {listings.length}</h2>
                <div className="grid gap-4">
                  {listings.map(listing => (
                    <div key={listing._id} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold">{listing.name}</h3>
                          <p className="text-muted-foreground text-sm mt-2">{listing.description?.substring(0, 100)}...</p>
                          <div className="flex gap-4 mt-4 text-sm">
                            <span className="font-semibold">
                              Price: Rs{" "}
                              {typeof listing.price === "object" && listing.price
                                ? listing.price.type === "Free" || listing.price.amount === 0
                                  ? "FREE"
                                  : listing.price.amount.toLocaleString("en-US")
                                : listing.price}
                            </span>
                            <span className="text-muted-foreground">Category: {listing.category}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteListing(listing._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chats Tab */}
            {activeTab === "chats" && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">Total Chats: {chats.length}</h2>
                <div className="grid gap-4">
                  {chats.map(chat => (
                    <div key={chat._id} className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold">
                            {chat.users?.map(u => u.name).join(" & ")}
                          </h3>
                          <p className="text-muted-foreground text-sm mt-2">Item: {chat.itemInfo?.name}</p>
                          <div className="flex gap-4 mt-4 text-sm">
                            <span>Messages: {chat.messageCount}</span>
                            <span className="text-muted-foreground">Created: {new Date(chat.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteChat(chat._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
