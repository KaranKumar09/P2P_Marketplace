"use client";
import { SessionProvider } from "next-auth/react";
import AdminChat from "./AdminChat";

const Provider = ({ children, session }) => {
  return (
    <SessionProvider session={session}>
      {children}
      <AdminChat />
    </SessionProvider>
  );
};

export default Provider;