"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useSession } from "next-auth/react";
import Swal from "sweetalert2";

const TextInput = ({ type, label, placeholder, required, disabled, error, setError, value, onChange, className }) => (
  <div className={`form-control w-full ${className}`}>
    <label className="label py-3 pb-2">
      <span className="label-text font-bold text-base text-foreground">{label} {required && <span className="text-red-500 ml-1">*</span>}</span>
    </label>
    <div className="relative">
      <input 
        type={type} 
        disabled={disabled} 
        placeholder={placeholder} 
        value={value} 
        onChange={onChange} 
        className={`input input-bordered w-full rounded-2xl h-14 px-5 py-3 text-base font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:shadow-lg focus:shadow-primary/20 hover:shadow-md border-primary/20 dark:bg-slate-700 dark:border-primary/30 dark:text-white ${error && "ring-red-500 border-red-400 focus:ring-red-400"}`} 
      />
      {!error && <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full"></div>}
    </div>
    {error && <span className="text-xs text-red-500 mt-2 font-semibold flex items-center gap-1"><span className="text-lg">⚠️</span> This field is required</span>}
  </div>
);

const DropDown = ({ label, required, value, onChange, options, className }) => (
  <div className={`form-control w-full ${className}`}>
    <label className="label py-3 pb-2">
      <span className="label-text font-bold text-base text-foreground">{label} {required && <span className="text-red-500 ml-1">*</span>}</span>
    </label>
    <div className="relative">
      <select 
        value={value} 
        onChange={onChange} 
        className="select select-bordered w-full rounded-2xl h-14 px-5 py-3 text-base font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:shadow-lg focus:shadow-primary/20 hover:shadow-md bg-white dark:bg-slate-700 border-primary/20 dark:border-primary/30 dark:text-white appearance-none cursor-pointer pr-10"
      >
        {
          options.map((option, index) => (
            <option key={index} value={option}>{option}</option>
          ))
        }
      </select>
      <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
    </div>
  </div>
);

export default function Form({ item: editItem }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [myLocation, setMyLocation] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [condition, setCondition] = useState("Good");
  const [category, setCategory] = useState("Others");
  const [status, setStatus] = useState("available");
  const [visibility, setVisibility] = useState("public");
  const [tempKeywords, setTempKeywords] = useState("");
  const [price, setPrice] = useState({
    type: "Fixed",
    amount: 0
  });
  const [delivery, setDelivery] = useState({
    type: "AnywherePublicMeetup",
    cost: 0
  });

  const [nameError, setNameError] = useState(false);
  const [priceError, setPriceError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [myLocationError, setMyLocationError] = useState(false);
  const [descriptionError, setDescriptionError] = useState(false);
  const [deliveryCostError, setDeliveryCostError] = useState(false);
  const [keywordsError, setKeywordsError] = useState(false);
  const [saving, setSaving] = useState(false);
  const editMode = editItem && editItem._id;

  useEffect(() => {
    if (editMode) {
      setName(editItem.name);
      setDescription(editItem.description);
      setImages(editItem.images);
      setMyLocation(editItem.my_location);
      setCondition(editItem.condition);
      setCategory(editItem.category);
      setPrice(editItem.price);
      setDelivery(editItem.delivery);
      setTempKeywords(editItem.keywords.join(", "));
      setStatus(editItem.status);
      setVisibility(editItem.visibility);
    }
  }, [editItem, editMode]);

  const { data } = useSession();

  const handleImageUpload = (e) => {
    const files = e.target.files;
    if (files.length === 0) return;
    const reader = new FileReader();
    reader.readAsDataURL(files[0]);
    reader.onload = () => {
      setUploadingImage(true);
      setImageError(false);
      fetch("/api/UploadImage", {
        method: "POST",
        body: JSON.stringify({
          image: reader.result.replace(/data:.*base64,/, ""),
          type: "marketplace"
        })
      })
      .then((res) => res.json())
      .then((data) => {
        setUploadingImage(false);
        if (data.image) {
          setImages((prev) => [...prev, data.image]);
        }
        if (data.message) {
          Swal.fire({
            title: "Error",
            text: data.message,
            icon: "error",
            confirmButtonText: "OK",
          });
        }
      })
      .catch((error) => {
        setUploadingImage(false);
      });
    }
    // clear the input
    e.target.value = null;
  }

  const itemCategories = [
    "General",
    "Accessories",
    "Adventure",
    "Appliances",
    "Art & Crafts",
    "Audio Devices",
    "Baby",
    "Beauty",
    "Beverages",
    "Books",
    "Business",
    "Clothing",
    "Computers",
    "Computer Parts",
    "Consoles",
    "DIY",
    "Electronics",
    "Equipment",
    "Experiences",
    "Fashion",
    "Fitness",
    "Food",
    "Footwear",
    "Furniture",
    "Gaming",
    "Gardening",
    "Health",
    "Home Decor",
    "Household",
    "Industrial",
    "Instruments",
    "Jewelry Items",
    "Jobs",
    "Leisure",
    "Maternity",
    "Mobile Phones",
    "Musical Instruments",
    "Outdoor",
    "Party",
    "Pets",
    "Photography",
    "Plants",
    "Renovation",
    "Repair",
    "Seeds",
    "Services",
    "Shoes",
    "Sports",
    "Stationary",
    "Supplies",
    "Tablets",
    "Tickets",
    "Tools",
    "Toys",
    "Travel",
    "TV",
    "Vehicles",
    "Videography",
    "Watches",
    "Wellness",
    "Other",
  ];

  const addItem = () => {
    let error = false;
    const keywords = tempKeywords.split(",").map((keyword) => keyword.trim()).filter((keyword) => keyword !== "").filter((keyword, index, self) => self.indexOf(keyword) === index).sort();
    
    if (name.trim() === "") {
      setNameError(true);
      error = true;
    }

    if (description.trim() === "") {
      setDescriptionError(true);
      error = true;
    }

    if (price.amount === 0 && price.type !== "Free") {
      setPriceError(true);
      error = true;
    }

    if (price.amount < 0) {
      setPriceError(true);
      error = true;
    }

    if (myLocation.trim() === "") {
      setMyLocationError(true);
      error = true;
    }

    if (images.length === 0) {
      setImageError(true);
      error = true;
    }

    if (delivery.cost === 0 && delivery.type !== "AnywhereDoorPickup" && delivery.type !== "CityDoorPickup" && delivery.type !== "AreaDoorPickup") {
      setDeliveryCostError(true);
      error = true;
    }

    if (delivery.cost < 0) {
      setDeliveryCostError(true);
      error = true;
    }

    if (keywords.length === 0) {
      setKeywordsError(true);
      error = true;
    }

    if (error) return;
    
    price.amount = parseInt(price.amount);
    if (delivery.type === "AnywhereDoorPickup" || delivery.type === "CityDoorPickup" || delivery.type === "AreaDoorPickup") {
      delivery.cost = 0;
    }
    else {
      delivery.cost = parseInt(delivery.cost);
    }
    
    const item = {
      ...(editMode && { _id: editItem._id }),
      name,
      description,
      images,
      condition,
      category,
      price: {
        type: price.type,
        amount: price.amount || 0
      },
      delivery,
      my_location: myLocation,
      status,
      visibility,
      views: editMode ? editItem.views : 0,
      keywords,
      created_at: editMode ? editItem.created_at : new Date().toISOString(),
      seller: editMode ? editItem.seller : null,
      ...(!editMode && { tempSellerRef: data.user.email })
    }

    setSaving(true);

    fetch("/api/CreateAd", {
      method: "POST",
      body: JSON.stringify(item)
    })
    .then((res) => res.json())
    .then((data) => {
      window.location.href = `/item/${data.id}`;
    })
    .catch((error) => {
      setSaving(false);
    });
  }

  const deleteItem = () => {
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
          body: JSON.stringify({ id: editItem._id })
        })
        .then((res) => res.json())
        .then((data) => {
          window.location.href = "/";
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
        <div className="mb-8 animate-fade-in-scale">
          <h1 className="text-5xl font-bold text-gradient-primary mb-3">{editItem ? 'Edit Your Item' : 'Post Your Item for Sale'}</h1>
          <p className="text-lg text-muted-foreground">Fill in the details below to create a compelling listing</p>
        </div>

        {/* Main Card */}
        <div className="bg-white/95 dark:bg-slate-900/80 rounded-3xl border border-primary/20 shadow-2xl p-8 md:p-10 backdrop-blur-lg mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col gap-8">
            {/* Name */}
            <TextInput
              required
              type="text"
              label="Name"
              placeholder="e.g. Google Pixel 8 Pro"
              error={nameError}
              setError={setNameError}
              value={name}
              onChange={e => {
                setName(e.target.value);
                setNameError(false);
              }}
            />

            {/* Description */}
            <div className="form-control w-full">
              <label className="label py-2">
                <span className="label-text font-semibold text-sm text-foreground">Description <span className="text-red-500 ml-1">*</span></span>
              </label>
              <textarea
                className={`textarea textarea-bordered ${descriptionError && "textarea-error ring-red-500"} rounded-2xl px-4 py-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-vertical min-h-32 max-h-96 dark:bg-slate-700 dark:border-primary/30 dark:text-white`}
                placeholder="Describe your item in detail - condition, features, reasons for selling, etc."
                rows={8}
                value={description}
                onChange={e => {
                  setDescription(e.target.value);
                  setDescriptionError(false);
                }}
              />
              {descriptionError && <span className="text-xs text-red-500 mt-1 flex items-center gap-1"><Icon icon="mdi:alert-circle" width={14} height={14} /> This field is required</span>}
              <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">Tip: Write at least 20 characters for better results</span>
            </div>
            
            {/* Price */}
            <div className="flex flex-col sm:flex-row gap-8">
              <TextInput
                required
                type="number"
                label="Price"
                placeholder="e.g. 150000"
                error={priceError}
                setError={setPriceError}
                value={price.amount === 0 ? "" : price.amount}
                onChange={e => {
                  setPrice((prev) => ({ ...prev, amount: e.target.value }));
                  setPriceError(false);
                }} 
                className="flex-1"
              />
              <DropDown label="Price Type" required value={price.type} onChange={e => {setPrice((prev) => ({ ...prev, type: e.target.value })); setPriceError(false);}} options={["Fixed", "Negotiable", "Free"]} className="flex-1" />
            </div>

            {/* My Location */}
            <TextInput
              required
              type="text"
              label="My Location"
              placeholder="e.g. Pune, Maharashtra"
              error={myLocationError}
              setError={setMyLocationError}
              value={myLocation}
              onChange={e => {
                setMyLocation(e.target.value);
                setMyLocationError(false);
              }}
            />

            {/* Status */}
            <DropDown label="Status" required value={status} onChange={e => setStatus(e.target.value)} options={["available", "sold"]} />

            {/* Important Note for Sellers */}
            <div className="p-4 rounded-xl border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-900/20">
              <div className="flex items-start gap-3">
                <Icon icon="maki:information" width={20} height={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900 dark:text-amber-200 text-sm">Important Reminder</p>
                  <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                    Once your item is sold, please delete it from this page to keep your listings accurate. This helps other buyers find available items.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <DropDown label="Condition" required value={condition} onChange={e => setCondition(e.target.value)} options={["Brand New", "Like New", "Good", "Not Working"]} />

            {/* Images */}
            <div className="form-control w-full">
              <label className="label py-2">
                <span className="label-text font-semibold text-sm text-foreground">Images <span className="text-red-500 ml-1">*</span></span>
              </label>
              <div className="flex flex-row items-start overflow-x-auto gap-4 no-scrollbar p-3 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl">
                <div className={`card h-44 ${images.length === 0 ? "w-full" : "w-44 flex-shrink-0"} rounded-2xl border-2 border-dashed transition-all duration-200 ${imageError ? "border-red-500 bg-red-50 dark:bg-red-900/20" : "border-primary/40 hover:border-primary/70 hover:bg-primary/5"} flex flex-col justify-center items-center`}>
                  <label htmlFor="image-upload" className={`cursor-pointer ${images.length === 0 ? "w-full" : "w-44"} h-full flex flex-col justify-center items-center gap-3 hover:opacity-75 transition-opacity`}>
                    {
                      uploadingImage ? (
                        <>
                          <Icon icon="line-md:uploading-loop" width={60} height={60} />
                        </>
                      ) : (
                        <>
                          <Icon icon="zondicons:add-outline" width={40} height={40} />
                          <span className="text-sm font-semibold text-gray-400">Add Images</span>
                        </>
                      )
                    }
                  </label>
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                  />
                </div>
                {
                  images.map((image, index) => (
                    <div key={index} className="relative w-44 h-44 bg-white dark:bg-slate-800 rounded-2xl border-2 border-primary/20 flex-shrink-0 hover:shadow-xl transition-all duration-200 overflow-hidden group">
                      <Image src={"https://wsrv.nl?url=" + image + "&w=200&h=200&fit=cover&a=attention"} className="w-full h-full rounded-2xl object-cover" alt={`Image ${index}`} width={176} height={176} />
                      <div className="absolute top-3 right-3">
                        <button className="btn btn-xs btn-circle text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-xl transition-all duration-200 opacity-0 group-hover:opacity-100" onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}>
                          <Icon icon="maki:cross" width={14} height={14} />
                        </button>
                      </div>
                    </div>
                  ))
                }
              </div>
              {imageError && <span className="text-xs text-red-500 mt-2">Please add at least one image</span>}
            </div>
            
            {/* Category */}
            <DropDown label="Category" required value={category} onChange={e => setCategory(e.target.value)} options={itemCategories} />
            
            {/* Delivery */}
            <div className="flex flex-col sm:flex-row gap-8">
              <div className={`form-control flex-1`}>
                <label className="label py-2">
                  <span className="label-text font-semibold text-sm text-foreground">Delivery Type <span className="text-red-500 ml-1">*</span></span>
                </label>
                <select
                  value={delivery.type}
                  className="select select-bordered rounded-xl h-11 px-4 py-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  onChange={e => {
                    setDelivery((prev) => ({ ...prev, type: e.target.value }));
                    if (e.target.value === "AnywhereDoorPickup" || e.target.value === "CityDoorPickup" || e.target.value === "AreaDoorPickup") {
                      setDeliveryCostError(false);
                    }
                  }}>
                  <optgroup label="Anywhere in India">
                    <option value="AnywherePublicMeetup">Public Meetup</option>
                    <option value="AnywhereDoorPickup">Door Pickup</option>
                    <option value="AnywhereDoorDropoff">Door Dropoff</option>
                  </optgroup>
                  <optgroup disabled></optgroup>
                  <optgroup label="Within My City">
                    <option value="CityPublicMeetup">Public Meetup</option>
                    <option value="CityDoorPickup">Door Pickup</option>
                    <option value="CityDoorDropoff">Door Dropoff</option>
                  </optgroup>
                  <optgroup disabled></optgroup>
                  <optgroup label="Within My Area">
                    <option value="AreaPublicMeetup">Public Meetup</option>
                    <option value="AreaDoorPickup">Door Pickup</option>
                    <option value="AreaDoorDropoff">Door Dropoff</option>
                  </optgroup>
                </select>
              </div>
              <TextInput
                required
                type="number"
                label="Delivery Cost"
                placeholder="e.g. 100"
                error={deliveryCostError}
                setError={setDeliveryCostError}
                value={delivery.cost === 0 ? "" : delivery.cost}
                disabled={delivery.type === "AnywhereDoorPickup" || delivery.type === "CityDoorPickup" || delivery.type === "AreaDoorPickup"}
                className="flex-1"
                onChange={e => {
                  setDelivery((prev) => ({ ...prev, cost: e.target.value }));
                  setDeliveryCostError(false);
                }}
              />
            </div>

            {/* Keywords */}
            <TextInput
              required
              type="text"
              label="Keywords"
              placeholder="e.g. google, google pixel, android, phone"
              error={keywordsError}
              setError={setNameError}
              value={tempKeywords}
              onChange={e => {
                setTempKeywords(e.target.value);
                setKeywordsError(false);
              }}
            />

            {/* Visibility */}
            <DropDown label="Visibility" required value={visibility} onChange={e => setVisibility(e.target.value)} options={["public", "private"]} />
          </div>
        </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 mt-8">
          <div>
          {
            editMode && (
              <button 
                className="btn bg-gradient-to-r from-red-500 via-red-600 to-red-700 hover:from-red-600 hover:via-red-700 hover:to-red-800 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-0 px-8 py-3 font-semibold flex items-center gap-2 text-base h-auto" 
                onClick={deleteItem}
              >
                <Icon icon="mdi:trash-can-outline" width={20} height={20} />
                <span>Delete Item</span>
              </button>
            )
          }
          </div>
          <button className="btn bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white rounded-2xl shadow-2xl hover:shadow-3xl hover:shadow-primary/60 transition-all duration-300 px-8 py-3 font-semibold flex items-center gap-2 text-base h-auto" onClick={addItem} disabled={saving}>
            {
              saving ? (
                <>
                  {
                    editMode ? (
                      <>
                        <Icon icon="gg:spinner-two-alt" width={20} height={20} className="animate-spin" />
                        <span>Updating</span>
                      </>
                    ) : (
                      <>
                        <Icon icon="gg:spinner-two-alt" width={20} height={20} className="animate-spin" />
                        <span>Posting</span>
                      </>
                    )
                  }
                </>
              ) : (
                <>
                  {
                    editMode ? (
                      <>
                        <Icon icon="ant-design:check-circle-outlined" width={20} height={20} />
                        <span>Update Item</span>
                      </>
                    ) : (
                      <>
                        <Icon icon="ant-design:plus-circle-outlined" width={20} height={20} />
                        <span>Post Item</span>
                      </>
                    )
                  }
                </>
              )
            }
          </button>
        </div>
      </div>
    </div>
  )
}