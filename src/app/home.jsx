"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { Icon } from "@iconify/react";
import TimeAgoText from "@/components/common/TimeAgoText";

const ItemCard = ({ item }) => {
  return (
    <Link href={`/item/${item._id}`} className="w-full">
      <div className="flex flex-col sm:flex-row gap-4 rounded-2xl m-3 p-5 bg-white dark:bg-slate-800 border border-primary/10 dark:border-primary/20 shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 cursor-pointer hover:-translate-y-1 group overflow-hidden">
        {/* Image Container */}
        <div className="flex-shrink-0 relative">
          <div className="relative w-full sm:w-48 h-48 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
            <Image
              src={"https://wsrv.nl?url=" + item.images[0] + "&w=200&h=200&fit=cover&a=attention"}
              alt={item.name}
              width={200}
              height={200}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          {/* Category Badge */}
          <div className="absolute top-3 right-3 bg-gradient-to-r from-primary to-secondary text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
            {item.category}
          </div>
          {/* Sold Badge */}
          {item.status === "sold" && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl">
              <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-lg transform -rotate-12 shadow-lg">
                SOLD
              </span>
            </div>
          )}
        </div>

        {/* Content Container */}
        <div className="flex flex-col justify-between flex-1">
          {/* Title and Price */}
          <div>
            <h2 className="text-2xl font-bold text-gradient-primary mb-3 line-clamp-2">{item.name}</h2>
            
            {/* Price */}
            <div className="flex items-center gap-2 mb-4">
              {typeof item.price === "object" && item.price ? (
                item.price.type === "Free" || item.price.amount === 0 ? (
                  <span className="text-3xl font-bold text-green-500">FREE</span>
                ) : (
                  <>
                    <span className="text-3xl font-bold text-gradient-primary">रु. {item.price.amount.toLocaleString("en-US")}</span>
                  </>
                )
              ) : (
                <span className="text-3xl font-bold text-gray-400">Price N/A</span>
              )}
            </div>

            {/* Description Preview */}
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
              {item.description || "Premium item available for sale"}
            </p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-700 p-2 rounded-lg">
              <Icon icon="mdi:location" width="18" height="18" className="text-primary flex-shrink-0" />
              <span className="truncate font-medium">{item.my_location}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-700 p-2 rounded-lg">
              <Icon icon="mingcute:time-fill" width="18" height="18" className="text-secondary flex-shrink-0" />
              <TimeAgoText date={item.created_at} className="truncate font-medium" />
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-700 p-2 rounded-lg">
              <Icon icon="mdi:layers" width="18" height="18" className="text-primary/60 flex-shrink-0" />
              <span className="truncate font-medium">{item.condition}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-700 p-2 rounded-lg">
              <Icon icon="mdi:eye" width="18" height="18" className="text-secondary/60 flex-shrink-0" />
              <span className="truncate font-medium">{item.views || 0} views</span>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.status === "available" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
              {item.status === "available" ? "✓ Available" : "✗ Sold"}
            </span>
            <div className="text-primary group-hover:text-secondary transition-colors duration-300">
              <Icon icon="tabler:arrow-right" width="24" height="24" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
};

