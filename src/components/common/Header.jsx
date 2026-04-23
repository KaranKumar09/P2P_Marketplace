"use client";

import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { getSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, LogOut, Settings, User } from "lucide-react";

export default function Header() {
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    getSession().then((session) => {
      if (session) {
        setStatus("authenticated");
        setUser(session.user);
      } else {
        setStatus("unauthenticated");
      }
    });
  }, []);

  const navigation = [
    {
      title: "Home",
      path: "/",
      icon: "ic:baseline-home",
    },
    {
      title: "About Us",
      path: "/about",
      icon: "ic:baseline-info",
    },
    {
      title: "FAQ",
      path: "/faq",
      icon: "ic:baseline-question-answer",
    }
  ];

  return (
    <div className="sticky top-0 left-0 right-0 z-[100] border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container-responsive max-w-7xl mx-auto">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <Image
              src={"/Provertos.png"}
              width={160}
              height={50}
              alt="Provertos Logo"
              className="dark:invert transition-all"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => (
              <Link key={item.path} href={item.path}>
                <Button variant="ghost" className="gap-2">
                  <Icon icon={item.icon} width={18} height={18} />
                  <span className="hidden sm:inline">{item.title}</span>
                </Button>
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Create Ad Button */}
            {status === "authenticated" && (
              <Link href="/create">
                <Button className="hidden sm:inline-flex gap-2 bg-primary hover:bg-primary/90">
                  <Icon icon="ic:baseline-add" width={18} height={18} />
                  Sell Item
                </Button>
              </Link>
            )}

            {/* Auth Menu */}
            {status === "authenticated" ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full overflow-hidden">
                    <Image
                      src={user?.image || ""}
                      width={36}
                      height={36}
                      alt={user?.name || "User"}
                      className="rounded-full"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/lists" className="cursor-pointer">
                      <Icon icon="ic:baseline-list" width={18} height={18} className="mr-2" />
                      My Listings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/inbox" className="cursor-pointer">
                      <Icon icon="ic:baseline-mail" width={18} height={18} className="mr-2" />
                      Messages
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer text-destructive">
                    <LogOut width={18} height={18} className="mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : status === "unauthenticated" ? (
              <Link href="/login">
                <Button variant="default">Sign In</Button>
              </Link>
            ) : (
              <Button variant="ghost" size="icon" disabled>
                <Icon icon="eva:loader-outline" width={20} height={20} />
              </Button>
            )}

            {/* Mobile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu width={20} height={20} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {navigation.map((item) => (
                  <DropdownMenuItem key={item.path} asChild>
                    <Link href={item.path} className="cursor-pointer">
                      <Icon icon={item.icon} width={18} height={18} className="mr-2" />
                      {item.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
                {status === "authenticated" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/create" className="cursor-pointer">
                        <Icon icon="ic:baseline-add" width={18} height={18} className="mr-2" />
                        Sell Item
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}