"use client";

import Image from "next/image";
import { Icon } from "@iconify/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function SignupComponent() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupMethod, setSignupMethod] = useState("email"); // 'email' or 'google'
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    setError("");
    try {
      await signIn("google", {
        callbackUrl: "/",
      });
    } catch (error) {
      console.error("Signup error:", error);
      setError("Failed to sign up with Google");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/Signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      // Success - now sign in the user
      setSuccess(true);
      
      // Wait a moment to show success message
      setTimeout(async () => {
        const result = await signIn("credentials", {
          redirect: false,
          email: formData.email,
          password: formData.password,
        });

        if (result?.ok) {
          router.push("/");
          router.refresh();
        } else {
          // If auto-login fails, redirect to login page
          router.push("/login");
        }
      }, 1500);

    } catch (error) {
      console.error("Signup error:", error);
      setError(error.message || "An error occurred during signup");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(""); // Clear error when user types
  };

  return (
    <main className="w-full min-h-screen mt-12 sm:mt-20 flex flex-col items-center justify-center px-3 sm:px-4 py-6 sm:py-12 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      {/* Main card */}
      <div className="relative w-full max-w-md px-3 sm:px-4 animate-slide-up">
        <div className="rounded-2xl border border-primary/20 bg-white/90 dark:bg-slate-900/80 shadow-xl sm:shadow-2xl backdrop-blur-xl hover:shadow-2xl sm:hover:shadow-3xl hover:border-primary/40 transition-all duration-300 overflow-hidden">
          {/* Gradient header */}
          <div className="h-1 bg-gradient-to-r from-primary via-indigo-500 to-secondary"></div>

          <div className="p-6 sm:p-8 md:p-10">
            {/* Logo section */}
            <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              <div className="text-center space-y-1 sm:space-y-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gradient-primary leading-tight">
                  Create Account
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base">
                  Join Provertos to start trading
                </p>
              </div>
            </div>

            {/* Logo image */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <div className="relative w-40 h-12 sm:w-48 sm:h-16 flex items-center justify-center rounded-lg bg-gradient-to-r from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 p-2">
                <Image
                  src="/Provertos.png"
                  width={180}
                  height={60}
                  alt="Provertos Logo"
                  className="object-contain w-auto h-auto"
                />
              </div>
            </div>

            {/* Signup method toggle */}
            <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-lg">
              <button
                type="button"
                onClick={() => setSignupMethod("email")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                  signupMethod === "email"
                    ? "bg-white dark:bg-slate-800 shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Email/Password
              </button>
              <button
                type="button"
                onClick={() => setSignupMethod("google")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                  signupMethod === "google"
                    ? "bg-white dark:bg-slate-800 shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Google
              </button>
            </div>

            {/* Success message */}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                  <Icon icon="mdi:check-circle" className="text-lg" />
                  Account created successfully! Signing you in...
                </p>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                  <Icon icon="mdi:alert-circle" className="text-lg" />
                  {error}
                </p>
              </div>
            )}

            {/* Signup section */}
            <div className="space-y-4 sm:space-y-6">
              {signupMethod === "google" ? (
                <>
                  {/* Divider */}
                  <div className="relative flex items-center gap-2 sm:gap-3">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
                    <span className="text-xs text-muted-foreground font-medium uppercase whitespace-nowrap">Sign up</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
                  </div>

                  {/* Google signup button */}
                  <button
                    onClick={handleGoogleSignup}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 sm:gap-3 py-3 sm:py-4 px-3 sm:px-4 rounded-lg border-2 border-input/50 bg-white dark:bg-slate-800 text-foreground font-semibold text-sm sm:text-base transition-all duration-300 hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 min-h-12 sm:min-h-auto"
                  >
                    <Icon icon="devicon:google" className="text-lg sm:text-xl flex-shrink-0" />
                    <span className="line-clamp-1">{isLoading ? "Signing up..." : "Sign up with Google"}</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Email/Password form */}
                  <form onSubmit={handleEmailSignup} className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium text-foreground">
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
                          disabled={isLoading || success}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium text-foreground">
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
                          disabled={isLoading || success}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="password" className="text-sm font-medium text-foreground">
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
                          disabled={isLoading || success}
                          className="w-full pl-10 pr-12 py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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

                    <div className="space-y-2">
                      <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Icon icon="mdi:lock-check-outline" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading || success}
                          className="w-full pl-10 pr-12 py-3 rounded-lg border-2 border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Icon icon={showConfirmPassword ? "mdi:eye-off" : "mdi:eye"} className="text-lg" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || success}
                      className="w-full py-3 px-4 rounded-lg bg-primary text-primary-foreground font-semibold text-sm sm:text-base transition-all duration-300 hover:bg-primary/90 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                    >
                      {isLoading ? "Creating account..." : success ? "Account created!" : "Create account"}
                    </button>
                  </form>
                </>
              )}

              {/* Info text */}
              <p className="text-center text-xs sm:text-sm text-muted-foreground leading-relaxed px-2">
                By signing up, you agree to our <span className="text-primary hover:underline cursor-pointer font-medium">Terms of Service</span> and <span className="text-primary hover:underline cursor-pointer font-medium">Privacy Policy</span>
              </p>
            </div>
          </div>

          {/* Footer gradient */}
          <div className="h-1 bg-gradient-to-r from-secondary via-primary to-accent opacity-50"></div>
        </div>

        {/* Additional info */}
        <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-muted-foreground px-2">
          <p>
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline cursor-pointer font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