export default function Home({ data, cities = [] }) {
  const [items, setItems] = useState(data);
  const [selectedCity, setSelectedCity] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [showFilters, setShowFilters] = useState(false);

  // Filter items based on city and price
  const applyFilters = useCallback(() => {
    let filtered = [...data];
    
    // City filter
    if (selectedCity) {
      filtered = filtered.filter(item => 
        item.my_location?.toLowerCase().includes(selectedCity.toLowerCase())
      );
    }
    
    // Price range filter
    if (priceRange.min) {
      filtered = filtered.filter(item => {
        const price = typeof item.price === "object" ? item.price.amount : 0;
        return price >= parseInt(priceRange.min);
      });
    }
    if (priceRange.max) {
      filtered = filtered.filter(item => {
        const price = typeof item.price === "object" ? item.price.amount : 0;
        return price <= parseInt(priceRange.max);
      });
    }
    
    setItems(filtered);
  }, [data, selectedCity, priceRange.min, priceRange.max]);

  // Apply filters when they change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const sortItems = (e) => {
    if (e.target.value === "name-za") {
      setItems([...items].sort((a, b) => b.name.localeCompare(a.name)));
    }
    else if (e.target.value === "name") {
      setItems([...items].sort((a, b) => a.name.localeCompare(b.name)));
    }
    else if (e.target.value === "date") {
      setItems([...items].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }
    else if (e.target.value === "date-on") {
      setItems([...items].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
    }
    else if (e.target.value === "price") {
      setItems([...items].sort((a, b) => {
        const aPrice = typeof a.price === "object" ? a.price.amount : 0;
        const bPrice = typeof b.price === "object" ? b.price.amount : 0;
        return aPrice - bPrice;
      }));
    }
    else if (e.target.value === "price-hl") {
      setItems([...items].sort((a, b) => {
        const aPrice = typeof a.price === "object" ? a.price.amount : 0;
        const bPrice = typeof b.price === "object" ? b.price.amount : 0;
        return bPrice - aPrice;
      }));
    }
    else if (e.target.value === "popular") {
      setItems([...items].sort((a, b) => b.views - a.views));
    }
    else if (e.target.value === "popular-lh") {
      setItems([...items].sort((a, b) => a.views - b.views));
    }
  }

  function searchFilter(keyword) {
    let filtered = [...data];
    
    // Apply city filter first
    if (selectedCity) {
      filtered = filtered.filter(item => 
        item.my_location?.toLowerCase().includes(selectedCity.toLowerCase())
      );
    }
    
    // Apply price filters
    if (priceRange.min) {
      filtered = filtered.filter(item => {
        const price = typeof item.price === "object" ? item.price.amount : 0;
        return price >= parseInt(priceRange.min);
      });
    }
    if (priceRange.max) {
      filtered = filtered.filter(item => {
        const price = typeof item.price === "object" ? item.price.amount : 0;
        return price <= parseInt(priceRange.max);
      });
    }
    
    // Apply search keyword
    if (keyword.length > 0) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(keyword.toLowerCase()) || 
        item.description.toLowerCase().includes(keyword.toLowerCase()) || 
        item.keywords?.includes(keyword.toLowerCase()) || 
        item.category.toLowerCase().includes(keyword.toLowerCase())
      );
    }
    
    setItems(filtered);
  }

  const clearFilters = () => {
    setSelectedCity("");
    setPriceRange({ min: "", max: "" });
    setItems(data);
  };

  // Get unique cities from data
  const uniqueCities = [...new Set(data.map(item => item.my_location).filter(Boolean))].sort();

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto mt-[80px] px-4 py-8">
        <div className="bg-gradient-to-r from-primary via-indigo-500 to-secondary rounded-3xl shadow-2xl p-8 md:p-12 mb-8 text-white overflow-hidden relative">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-3">Discover Amazing Items</h1>
            <p className="text-lg text-white/90 mb-6">Browse through thousands of items from trusted sellers in your area</p>
            
            {/* Search Bar */}
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="🔍 Search items, categories, locations..."
                className="flex-1 rounded-2xl px-6 py-4 text-gray-900 dark:text-white dark:bg-slate-800 font-medium placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300 shadow-lg"
                onChange={(e) => searchFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Filter and Sort Bar */}
        <div className="flex flex-col gap-4 mb-8 bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-lg border border-primary/10 dark:border-primary/20">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <Icon icon="mdi:filter-variant" width="24" height="24" className="text-primary" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Available Items</h2>
              <span className="bg-primary/20 text-primary dark:bg-primary/30 dark:text-primary/90 px-4 py-1 rounded-full text-sm font-semibold">
                {items.length} items
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-medium transition-all duration-300"
              >
                <Icon icon="mdi:tune" width="20" height="20" />
                Filters
                {(selectedCity || priceRange.min || priceRange.max) && (
                  <span className="bg-primary text-white px-2 py-0.5 rounded-full text-xs">
                    {[selectedCity, priceRange.min, priceRange.max].filter(Boolean).length}
                  </span>
                )}
              </button>
              
              <select 
                className="w-full sm:w-64 rounded-xl border-2 border-primary/30 px-4 py-3 font-medium bg-white dark:bg-slate-700 dark:text-white dark:border-primary/40 focus:outline-none focus:border-primary transition-all duration-300 cursor-pointer hover:shadow-lg" 
                onChange={sortItems}
              >
                <option value="date">🆕 Newest First</option>
                <option value="date-on">📅 Oldest First</option>
                <option value="name">🔤 Name (A-Z)</option>
                <option value="name-za">🔤 Name (Z-A)</option>
                <option value="price">💰 Price (Low to High)</option>
                <option value="price-hl">💰 Price (High to Low)</option>
                <option value="popular">⭐ Most Popular</option>
                <option value="popular-lh">⭐ Least Popular</option>
              </select>
            </div>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200 dark:border-gray-700 animate-fade-in">
              {/* City Filter */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Icon icon="mdi:location" className="inline mr-1" /> Location/City
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-600 px-4 py-3 font-medium bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:border-primary transition-all duration-300"
                >
                  <option value="">All Locations</option>
                  {uniqueCities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Icon icon="mdi:currency-usd" className="inline mr-1" /> Price Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                    className="w-1/2 rounded-xl border-2 border-gray-200 dark:border-gray-600 px-4 py-3 font-medium bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:border-primary transition-all duration-300"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                    className="w-1/2 rounded-xl border-2 border-gray-200 dark:border-gray-600 px-4 py-3 font-medium bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:border-primary transition-all duration-300"
                  />
                </div>
              </div>

              {/* Clear Filters Button */}
              {(selectedCity || priceRange.min || priceRange.max) && (
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-600 font-medium transition-all duration-300"
                  >
                    <Icon icon="mdi:close" width="20" height="20" />
                    Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Items Grid */}
        <div className="flex flex-col">
          {items.length === 0 ? (
            <div className="flex flex-col justify-center items-center gap-4 my-16 bg-white dark:bg-slate-800 rounded-3xl p-12 shadow-lg border border-primary/10 dark:border-primary/20">
              <Icon icon="akar-icons:search" width="80" height="80" className="text-primary/40" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">No results found</p>
              <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {items.map((item, index) => (
                <div key={index} className="w-full animate-fade-in-scale" style={{ animationDelay: `${index * 50}ms` }}>
                  <ItemCard item={item} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}