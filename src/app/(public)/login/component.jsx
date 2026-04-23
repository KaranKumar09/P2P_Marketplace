"use client";

import Image from "next/image";
import { Icon } from "@iconify/react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginComponent() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setError("");
    try {
      await signIn("google", {
        callbackUrl: "/",
      });
    } catch (error) {
      console.error("Login error:", error);
      setError("Failed to sign in with Google");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
      });

      if (result?.error) {
        setError(result.error);
      } else if (result?.ok) {
        router.push("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    if (!formData.name.trim()) {
      setError("Name is required");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/CreateUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      setSuccess("Account created! Signing you in...");
      
      setTimeout(async () => {
        const result = await signIn("credentials", {
          redirect: false,
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
        });

        if (result?.ok) {
          router.push("/");
          router.refresh();
        } else {
          setAuthMode("login");
          setSuccess("Account created! Please sign in.");
        }
      }, 1000);

    } catch (error) {
      setError(error.message || "An error occurred during signup");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  return (
    <main className="w-full min-h-screen mt-0 sm:mt-0 flex flex-col items-center justify-center px-0 sm:px-4 py-0 sm:py-8 lg:py-12 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 sm:w-72 sm:h-72 md:w-96 md:h-96 lg:w-[600px] lg:h-[600px] bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 sm:w-72 sm:h-72 md:w-96 md:h-96 lg:w-[600px] lg:h-[600px] bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: "700ms"}}></div>
      </div>

      {/* Main card container */}
      <div className="relative w-full h-screen sm:h-auto max-w-md sm:max-w-2xl lg:max-w-5xl px-0 sm:px-4 py-0 sm:py-0 lg:px-8 animate-slide-up">
        <div className="w-full h-full sm:h-auto rounded-none sm:rounded-3xl border-0 sm:border border-primary/20 bg-white/95 dark:bg-slate-900/95 shadow-none sm:shadow-2xl backdrop-blur-xl hover:shadow-3xl hover:border-primary/40 transition-all duration-300 overflow-y-auto sm:overflow-y-visible grid grid-cols-1 lg:grid-cols-2">
          
          {/* Left side - Branding (hidden on mobile/tablet, shown on desktop) */}
          <div className="hidden lg:flex flex-col items-center justify-center p-12 bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-primary/10 dark:to-secondary/10 rounded-l-3xl border-r border-primary/20 relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-10 left-10 w-32 h-32 bg-secondary/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 text-center space-y-8">
              {/* Logo */}
              <div className="flex justify-center">
                <div className="relative w-64 h-24 flex items-center justify-center rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 p-4 shadow-2xl">
                  <Image
                    src="/Provertos.png"
                    width={240}
                    height={80}
                    alt="Provertos Logo"
                    className="object-contain w-auto h-auto"
                    priority
                  />
                </div>
              </div>

              {/* Branding text */}
              <div className="space-y-4">
                {/* <h2 className="text-3xl font-bold text-gradient-primary">Provertos</h2> */}
                <p className="text-gray-600 dark:text-gray-400 max-w-xs mx-auto leading-relaxed">
                  A peer-to-peer marketplace where you can buy and sell items directly with others in your area, without intermediaries.
                </p>
              </div>

              {/* Features list */}
              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <div className="flex items-center gap-3">
                  <Icon icon="mdi:check-circle" className="text-green-500 flex-shrink-0 text-xl" />
                  <span>Secure transactions</span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="mdi:check-circle" className="text-green-500 flex-shrink-0 text-xl" />
                  <span>Location-based search</span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="mdi:check-circle" className="text-green-500 flex-shrink-0 text-xl" />
                  <span>Direct messaging</span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="mdi:check-circle" className="text-green-500 flex-shrink-0 text-xl" />
                  <span>Easy buying & selling</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Auth Form */}
          <div className="h-full sm:h-auto flex flex-col p-6 sm:p-8 md:p-10 lg:p-12 overflow-y-auto">
            {/* Gradient header - only visible on small screens */}
            <div className="h-1 sm:h-0 bg-gradient-to-r from-primary via-indigo-500 to-secondary -mx-6 sm:-mx-0 mb-6 sm:mb-0 sm:hidden"></div>

            {/* Logo section - visible on mobile/tablet */}
            <div className="flex flex-col items-center justify-center space-y-2 sm:space-y-4 mb-6 sm:mb-8 lg:hidden">
              <div className="text-center space-y-1 sm:space-y-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gradient-primary leading-tight">
                  {authMode === "login" ? "Welcome Back" : "Create Account"}
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base">
                  {authMode === "login" ? "Sign in to your account to continue" : "Join Provertos to start trading"}
                </p>
              </div>
            </div>

            {/* Title - visible on desktop */}
            <div className="hidden lg:flex flex-col justify-center space-y-4 mb-8">
              <h2 className="text-4xl font-bold text-gradient-primary">
                {authMode === "login" ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {authMode === "login" ? "Sign in to your account to continue" : "Join us and start trading"}
              </p>
            </div>

            {/* Logo image - mobile/tablet only */}
            <div className="flex justify-center mb-6 sm:mb-8 lg:hidden">
              <div className="relative w-40 h-12 sm:w-48 sm:h-16 flex items-center justify-center rounded-lg bg-gradient-to-r from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 p-2">
                <Image
                  src="/Provertos.png"
                  width={180}
                  height={60}
                  alt="Provertos Logo"
                  className="object-contain w-auto h-auto"
                  priority
                />
              </div>
            </div>

            {/* Auth Mode Toggle */}
            <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-lg">
              <button
                type="button"
                onClick={() => { setAuthMode("login"); setError(""); setSuccess(""); }}
                className={`flex-1 py-2 px-3 sm:px-4 rounded-md text-xs sm:text-sm font-medium transition-all ${
                  authMode === "login"
                    ? "bg-white dark:bg-slate-800 shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("signup"); setError(""); setSuccess(""); }}
                className={`flex-1 py-2 px-3 sm:px-4 rounded-md text-xs sm:text-sm font-medium transition-all ${
                  authMode === "signup"
                    ? "bg-white dark:bg-slate-800 shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 animate-fade-in">
                <p className="text-xs sm:text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                  <Icon icon="mdi:alert-circle" className="text-lg flex-shrink-0" />
                  {error}
                </p>
              </div>
            )}
            
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 animate-fade-in">
                <p className="text-xs sm:text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                  <Icon icon="mdi:check-circle" className="text-lg flex-shrink-0" />
                  {success}
                </p>
              </div>
            )}

            {/* Auth Form */}
            <div className="space-y-3 sm:space-y-4 md:space-y-6 flex-1">
              <form onSubmit={authMode === "login" ? handleEmailLogin : handleSignup} className="space-y-3 sm:space-y-4">
                {/* Name field - only for signup */}
                {authMode === "signup" && (
                  <div className="space-y-1 sm:space-y-2">
                    <label htmlFor="name" className="text-xs sm:text-sm font-medium text-foreground">
                      Full Name
                    </label>
                    <div className="relative">
                      <Icon icon="mdi:account-outline" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg" />
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 text-sm sm:text-base"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                )}

                {/* Email field */}
                <div className="space-y-1 sm:space-y-2">
                  <label htmlFor="email" className="text-xs sm:text-sm font-medium text-foreground">
                    Email
                  </label>
                  <div className="relative">
                    <Icon icon="mdi:email-outline" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 text-sm sm:text-base"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                {/* Password field */}
                <div className="space-y-1 sm:space-y-2">
                  <label htmlFor="password" className="text-xs sm:text-sm font-medium text-foreground">
                    Password
                  </label>
                  <div className="relative">
                    <Icon icon="mdi:lock-outline" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg" />
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      disabled={isLoading}
                      className="w-full pl-10 pr-12 py-2.5 sm:py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 text-sm sm:text-base"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Icon icon={showPassword ? "mdi:eye-off" : "mdi:eye"} className="text-lg" />
                    </button>
                  </div>
                </div>

                {/* Confirm Password - only for signup */}
                {authMode === "signup" && (
                  <div className="space-y-1 sm:space-y-2">
                    <label htmlFor="confirmPassword" className="text-xs sm:text-sm font-medium text-foreground">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Icon icon="mdi:lock-check-outline" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg" />
                      <input
                        type={showPassword ? "text" : "password"}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 text-sm sm:text-base"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 sm:py-3 px-4 rounded-lg bg-primary text-primary-foreground font-semibold text-xs sm:text-sm md:text-base transition-all duration-300 hover:bg-primary/90 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {isLoading ? (authMode === "login" ? "Signing in..." : "Creating account...") : (authMode === "login" ? "Sign In" : "Create Account")}
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex items-center gap-3 my-2 sm:my-4">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
                <span className="text-xs text-muted-foreground font-medium uppercase">or</span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
              </div>

              {/* Google Button */}
              <button
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading || isLoading}
                className="w-full flex items-center justify-center gap-2 sm:gap-3 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg border-2 border-input/50 bg-white dark:bg-slate-800 text-foreground font-semibold text-xs sm:text-sm md:text-base transition-all duration-300 hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon icon="devicon:google" className="text-lg sm:text-xl flex-shrink-0" />
                <span>{isGoogleLoading ? "Connecting..." : `Continue with Google`}</span>
              </button>

              {/* Terms */}
              <p className="text-center text-xs sm:text-sm text-muted-foreground leading-relaxed px-2">
                By continuing, you agree to our <span className="text-primary hover:underline cursor-pointer font-medium">Terms of Service</span> and <span className="text-primary hover:underline cursor-pointer font-medium">Privacy Policy</span>
              </p>
            </div>
          </div>

          {/* Footer gradient - desktop version */}
          <div className="hidden sm:flex h-1 bg-gradient-to-r from-secondary via-primary to-accent opacity-50 col-span-full"></div>
        </div>
      </div>
    </main>
  );
}